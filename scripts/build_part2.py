"""Generate a compact, reproducible browser dataset for the Part 2 questions."""
import csv
import json
from collections import defaultdict
from datetime import date
from pathlib import Path
from statistics import mean, median

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/college_town_home_sales.csv'
TARGET = ROOT / 'data/part2_data.js'


def number(value):
    return float(value) if value else None


def days_between(start, end):
    if not start or not end:
        return None
    value = (date.fromisoformat(end) - date.fromisoformat(start)).days
    return value if value >= 0 else None


def med(values):
    return median(values) if values else None


records = []
with SOURCE.open(newline='', encoding='utf-8') as handle:
    for row in csv.DictReader(handle):
        price = number(row['sale_price'])
        record = {
            'c': f"{row['city']}, {row['state']}",
            'u': row['university'],
            'p': price,
            'y': int(row['sale_date'][:4]) if row['sale_date'] else None,
            'm': int(row['sale_date'][5:7]) if row['sale_date'] else None,
            'b': int(row['beds']) if row['beds'] else None,
            'd': days_between(row['list_date'], row['contract_date']),
            'mi': number(row['miles_to_campus']),
            'sq': int(row['living_area_sqft']) if row['living_area_sqft'] else None,
            'fp': row['has_fireplace'] if row['has_fireplace'] != '' else None,
            'la': number(row['latitude']),
            'lo': number(row['longitude']),
            't': number(row['tax_annual_amount']),
        }
        records.append(record)

valid = lambda r: r['p'] is not None and 10_000 <= r['p'] <= 5_000_000
cities = sorted(set(r['c'] for r in records))
campuses = sorted(set(r['u'] for r in records))

def groups(data, key):
    result = defaultdict(list)
    for record in data:
        result[record[key]].append(record)
    return result

by_city = groups(records, 'c')
by_campus = groups(records, 'u')
q1 = [{'name': city, 'median': med([r['p'] for r in by_city[city] if valid(r)]),
       'n': sum(valid(r) for r in by_city[city])} for city in cities]
q1.sort(key=lambda row: (-row['median'], row['name']))

q2 = []
for city in cities:
    prices = [r['p'] for r in by_city[city] if r['p'] is not None]
    avg, middle = mean(prices), med(prices)
    q2.append({'name': city, 'mean': avg, 'median': middle, 'gap': (avg-middle)/middle*100, 'n': len(prices)})
q2.sort(key=lambda row: (-row['gap'], row['name']))

all_means = {city: mean([r['p'] for r in by_city[city] if r['p'] is not None]) for city in cities}
valid_means = {city: mean([r['p'] for r in by_city[city] if valid(r)]) for city in cities}
rank_all = {city: i+1 for i, city in enumerate(sorted(cities, key=lambda c: (-all_means[c], c)))}
rank_valid = {city: i+1 for i, city in enumerate(sorted(cities, key=lambda c: (-valid_means[c], c)))}
q3 = [{'name': city, 'allRank': rank_all[city], 'validRank': rank_valid[city],
       'change': rank_all[city]-rank_valid[city], 'allMean': all_means[city],
       'validMean': valid_means[city]} for city in cities]
q3.sort(key=lambda row: (row['validRank'], row['name']))

q4 = []
for campus in campuses:
    a = med([r['p'] for r in by_campus[campus] if valid(r) and r['y']==2024])
    b = med([r['p'] for r in by_campus[campus] if valid(r) and r['y']==2025])
    q4.append({'name': campus, 'p2024': a, 'p2025': b,
               'pct': (b/a-1)*100 if a and b else None})
q4.sort(key=lambda row: (-(row['pct'] if row['pct'] is not None else -1e30), row['name']))

q5 = [{'name': campus, 'median': med([r['d'] for r in by_campus[campus] if valid(r) and r['d'] is not None]),
       'n': sum(valid(r) and r['d'] is not None for r in by_campus[campus])} for campus in campuses]
q5.sort(key=lambda row: (-row['median'], row['name']))

q6 = []
for campus in campuses:
    sample = [r for r in by_campus[campus] if valid(r) and r['t'] is not None and 0 < r['t'] < .1*r['p']]
    q6.append({'name': campus, 'ratio': sum(r['t'] for r in sample)/sum(r['p'] for r in sample)*100,
               'n': len(sample)})
q6.sort(key=lambda row: (-row['ratio'], row['name']))

fixed = {'q1':q1, 'q2':q2, 'q3':q3, 'q4':q4, 'q5':q5, 'q6':q6}
payload = {'records':records, 'fixed':fixed, 'cities':cities, 'campuses':campuses,
           'sourceRows':len(records), 'validRows':sum(valid(r) for r in records),
           'excludedLow':sum(r['p'] is not None and r['p']<10_000 for r in records),
           'excludedHigh':sum(r['p'] is not None and r['p']>5_000_000 for r in records)}
TARGET.write_text('window.PART2_DATA = '+json.dumps(payload, separators=(',', ':'), ensure_ascii=False)+';\n', encoding='utf-8')
print(f"{len(records)} records; {payload['validRows']} valid; {payload['excludedLow']} low, {payload['excludedHigh']} high; {TARGET.stat().st_size/1e6:.2f} MB")
for key, rows in fixed.items():
    print(key, rows[0], 'last', rows[-1])
