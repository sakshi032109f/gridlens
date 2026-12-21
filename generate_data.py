import os
import numpy as np
import pandas as pd

np.random.seed(42)

# Create data folder if it doesn't exist
os.makedirs("data", exist_ok=True)

divisions = ["Bhubaneswar", "Cuttack", "Puri", "Rourkela", "Berhampur", "Sambalpur"]
feeder_types = ["Urban", "Semi-Urban", "Rural", "Agri", "Tribal"]

rows = []
num_feeders = 150

for i in range(1, num_feeders + 1):
    feeder_id = f"FDR-OD-11KV-{i:03d}"
    division = np.random.choice(divisions)
    f_type = np.random.choice(feeder_types, p=[0.25, 0.25, 0.25, 0.15, 0.10])
    
    # Assign a hidden base theft tendency for realism
    base_theft_prob = {
        "Urban": 0.20, "Semi-Urban": 0.30, "Rural": 0.40, "Agri": 0.35, "Tribal": 0.25
    }[f_type]
    is_chronic_theft = np.random.rand() < base_theft_prob
    
    months_since_raid = np.random.randint(1, 10)
    
    for month in range(1, 13):
        # Base input energy (MU)
        input_mu = np.random.uniform(0.8, 3.5)
        
        # Summer agricultural spike (Months 4, 5, 6)
        if f_type == "Agri" and month in [4, 5, 6]:
            input_mu *= np.random.uniform(1.25, 1.40)
            
        # Collection efficiency (unpaid bills noise)
        is_default_prone = np.random.rand() < 0.25
        collection_eff = np.random.uniform(0.70, 0.84) if is_default_prone else np.random.uniform(0.90, 0.99)
        
        # Billing efficiency (physical loss / theft)
        if is_chronic_theft and months_since_raid >= 2:
            billing_eff = np.random.uniform(0.62, 0.78)
            zero_unit_meters = int(np.random.randint(12, 45))
            hit_prob_actual = 0.75 * (1 - np.exp(-0.35 * months_since_raid))
        else:
            billing_eff = np.random.uniform(0.84, 0.96)
            zero_unit_meters = int(np.random.randint(0, 10))
            hit_prob_actual = 0.12
            
        # Inject occasional billing-cycle lag noise
        if np.random.rand() < 0.08:
            billing_eff *= 0.82
            
        billed_mu = input_mu * billing_eff
        tariff_per_mu = 6_500_000  # ~₹6.5/unit -> ₹65 Lakhs per MU
        billed_inr = billed_mu * tariff_per_mu
        collected_inr = billed_inr * collection_eff
        
        past_hit_flag = int(np.random.rand() < hit_prob_actual)
        
        if past_hit_flag == 1:
            # Right-skewed penalty ₹ (₹50k to ₹7.5L)
            assessed_penalty_inr = round(np.random.lognormal(mean=12.1, sigma=0.65), -2)
            assessed_penalty_inr = min(assessed_penalty_inr, 850000)
            months_since_raid = 1  # reset after raid
        else:
            assessed_penalty_inr = 0.0
            months_since_raid += 1
            
        rows.append({
            "feeder_id": feeder_id,
            "division": division,
            "feeder_type": f_type,
            "month": month,
            "input_mu": round(input_mu, 3),
            "billed_mu": round(billed_mu, 3),
            "billed_inr": round(billed_inr, 0),
            "collected_inr": round(collected_inr, 0),
            "zero_unit_meters": zero_unit_meters,
            "months_since_last_raid": months_since_raid,
            "past_hit_flag": past_hit_flag,
            "assessed_penalty_inr": assessed_penalty_inr
        })

df = pd.DataFrame(rows)
df.to_csv("data/feeders.csv", index=False)
print(f"✅ Generated data/feeders.csv with {len(df)} rows ({num_feeders} feeders x 12 months)!")