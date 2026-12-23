#!/usr/bin/env python3
"""Write the shared site navigation into every page. The menu is defined here and nowhere else.

    python3 tools/build_nav.py          # rewrite the pages
    python3 tools/build_nav.py --check  # fail when a page is out of date

Each page holds two generated blocks: <!--zr-nav--> (top bar, section strip and menus) and
<!--zr-tabs--> (bottom bar below 900px). assets/site-shell.mjs adds search and the profile
to the top bar; assets/site-shell.css styles everything.
"""
import html
import posixpath
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

GROUPS = [
    ('growth', 'Growth', [
        ('base/', 'Base planner', 'assets/buildings/1001.webp'),
        ('base/#producer-roi', 'Producer ROI', 'assets/ui/metal.webp'),
        ('research/', 'Research', 'assets/ui/research_data.webp'),
        ('hero-exp/', 'Hero EXP', 'assets/ui/hero_exp.webp'),
        ('fighter/', 'Sky Fighter', 'assets/fighter/UVA_icon_skin_01.webp'),
        ('troops/', 'Troops & VIP', 'assets/troops/T10.webp'),
        ('survivors/', 'Survivors', 'assets/survivors/Pic_WorkerHalf_01.webp'),
    ]),
    ('heroes', 'Heroes', [
        ('heroes/', 'Heroes', 'assets/heroes/cards/50009.webp'),
        ('gear/', 'Gear planner', 'assets/gear/100501.webp'),
        ('gear/squad.html', 'Squad gear', 'assets/gear/100301.webp'),
        ('gear/exclusive.html', 'Exclusive weapons', 'assets/heroes/ui/weapon_30006.webp'),
        ('cosmetics/', 'Skins and cosmetics', 'assets/cosmetics/base/base_11004.webp'),
    ]),
    ('war', 'War', [
        ('svs/', 'SvS events', 'assets/svs/volcano-explosion.webp'),
        ('world/', 'World & Capitol', 'assets/world/city-warfare.webp'),
        ('alliance/', 'VS Duel & Alliance', 'assets/ui/duel.webp'),
        ('pve/', 'PvE & rallies', 'assets/pve/Pic_zombie_01.webp'),
        ('events/', 'Events & shops', 'assets/events/black-market-key.webp'),
    ]),
    ('more', 'More', [
        ('updates/', 'What’s new', 'assets/ui/power.webp'),
        ('season-2/', 'Season 2', 'assets/season-2/titanium.webp'),
        ('season-1/', 'Season 1', 'assets/season-1/icons/class-shared.webp'),
        ('season-1/skills/', 'Season 1 class skills', 'assets/season-1/icons/class-exp.webp'),
        ('codex/', 'Codex', 'assets/ui/skill_book.webp'),
        ('sync/', 'Account sync', 'assets/ui/exp_chest.webp'),
    ]),
]

# Pages whose own content column is 1440px wide; the rest use 1120px.
WIDE = {'base/', 'heroes/', 'hero-exp/', 'research/', 'fighter/'}

LINE = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{}</svg>')
TAB_ICONS = {
    'home': LINE.format('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    'growth': LINE.format('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    'heroes': LINE.format('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z"/>'),
    'war': LINE.format('<path d="M14.5 17.5 4 7V4h3l10.5 10.5M13 19l6-6M16 16l4 4M9.5 17.5 20 7V4h-3L13.5 7.5M5 13l6 6M8 16l-4 4"/>'),
    'more': LINE.format('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/>'
                        '<rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>'),
}
CARET = ('<svg class="zr-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '
         'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>')

LANGUAGE_GLOBE = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'
                  '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>')


def pages():
    """(path, key): key is how GROUPS names the page, '' for the home page."""
    for path in sorted(ROOT.rglob('*.html')):
        rel = path.relative_to(ROOT)
        if rel.parts[0] in ('docs', 'node_modules', '.git', 'tools'):
            continue
        key = rel.as_posix()
        yield path, key[:-len('index.html')] if key.endswith('index.html') else key


def relative(target, key):
    """Link from page `key` to site path `target` (which may carry a #fragment)."""
    path, _, fragment = target.partition('#')
    here = posixpath.dirname(key) or '.'
    link = posixpath.relpath(path or '.', here)
    if path.endswith('/') or not path:
        link = './' if link == '.' else link + '/'
    elif link == 'index.html':
        link = './'
    return f'{link}#{fragment}' if fragment else link


def group_of(key):
    return next((g for g, _, items in GROUPS if any(url == key for url, _, _ in items)), None)


def esc(text):
    return html.escape(text, quote=False)


