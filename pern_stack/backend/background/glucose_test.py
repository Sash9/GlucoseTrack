import os
import sys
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

BACKEND_URL = os.getenv("BACKEND_URL", f"http://localhost:{os.getenv('PORT', '3000')}")

# How far back to fetch, in minutes (optional argument; Dexcom allows 1–1440)
minutes = int(sys.argv[1]) if len(sys.argv) > 1 else 1440
minutes = max(1, min(1440, minutes))

dexcom = Dexcom(username=DEXCOM_USERNAME, password=DEXCOM_PASSWORD)

# ⏳ Get glucose readings from the last `minutes` minutes
readings = dexcom.get_glucose_readings(minutes=minutes)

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
    response = requests.post(f"{BACKEND_URL}/insert-24h-glucose", json=data, timeout=30)
    print(f"✅ POST returned: {response.status_code}, {response.text}")
    if not response.ok:
        sys.exit(1)
else:
    print("⚠️ No glucose readings available.")
