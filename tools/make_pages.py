"""Build the separate pages (about, solutions, features, demo, contact) from index.html.

index.html is the only page you edit. Every page gets the whole site and its own URL,
title and canonical link, and opens at its own section, so visitors can keep scrolling
into the other pages. Run this script after changing index.html:

    python tools/make_pages.py
"""
import io
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent

# page file -> (section ids it shows, English title, Arabic title)
PAGES = {
    "about":     (["about", "team"], "About ShopPad | Team, mission and vision"),
    "solutions": (["solutions"], "ShopPad solutions | Point of sale for small retailers"),
    "features":  (["features", "screens", "why-shoppad"], "ShopPad features | Real tools for small shops"),
    "demo":      (["demo", "try"], "ShopPad demo | Watch the video and try the app"),
    "contact":   (["contact"], "Contact ShopPad"),
}
# where each in-page anchor lives once the site has separate pages
HOME_OF = {"home": "index", "about": "about", "team": "about", "solutions": "solutions",
           "features": "features", "screens": "features", "why-shoppad": "features",
           "demo": "demo", "try": "demo", "contact": "contact"}


def section(html, sid):
    m = re.search(rf'      <section[^>]*\bid="{re.escape(sid)}"', html)
    if not m:
        raise SystemExit(f"section #{sid} not found in index.html")
    end = html.index("      </section>\n", m.start()) + len("      </section>\n")
    return html[m.start():end]


def link_pages(fragment, here):
    """Point #anchors at the page that holds them (kept in-page when it is this page)."""
    def fix(m):
        anchor = m.group(1)
        page = HOME_OF.get(anchor)
        if page is None or page == here:
            return m.group(0)
        target = f"{page}.html" if anchor in ("home", page) else f"{page}.html#{anchor}"
        return f'href="{target}"'
    return re.sub(r'href="#([\w-]+)"', fix, fragment)


def main():
    index = io.open(SITE / "index.html", encoding="utf-8").read()
    head_end = index.index("<main id=\"main\">")
    head, rest = index[:head_end], index[head_end:]
    footer = rest[rest.index("    <footer"):]

    # Menu and footer in index.html also point at the pages, so every page has its own URL.
    nav_start, nav_end = head.index('<header class="site-header">'), head.index("</header>")
    new_head = head[:nav_start] + link_pages(head[nav_start:nav_end], "index") + head[nav_end:]
    new_footer = link_pages(footer, "index")
    io.open(SITE / "index.html", "w", encoding="utf-8", newline="\n").write(
        new_head + rest[: rest.index("    <footer")] + new_footer)

    index = io.open(SITE / "index.html", encoding="utf-8").read()
    head = index[: index.index("<main id=\"main\">")]
    footer = index[index.index("    <footer"):]
    # Every page carries the whole site and opens at its own section, so visitors can keep
    # scrolling up or down into the other pages. script.js keeps the URL and menu in step.
    main = index[index.index("<main id=\"main\">") + len("<main id=\"main\">\n"): index.index("    </main>")]
    for page, (ids, title) in PAGES.items():
        for sid in ids:
            section(index, sid)  # fail loudly if a section was renamed
        body = main
        page_head = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", head, count=1)
        page_head = page_head.replace("<body>", f'<body class="page-{page}" data-start="{ids[0]}">', 1)
        page_head = page_head.replace('href="https://shoppad.store/"', f'href="https://shoppad.store/{page}"')
        page_head = page_head.replace('content="https://shoppad.store/"', f'content="https://shoppad.store/{page}"')
        page_head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + title, page_head, count=1)
        html = (link_pages(page_head, page) + '<main id="main">\n' + body
                + "    </main>\n\n" + link_pages(footer, page))
        io.open(SITE / f"{page}.html", "w", encoding="utf-8", newline="\n").write(html)
        print(f"{page}.html: opens at #{ids[0]}")


if __name__ == "__main__":
    main()
