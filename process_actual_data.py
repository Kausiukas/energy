import pandas as pd
import json
import glob
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration
INPUT_DIR = r"D:\Sales Automation\Litexpo Energy\Litexpo techniniai duomenys\Litexpo_energijos_suvartojimas"
OUTPUT_FILE = r"D:\Sales Automation\Litexpo Energy\planb\viz\actual_data.json"
DETAILED_OUTPUT_FILE = r"D:\Sales Automation\Litexpo Energy\planb\viz\detailed_data.json"

def process_data():
    print("Searching for CSV files...")
    file_pattern = os.path.join(INPUT_DIR, "corrected_*_Valandiniai*.csv")
    files = glob.glob(file_pattern)
    
    if not files:
        print(f"No files found matching pattern: {file_pattern}")
        return

    print(f"Found {len(files)} files. Processing...")
    
    all_data = []

    for file_path in files:
        try:
            print(f"Reading {os.path.basename(file_path)}...")
            df = pd.read_csv(file_path)
            
            if 'Data, valanda' not in df.columns or 'Kiekis, kWh' not in df.columns:
                print(f"Skipping {file_path}: Missing required columns.")
                continue

            # Unit conversion
            if df['Kiekis, kWh'].mean() > 1000:
                logger.info(f"Converting values from Wh to kWh for {os.path.basename(file_path)}")
                df['Kiekis, kWh'] = df['Kiekis, kWh'] / 1000            

            # Parse dates
            df['timestamp'] = pd.to_datetime(df['Data, valanda'], utc=True)
            df['year'] = df['timestamp'].dt.year
            df['month'] = df['timestamp'].dt.month
            df['date'] = df['timestamp'].dt.date.astype(str)
            
            # Filter out 2022
            df = df[df['year'] != 2022]
            
            if df.empty:
                continue

            all_data.append(df[['timestamp', 'year', 'month', 'date', 'Kiekis, kWh']])
            
        except Exception as e:
            print(f"Error processing {file_path}: {e}")

    if not all_data:
        print("No valid data extracted.")
        return

    full_df = pd.concat(all_data, ignore_index=True)
    
    # --- Monthly Aggregation (Existing) ---
    monthly_agg = full_df.groupby(['year', 'month'])['Kiekis, kWh'].sum().reset_index()
    
    result = {
        "years": sorted(monthly_agg['year'].unique().tolist()),
        "monthly_data": {},
        "yearly_totals": {}
    }

    for year in result["years"]:
        year_data = monthly_agg[monthly_agg['year'] == year]
        monthly_values = [0] * 12
        for _, row in year_data.iterrows():
            month_idx = int(row['month']) - 1
            monthly_values[month_idx] = float(row['Kiekis, kWh'])
        result["monthly_data"][year] = monthly_values
        result["yearly_totals"][year] = float(year_data['Kiekis, kWh'].sum())

    print(f"Saving monthly results to {OUTPUT_FILE}...")
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(result, f, indent=4)

    # --- Detailed Aggregation (New) ---
    print("Generating detailed data...")
    
    # Daily Aggregation
    daily_agg = full_df.groupby('date')['Kiekis, kWh'].sum().to_dict()
    
    # Hourly Aggregation (Group by timestamp string to keep it JSON serializable)
    # We might want to format timestamp to ISO string without timezone for simpler JS parsing if needed, 
    # but keeping it as is (ISO with TZ) is usually fine.
    # To reduce file size, let's round to 3 decimal places.
    full_df['timestamp_str'] = full_df['timestamp'].dt.strftime('%Y-%m-%dT%H:%M:%S')
    hourly_agg = full_df.groupby('timestamp_str')['Kiekis, kWh'].sum().round(3).to_dict()
    
    detailed_result = {
        "daily": daily_agg,
        "hourly": hourly_agg
    }
    
    print(f"Saving detailed results to {DETAILED_OUTPUT_FILE}...")
    with open(DETAILED_OUTPUT_FILE, 'w') as f:
        json.dump(detailed_result, f, indent=4)
    
    print("Done!")

if __name__ == "__main__":
    process_data()
