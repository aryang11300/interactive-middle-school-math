"""Makes one QR code per chapter, ready to print in a book or on a poster.

    pip install segno
    python tools/make_qr.py https://your-site.example/

Without an address it uses siteUrl from js/config.js.
"""
import pathlib
import re
import sys

import segno

root = pathlib.Path(__file__).resolve().parent.parent
site = sys.argv[1] if len(sys.argv) > 1 else re.search(r"siteUrl: '([^']+)'", (root / "js/config.js").read_text(encoding="utf-8")).group(1)
site = site.rstrip("/") + "/"
index = (root / "js/chapters/index.js").read_text(encoding="utf-8")
pages = {"home": site} | {c: f"{site}#/chapter/{c}" for c in re.findall(r"from './(\w+)\.js'", index)}
for name, url in pages.items():
    segno.make(url, error="m").save(str(root / "qr" / f"{name}.svg"), scale=8, border=4)
    print(f"qr/{name}.svg  {url}")
