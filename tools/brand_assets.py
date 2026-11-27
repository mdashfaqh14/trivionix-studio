"""Regenerate the name-based brand images for a new client.

Creates / overwrites:
  public/favicon.ico                         browser tab icon (logo mark on brand blue)
  public/og-cover.webp                       1200x630 social share image (name + tagline)
  src/assets/images/footer/brand-cloud.webp  pixel cloud lettering shown in the footer sky

Usage (from the project root, Python 3.10+ with Pillow installed: `pip install pillow`):
  python tools/brand_assets.py --name "Acme" --tagline "Websites and ads that work."

Fonts: by default uses Windows fonts (Arial Black, Consolas). On macOS/Linux pass
--heavy-font and --mono-font with paths to any bold sans and monospace .ttf files.
After running, the footer already points at brand-cloud.webp, so no code change is needed.
"""
import argparse
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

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


def cloud_lettering(out, word, heavy, W=1400, H=821, S=2, seed=7):
    """Pixel-art cloud letters (transparent), same size as the footer slot."""
    random.seed(seed)
    mask = Image.new('L', (W * S, H * S), 0)
    d = ImageDraw.Draw(mask)
    font = ImageFont.truetype(heavy, 300 * S)
    track = 34 * S
    widths = [d.textlength(ch, font=font) for ch in word]
    total = sum(widths) + track * (len(word) - 1)
    if total > W * S * 0.9:
        k = (W * S * 0.9) / total
        font = ImageFont.truetype(heavy, int(font.size * k))
        track *= k
        widths = [d.textlength(ch, font=font) for ch in word]
        total = sum(widths) + track * (len(word) - 1)
    bbox = d.textbbox((0, 0), word, font=font)
    th = bbox[3] - bbox[1]
    oy = int(H * S * 0.47 - th / 2) - bbox[1]
    x = (W * S - total) / 2
    for ch, w in zip(word, widths):
        d.text((x, oy), ch, font=font, fill=255)
        x += w + track
    mask = mask.filter(ImageFilter.MinFilter(5))
    px = mask.load()
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)

    def puff(cx, cy, r):
        dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(140, 185, 245, 255))
        r2 = r * 0.82
        dr.ellipse((cx - r2 - r * 0.12, cy - r2 - r * 0.2, cx + r2 - r * 0.12, cy + r2 - r * 0.2), fill=(205, 225, 252, 255))
        r3 = r * 0.55
        dr.ellipse((cx - r3 - r * 0.22, cy - r3 - r * 0.35, cx + r3 - r * 0.22, cy + r3 - r * 0.35), fill=(244, 247, 252, 255))

    pts = []
    for _ in range(16000):
        px_, py_ = random.randrange(W * S), random.randrange(H * S)
        if px[px_, py_] > 128:
            pts.append((px_, py_))
    for cx, cy in sorted(pts, key=lambda p: p[1]):
        puff(cx, cy, random.uniform(7, 14) * S)
    for _ in range(40):
        puff(random.uniform(W * S * 0.03, W * S * 0.97), oy + th + bbox[1] + random.uniform(-10, 40) * S, random.uniform(8, 18) * S)
    small = img.resize((W // 6, H // 6), Image.BOX)
    a = small.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    small.putalpha(a)
    small = small.quantize(12, method=Image.Quantize.FASTOCTREE).convert('RGBA')
    small.putalpha(a)
    small.resize((W, H), Image.NEAREST).save(out, quality=92)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--name', required=True, help='Brand name, e.g. "Acme"')
    ap.add_argument('--tagline', default='Websites, AI video and advertising — built around your goals.')
    ap.add_argument('--heavy-font', default='C:/Windows/Fonts/ariblk.ttf')
    ap.add_argument('--mono-font', default='C:/Windows/Fonts/consolab.ttf')
    a = ap.parse_args()
    favicon(ROOT / 'public/favicon.ico')
    og_cover(ROOT / 'public/og-cover.webp', a.name, a.tagline, a.heavy_font, a.mono_font)
    cloud_lettering(ROOT / 'src/assets/images/footer/brand-cloud.webp', a.name.upper(), a.heavy_font)
    print('Updated favicon.ico, og-cover.webp and footer/brand-cloud.webp for', a.name)


if __name__ == '__main__':
    main()
