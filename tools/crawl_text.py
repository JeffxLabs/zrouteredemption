#!/usr/bin/env python3
"""List the English text every page shows, for the translation dictionaries.

Usage (serve the repository first, for example with python3 -m http.server 8765):
  uv run --with playwright python tools/crawl_text.py http://127.0.0.1:8765/ [--chromium PATH]

Opens each page, tries its tabs, buttons and selects, and writes data/ui_i18n/site_text.json: page -> phrases with
numbers replaced by {0}, {1}, …. tools/build_field_i18n.py keeps the translations these phrases need, and MISSING=<dir>
lists the ones still in English. tools/check_translations.mjs checks the hand-written ones.
"""
import argparse
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/ui_i18n/site_text.json'
SCRIPT = (ROOT / 'tools/crawl_text.js').read_text()
NUMBER = re.compile(r'<\d+/>|\d+(?:[.,:]\d+)*')
HASHES = {'cosmetics/index.html': ['', '#frame', '#plate', '#bubble', '#hq', '#emote', '#outfit']}


def template(text):
    count = -1

    def swap(match):
        nonlocal count
        if match[0][0] == '<':
            return match[0]
        count += 1
        return f'{{{count}}}'
    return NUMBER.sub(swap, text)


def pages():
    skip = {'node_modules', '.git', 'docs'}
    return sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob('*.html') if not skip & set(p.relative_to(ROOT).parts))


def squash(value):
    return ' '.join(str(value).split())


def crawl(base, page, chromium, lang='en'):
    found = set()
    with sync_playwright() as play:
        browser = play.chromium.launch(executable_path=chromium)
        context = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', service_workers='block')
        context.add_init_script(f"localStorage.setItem('zroute-lang', '{lang}'); window.ZR_MISSED = new Set();")
        context.add_init_script(SCRIPT)
        for part in HASHES.get(page, ['']):
            tab = context.new_page()
            tab.on('dialog', lambda d: d.dismiss())
            tab.goto(base + page + part, wait_until='load')
            tab.wait_for_timeout(700)
            late, text = tab.evaluate('window.__exercise(14000)')
            found.update(text if lang == 'en' else tab.evaluate('[...window.ZR_MISSED]'))
            tab.close()
            if late:
                print(f'{page}{part}: ran out of time, some options were not tried')
        browser.close()
    return page, found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base')
    parser.add_argument('--chromium')
    parser.add_argument('--raw', type=Path, help='also write every phrase with its numbers')
    parser.add_argument('--lang', help='instead, print what stays English in this language (zh, ja, ko, th or ru)')
    args = parser.parse_args()
    lang = args.lang or 'en'
    with ThreadPoolExecutor(5) as pool:
        result = dict(pool.map(lambda page: crawl(args.base, page, args.chromium, lang), pages()))
    if lang != 'en':
        english = {p: sorted({template(t) for t in text if re.search('[A-Za-z]{2}', t) and not re.search('[\u0400-\u04ff\u0e00-\u9fff\uac00-\ud7af]', t)}) for p, text in result.items()}
        print(json.dumps(english, ensure_ascii=False, indent=0))
        return
    # These texts load in the reader's language, so the dictionaries do not need them.
    own = ' '.join(squash(v) for name in ('live_guide_text', 'cosmetics_text') for v in json.loads((ROOT / f'data/{name}/en.json').read_text()).values())
    seen, out = set(), {}
    for page in sorted(result):
        keys = {template(t) for t in result[page] if len(t) < 13 or t not in own} - seen
        seen |= keys
        out[page] = sorted(keys)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=0) + '\n')
    if args.raw:
        args.raw.write_text(json.dumps(sorted(set().union(*result.values())), ensure_ascii=False))
    print({page: len(text) for page, text in result.items()}, len(seen), 'phrases')


if __name__ == '__main__':
    main()