def links(items, key, images):
    out = []
    for url, label, icon in items:
        current = ' aria-current="page"' if url == key else ''
        image = f'<img src="{relative(icon, key)}" alt="" width="30" height="30" loading="lazy">' if images else ''
        out.append(f'<a href="{relative(url, key)}"{current}>{image}<span>{esc(label)}</span></a>')
    return ''.join(out)


def nav_block(key, language):
    group = group_of(key)
    home = relative('', key)
    here = ' aria-current="page"' if key == '' else ''
    buttons = ''.join(
        f'<button type="button" class="zr-group" popovertarget="zr-menu-{g}" data-zr-group="{g}"'
        f'{" data-current" if g == group else ""}><span>{esc(label)}</span>{CARET}</button>'
        for g, label, _ in GROUPS)
    wide = ' zr-wide' if key in WIDE else ''
    out = [
        f'<header class="zr-top{wide}"><div class="zr-top-in">'
        f'<a class="brand" href="{home}"{here}><img src="{relative("assets/ui/chips.webp", key)}" alt="" width="24" height="24">'
        f'<span data-no-i18n>ZR:Reference</span></a>'
        f'<nav class="zr-groups" aria-label="Site">{buttons}</nav>'
        f'<div class="zr-end">{language}<button class="icon-btn" id="theme-toggle" type="button" aria-label="Switch theme"></button></div>'
        f'</div></header>'
    ]
    if group:
        items = next(items for g, _, items in GROUPS if g == group)
        out.append(f'<nav class="zr-subnav{wide}" aria-label="Section">{links([item for item in items if '#' not in item[0]], key, False)}</nav>')
    for g, label, items in GROUPS:
        out.append(f'<div class="zr-menu" id="zr-menu-{g}" popover><p class="zr-menu-title">{esc(label)}</p>{links(items, key, True)}</div>')
    return '\n'.join(out)


def tabs_block(key):
    group = group_of(key)
    here = ' aria-current="page"' if key == '' else ''
    out = [f'<a href="{relative("", key)}"{here}>{TAB_ICONS["home"]}<span>Home</span></a>']
    for g, label, _ in GROUPS:
        current = ' data-current' if g == group else ''
        out.append(f'<button type="button" popovertarget="zr-menu-{g}" data-zr-group="{g}"{current}>{TAB_ICONS[g]}<span>{esc(label)}</span></button>')
    return f'<nav class="zr-tabbar" aria-label="Site">{"".join(out)}</nav>'


NAV = re.compile(r'<!--zr-nav-->.*?<!--/zr-nav-->', re.S)
TABS = re.compile(r'<!--zr-tabs-->.*?<!--/zr-tabs-->', re.S)
OLD_HEADER = re.compile(r'<header class="(?:app-header|fieldbar)".*?</header>', re.S)
OLD_TABS = re.compile(r'[ \t]*<nav class="bottom-nav".*?</nav>\s*?\n', re.S)
LANGUAGE = re.compile(r'<label class="language-control">.*?</label>', re.S)


def language_control(current):
    """The page's own language select, if it has one; its options and attributes differ by page."""
    found = LANGUAGE.search(current)
    if not found:
        return ''
    control = re.sub(r'<svg\b.*?</svg>', '', found[0], flags=re.S)
    control = re.sub(r'>\s+<', '><', control)
    return control.replace('<label class="language-control">', f'<label class="language-control">{LANGUAGE_GLOBE}', 1)


def render(text, key):
    old = NAV.search(text) or OLD_HEADER.search(text)
    if not old:
        raise SystemExit(f'{key or "index"}: no header to replace')
    top = f'<!--zr-nav-->\n{nav_block(key, language_control(old[0]))}\n<!--/zr-nav-->'
    text = text[:old.start()] + top + text[old.end():]
    bottom = f'<!--zr-tabs-->\n{tabs_block(key)}\n<!--/zr-tabs-->'
    if TABS.search(text):
        return TABS.sub(lambda _: bottom, text, count=1)
    text = OLD_TABS.sub('', text)
    end = text.rindex('</body>')
    return f'{text[:end]}{bottom}\n{text[end:]}'


def main():
    check = '--check' in sys.argv
    stale = []
    for path, key in pages():
        before = path.read_text(encoding='utf-8')
        after = render(before, key)
        if before != after:
            stale.append(key or 'index')
            if not check:
                path.write_text(after, encoding='utf-8')
    if check and stale:
        raise SystemExit(f'Navigation is out of date in: {", ".join(stale)}. Run python3 tools/build_nav.py')
    print(f'Navigation: {"checked" if check else f"{len(stale)} pages rewritten,"} {sum(1 for _ in pages())} pages')


if __name__ == '__main__':
    main()
