#!/usr/bin/env python3
"""RoboGuru Labs builder: wraps CSS + engine + app JS into self-contained HTML files."""
import os, re, pathlib

SRC = pathlib.Path(__file__).parent / "src"
OUT = pathlib.Path(__file__).parent

PAGES = {
    "constructa.html":  {"title": "কনস্ট্রাক্টা — রোবোট বিল্ডার | RoboGuru ল্যাব", "js": "constructa.js",  "body": "body-constructa.html", "nav": "constructa"},
    "blocks-sim.html":  {"title": "ব্লক-সিম — প্রোগ্রামিং সিমুলেটর | RoboGuru ল্যাব", "js": "blockssim.js",   "body": "body-blocks.html",     "nav": "blocks"},
    "rocksi.html":      {"title": "রক্সি — রোবোট আর্ম সিমুলেটর | RoboGuru ল্যাব",   "js": "rocksi.js",      "body": "body-rocksi.html",     "nav": "rocksi"},
}

NAV = {
    "constructa": ("constructa.html", "blocks-sim.html", "rocksi.html"),
}

def read(name):
    return (SRC / name).read_text(encoding="utf-8")

def build():
    css = read("style.css")
    engine = read("engine.js")
    for page, cfg in PAGES.items():
        body = read(cfg["body"])
        appjs = read(cfg["js"])
        html = f"""<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{cfg['title']}</title>
<style>
{css}
</style>
</head>
<body>
{body}
<script>
{engine}
</script>
<script>
{appjs}
</script>
</body>
</html>
"""
        (OUT / page).write_text(html, encoding="utf-8")
        print(f"built {page}  ({len(html)//1024} KB)")

    # index hub: inline css + tiny js
    idx = read("index-body.html")
    js = read("index.js")
    html = f"""<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>RoboGuru ল্যাব — ইন্টারঅ্যাক্টিভ রোবোটিক্স</title>
<style>
{css}
</style>
</head>
<body>
{idx}
<script>
{js}
</script>
</body>
</html>
"""
    (OUT / "index.html").write_text(html, encoding="utf-8")
    print(f"built index.html  ({len(html)//1024} KB)")

    # syntax check files (engine + apps concatenated for node --check)
    checks = [("engine.js", engine)] + [(cfg["js"], read(cfg["js"])) for cfg in PAGES.values()] + [("index.js", js)]
    for name, code in checks:
        (OUT / ("_check_" + name)).write_text(code, encoding="utf-8")
    print("wrote _check_* files for node --check")

if __name__ == "__main__":
    build()
