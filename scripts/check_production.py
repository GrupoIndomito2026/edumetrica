"""Comprueba la web publicada: HTTPS, estado de cada URL del sitemap, canonical, robots, ads.txt,
cabeceras, recursos y ausencia de noindex en producción. Solo lectura; no modifica nada.

Uso: python3 scripts/check_production.py [https://edumetrica.pages.dev] [--publisher pub-XXXXXXXXXXXXXXXX]
"""
import argparse
import re
import sys
import urllib.error
import urllib.request
from xml.etree import ElementTree

UA = "Mozilla/5.0 (compatible; EduMetricaCheck/1.0)"


def get(url):
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.status, dict(response.headers), response.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as error:
        return error.code, dict(error.headers), error.read().decode("utf-8", "replace")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin", nargs="?", default="https://edumetrica.pages.dev")
    parser.add_argument("--publisher")
    options = parser.parse_args()
    origin = options.origin.rstrip("/")
    problems = []
    status, headers, robots = get(origin + "/robots.txt")
    if status != 200 or f"Sitemap: {origin}/sitemap.xml" not in robots or "Disallow: /\n" in robots:
        problems.append(f"robots.txt ({status})")
    status, _, sitemap = get(origin + "/sitemap.xml")
    urls = []
    if status == 200:
        urls = [x.text for x in ElementTree.fromstring(sitemap).iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    else:
        problems.append(f"sitemap.xml ({status})")
    assets = set()
    for url in urls:
        status, headers, html = get(url)
        robots_header = headers.get("X-Robots-Tag", "") + headers.get("x-robots-tag", "")
        if status != 200:
            problems.append(f"{url}: estado {status}")
            continue
        if "noindex" in robots_header or 'name="robots" content="noindex' in html:
            problems.append(f"{url}: noindex")
        if f'rel="canonical" href="{url}"' not in html:
            problems.append(f"{url}: canonical incorrecto")
        if html.count("<h1") != 1:
            problems.append(f"{url}: h1")
        assets.update(re.findall(r'(?:src|href)="(/assets/[^"]+)"', html))
    for asset in sorted(assets):
        status, _, _ = get(origin + asset)
        if status != 200:
            problems.append(f"{asset}: estado {status}")
    status, _, _ = get(origin + "/no-existe-edumetrica/")
    if status != 404:
        problems.append(f"404 personalizado devuelve {status}")
    if options.publisher:
        status, _, ads = get(origin + "/ads.txt")
        if status != 200 or ads.strip() != f"google.com, {options.publisher}, DIRECT, f08c47fec0942fa0":
            problems.append(f"ads.txt ({status}): {ads.strip()[:80]}")
    http = origin.replace("https://", "http://")
    try:
        with urllib.request.urlopen(urllib.request.Request(http + "/", headers={"User-Agent": UA}), timeout=30) as response:
            if not response.url.startswith("https://"):
                problems.append("HTTP no redirige a HTTPS")
    except urllib.error.URLError as error:
        problems.append(f"HTTP: {error}")
    print(f"{len(urls)} URL del sitemap, {len(assets)} recursos comprobados en {origin}.")
    if problems:
        print("\n".join(" ✗ " + p for p in problems))
        sys.exit(1)
    print("Producción correcta.")


if __name__ == "__main__":
    main()
