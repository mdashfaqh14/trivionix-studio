"""Regenerate the name-based brand images for a new client.

Creates / overwrites:
  public/favicon.ico      browser tab icon (logo mark on brand blue)
  public/og-cover.webp    1200x630 social share image (name + tagline)

(The cloud lettering in the footer sky is drawn live from the brand name by
src/components/footer/CloudWordmark.vue, so it needs no image.)

Usage (from the project root, Python 3.10+ with Pillow installed: `pip install pillow`):
  python tools/brand_assets.py --name "Acme" --tagline "Websites and ads that work."

Fonts: by default uses Windows fonts (Arial Black, Consolas). On macOS/Linux pass
--heavy-font and --mono-font with paths to any bold sans and monospace .ttf files.
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BLUE, LIME, WHITE = '#0079E4', '#D7FF3F', '#FFFFFF'
# Logo mark: a pixel "T" made of three blocks on an 11 x 10 grid (third block is the accent).
MARK_BASE = [(0, 0, 3, 3), (4, 0, 3, 10)]
MARK_ACCENT = [(8, 0, 3, 3)]


def draw_mark(d, u, ox, oy, base=WHITE, accent=LIME):
    for cells, col in ((MARK_BASE, base), (MARK_ACCENT, accent)):
        for x, y, w, h in cells:
            d.rectangle([ox + x * u, oy + y * u, ox + (x + w) * u - 1, oy + (y + h) * u - 1], fill=col)


def favicon(out):
    icons = []
    for s in (16, 32, 48, 64):
        im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=max(2, s // 6), fill=BLUE)
        u = max(1, s // 14)
        draw_mark(d, u, (s - 11 * u) // 2, (s - 10 * u) // 2)
        icons.append(im)
    icons[-1].save(out, sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])


def og_cover(out, name, tagline, heavy, mono):
    W, H = 1200, 630
    im = Image.new('RGB', (W, H), BLUE)
    d = ImageDraw.Draw(im)
    for y in range(0, H, 6):
        d.line([(0, y), (W, y)], fill='#0A84EC')
    draw_mark(d, 22, 90, 150)
    size = 112
    while size > 40 and d.textlength(name, font=ImageFont.truetype(heavy, size)) > W - 380 - 60:
        size -= 4
    d.text((380, 150), name, font=ImageFont.truetype(heavy, size), fill=WHITE)
    d.text((386, 300), 'studio', font=ImageFont.truetype(mono, 34), fill=LIME)
    # wrap tagline over max two lines
    f = ImageFont.truetype(mono, 34)
    words, lines, cur = tagline.split(), [], ''
    for w in words:
        test = (cur + ' ' + w).strip()
        if d.textlength(test, font=f) > W - 180 and cur:
            lines.append(cur)
            cur = w
        else:
            cur = test
    lines.append(cur)
    for i, line in enumerate(lines[:2]):
        d.text((90, 440 + i * 48), line, font=f, fill=WHITE)
    im.save(out, quality=90)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--name', required=True, help='Brand name, e.g. "Acme"')
    ap.add_argument('--tagline', default='Websites, AI video and advertising — built around your goals.')
    ap.add_argument('--heavy-font', default='C:/Windows/Fonts/ariblk.ttf')
    ap.add_argument('--mono-font', default='C:/Windows/Fonts/consolab.ttf')
    a = ap.parse_args()
    favicon(ROOT / 'public/favicon.ico')
    og_cover(ROOT / 'public/og-cover.webp', a.name, a.tagline, a.heavy_font, a.mono_font)
    print('Updated favicon.ico and og-cover.webp for', a.name)


if __name__ == '__main__':
    main()
