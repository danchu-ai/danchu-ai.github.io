#!/usr/bin/env python3
"""page.json의 제목·설명·주소를 index.html 공유 미리보기에 찍는다. 본문은 브라우저가 page.json을 읽는다."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def abs_url(base, path):
    if not path:
        return base
    if path.startswith("http://") or path.startswith("https://"):
        return path
    return base.rstrip("/") + "/" + path.lstrip("/")


def main():
    page = json.loads((ROOT / "page.json").read_text(encoding="utf-8"))
    seo = page.get("seo") or {}
    base = page.get("url") or ""
    title = seo.get("title") or "단추"
    desc = seo.get("description") or ""
    image = abs_url(base, seo.get("image") or "assets/og.jpg")
    html_path = ROOT / "index.html"
    html = html_path.read_text(encoding="utf-8")

    def repl_tag(html, pattern, value):
        return re.sub(pattern, value, html, count=1)

    html = repl_tag(html, r"<title>.*?</title>", f"<title>{title}</title>")
    html = repl_tag(html, r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">')
    html = repl_tag(html, r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{base}">')
    html = repl_tag(html, r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{title}">')
    html = repl_tag(html, r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{desc}">')
    html = repl_tag(html, r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{base}">')
    html = repl_tag(html, r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{image}">')
    html = repl_tag(html, r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{title}">')
    html = repl_tag(html, r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{desc}">')
    html = repl_tag(html, r'<meta name="twitter:image" content="[^"]*">', f'<meta name="twitter:image" content="{image}">')
    html_path.write_text(html, encoding="utf-8")
    print("stamped", title)


if __name__ == "__main__":
    main()
