"""Export the built Material collection page as one reviewable HTML file."""

import base64
import html
import mimetypes
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

SITE = Path("_site").resolve()
OUTPUT = Path(".preview/Material-collection-preview.html")
ORIGIN = "https://daichik0101.github.io"


def local_file(url, base=SITE):
    parsed = urlsplit(html.unescape(url))
    if parsed.scheme or parsed.netloc or not parsed.path:
        return None
    path = (SITE / unquote(parsed.path).lstrip("/")) if parsed.path.startswith("/") else (base / unquote(parsed.path))
    path = path.resolve()
    if not path.is_relative_to(SITE):
        raise ValueError(f"Resource outside generated site: {url}")
    if not path.is_file():
        raise FileNotFoundError(f"Missing preview resource: {path}")
    return path


def data_uri(path):
    mime = mimetypes.guess_type(str(path))[0] or "application/octet-stream"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def inline_css(path):
    css = path.read_text()

    def replace_url(match):
        url = match[1].strip().strip("'\"")
        if url.startswith("#"):
            return match[0]
        resource = local_file(url, path.parent)
        return f'url("{data_uri(resource)}")' if resource else match[0]

    return re.sub(r"url\(([^)]+)\)", replace_url, css)


page = (SITE / "materials/index.html").read_text()
assert 'class="dk-material-grid"' in page
assert page.count('class="dk-material"') == 3
assert "/cv/" in page and "/materials/" in page
page = re.sub(r"<script\b[^>]*>[\s\S]*?</script\s*>", "", page, flags=re.I)


def replace_link(match):
    tag = match[0]
    href = re.search(r'\bhref="([^"]+)"', tag)
    if not href:
        return tag
    parsed = urlsplit(html.unescape(href[1]))
    if parsed.scheme or parsed.netloc:
        return tag
    if 'rel="stylesheet"' in tag:
        return "<style>" + inline_css(local_file(href[1])) + "</style>"
    if 'rel="icon"' in tag:
        return tag.replace(href[1], data_uri(local_file(href[1])))
    return tag


page = re.sub(r"<link\b[^>]*>", replace_link, page, flags=re.I)


def replace_src(match):
    resource = local_file(match[2])
    return f'{match[1]}="{data_uri(resource)}"' if resource else match[0]


page = re.sub(r'\b(src|poster)="([^"]+)"', replace_src, page)


def replace_srcset(match):
    entries = []
    for item in html.unescape(match[1]).split(","):
        bits = item.strip().split()
        if not bits:
            continue
        resource = local_file(bits[0])
        bits[0] = data_uri(resource) if resource else bits[0]
        entries.append(" ".join(bits))
    return 'srcset="' + ", ".join(entries) + '"'


page = re.sub(r'\bsrcset="([^"]+)"', replace_srcset, page)


def replace_navigation(match):
    href = html.unescape(match[1])
    if href.startswith("/") and not href.startswith("//"):
        if urlsplit(href).path == "/materials/":
            return 'href="#"'
        return f'href="{ORIGIN}{html.escape(href, quote=True)}"'
    return match[0]


page = re.sub(r'\bhref="([^"]+)"', replace_navigation, page)
language = (SITE / "assets/js/kato-language.js").read_text()
# The review copy opens in Japanese; both language buttons remain available.
language = language.replace('let language = "en";', 'let language = "ja";')
controls = """
document.querySelectorAll('[data-nav-toggle], .navbar-toggler-main').forEach((button) => {
  button.addEventListener('click', () => {
    const menu = document.querySelector('.navbar-collapse-main');
    if (menu) button.setAttribute('aria-expanded', String(menu.classList.toggle('show')));
  });
});
document.querySelectorAll('#light-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', dark);
  });
});
"""
page = page.replace("</body>", "<script>" + language + "\n" + controls + "</script></body>")
assert not re.search(r'\b(?:src|poster)="/', page), "Unembedded local resource"
assert "<h1>Material collection</h1>" in page
OUTPUT.parent.mkdir(exist_ok=True)
OUTPUT.write_text(page)
print(f"Preview saved: {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")
