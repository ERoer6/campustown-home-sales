"""Build the site's compact, auditable city summary from the unmodified course CSV."""

from __future__ import annotations

import csv
import json
from collections import defaultdict
from datetime import date
from pathlib import Path
from statistics import median


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "college_town_home_sales.csv"
OUTPUT = ROOT / "data" / "city_summary.json"
SCRIPT_OUTPUT = ROOT / "data" / "city_summary.js"
MIN_PRICE = 10_000


def quartile(values: list[int], fraction: float) -> float:
    """Linear interpolation between sorted observations (inclusive percentile)."""
    ordered = sorted(values)
    position = (len(ordered) - 1) * fraction
    left = int(position)
    right = min(left + 1, len(ordered) - 1)
    return ordered[left] + (ordered[right] - ordered[left]) * (position - left)


def main() -> None:
    by_city: dict[tuple[str, str], list[dict[str, str]]] = defaultdict(list)
    ids: set[str] = set()

    with SOURCE.open(newline="", encoding="utf-8-sig") as handle:
        for row in csv.DictReader(handle):
            listing_id = row["listing_id"]
            if listing_id in ids:
                raise ValueError(f"Duplicate listing_id: {listing_id}")
            ids.add(listing_id)
            by_city[(row["city"], row["state"])].append(row)

    cities = []
    all_valid_prices = []
    excluded_prices = 0
    for (city, state), rows in sorted(by_city.items()):
        prices = [int(row["sale_price"]) for row in rows if int(row["sale_price"]) >= MIN_PRICE]
        excluded_prices += len(rows) - len(prices)
        all_valid_prices.extend(prices)
        days = []
        for row in rows:
            if row["list_date"] and row["contract_date"]:
                elapsed = (date.fromisoformat(row["contract_date"]) - date.fromisoformat(row["list_date"])).days
                if elapsed >= 0:
                    days.append(elapsed)
        cities.append(
            {
                "city": city,
                "state": state,
                "label": f"{city}, {state}",
                "university": rows[0]["university"],
                "sales": len(rows),
                "validPriceSales": len(prices),
                "medianPrice": round(median(prices), 2),
                "q1Price": round(quartile(prices, 0.25), 2),
                "q3Price": round(quartile(prices, 0.75), 2),
                "medianDaysToContract": round(median(days), 1) if days else None,
                "daysSample": len(days),
                "medianMilesToCampus": round(median(float(row["miles_to_campus"]) for row in rows), 1),
            }
        )

    summary = {
        "sourceRows": len(ids),
        "cityCount": len(cities),
        "minimumSalePrice": MIN_PRICE,
        "excludedPriceRows": excluded_prices,
        "validPriceSales": len(all_valid_prices),
        "overallMedianPrice": round(median(all_valid_prices), 2),
        "cities": cities,
    }
    if len(ids) != 35_442 or len(cities) != 18 or excluded_prices != 40:
        raise ValueError("Source dataset or filtering differs from the course description sheet")
    OUTPUT.write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    SCRIPT_OUTPUT.write_text("window.CAMPUS_DATA = " + json.dumps(summary, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"Wrote {OUTPUT}: {len(ids):,} rows, {len(cities)} cities, {excluded_prices} excluded prices")


if __name__ == "__main__":
    main()
