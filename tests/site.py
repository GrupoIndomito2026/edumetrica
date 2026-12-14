"""Pruebas de EduMétrica: fórmulas (JavaScript) y web generada (HTML, SEO, enlaces, cabeceras).

Uso: python3 tests/site.py
Ejecuta tests/math.test.js con Node.js si está instalado o con JavaScriptCore (macOS).
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from build import DEFAULT_ORIGIN, build, page_path  # noqa: E402
from catalog import FEATURED, GROUPS, TOOLS  # noqa: E402

PUBLISHER = "pub-1129058538559051"
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
failures = []


def check(condition, message):
    if not condition:
        failures.append(message)


# ---------------------------------------------------------------- Fórmulas
def visible(field, values):
    """Reproduce data-when: solo se envían los campos visibles, como en el navegador."""
    when = field.get("when")
    if not when:
        return True
    key, options = when.split("=")
    return values.get(key) in options.split("|")


def example_values(tool):
    selects = {f["key"]: f["default"] for f in tool["fields"] if f["type"] == "select"}
    values = {}
    for field in tool["fields"]:
        if not visible(field, selects):
            continue
        if field["type"] == "grid":
            for i, row in enumerate(field["values"]):
                for j, value in enumerate(row):
                    values[f"{field['key']}_{i}_{j}"] = str(value)
        else:
            values[field["key"]] = field["default"]
    return values


def javascript_runner():
    node = shutil.which("node")
    if node:
        return [node]
    if Path(JSC).exists():
        return [JSC]
    raise SystemExit("Se necesita Node.js o JavaScriptCore para ejecutar las pruebas de fórmulas.")


def run_math():
    examples = {slug: {"values": example_values(tool), "expect": tool["expect"]} for slug, tool in TOOLS.items()}
    files = ["assets/js/core.js"] + sorted({f"assets/js/tools/{t['js']}.js" for t in TOOLS.values()})
    with tempfile.TemporaryDirectory() as tmp:
        bundle = Path(tmp) / "bundle.js"
        source = "".join((ROOT / f).read_text(encoding="utf-8") + "\n" for f in files)
        source = source.replace("if (typeof module !== \"undefined\") module.exports = EduMath;", "")
        source += "const EXAMPLES = " + json.dumps(examples, ensure_ascii=False) + ";\n"
        source += (ROOT / "tests/math.test.js").read_text(encoding="utf-8")
        bundle.write_text(source, encoding="utf-8")
        result = subprocess.run(javascript_runner() + [str(bundle)], capture_output=True, text=True, timeout=600)
    output = (result.stdout + result.stderr).strip()
    print(output)
    check(result.returncode == 0, "Las pruebas de fórmulas fallaron")


# ---------------------------------------------------------------- HTML
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.ids = []
        self.links = []
        self.scripts = []
        self.labels = []
        self.controls = []
        self.meta = {}
        self.canonical = None
        self.title = ""
        self._title = False
        self._jsonld = None
        self.jsonld = []
        self.h1 = 0
        self.text = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append(tag)
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "a" and "href" in a:
            self.links.append(a["href"])
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "link" and a.get("rel") == "stylesheet":
            self.links.append(a["href"])
        if tag == "meta" and a.get("name"):
            self.meta[a["name"]] = a.get("content", "")
        if tag == "meta" and a.get("property"):
            self.meta[a["property"]] = a.get("content", "")
        if tag == "script":
            if a.get("type") == "application/ld+json":
                self._jsonld = []
            elif a.get("src"):
                self.scripts.append(a["src"])
        if tag == "title":
            self._title = True
        if tag == "h1":
            self.h1 += 1
        if tag == "label":
            self.labels.append(a.get("for"))
        if tag in {"input", "select", "textarea"} and a.get("type") != "hidden":
            self.controls.append(a.get("id"))

    def handle_endtag(self, tag):
        if tag == "title":
            self._title = False
        if tag == "script" and self._jsonld is not None:
            self.jsonld.append("".join(self._jsonld))
            self._jsonld = None

    def handle_data(self, data):
        if self._title:
            self.title += data
        if self._jsonld is not None:
            self._jsonld.append(data)
        self.text.append(data)


def parse(path):
    page = Page()
    page.feed(path.read_text(encoding="utf-8"))
    return page


def target(out, href):
    path = href.split("#")[0]
    if path.endswith("/"):
        return out / path.lstrip("/") / "index.html"
    return out / path.lstrip("/")


def check_site(out, production, origin=DEFAULT_ORIGIN, publisher=None, ad_script=False):
    label = "producción" if production else "vista previa"
    html = sorted(out.rglob("*.html"))
    expected = 1 + len(TOOLS) + 5 + 1
    check(len(html) == expected, f"{label}: {len(html)} páginas HTML, se esperaban {expected}")
    titles, descriptions, indexable = {}, {}, set()
    for file in html:
        rel = "/" + file.relative_to(out).as_posix().replace("index.html", "")
        page = parse(file)
        name = f"{label} {rel}"
        check(page.h1 == 1, f"{name}: {page.h1} elementos h1")
        check(page.title.strip(), f"{name}: sin title")
        check(len(page.title) <= 70, f"{name}: title de {len(page.title)} caracteres")
        description = page.meta.get("description", "")
        check(50 <= len(description) <= 170, f"{name}: description de {len(description)} caracteres")
        check(len(page.ids) == len(set(page.ids)), f"{name}: ids duplicados {[i for i in page.ids if page.ids.count(i) > 1][:3]}")
        for control in page.controls:
            check(control in page.labels, f"{name}: control {control} sin label")
        for href in page.links + page.scripts:
            if href.startswith(("http://", "https://", "mailto:")):
                continue
            if href.startswith("#"):
                check(href[1:] in page.ids, f"{name}: ancla interna inexistente {href}")
                continue
            check(href.startswith("/"), f"{name}: enlace relativo {href}")
            destination = target(out, href)
            check(destination.exists(), f"{name}: enlace roto {href}")
            if "#" in href and destination.exists() and destination.suffix == ".html":
                anchor = href.split("#", 1)[1]
                check(anchor in parse(destination).ids, f"{name}: ancla inexistente {href}")
        robots = page.meta.get("robots")
        if rel == "/404.html":
            check(robots and "noindex" in robots and not page.canonical, f"{name}: la 404 debe ser noindex sin canonical")
        if production and robots is None:
            indexable.add(rel)
            check(page.canonical == origin + rel, f"{name}: canonical {page.canonical}")
            check(page.meta.get("og:url") == origin + rel, f"{name}: og:url incorrecta")
            check(page.jsonld, f"{name}: sin datos estructurados")
            for raw in page.jsonld:
                try:
                    data = json.loads(raw)
                except ValueError:
                    check(False, f"{name}: JSON-LD no válido")
                    continue
                types = [x["@type"] for x in data["@graph"]]
                if rel.startswith("/calculadoras/"):
                    check({"WebApplication", "BreadcrumbList", "FAQPage"} <= set(types), f"{name}: tipos JSON-LD {types}")
        else:
            check(robots and "noindex" in robots, f"{name}: debería ser noindex")
            check(page.canonical is None and not page.jsonld, f"{name}: noindex con canonical o JSON-LD")
        check(page.title not in titles, f"{name}: title duplicado con {titles.get(page.title)}")
        titles[page.title] = rel
        check(description not in descriptions, f"{name}: description duplicada con {descriptions.get(description)}")
        descriptions[description] = rel
        content = file.read_text(encoding="utf-8")
        check("adsbygoogle.js" in content if (ad_script and rel != "/404.html") else "adsbygoogle.js" not in content,
              f"{name}: presencia del código de AdSense incorrecta")
        check(" style=" not in content and "onclick" not in content and "javascript:" not in content, f"{name}: estilos o código en línea")
        check("eval(" not in content, f"{name}: eval")
        if rel.startswith("/calculadoras/"):
            slug = rel.split("/")[2]
            tool = TOOLS[slug]
            text = " ".join(page.text)
            for section in ("Fórmula", "Explicación", "Ejemplo resuelto", "Errores habituales", "Limitaciones", "Resolución paso a paso", "Calculadoras relacionadas"):
                check(section in text, f"{name}: falta la sección {section}")
            check(("Practica" in text) == tool["practice"], f"{name}: sección de práctica")
            check(f'data-calculator="{slug}"' in content, f"{name}: sin formulario")
            check([s for s in page.scripts if s.startswith("/")][:3] == ["/assets/js/core.js", f"/assets/js/tools/{tool['js']}.js", "/assets/js/ui.js"], f"{name}: scripts {page.scripts}")
            words = len(re.findall(r"\w+", text))
            check(words >= 400, f"{name}: solo {words} palabras de contenido")
    if production:
        tools = {page_path(s) for s in TOOLS}
        check(indexable == {"/", "/metodologia/"} | tools, f"{label}: páginas indexables {sorted(indexable ^ ({'/', '/metodologia/'} | tools))}")
        tree = ElementTree.parse(out / "sitemap.xml")
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        locs = {x.text for x in tree.findall("s:url/s:loc", ns)}
        check(locs == {origin + p for p in indexable}, f"{label}: el sitemap no coincide con las páginas indexables")
        check(len(tree.findall("s:url/s:lastmod", ns)) == len(locs), f"{label}: lastmod")
        check((out / "robots.txt").read_text() == f"User-agent: *\nAllow: /\nSitemap: {origin}/sitemap.xml\n", f"{label}: robots.txt")
        headers = (out / "_headers").read_text()
        check("X-Robots-Tag" not in headers, f"{label}: noindex en producción")
        if publisher:
            check((out / "ads.txt").read_text() == f"google.com, {publisher}, DIRECT, f08c47fec0942fa0\n", f"{label}: ads.txt")
        else:
            check(not (out / "ads.txt").exists(), f"{label}: ads.txt sin editor")
        check("Content-Security-Policy:" in headers and "form-action 'none'" in headers, f"{label}: falta protección de formularios")
        check(("script-src 'self'" in headers) != ad_script, f"{label}: política de scripts con anuncios={ad_script}")
        home = (out / "index.html").read_text(encoding="utf-8")
        for slug in TOOLS:
            check(f'href="{page_path(slug)}"' in home, f"{label}: la portada no enlaza {slug}")
        for slug, tool in TOOLS.items():
            check(slug in sum((TOOLS[s]["related"] for s in TOOLS), []) or slug in FEATURED, f"{slug}: ninguna calculadora lo enlaza como relacionada")
            for rel in tool["related"]:
                check(rel in TOOLS and rel != slug, f"{slug}: relacionada no válida {rel}")
    else:
        check(not (out / "sitemap.xml").exists() and not (out / "ads.txt").exists(), f"{label}: sitemap o ads.txt en vista previa")
        check("X-Robots-Tag: noindex" in (out / "_headers").read_text(), f"{label}: falta X-Robots-Tag")
        check("Sitemap:" not in (out / "robots.txt").read_text(), f"{label}: robots con sitemap")


def check_catalog():
    check(15 <= len(TOOLS) <= 25, f"{len(TOOLS)} herramientas")
    check(set(t["group"] for t in TOOLS.values()) == set(GROUPS), "todas las categorías tienen herramientas")
    for slug, tool in TOOLS.items():
        check(re.fullmatch(r"[a-z0-9-]+", slug), f"{slug}: slug no válido")
        for key in ("title", "h1", "intro", "formula", "explain", "example", "expect", "errors", "limits", "related"):
            check(tool.get(key), f"{slug}: falta {key}")
        check(len(tool["faq"]) >= 2, f"{slug}: menos de 2 preguntas frecuentes")
        check(len(tool["errors"]) >= 2, f"{slug}: menos de 2 errores habituales")
        check((ROOT / f"assets/js/tools/{tool['js']}.js").exists(), f"{slug}: no existe {tool['js']}.js")
        source = (ROOT / f"assets/js/tools/{tool['js']}.js").read_text(encoding="utf-8")
        check(f'"{slug}"' in source or f"tools.{slug} =" in source, f"{slug}: no está registrado en {tool['js']}.js")
        keys = [f["key"] for f in tool["fields"]]
        check(len(keys) == len(set(keys)), f"{slug}: campos repetidos")
    for file in (ROOT / "assets/js").rglob("*.js"):
        text = file.read_text(encoding="utf-8")
        check(not re.search(r"\beval\s*\(|new Function|innerHTML\s*=|setTimeout\(\s*['\"]", text), f"{file.name}: construcción insegura")


def main():
    check_catalog()
    run_math()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        build(tmp / "preview", DEFAULT_ORIGIN, False)
        check_site(tmp / "preview", False)
        build(tmp / "prod", DEFAULT_ORIGIN, True, contact_url="https://github.com/example/edumetrica/issues")
        check_site(tmp / "prod", True)
        build(tmp / "ads", DEFAULT_ORIGIN, True, publisher=PUBLISHER, analytics=True, ad_script=True, search_token="abc_123")
        check_site(tmp / "ads", True, publisher=PUBLISHER, ad_script=True)
        home = (tmp / "ads/index.html").read_text(encoding="utf-8")
        check('name="google-site-verification" content="abc_123"' in home, "token de Search Console en la portada")
        check("data-privacy-choices" in home and "/assets/js/consent.js" in home, "botón de preferencias de privacidad")
        check("ca-pub-1129058538559051" in home, "código de AdSense con el editor")
        check("Publicidad" in (tmp / "ads/privacidad/index.html").read_text(encoding="utf-8"), "política de privacidad con publicidad")
        build(tmp / "standalone.html", DEFAULT_ORIGIN, False, standalone=True)
        single = (tmp / "standalone.html").read_text(encoding="utf-8")
        check(single.count("<div data-preview-route=") == len(TOOLS) + 7, "vista previa autónoma con todas las rutas")
        check("noindex" in single and "canonical" not in single, "vista previa autónoma no indexable")
    if failures:
        print(f"\n{len(failures)} fallos:")
        for failure in failures[:100]:
            print(" ✗", failure)
        sys.exit(1)
    print(f"Web verificada: {len(TOOLS)} calculadoras, vista previa, producción, publicidad y vista autónoma.")


if __name__ == "__main__":
    main()
