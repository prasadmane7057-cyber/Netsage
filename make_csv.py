import json
import csv
import os

with open('backend/data/seedCases.json', 'r', encoding='utf-8') as f:
    cases = json.load(f)

fields = [
    'case_id',
    'title',
    'symptom',
    'topology_notes',
    'devices_involved',
    'show_outputs',
    'expected_fault',
    'osi_layer',
    'concept_tag',
    'severity',
    'difficulty'
]

os.makedirs('data', exist_ok=True)

for path in ['cases.csv', 'data/cases.csv']:
    with open(path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for c in cases:
            row = {
                'case_id': c.get('case_id', ''),
                'title': c.get('title', ''),
                'symptom': c.get('symptom', ''),
                'topology_notes': c.get('topology_notes', ''),
                'devices_involved': ', '.join(c.get('devices_involved', [])),
                'show_outputs': c.get('show_outputs', ''),
                'expected_fault': c.get('expected_fault', ''),
                'osi_layer': c.get('osi_layer', ''),
                'concept_tag': c.get('concept_tag', ''),
                'severity': c.get('severity', ''),
                'difficulty': c.get('difficulty', ''),
            }
            writer.writerow(row)

print(f"Generated cases.csv and data/cases.csv successfully with {len(cases)} cases!")