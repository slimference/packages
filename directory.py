"""Generate simple, relative directory links for static hosts without autoindex."""

from html import escape
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).parent / "docs"
PAGE = """<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Index of {path} · Slimference</title>
<style>
:root {{ color-scheme:light dark; font:15px/1.6 ui-monospace,monospace }}
body {{ max-width:60rem; margin:4vh auto; padding:0 5vw }}
h1 {{ font-size:1.2rem; overflow-wrap:anywhere }}
table {{ border-collapse:collapse; width:100% }}
th,td {{ text-align:left; padding:.42rem 0; border-bottom:1px solid #8885 }}
th:last-child,td:last-child {{ text-align:right; white-space:nowrap; padding-left:1em }}
a {{ overflow-wrap:anywhere; text-underline-offset:.18em }}
</style>
<h1>Index of {path}</h1>
<table>
<thead><tr><th>Name</th><th>Size</th></tr></thead>
<tbody>
{rows}
</tbody>
</table>
</html>
"""


def row(name: str, size: str = "—") -> str:
    return f'<tr><td><a href="{quote(name)}">{escape(name)}</a></td><td>{size}</td></tr>'


def listing(directory: Path) -> None:
    children = sorted(directory.iterdir(), key=lambda p: (not p.is_dir(), p.name))
    rows = [] if directory == ROOT else [row("../")]
    for child in children:
        if child.name.startswith(".") or child.name in {"index.html", "CNAME"}:
            continue
        if child.is_symlink():
            raise ValueError(f"refusing linked content at {child}")
        if child.is_dir():
            listing(child)
            rows.append(row(child.name + "/"))
        else:
            size = child.stat().st_size
            label = f"{size / 1048576:.2f} MiB" if size >= 1048576 else f"{size:,} B"
            rows.append(row(child.name, label))
    path = "/" + "".join(part + "/" for part in directory.relative_to(ROOT).parts)
    page = PAGE.format(path=escape(path), rows="\n".join(rows))
    target = directory / "index.html"
    if target.is_symlink():
        raise ValueError(f"refusing linked page at {target}")
    target.write_text(page, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    listing(ROOT)
