"""Copy the public website into dist/ for Cloudflare Pages (the same files Firebase publishes).

    python tools/make_pages.py      # after editing index.html
    python tools/build_site.py
    npx wrangler pages deploy dist --project-name shoppad --branch main
"""
import fnmatch
import json
import shutil
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
DIST = SITE / "dist"
# Reuse the Firebase ignore list so both hosts publish exactly the same files.
IGNORE = json.loads((SITE / "firebase.json").read_text(encoding="utf-8"))["hosting"]["ignore"]
IGNORE = [p for p in IGNORE if p != "_headers"] + ["dist/**", "*.mjs", "package*.json", "functions/**"]


def ignored(rel):
    parts = rel.split("/")
    if any(part.startswith(".") for part in parts):
        return True
    return any(fnmatch.fnmatch(rel, pattern) or fnmatch.fnmatch(rel, pattern.replace("**/", ""))
               or (pattern.endswith("/**") and rel.startswith(pattern[:-3] + "/")) for pattern in IGNORE)


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    count = size = 0
    for path in sorted(SITE.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(SITE).as_posix()
        if rel.startswith("dist/") or ignored(rel):
            continue
        target = DIST / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, target)
        count += 1
        size += path.stat().st_size
        if path.stat().st_size > 25 * 1024 * 1024:
            raise SystemExit(f"{rel} is over Cloudflare Pages' 25 MiB file limit")
    print(f"dist/: {count} files, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
