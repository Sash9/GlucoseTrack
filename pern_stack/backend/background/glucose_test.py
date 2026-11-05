import os
from pathlib import Path

import requests
from dotenv import load_dotenv
from pydexcom import Dexcom

# Load credentials from pern_stack/.env (gitignored), regardless of the working directory
load_dotenv(Path(__file__).resolve().parents[2] / ".env")

DEXCOM_USERNAME = os.getenv("DEXCOM_USERNAME")
DEXCOM_PASSWORD = os.getenv("DEXCOM_PASSWORD")

if not DEXCOM_USERNAME or not DEXCOM_PASSWORD:
    raise SystemExit("❌ Set DEXCOM_USERNAME and DEXCOM_PASSWORD in pern_stack/.env")

dexcom = Dexcom(username=DEXCOM_USERNAME, password=DEXCOM_PASSWORD)

# ⏳ Get the past 24 hours of glucose readings
readings = dexcom.get_glucose_readings(minutes=1440)

if readings:
    # Format the readings to send to Node server
    data = [
        {
            "value": r.value,
            "trend_description": r.trend_description,
            "timestamp": r.datetime.isoformat()
        }
        for r in readings
    ]

    # Send all readings in one POST
    response = requests.post("http://localhost:3000/insert-24h-glucose", json=data)
    print(f"✅ POST returned: {response.status_code}, {response.text}")
else:
    print("⚠️ No glucose readings available.")
