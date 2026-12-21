import numpy as np
import pandas as pd
import lightgbm as lgb

# Load data
df = pd.read_csv("data/feeders.csv")
df = df.sort_values(["feeder_id", "month"]).reset_index(drop=True)

# 1. Efficiency & AT&C Loss Metrics
df["billing_eff"] = df["billed_mu"] / df["input_mu"]
df["collection_eff"] = df["collected_inr"] / df["billed_inr"]
df["billing_loss_pct"] = (1 - df["billing_eff"]) * 100
df["collection_loss_pct"] = (1 - df["collection_eff"]) * 100
df["atc_loss_pct"] = (1 - (df["billing_eff"] * df["collection_eff"])) * 100

# 3-month rolling averages to smooth billing-cycle lag
df["roll_billing_loss"] = (
    df.groupby("feeder_id")["billing_loss_pct"]
    .transform(lambda x: x.rolling(3, min_periods=1).mean())
)
df["roll_collection_loss"] = (
    df.groupby("feeder_id")["collection_loss_pct"]
    .transform(lambda x: x.rolling(3, min_periods=1).mean())
)

# 2. 2x2 Triage Matrix
def assign_triage(row):
    high_bill = row["roll_billing_loss"] > 18.0
    high_coll = row["roll_collection_loss"] > 12.0
    if high_bill and not high_coll:
        return "Priority 1: Physical Theft"
    elif not high_bill and high_coll:
        return "Commercial Default (No Raid)"
    elif high_bill and high_coll:
        return "Joint Vigilance + Commercial"
    else:
        return "Healthy / Monitor"

df["triage_bucket"] = df.apply(assign_triage, axis=1)

# Encode categoricals
for col in ["division", "feeder_type"]:
    df[col + "_code"] = df[col].astype("category").cat.codes

features = [
    "billing_loss_pct", "collection_loss_pct",
    "roll_billing_loss", "roll_collection_loss",
    "zero_unit_meters", "months_since_last_raid",
    "input_mu", "division_code", "feeder_type_code"
]

# 3. Strict Temporal Split (Months 1–9 Train, Months 10–12 Test)
train_df = df[df["month"] <= 9].copy()
test_df = df[df["month"] >= 10].copy()

# 4. Stage 1: Hit Probability (LightGBM Classifier)
clf = lgb.LGBMClassifier(n_estimators=120, learning_rate=0.05, random_state=42, verbose=-1)
clf.fit(train_df[features], train_df["past_hit_flag"])
test_df["hit_prob"] = clf.predict_proba(test_df[features])[:, 1]

# 5. Stage 2: Expected Penalty ₹ | Hit (Tweedie Regressor)
hits_train = train_df[train_df["past_hit_flag"] == 1]
reg = lgb.LGBMRegressor(objective="tweedie", n_estimators=120, learning_rate=0.05, random_state=42, verbose=-1)
reg.fit(hits_train[features], hits_train["assessed_penalty_inr"])
test_df["expected_penalty_inr"] = np.clip(reg.predict(test_df[features]), 20000, 900000)

# 6. Deterrence Decay Clock
lambda_decay = 0.35
test_df["decay_factor"] = 1 - np.exp(-lambda_decay * test_df["months_since_last_raid"])
test_df["priority_score"] = (
    test_df["hit_prob"] * test_df["expected_penalty_inr"] * test_df["decay_factor"]
)

# 7. Plain-English Red-Flag Reason Generator
def build_reason(row):
    reasons = []
    if row["roll_billing_loss"] > 18:
        reasons.append(f"High 3-mo billing loss ({row['roll_billing_loss']:.1f}%)")
    if row["collection_eff"] >= 0.88:
        reasons.append(f"Healthy bill payment ({row['collection_eff']*100:.0f}%) rules out arrears")
    if row["zero_unit_meters"] >= 12:
        reasons.append(f"{int(row['zero_unit_meters'])} zero-unit meters flagged")
    if row["months_since_last_raid"] >= 5:
        reasons.append(f"Unraided for {int(row['months_since_last_raid'])} months")
    if not reasons:
        reasons.append("Routine monitoring — no major theft spike")
    return " | ".join(reasons[:3])

test_df["red_flag_reason"] = test_df.apply(build_reason, axis=1)

# Print Backtest Comparison (Top 20% of Test Set)
k = int(len(test_df) * 0.20)
naive_top = test_df.sort_values("atc_loss_pct", ascending=False).head(k)
pixel_top = test_df.sort_values("priority_score", ascending=False).head(k)

naive_hit = naive_top["past_hit_flag"].mean() * 100
pixel_hit = pixel_top["past_hit_flag"].mean() * 100
naive_rev = naive_top["assessed_penalty_inr"].sum() / 1e5
pixel_rev = pixel_top["assessed_penalty_inr"].sum() / 1e5

print(f"✅ Backtest Complete (Top 20% = {k} inspections on Months 10–12)")
print(f"   Naive AT&C Baseline  -> Hit-Rate: {naive_hit:.1f}% | Recovered: ₹{naive_rev:.1f} Lakhs")
print(f"   TEAM PIXEL Engine    -> Hit-Rate: {pixel_hit:.1f}% | Recovered: ₹{pixel_rev:.1f} Lakhs")

test_df.to_csv("data/scored_feeders.csv", index=False)
print("✅ Saved data/scored_feeders.csv!")