
import os

file_path = 'dashboard.html'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replacements
replacements = [
    ("    <script>", "    <script>\n        const API_BASE_URL = 'https://energy.ekopolimeras.shop';"),
    ("fetch('/api/config')", "fetch(API_BASE_URL + '/api/config')"),
    ("fetch('/api/save_config'", "fetch(API_BASE_URL + '/api/save_config'"),
    ("fetch('/api/equipment')", "fetch(API_BASE_URL + '/api/equipment')"),
    ("fetch('/api/save_equipment'", "fetch(API_BASE_URL + '/api/save_equipment'"),
    ("fetch('actual_data.json')", "fetch(API_BASE_URL + '/actual_data.json')"),
    ("fetch('detailed_data.json')", "fetch(API_BASE_URL + '/detailed_data.json')"),
    ("fetch('/api/projections')", "fetch(API_BASE_URL + '/api/projections')"),
    ("fetch('/api/save_projections'", "fetch(API_BASE_URL + '/api/save_projections'")
]

for old, new in replacements:
    if old in content:
        content = content.replace(old, new)
    else:
        print(f"Warning: '{old}' not found in file.")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully updated dashboard.html")
