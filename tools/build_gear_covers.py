#!/usr/bin/env python3
"""Compose the Squad gear and Exclusive weapons banners from hero art already in the repository.

Needs Pillow. Run from the repository root: python3 tools/build_gear_covers.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / 'assets/heroes/ui'
SIZE = (900, 600)


def backdrop(glow):
    base = Image.new('RGBA', SIZE, (15, 26, 34, 255))
    light = Image.new('RGBA', SIZE, (0, 0, 0, 0))
    ImageDraw.Draw(light).ellipse((110, 60, 790, 560), fill=glow)
    base.alpha_composite(light.filter(ImageFilter.GaussianBlur(110)))
    return base


def paste(canvas, image, box):
    x, y, w, h = box
    image = image.convert('RGBA')
    scale = min(w / image.width, h / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left, top = x + (w - image.width) // 2, y + (h - image.height) // 2
    shadow = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 170), (left + 6, top + 12), image.getchannel('A'))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(12)))
    canvas.alpha_composite(image, (left, top))


def squad():
    canvas = backdrop((52, 104, 140, 200))
    cards = ROOT / 'assets/heroes/cards'
    # Three at the back, two in front, like the in-game formation.
    for hero, x in (('50011', 120), ('50006', 340), ('30006', 560)):
        paste(canvas, Image.open(cards / f'{hero}.webp'), (x, 40, 220, 314))
    for hero, x in (('10007', 210), ('50004', 450)):
        paste(canvas, Image.open(cards / f'{hero}.webp'), (x, 220, 240, 342))
    return canvas


def exclusive():
    canvas = backdrop((150, 104, 44, 200))
    for index, hero in enumerate(('30006', '50006', '50011', '10007', '50004', '50012')):
        column, row = index % 2, index // 2
        paste(canvas, Image.open(UI / f'weapon_{hero}.webp'), (120 + column * 340 + (row % 2) * 40, 45 + row * 172, 290, 165))
    return canvas


if __name__ == '__main__':
    for name, image in (('gear-squad', squad()), ('gear-exclusive', exclusive())):
        target = ROOT / f'assets/banners/{name}.webp'
        image.convert('RGB').save(target, 'WEBP', quality=84, method=6)
        print(target.relative_to(ROOT), image.size, target.stat().st_size)
