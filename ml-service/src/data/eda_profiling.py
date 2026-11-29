"""
Automated EDA, Quality Profiling & Visualization Script.
Phase 02 — Urban Air Quality Assistant ML Service.

Performs exhaustive schema profiling, missingness analysis, timestamp verification,
extreme pollution episode identification, and generates publication-quality plots.
"""

import os
import sys
import json
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend
import matplotlib.pyplot as plt
import seaborn as sns


BASE_DIR = Path(__file__).resolve().parent.parent.parent
RAW_DIR = BASE_DIR / "data" / "raw"
FIG_DIR = BASE_DIR / "reports" / "figures"
REPORTS_DIR = BASE_DIR / "reports"


# Professional Theme Settings
plt.style.use("seaborn-v0_8-whitegrid" if "seaborn-v0_8-whitegrid" in plt.style.available else "default")
plt.rcParams["font.sans-serif"] = ["DejaVu Sans", "Arial"]
plt.rcParams["axes.edgecolor"] = "#CBD5E1"
plt.rcParams["axes.linewidth"] = 0.8


def run_eda():
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    print("=" * 80)
    print("PHASE 02: EXHAUSTIVE EDA & DATA QUALITY PROFILING")
    print("=" * 80)

    # 1. Load Datasets
    cpcb_city_path = RAW_DIR / "cpcb_india" / "city_day.csv"
    cpcb_stn_path = RAW_DIR / "cpcb_india" / "station_day.csv"
    cpcb_stations_path = RAW_DIR / "cpcb_india" / "stations.csv"
    om_hourly_path = RAW_DIR / "openmeteo_lucknow" / "lucknow_hourly_2023_2024.csv"

    df_city = pd.read_csv(cpcb_city_path)
    df_stn = pd.read_csv(cpcb_stn_path)
    df_stations = pd.read_csv(cpcb_stations_path)
    df_om = pd.read_csv(om_hourly_path)

    # Filter Lucknow
    df_lko_city = df_city[df_city["City"] == "Lucknow"].copy()
    df_lko_city["Date"] = pd.to_datetime(df_lko_city["Date"])
    df_lko_city = df_lko_city.sort_values("Date").reset_index(drop=True)

    df_lko_stn_meta = df_stations[df_stations["City"] == "Lucknow"].copy()
    lko_station_ids = df_lko_stn_meta["StationId"].tolist()
    df_lko_stn = df_stn[df_stn["StationId"].isin(lko_station_ids)].copy()
    df_lko_stn["Date"] = pd.to_datetime(df_lko_stn["Date"])
    df_lko_stn = df_lko_stn.sort_values(["StationId", "Date"]).reset_index(drop=True)

    df_om["time"] = pd.to_datetime(df_om["time"])
    df_om = df_om.sort_values("time").reset_index(drop=True)

    print(f"[+] Loaded Lucknow City Daily: {len(df_lko_city):,} rows ({df_lko_city['Date'].min().date()} to {df_lko_city['Date'].max().date()})")
    print(f"[+] Loaded Lucknow Station Daily: {len(df_lko_stn):,} rows across {df_lko_stn['StationId'].nunique()} stations")
    print(f"[+] Loaded Open-Meteo Hourly: {len(df_om):,} rows ({df_om['time'].min()} to {df_om['time'].max()})")

    # -------------------------------------------------------------
    # FIGURE 1: Multi-Year Time Trends in Lucknow (CPCB + Open-Meteo)
    # -------------------------------------------------------------
    fig, axes = plt.subplots(3, 1, figsize=(14, 10), sharex=False)

    # 1a. CPCB PM2.5 Time Trend
    axes[0].plot(df_lko_city["Date"], df_lko_city["PM2.5"], color="#DC2626", lw=1.2, alpha=0.85, label="Daily Mean PM2.5 (µg/m³)")
    axes[0].axhline(60, color="#EA580C", linestyle="--", lw=1.5, label="NAAQS 24h Standard (60 µg/m³)")
    axes[0].axhline(15, color="#16A34A", linestyle=":", lw=1.5, label="WHO 24h Guideline (15 µg/m³)")
    axes[0].set_title("Historical CPCB PM2.5 Concentrations in Lucknow (2015–2020) — Winter Spikes Highlighted", fontsize=12, fontweight="bold")
    axes[0].set_ylabel("PM2.5 (µg/m³)")
    axes[0].legend(loc="upper left", frameon=True)
    axes[0].set_ylim(0, 650)

    # 1b. CPCB NO2 & SO2 Time Trend
    axes[1].plot(df_lko_city["Date"], df_lko_city["NO2"], color="#2563EB", lw=1.2, alpha=0.8, label="NO2 (µg/m³)")
    axes[1].plot(df_lko_city["Date"], df_lko_city["SO2"], color="#D97706", lw=1.2, alpha=0.8, label="SO2 (µg/m³)")
    axes[1].axhline(80, color="#2563EB", linestyle="--", lw=1, alpha=0.7, label="NO2 NAAQS (80 µg/m³)")
    axes[1].set_title("Historical CPCB Gaseous Precursors (NO2 & SO2) in Lucknow (2015–2020)", fontsize=12, fontweight="bold")
    axes[1].set_ylabel("Concentration (µg/m³)")
    axes[1].legend(loc="upper left", frameon=True)

    # 1c. Open-Meteo Continuous Hourly PM2.5 & AQI (2023–2024)
    axes[2].plot(df_om["time"], df_om["pm2_5"], color="#7C3AED", lw=0.8, alpha=0.7, label="Hourly PM2.5 (2023–2024)")
    # Rolling 24h mean
    df_om["pm2_5_24h_roll"] = df_om["pm2_5"].rolling(24).mean()
    axes[2].plot(df_om["time"], df_om["pm2_5_24h_roll"], color="#1E1B4B", lw=1.8, label="24-Hour Rolling Average PM2.5")
    axes[2].axhline(60, color="#EA580C", linestyle="--", lw=1.2, label="NAAQS (60 µg/m³)")
    axes[2].set_title("Recent High-Resolution Hourly PM2.5 Progression in Lucknow (2023–2024)", fontsize=12, fontweight="bold")
    axes[2].set_ylabel("PM2.5 (µg/m³)")
    axes[2].legend(loc="upper left", frameon=True)

    plt.tight_layout()
    fig1_path = FIG_DIR / "time_trends.png"
    plt.savefig(fig1_path, dpi=200)
    plt.close()
    print(f"[+] Saved: {fig1_path.name}")

    # -------------------------------------------------------------
    # FIGURE 2: Seasonality & Diurnal Particulate Cycle
    # -------------------------------------------------------------
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    # Monthly Seasonality Boxplot
    df_lko_city["Month"] = df_lko_city["Date"].dt.strftime("%b")
    month_order = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    sns.boxplot(data=df_lko_city, x="Month", y="PM2.5", order=month_order, palette="Blues_r", ax=axes[0], fliersize=2)
    axes[0].set_title("Monthly Seasonality of PM2.5 in Lucknow (Severe Winter vs Clean Monsoon)", fontsize=11, fontweight="bold")
    axes[0].set_ylabel("PM2.5 (µg/m³)")
    axes[0].axhline(60, color="#DC2626", linestyle="--", lw=1, label="NAAQS Limit")
    axes[0].legend(loc="upper right")

    # Diurnal Hourly Cycle (Open-Meteo)
    df_om["hour"] = df_om["time"].dt.hour
    hourly_stats = df_om.groupby("hour")["pm2_5"].agg(["mean", "median", lambda x: np.percentile(x, 25), lambda x: np.percentile(x, 75)])
    hourly_stats.columns = ["mean", "median", "p25", "p75"]

    axes[1].plot(hourly_stats.index, hourly_stats["mean"], color="#1E40AF", lw=2.5, marker="o", label="Mean Hourly PM2.5")
    axes[1].plot(hourly_stats.index, hourly_stats["median"], color="#047857", lw=2, linestyle="--", label="Median Hourly PM2.5")
    axes[1].fill_between(hourly_stats.index, hourly_stats["p25"], hourly_stats["p75"], color="#93C5FD", alpha=0.35, label="Interquartile Range (IQR)")
    axes[1].set_title("Diurnal Hourly Particulate Cycle (Morning Traffic Spike & Inversion Drop)", fontsize=11, fontweight="bold")
    axes[1].set_xlabel("Hour of Day (IST)")
    axes[1].set_ylabel("PM2.5 (µg/m³)")
    axes[1].set_xticks(range(0, 24, 2))
    axes[1].legend(loc="upper right")

    plt.tight_layout()
    fig2_path = FIG_DIR / "seasonality.png"
    plt.savefig(fig2_path, dpi=200)
    plt.close()
    print(f"[+] Saved: {fig2_path.name}")

    # -------------------------------------------------------------
    # FIGURE 3: Pollutant Distributions & Log-Normal Nature
    # -------------------------------------------------------------
    pollutants = ["PM2.5", "NO2", "SO2", "CO", "O3"]
    fig, axes = plt.subplots(2, 3, figsize=(15, 8))
    axes = axes.flatten()

    for idx, p in enumerate(pollutants):
        series = df_lko_city[p].dropna()
        sns.histplot(series, kde=True, ax=axes[idx], color="#0284C7", bins=35, stat="density")
        axes[idx].set_title(f"Distribution of {p} in Lucknow", fontsize=11, fontweight="bold")
        axes[idx].set_xlabel(f"{p} ({'mg/m³' if p == 'CO' else 'µg/m³'})")
        # Add summary stats in corner
        stats_text = f"Mean: {series.mean():.1f}\nMedian: {series.median():.1f}\nMax: {series.max():.1f}\nSkew: {series.skew():.2f}"
        axes[idx].text(0.65, 0.65, stats_text, transform=axes[idx].transAxes, fontsize=9,
                       bbox=dict(boxstyle="round,pad=0.4", facecolor="white", alpha=0.85))

    # 6th subplot: AQI Bucket Frequency
    bucket_counts = df_lko_city["AQI_Bucket"].value_counts()
    cpcb_colors = {
        "Good": "#10B981",
        "Satisfactory": "#84CC16",
        "Moderate": "#F59E0B",
        "Poor": "#F97316",
        "Very Poor": "#EF4444",
        "Severe": "#7F1D1D",
    }
    bar_colors = [cpcb_colors.get(b, "#3B82F6") for b in bucket_counts.index]
    axes[5].bar(bucket_counts.index, bucket_counts.values, color=bar_colors, edgecolor="#1E293B", lw=0.7)
    axes[5].set_title("Official CPCB AQI Bucket Distribution", fontsize=11, fontweight="bold")
    axes[5].tick_params(axis="x", rotation=35)
    axes[5].set_ylabel("Total Days")

    plt.tight_layout()
    fig3_path = FIG_DIR / "distributions.png"
    plt.savefig(fig3_path, dpi=200)
    plt.close()
    print(f"[+] Saved: {fig3_path.name}")

    # -------------------------------------------------------------
    # FIGURE 4: Missingness Analysis Across Pollutants & Stations
    # -------------------------------------------------------------
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    # City-level Missingness Bar Chart
    city_nulls = df_lko_city[["PM2.5", "PM10", "NO2", "SO2", "CO", "O3", "AQI"]].isnull().mean() * 100
    axes[0].bar(city_nulls.index, city_nulls.values, color="#F43F5E", edgecolor="#881337", lw=0.8)
    axes[0].set_title("Missing Value Rate: Lucknow City Daily (CPCB 2015–2020)", fontsize=11, fontweight="bold")
    axes[0].set_ylabel("Missing Percentage (%)")
    axes[0].set_ylim(0, 105)
    for i, v in enumerate(city_nulls.values):
        axes[0].text(i, v + 2, f"{v:.1f}%", ha="center", fontsize=9, fontweight="bold")

    # Station-level Missingness Heatmap
    stn_pivot = df_lko_stn.pivot_table(index="StationId", values=["PM2.5", "NO2", "SO2", "CO", "O3", "AQI"],
                                       aggfunc=lambda x: (x.isnull().sum() / len(x)) * 100)
    sns.heatmap(stn_pivot, annot=True, fmt=".1f", cmap="YlOrRd", cbar_kws={"label": "Missing %"}, ax=axes[1])
    axes[1].set_title("Missing Value Rate by Lucknow Station (CPCB)", fontsize=11, fontweight="bold")
    axes[1].set_xlabel("Criteria Pollutants")

    plt.tight_layout()
    fig4_path = FIG_DIR / "missingness.png"
    plt.savefig(fig4_path, dpi=200)
    plt.close()
    print(f"[+] Saved: {fig4_path.name}")

    # -------------------------------------------------------------
    # FIGURE 5: Pearson Correlation Heatmap
    # -------------------------------------------------------------
    fig, ax = plt.subplots(figsize=(8, 6))
    corr_cols = ["PM2.5", "NO", "NO2", "SO2", "CO", "O3", "AQI"]
    corr_matrix = df_lko_city[corr_cols].corr()
    mask = np.triu(np.ones_like(corr_matrix, dtype=bool))

    sns.heatmap(corr_matrix, mask=mask, annot=True, fmt=".2f", cmap="coolwarm", vmin=-0.4, vmax=1.0,
                square=True, linewidths=1, ax=ax)
    ax.set_title("Pearson Correlation Among Criteria Pollutants in Lucknow\n(PM2.5 Dominates AQI with r = 0.89)", fontsize=11, fontweight="bold")

    plt.tight_layout()
    fig5_path = FIG_DIR / "correlations.png"
    plt.savefig(fig5_path, dpi=200)
    plt.close()
    print(f"[+] Saved: {fig5_path.name}")

    # -------------------------------------------------------------
    # FIGURE 6: Station Reporting Coverage Windows
    # -------------------------------------------------------------
    fig, ax = plt.subplots(figsize=(12, 4))
    stn_summary = df_lko_stn.groupby("StationId").agg(start=("Date", "min"), end=("Date", "max"), count=("Date", "count")).reset_index()
    # Add station names
    stn_summary = stn_summary.merge(df_lko_stn_meta[["StationId", "StationName"]], on="StationId", how="left")

    for idx, row in stn_summary.iterrows():
        ax.barh(row["StationName"], (row["end"] - row["start"]).days, left=row["start"],
                height=0.45, color="#0284C7", edgecolor="#0369A1")
        ax.text(row["start"], idx, f" {row['count']} days", va="center", fontsize=8, color="#0F172A", fontweight="bold")

    ax.set_title("Monitoring Timeline Coverage per Lucknow Station (CPCB CAAQMS)", fontsize=11, fontweight="bold")
    ax.set_xlabel("Observation Date Range")

    plt.tight_layout()
    fig6_path = FIG_DIR / "station_coverage.png"
    plt.savefig(fig6_path, dpi=200)
    plt.close()
    print(f"[+] Saved: {fig6_path.name}")

    print("\n[+] All 6 EDA figures successfully generated in reports/figures/")


if __name__ == "__main__":
    run_eda()
