#!/usr/bin/env python3
"""Build trailo-single-file.html from the source files.

Inlines styles.css and data.js / logic.js / i18n.js / app.js into
index.html so the whole app is one file that opens with a double-click
and works offline (file://). No network, no build tools, no deps.

Usage: python3 build-single-file.py   (run from the trailo folder)
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

SCRIPTS = ["data.js", "logic.js", "i18n.js", "app.js"]


def main():
    html = (HERE / "index.html").read_text(encoding="utf-8")
    css = (HERE / "styles.css").read_text(encoding="utf-8")
    assert "</style>" not in css, "styles.css contains </style>"

    link = '<link rel="stylesheet" href="styles.css">'
    assert link in html, "stylesheet link not found in index.html"
    html = html.replace(link, "<style>\n" + css + "\n</style>", 1)

    for name in SCRIPTS:
        js = (HERE / name).read_text(encoding="utf-8")
        assert "</script>" not in js, name + " contains </script>"
        tag = '<script src="%s"></script>' % name
        assert tag in html, "script tag not found in index.html: " + tag
        html = html.replace(tag, "<script>\n" + js + "\n</script>", 1)

    # Nothing external may remain: no src=/href= pointing outside the file.
    leftover = re.findall(r'(?:src|href)="([^"]+)"', html)
    assert not leftover, "external references left: %s" % leftover

    out = HERE / "trailo-single-file.html"
    out.write_text(html, encoding="utf-8")
    print("wrote %s (%d bytes, %d script blocks)" % (out.name, out.stat().st_size, len(SCRIPTS)))


if __name__ == "__main__":
    sys.exit(main())
