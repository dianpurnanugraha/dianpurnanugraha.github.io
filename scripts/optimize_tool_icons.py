#!/usr/bin/env python3
"""Create 2x display-size WebP derivatives for portfolio tool icons.

Original assets in assets/icon/ are never modified. Optimized copies are written
to assets/icon/optimized/ and only tool-ico-img references in index.html change.
"""
from pathlib import Path
from PIL import Image
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "icon"
DEST = SOURCE / "optimized"
HTML = ROOT / "index.html"
SIZE = (140, 140)
QUALITY = 88

DEST.mkdir(parents=True, exist_ok=True)
converted = []
for src in sorted(SOURCE.glob("*.webp")):
    with Image.open(src) as image:
        image = image.convert("RGBA")
        image.thumbnail(SIZE, Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", SIZE, (0, 0, 0, 0))
        canvas.alpha_composite(image, ((SIZE[0] - image.width) // 2, (SIZE[1] - image.height) // 2))
        out = DEST / src.name
        canvas.save(out, "WEBP", quality=QUALITY, method=6)
    converted.append((src.name, src.stat().st_size, out.stat().st_size))

html = HTML.read_text(encoding="utf-8")
pattern = re.compile(r'(<img\s+class="tool-ico-img"\s+src=")assets/icon/([^"/]+\.webp)(")')
html, count = pattern.subn(r'\1assets/icon/optimized/\2\3', html)
if count == 0:
    count = len(re.findall(r'src="assets/icon/optimized/[^"]+\.webp"', html))
if count != len(converted):
    raise SystemExit(f"Safety check failed: optimized {len(converted)} files but matched {count} HTML references.")
HTML.write_text(html, encoding="utf-8")
print(f"Optimized {len(converted)} icons; updated {count} HTML references.")
for name, before, after in converted:
    print(f"{name}: {before} -> {after} bytes")
