#!/usr/bin/env python3
"""Validate or regenerate the public root sitemap without touching HTML files.

Only top-level HTML pages with a matching same-domain canonical are included.
Last-modified dates are preserved from the existing sitemap unless content
history is verified separately. New pages omit lastmod to avoid invented dates.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET
from urllib.parse import urlparse

BASE = "https://dianpurnanugraha.my.id/"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)


def eligible_pages(root: Path) -> list[tuple[str, Path]]:
    result = []
    for page in sorted(root.glob("*.html")):
        html = page.read_text(encoding="utf-8")
        if re.search(r'<meta\\s+[^>]*name=["\\\']robots["\\\'][^>]*content=["\\\'][^"\\\']*noindex', html, re.I):
            continue
        expected = BASE if page.name == "index.html" else BASE + page.name
        tags = re.findall(r"<link\\b[^>]*>", html, re.I)
        canonical = None
        for tag in tags:
            rel = re.search(r'\\brel\\s*=\\s*["\\\']([^"\\\']+)["\\\']', tag, re.I)
            href = re.search(r'\\bhref\\s*=\\s*["\\\']([^"\\\']+)["\\\']', tag, re.I)
            if rel and href and "canonical" in rel.group(1).lower().split():
                canonical = href.group(1)
                break
        if canonical != expected:
            print(f"SKIP {page.name}: canonical {canonical!r} != {expected!r}", file=sys.stderr)
            continue
        result.append((expected, page))
    return result


def render(root: Path) -> str:
    sitemap = root / "sitemap.xml"
    old = ET.parse(sitemap)
    existing = {}
    for el in old.getroot().findall(f"{{{NS}}}url"):
        loc = el.findtext(f"{{{NS}}}loc")
        if loc:
            existing[loc] = {
                child.tag.rsplit("}", 1)[-1]: child.text
                for child in el if child.tag.rsplit("}", 1)[-1] != "loc"
            }
    parent = ET.Element(f"{{{NS}}}urlset")
    for loc, _ in eligible_pages(root):
        entry = ET.SubElement(parent, f"{{{NS}}}url")
        ET.SubElement(entry, f"{{{NS}}}loc").text = loc
        # Dates for existing entries are maintained, never automatically
        # fabricated from deployment or file-system timestamps.
        if existing.get(loc, {}).get("lastmod"):
            ET.SubElement(entry, f"{{{NS}}}lastmod").text = existing[loc]["lastmod"]
    ET.indent(parent, space="  ")
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(parent, encoding="unicode") + "\n"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Read only; verify URL membership, not formatting")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    generated = render(root)
    existing = (root / "sitemap.xml").read_text(encoding="utf-8")
    def urls(xml: str) -> set[str]:
        tree = ET.fromstring(xml)
        return {el.text for el in tree.findall(f"{{{NS}}}url/{{{NS}}}loc") if el.text}
    found, expected = urls(existing), urls(generated)
    if args.check:
        if found != expected:
            print("Sitemap mismatch. Missing:", sorted(expected - found),
                  "Extra:", sorted(found - expected), file=sys.stderr)
            return 1
        print(f"PASS: {len(found)} canonical public URLs; no files modified.")
        return 0
    (root / "sitemap.xml").write_text(generated, encoding="utf-8")
    print(f"Generated sitemap.xml with {len(expected)} canonical public URLs.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
