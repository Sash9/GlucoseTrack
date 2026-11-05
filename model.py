from pydexcom import Dexcom
import pandas as pd

# === Dexcom credentials ===
dexcom = Dexcom("your_username", "your_password")  # Replace with your login

# === Get actual glucose values from last 60 minutes ===
readings = dexcom.get_glucose_readings(minutes=60)
actual_df = pd.DataFrame([{
    "ds": r.datetime.replace(tzinfo=None),
    "actual": r.value
} for r in readings])

# === Load or reuse Prophet forecast ===
forecast_df = pd.read_csv("glucose_forecast.csv")  # Or use your in-memory forecast DataFrame
forecast_df["ds"] = pd.to_datetime(forecast_df["ds"])

# === Merge actual vs predicted ===
merged = pd.merge(forecast_df, actual_df, on="ds", how="inner")

# === Calculate error metrics ===
merged["error"] = merged["actual"] - merged["yhat"]
merged["abs_error"] = merged["error"].abs()
merged["pct_error"] = (merged["abs_error"] / merged["actual"]) * 100

# === Accuracy results ===
mae = merged["abs_error"].mean()
mape = merged["pct_error"].mean()

print("✅ Prediction Accuracy Metrics:")
print(f"MAE (Mean Absolute Error): {mae:.2f} mg/dL")
print(f"MAPE (Mean Absolute Percentage Error): {mape:.2f}%")

# Optional: view details
print("\nMerged Forecast vs Actual:")
print(merged[["ds", "yhat", "actual", "error", "pct_error"]])




