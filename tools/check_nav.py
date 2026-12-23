#!/usr/bin/env python3
"""The shared navigation is current on every page and its labels are translated in every language."""
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('build_nav', ROOT / 'tools/build_nav.py')
nav = importlib.util.module_from_spec(spec)
spec.loader.exec_module(nav)

subprocess.run([sys.executable, str(ROOT / 'tools/build_nav.py'), '--check'], check=True)

block = re.compile(r'<!--zr-(nav|tabs)-->.*?<!--/zr-\1-->', re.S)
labels, linked = set(), set()
for page, _ in nav.pages():
    html = (ROOT / page).read_text(encoding='utf-8')
    for found in block.finditer(html):
        found = [re.sub(r'<select\b.*?</select>', '', found[0], flags=re.S)]
        labels |= {text.strip() for text in re.findall(r'>([^<>]+)<', found[0]) if re.search('[A-Za-z]', text)}
        labels |= set(re.findall(r'aria-label="([^"]+)"', found[0]))
    assert html.count("class=\"zr-tabbar\"") == 1 and html.count("<header class=\"zr-top") == 1, page
    for gone in ('bottom-nav', 'class="app-header"', 'class="fieldbar"'):
        assert gone not in html, f'{page}: old navigation ({gone})'
for _, _, items in nav.GROUPS:
    for href, *_ in items:
        path, _, _ = href.partition('#')
        linked.add(path + 'index.html' if not path or path.endswith('/') else path)
missing_pages = {path for path in linked if not (ROOT / path).exists()}
assert not missing_pages, missing_pages

labels = {label.replace('&amp;', '&') for label in labels} - {'ZR:Reference'}
curated = {}
for path in (ROOT / 'data/ui_i18n/curated').glob('*.json'):
    data = json.loads(path.read_text(encoding='utf-8'))
    curated.update(dict.fromkeys(data.get('same', [])))
    curated.update(data['rows'])
for language in ('fr', 'ru', 'tr', 'pl', 'es', 'pt', 'de', 'ko', 'zh', 'th'):
    entries = json.loads((ROOT / f'data/i18n_field/{language}.json').read_text(encoding='utf-8'))
    # A number in a label is looked up as a placeholder, so "Season 2" is stored as "Season {0}".
    missing = sorted(label for label in labels if label not in curated and label not in entries
                     and re.sub(r'\d+', '{0}', label) not in entries)
    assert not missing, f'{language}: menu labels without a translation: {missing}'

precache = (ROOT / 'sw.js').read_text(encoding='utf-8')
for _, _, items in nav.GROUPS:
    for item in items:
        assert f'"./{item[2]}"' in precache, f'sw.js: menu picture {item[2]} is not cached for offline use'
print(f'Navigation checks passed: {len(list(nav.pages()))} pages, {len(labels)} labels in 10 languages.')
