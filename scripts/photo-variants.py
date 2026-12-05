#!/usr/bin/env python3
"""Smaller copies of the site's photos, so phones do not download desktop-sized images.

Run after `npm run build` whenever photos are added or replaced:

    python3 scripts/photo-variants.py

It reads the built pages in _site, finds every <img> from /assets/img/photos/ that has no srcset,
writes 480, 800 and 1200 px wide copies (only widths smaller than the original) to
src/assets/img/photos/w/, and records them in lib/photo-variants.json. The Eleventy transform in
eleventy.config.js then adds srcset and sizes to those <img> tags. A photo without copies is left as it is.
Then run `node scripts/photo-sizes.mjs` so photos cropped wider than the screen on phones ask for a larger copy.
Needs Pillow (pip install pillow).
"""
import glob, json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS = os.path.join(ROOT, "src/assets/img/photos")
OUT = os.path.join(PHOTOS, "w")
MANIFEST = os.path.join(ROOT, "lib/photo-variants.json")
WIDTHS = [480, 800, 1200]
QUALITY = 80

if not os.path.isdir(os.path.join(ROOT, "_site")):
    sys.exit("Build the site first (npm run build).")

img_re = re.compile(r"<img\b[^>]*>", re.I)
src_re = re.compile(r'\ssrc="/assets/img/photos/([^"/?#]+\.(?:webp|jpe?g|png))"', re.I)
wanted = set()
for page in glob.glob(os.path.join(ROOT, "_site/**/*.html"), recursive=True):
    for tag in img_re.findall(open(page, encoding="utf8").read()):
        if "srcset=" in tag:
            continue
        m = src_re.search(tag)
        if m:
            wanted.add(m.group(1))

os.makedirs(OUT, exist_ok=True)
previous = json.load(open(MANIFEST, encoding="utf8")) if os.path.exists(MANIFEST) else {}
manifest = {}
for name in sorted(wanted):
    path = os.path.join(PHOTOS, name)
    if not os.path.exists(path):
        continue
    im = Image.open(path)
    w, h = im.size
    stem = os.path.splitext(name)[0]
    made = []
    for tw in WIDTHS:
        if tw >= w - 100:
            continue
        dst = os.path.join(OUT, f"{stem}-{tw}.webp")
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(path):
            small = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB").resize((tw, round(h * tw / w)), Image.LANCZOS)
            small.save(dst, "WEBP", quality=QUALITY, method=6)
        made.append(tw)
    if made:
        manifest[name] = {"width": w, "variants": made}
        for k in ("phoneVw", "pages"):   # measured by scripts/photo-sizes.mjs
            if k in previous.get(name, {}):
                manifest[name][k] = previous[name][k]

with open(MANIFEST, "w", encoding="utf8") as f:
    json.dump(manifest, f, indent=1, sort_keys=True)
    f.write("\n")
before = sum(os.path.getsize(os.path.join(PHOTOS, n)) for n in manifest)
phone = lambda v: 800 if 800 in v["variants"] else v["variants"][-1]   # the copy a typical phone picks
after = sum(os.path.getsize(os.path.join(OUT, f"{os.path.splitext(n)[0]}-{phone(v)}.webp")) for n, v in manifest.items())
print(f"{len(manifest)} photos with smaller copies in src/assets/img/photos/w/ (manifest: lib/photo-variants.json)")
print(f"Phone-sized copies total {after // 1024} KB against {before // 1024} KB for the originals")
