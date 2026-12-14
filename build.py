"""Genera EduMétrica: web estática para Cloudflare Pages o vista previa no indexable."""
import argparse
import json
import re
from datetime import date
from html import escape as e
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree.ElementTree import Element, SubElement, tostring

from catalog import FEATURED, GROUPS, TOOLS

ROOT = Path(__file__).resolve().parent
BRAND = "EduMétrica"
DEFAULT_ORIGIN = "https://edumetrica.pages.dev"
REVIEWED = "2026-12-13"
INTRO = ("Calculadoras de matemáticas gratuitas con resolución paso a paso: fracciones, ecuaciones, "
         "porcentajes, geometría, estadística, probabilidad, trigonometría y matrices.")


def page_path(slug):
    return f"/calculadoras/{slug}/"


def logo():
    return ('<svg class="logo" viewBox="0 0 32 32" aria-hidden="true" focusable="false">'
            '<rect width="32" height="32" rx="8" class="logo-bg"/>'
            '<path d="M7 24 L7 9 L22 24 Z" class="logo-tri"/>'
            '<path d="M18 8 h7 M21.5 4.5 v7" class="logo-plus"/></svg>')


def card(slug):
    tool = TOOLS[slug]
    return (f'<a class="card" href="{page_path(slug)}"><strong>{e(tool["name"])}</strong>'
            f'<span>{e(tool["intro"])}</span><span class="arrow" aria-hidden="true">→</span></a>')


def home():
    sections = []
    for key, (title, description) in GROUPS.items():
        cards = "".join(card(slug) for slug, tool in TOOLS.items() if tool["group"] == key)
        sections.append(f'<section class="category" id="{key}" aria-labelledby="h-{key}"><h3 id="h-{key}">{e(title)}</h3>'
                        f'<p>{e(description)}</p><div class="cards">{cards}</div></section>')
    featured = "".join(f'<a href="{page_path(s)}"><span>{e(TOOLS[s]["name"])}</span><span aria-hidden="true">→</span></a>' for s in FEATURED)
    return f"""<section class="hero"><div class="shell hero-grid">
<div class="hero-copy"><p class="eyebrow">Matemáticas explicadas</p><h1>Entiende cada paso,<br>no solo el resultado<span>.</span></h1>
<p>{len(TOOLS)} calculadoras gratuitas que muestran la fórmula, la resolución completa y ejercicios para practicar. Sin registro y sin enviar tus datos.</p>
<a class="button" href="/#calculadoras">Ver las calculadoras <span aria-hidden="true">↓</span></a></div>
<div class="featured"><h2>Las más consultadas en clase</h2>{featured}</div>
</div></section>
<section class="shell how" aria-labelledby="como"><h2 id="como">Cómo funciona</h2><ol class="how-list">
<li><strong>Escribe tus datos.</strong> Admite fracciones como 3/4, decimales con coma o punto y números negativos.</li>
<li><strong>Revisa la resolución.</strong> Cada resultado incluye los pasos, la fórmula y una comprobación.</li>
<li><strong>Practica.</strong> Genera ejercicios nuevos, comprueba tu respuesta y consulta la solución.</li></ol></section>
<section class="shell catalog" id="calculadoras" aria-labelledby="h-calc"><div class="catalog-head"><h2 id="h-calc">Calculadoras de matemáticas</h2>
<nav class="pills" aria-label="Categorías">{''.join(f'<a href="/#{key}">{e(group[0])}</a>' for key, group in GROUPS.items())}</nav></div>
{''.join(sections)}</section>"""


def control(slug, field):
    key = field["key"]
    ident = f"{slug}-{key}"
    when = f' data-when="{e(field["when"])}"' if field.get("when") else ""
    hint = ""
    described = ""
    if field.get("hint"):
        hint = f'<small id="{ident}-hint">{e(field["hint"])}</small>'
        described = f' aria-describedby="{ident}-hint"'
    label = f'<label for="{ident}">{e(field["label"])}</label>'
    kind = field["type"]
    if kind == "select":
        options = "".join(f'<option value="{e(v)}"{" selected" if v == field["default"] else ""}>{e(t)}</option>' for v, t in field["options"])
        return f'<div class="field"{when}>{label}<select name="{key}" id="{ident}">{options}</select></div>'
    if kind == "area":
        return (f'<div class="field wide"{when}>{label}<textarea name="{key}" id="{ident}" rows="2" '
                f'autocomplete="off" spellcheck="false"{described}>{e(field["default"])}</textarea>{hint}</div>')
    if kind == "grid":
        cols = field["cols"]
        rows = field["values"]
        head = "".join(f'<span aria-hidden="true">{e(c)}</span>' for c in cols)
        cells = []
        for i, values in enumerate(rows):
            for j, value in enumerate(values):
                name = f"{key}_{i}_{j}"
                col = cols[j]
                if field["rowname"] == "Fila":
                    text = f"Fila {i + 1}, columna {j + 1}"
                else:
                    text = f"Ecuación {i + 1}, " + ("término independiente" if col == "=" else f"coeficiente de {col}")
                cells.append(f'<label class="sr-only" for="{ident}-{i}-{j}">{e(text)}</label>'
                             f'<input name="{name}" id="{ident}-{i}-{j}" type="text" inputmode="text" autocomplete="off" value="{e(str(value))}">')
        style = f"cols-{len(cols)}"
        return (f'<fieldset class="field wide grid-field"{when}><legend>{e(field["label"])}</legend>'
                f'<div class="grid {style}"><div class="grid-head {style}">{head}</div>{"".join(cells)}</div></fieldset>')
    if kind == "expr":
        keys = "".join(f'<button type="button" class="key" data-insert="{e(k)}" data-target="{key}">{e(k.rstrip("("))}</button>' for k in field["keys"])
        return (f'<div class="field wide"{when}>{label}<input name="{key}" id="{ident}" type="text" class="expr" autocomplete="off" '
                f'autocapitalize="off" spellcheck="false" value="{e(field["default"])}">'
                f'<div class="keys" aria-label="Teclado de símbolos" role="group">{keys}'
                f'<button type="button" class="key key-clear" data-clear="{key}">Borrar</button></div></div>')
    mode = {"decimal": "decimal", "numeric": "numeric", "text": "text"}[field.get("mode", "decimal")]
    return (f'<div class="field"{when}>{label}<input name="{key}" id="{ident}" type="text" inputmode="{mode}" '
            f'autocomplete="off" value="{e(field["default"])}"{described}>{hint}</div>')


def calculator(slug, tool):
    controls = "".join(control(slug, f) for f in tool["fields"])
    formula = "".join(f"<li>{e(line)}</li>" for line in tool["formula"])
    explain = "".join(f"<p>{e(p)}</p>" for p in tool["explain"])
    errors = "".join(f"<li>{e(x)}</li>" for x in tool["errors"])
    faq = "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in tool["faq"])
    related = "".join(card(s) for s in tool["related"])
    group = GROUPS[tool["group"]][0]
    practice = ""
    if tool["practice"]:
        practice = f"""<section class="practice" data-practice="{slug}" data-seed="{sum(map(ord, slug)) % 997 + 1}" aria-labelledby="{slug}-practica">
<h2 id="{slug}-practica">Practica</h2><p class="practice-number"></p><p class="practice-question" tabindex="-1">Activa JavaScript para generar ejercicios.</p>
<form class="practice-form" method="dialog" novalidate><label for="{slug}-respuesta">Tu respuesta</label>
<div class="practice-row"><input id="{slug}-respuesta" type="text" autocomplete="off" inputmode="text"><button class="button" type="submit">Comprobar</button></div></form>
<p class="practice-feedback" role="status" aria-live="polite"></p>
<div class="practice-actions"><button type="button" class="button ghost" data-action="new">Nuevo ejercicio</button>
<button type="button" class="button ghost" data-action="solution">Ver solución</button></div>
<div class="practice-solution" hidden><p class="practice-answer" tabindex="-1"></p><ol class="step-list"></ol></div></section>"""
    return f"""<div class="shell tool-page">
<nav class="breadcrumbs" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-hidden="true">/</span><a href="/#{tool['group']}">{e(group)}</a></nav>
<header class="tool-title"><h1>{e(tool['h1'])}</h1><p>{e(tool['intro'])}</p></header>
<div class="workbench">
<form method="dialog" data-calculator="{slug}" novalidate><h2>Datos</h2>
<div class="fields">{controls}</div><p class="feedback" id="{slug}-feedback" role="alert"></p>
<div class="actions"><button class="button" type="submit">Calcular</button><button class="button ghost" type="reset">Restablecer ejemplo</button></div></form>
<section class="result" aria-live="polite" aria-labelledby="{slug}-resultado"><h2 id="{slug}-resultado">Resultado</h2>
<p class="result-placeholder">Completa los datos y pulsa Calcular.</p>
<div class="result-content" hidden><p class="result-label"></p><p class="result-value"></p><dl></dl><div class="figure-slot"></div></div></section></div>
<section class="steps" hidden aria-labelledby="{slug}-pasos"><h2 id="{slug}-pasos">Resolución paso a paso</h2><ol class="step-list"></ol></section>
<noscript><p class="note">Activa JavaScript para calcular. La fórmula, la explicación y el ejemplo resuelto están disponibles en esta página.</p></noscript>
<div class="guidance">
<section><h2>Fórmula</h2><ul class="formula">{formula}</ul></section>
<section><h2>Explicación</h2>{explain}</section>
<section><h2>Ejemplo resuelto</h2><p>{e(tool['example'])}</p></section>
<section><h2>Errores habituales</h2><ul>{errors}</ul></section>
<section><h2>Limitaciones</h2><p>{e(tool['limits'])}</p></section>
</div>
{practice}
{f'<section class="faq" aria-labelledby="{slug}-faq"><h2 id="{slug}-faq">Preguntas frecuentes</h2>{faq}</section>' if faq else ''}
<section class="related" aria-labelledby="{slug}-rel"><h2 id="{slug}-rel">Calculadoras relacionadas</h2><div class="cards">{related}</div></section>
<p class="reviewed">Fórmulas verificadas con pruebas automáticas. Revisión: <time datetime="{REVIEWED}">13 de diciembre de 2026</time>. <a href="/metodologia/">Metodología</a>.</p>
</div>"""


def article(title, body, lead=""):
    return f'<article class="shell article"><h1>{e(title)}</h1>{f"<p class=lead>{e(lead)}</p>" if lead else ""}{body}</article>'


def information(publisher, analytics, ad_script, contact_url):
    rows = "".join(f'<li><a href="{page_path(s)}">{e(t["name"])}</a>: {e(t["formula"][0])}</li>' for s, t in TOOLS.items())
    methodology = f"""<p>EduMétrica es una colección de calculadoras de matemáticas para estudiantes de secundaria, bachillerato, formación profesional y primeros cursos universitarios, docentes y familias de España y Latinoamérica.</p>
<h2>Cómo se calculan los resultados</h2>
<p>Todos los cálculos se ejecutan en tu navegador con JavaScript. No se envían a ningún servidor ni se usa inteligencia artificial: cada paso se genera con algoritmos convencionales y deterministas a partir de los datos.</p>
<ul><li><strong>Aritmética exacta.</strong> Fracciones, ecuaciones, sistemas, matrices, porcentajes y probabilidades se calculan con números racionales de precisión arbitraria. Así, 0,1 + 0,2 da exactamente 0,3 y 1/3 se conserva como fracción.</li>
<li><strong>Radicales y π.</strong> Las raíces se simplifican (√72 = 6√2) y los resultados con π se muestran de forma exacta junto a su aproximación.</li>
<li><strong>Coma flotante.</strong> Funciones trigonométricas, logaritmos no exactos, la calculadora científica y la desviación típica usan coma flotante de doble precisión, y el resultado se muestra con 10 a 12 cifras significativas.</li>
<li><strong>Sin evaluación de código.</strong> La calculadora científica usa un analizador sintáctico propio; nunca ejecuta como código lo que escribes.</li></ul>
<h2>Formato de los números</h2>
<p>Puedes escribir los decimales con coma o con punto (2,5 o 2.5), sin separador de miles. Las fracciones se escriben con barra (3/4) y los números mixtos con un espacio (1 1/2). Los resultados siguen la convención española: coma decimal y espacio para agrupar miles a partir de cinco cifras. En las listas, separa los valores con punto y coma o espacios.</p>
<h2>Control de calidad</h2>
<p>Cada fórmula tiene pruebas automáticas con resultados conocidos, valores negativos, decimales, fracciones, división por cero, valores extremos, entradas incorrectas, problemas sin solución y problemas con varias soluciones. Las pruebas también comprueban que el ejemplo de cada página coincide con el cálculo, que los pasos terminan en el resultado mostrado y que cada ejercicio de práctica tiene la solución que da la calculadora.</p>
<h2>Fórmulas de referencia</h2><ul>{rows}</ul>
<h2>Uso educativo</h2><p>Los resultados sirven para comprobar ejercicios y entender el procedimiento. Tu profesorado puede pedir otro método o una forma de presentación concreta. Revisión de contenidos: 13 de diciembre de 2026.</p>"""
    privacy = """<h2>Datos de los cálculos</h2><p>Los números y expresiones que introduces se procesan en tu navegador. EduMétrica no los envía, no los guarda y no requiere registro. No hay formularios de contacto ni cuentas de usuario.</p>
<h2>Alojamiento</h2><p>La web se sirve desde Cloudflare Pages. Cloudflare puede tratar datos técnicos de la conexión, como la dirección IP, para entregar la web y protegerla frente a abusos. <a href="https://www.cloudflare.com/privacypolicy/">Política de privacidad de Cloudflare</a>.</p>
<h2>Menores de edad</h2><p>Las herramientas funcionan sin registro y sin pedir la edad, el nombre ni datos de contacto. Si eres menor y tienes dudas sobre una opción de privacidad, pide ayuda a tu madre, padre o tutor.</p>"""
    cookies = """<p>EduMétrica no instala cookies propias. Las calculadoras funcionan sin cookies.</p>"""
    if analytics:
        privacy += """<h2>Medición de audiencia</h2><p>Usamos Cloudflare Web Analytics para contar visitas y medir el rendimiento de las páginas. No usa cookies, no crea perfiles y no recibe los valores de las calculadoras.</p>"""
        cookies += """<h2>Medición sin cookies</h2><p>Cloudflare Web Analytics cuenta visitas sin cookies ni almacenamiento local.</p>"""
    if publisher and not ad_script:
        privacy += """<h2>Publicidad</h2><p>EduMétrica ha solicitado una revisión a Google AdSense. Esta versión no carga la etiqueta publicitaria ni muestra anuncios.</p>"""
    if ad_script:
        privacy += """<h2>Publicidad y consentimiento</h2><p>EduMétrica carga la etiqueta de Google AdSense y su gestor de consentimiento. Los anuncios solo podrán aparecer cuando Google apruebe el sitio y se habiliten expresamente. Si se habilitan, Google y sus socios pueden tratar datos técnicos y usar cookies o identificadores para publicar y medir anuncios, según las preferencias elegidas y la normativa aplicable.</p>
<p>Las fórmulas y los datos introducidos en los formularios se procesan en el navegador. El código de EduMétrica no transmite esos valores a Google.</p>
<p><a href="https://policies.google.com/technologies/partner-sites?hl=es">Cómo usa Google los datos de los sitios asociados</a> · <a href="https://adssettings.google.com/">Configuración de anuncios de Google</a></p>
<h2>Tus derechos</h2><p>Puedes aceptar, rechazar o cambiar tu elección en cualquier momento con el enlace «Preferencias de privacidad» del pie de página, y borrar las cookies desde tu navegador. Para ejercer derechos sobre los datos que trata Google, consulta su política de privacidad.</p>"""
        cookies += """<h2 id="preferencias">Cookies de publicidad y consentimiento</h2><p>El gestor de Google puede guardar tu elección de privacidad. En el Espacio Económico Europeo, el Reino Unido y Suiza, el mensaje ofrece las opciones de consentir, no consentir y gestionar opciones. Con la publicidad activa, Google AdSense puede usar cookies o identificadores para limitar la frecuencia de los anuncios, medirlos o prevenir el fraude, según tus preferencias y la normativa aplicable.</p>
<p>Para cambiar tu decisión, pulsa «Preferencias de privacidad» en el pie de página. También puedes eliminar o bloquear las cookies desde la configuración de tu navegador.</p>
<p><a href="https://policies.google.com/technologies/cookies?hl=es">Cómo usa Google las cookies</a></p>"""
    use = """<p>EduMétrica es una web independiente de calculadoras de matemáticas con fines educativos. El uso es gratuito y no requiere registro.</p>
<h2>Exactitud</h2><p>Las fórmulas se revisan y se prueban automáticamente, pero pueden contener errores. Comprueba los resultados importantes y sigue las indicaciones de tu profesorado o de tu centro educativo, que pueden exigir otros métodos, redondeos o formas de presentación.</p>
<h2>Contenidos</h2><p>Los textos, ejemplos, ejercicios y el código de la web son originales. Los ejercicios de práctica se generan automáticamente con números aleatorios.</p>
<h2>Enlaces</h2><p>Los enlaces a sitios de terceros se ofrecen como referencia; EduMétrica no controla su contenido.</p>"""
    if contact_url:
        contact = f"""<p>Para comunicar un error en una calculadora, proponer una herramienta o hacer una consulta sobre la web, abre una incidencia en el <a href="{e(contact_url)}">canal público del proyecto</a>.</p>
<p>Indica la calculadora, los datos que introdujiste y el resultado esperado. No incluyas datos personales: las incidencias son públicas.</p>"""
    else:
        contact = """<p>El canal público para comunicar errores y sugerencias está en preparación. Mientras tanto, la página de metodología explica cómo se calculan y comprueban los resultados.</p>"""
    pages = {
        "/metodologia/": ("Metodología", "Cómo calcula EduMétrica: aritmética exacta, radicales, coma flotante, formato de números y pruebas automáticas.", methodology, True, "Cómo se calculan y se comprueban los resultados."),
        "/contacto/": ("Contacto", "Cómo comunicar errores y sugerencias sobre las calculadoras de EduMétrica.", contact, False, ""),
        "/privacidad/": ("Política de privacidad", "Qué datos se tratan al usar EduMétrica, publicidad, analítica y derechos.", privacy, False, "Última actualización: 13 de diciembre de 2026."),
        "/cookies/": ("Política de cookies", "Cookies, publicidad y opciones de consentimiento en EduMétrica.", cookies, False, "Última actualización: 13 de diciembre de 2026."),
        "/aviso-legal/": ("Aviso legal y condiciones de uso", "Condiciones de uso y alcance de las calculadoras de EduMétrica.", use, False, ""),
    }
    return {route: (name, desc, article(name, body, lead), index) for route, (name, desc, body, index, lead) in pages.items()}


def chrome(ad_script):
    privacy_button = '<button type="button" class="linklike" data-privacy-choices hidden>Preferencias de privacidad</button>' if ad_script else ""
    header = f"""<a href="#contenido" class="skip">Saltar al contenido</a>
<header class="masthead"><div class="shell mast-inner"><a class="brand" href="/">{logo()}<span>{BRAND}</span></a>
<nav aria-label="Navegación principal"><a href="/#calculadoras">Calculadoras</a><a href="/metodologia/">Metodología</a></nav></div></header>"""
    groups = "".join(f'<a href="/#{k}">{e(v[0])}</a>' for k, v in GROUPS.items())
    footer = f"""<footer><div class="shell footer-inner"><div><a class="brand" href="/">{logo()}<span>{BRAND}</span></a>
<p>Calculadoras de matemáticas con resolución paso a paso. Cálculos en tu navegador.</p></div>
<nav aria-label="Categorías">{groups}</nav>
<nav aria-label="Información del sitio"><a href="/metodologia/">Metodología</a><a href="/contacto/">Contacto</a><a href="/privacidad/">Privacidad</a>
<a href="/cookies/">Cookies</a><a href="/aviso-legal/">Aviso legal</a>{privacy_button}</nav></div></footer>"""
    return header, footer


def schema_for(path, title, desc, origin, slug=None):
    url = origin + path
    if path == "/":
        return [{"@type": "WebSite", "name": BRAND, "url": url, "inLanguage": "es", "description": desc}]
    if slug:
        tool = TOOLS[slug]
        group = GROUPS[tool["group"]][0]
        data = [
            {"@type": "WebApplication", "name": tool["h1"], "url": url, "description": desc, "inLanguage": "es",
             "applicationCategory": "EducationalApplication", "operatingSystem": "Web", "isAccessibleForFree": True,
             "educationalUse": "Ejercicios y comprobación de resultados", "learningResourceType": "Calculadora interactiva",
             "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Inicio", "item": origin + "/"},
                {"@type": "ListItem", "position": 2, "name": group, "item": origin + "/#" + tool["group"]},
                {"@type": "ListItem", "position": 3, "name": tool["name"], "item": url}]},
        ]
        if tool["faq"]:
            data.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in tool["faq"]]})
        return data
    return [{"@type": "WebPage", "name": title, "url": url, "description": desc, "inLanguage": "es"}]


def document(title, desc, path, body, origin, index, head_extra, scripts, ad_script=False, slug=None, standalone=False):
    header, footer = chrome(ad_script)
    if standalone:
        pattern = r'href="(/[^"#]*)(#[^"]*)?"'
        fix = lambda m: f'href="#{m.group(1)}{m.group(2) or ""}"'
        header, body, footer = [re.sub(pattern, fix, value) for value in (header, body, footer)]
    full_title = title if BRAND in title or len(title) > 52 else f"{title} | {BRAND}"
    meta = '<meta name="robots" content="noindex, follow">'
    if index:
        meta = f'<link rel="canonical" href="{e(origin + path)}">'
        graph = schema_for(path, title, desc, origin, slug)
        data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("<", "\\u003c")
        meta += f'<script type="application/ld+json">{data}</script>'
    og = (f'<meta property="og:type" content="website"><meta property="og:site_name" content="{BRAND}">'
          f'<meta property="og:title" content="{e(full_title)}"><meta property="og:description" content="{e(desc)}">'
          f'<meta property="og:locale" content="es_ES">' + (f'<meta property="og:url" content="{e(origin + path)}">' if index else ""))
    return f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full_title)}</title><meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0f3d3e"><link rel="icon" href="/favicon.svg" type="image/svg+xml">{meta}{og}{head_extra}</head>
<body>{header}<main id="contenido" tabindex="-1">{body}</main>{footer}{scripts}</body></html>"""


def write(out, relative, content):
    destination = out / relative
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(content, encoding="utf-8")


FAVICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0f3d3e"/>'
           '<path d="M7 24 L7 9 L22 24 Z" fill="#f4b942"/><path d="M18 8 h7 M21.5 4.5 v7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>\n')


def pages_for(publisher, analytics, ad_script, contact_url):
    pages = {"/": ("EduMétrica · Calculadoras de matemáticas paso a paso", INTRO, home(), True, None)}
    for slug, tool in TOOLS.items():
        pages[page_path(slug)] = (tool["title"], tool["intro"], calculator(slug, tool), True, slug)
    for route, (name, desc, body, index) in information(publisher, analytics, ad_script, contact_url).items():
        pages[route] = (name, desc, body, index, None)
    pages["/404.html"] = ("Página no encontrada", "La dirección solicitada no existe en EduMétrica. Consulta el listado completo de calculadoras de matemáticas.",
                          article("Página no encontrada", '<p>La página que buscas no existe o ha cambiado de dirección.</p><p><a class="button" href="/#calculadoras">Ver todas las calculadoras</a></p>'), False, None)
    return pages


def build(out, origin, production, standalone=False, publisher=None, search_token=None, analytics=False, ad_script=False, contact_url=None):
    pages = pages_for(publisher, analytics, ad_script, contact_url)
    if standalone:
        style = "<style>" + (ROOT / "assets/style.css").read_text(encoding="utf-8") + "</style>"
        js = ["js/core.js"] + sorted({f"js/tools/{t['js']}.js" for t in TOOLS.values()}) + ["js/ui.js"]
        script = "".join("<script>" + (ROOT / "assets" / a).read_text(encoding="utf-8") + "</script>" for a in js)
        combined = "".join(f'<div data-preview-route="{path}"{" hidden" if path != "/" else ""}>{data[2]}</div>' for path, data in pages.items())
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(document("Vista previa", INTRO, "/", combined, origin, False, style, script, standalone=True), encoding="utf-8")
        return
    style = '<link rel="stylesheet" href="/assets/style.css">'
    verification = f'<meta name="google-site-verification" content="{e(search_token)}">' if search_token else ""
    ads = (f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-{publisher}" crossorigin="anonymous"></script>'
           if ad_script and publisher and production else "")
    sitemap = Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for path, (title, desc, body, index, slug) in pages.items():
        location = path.strip("/")
        if path != "/404.html":
            location = str(Path(location) / "index.html") if location else "index.html"
        scripts = ""
        if slug:
            scripts = (f'<script defer src="/assets/js/core.js"></script><script defer src="/assets/js/tools/{TOOLS[slug]["js"]}.js"></script>'
                       '<script defer src="/assets/js/ui.js"></script>')
            if ad_script and production:
                scripts += '<script defer src="/assets/js/consent.js"></script>'
        elif ad_script and production and path != "/404.html":
            scripts = '<script defer src="/assets/js/consent.js"></script>'
        head = style + (verification if path == "/" and production else "") + (ads if path != "/404.html" else "")
        write(out, location, document(title, desc, path, body, origin, production and index, head, scripts, ad_script and production, slug))
        if production and index:
            node = SubElement(sitemap, "url")
            SubElement(node, "loc").text = origin + path
            SubElement(node, "lastmod").text = REVIEWED
    for asset in sorted((ROOT / "assets").rglob("*")):
        if asset.is_file() and asset.suffix in {".css", ".js"}:
            write(out, "assets/" + asset.relative_to(ROOT / "assets").as_posix(), asset.read_text(encoding="utf-8"))
    write(out, "favicon.svg", FAVICON)
    robots = "User-agent: *\nAllow: /\n"
    if production:
        robots += f"Sitemap: {origin}/sitemap.xml\n"
    write(out, "robots.txt", robots)
    (out / "sitemap.xml").unlink(missing_ok=True)
    if production:
        write(out, "sitemap.xml", tostring(sitemap, encoding="unicode", xml_declaration=True) + "\n")
    (out / "ads.txt").unlink(missing_ok=True)
    if publisher and production:
        write(out, "ads.txt", f"google.com, {publisher}, DIRECT, f08c47fec0942fa0\n")
    headers = """/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
"""
    if not production:
        headers += "  X-Robots-Tag: noindex, follow\n"
    if ad_script and production:
        headers += "  Content-Security-Policy: base-uri 'self'; form-action 'none'; frame-ancestors 'self'\n"
    else:
        extra_script = " https://static.cloudflareinsights.com" if analytics else ""
        extra_connect = " https://cloudflareinsights.com" if analytics else ""
        headers += ("  Content-Security-Policy: default-src 'self'; script-src 'self'" + extra_script +
                    "; connect-src 'self'" + extra_connect + "; style-src 'self'; img-src 'self' data:; base-uri 'self'; form-action 'none'; frame-ancestors 'self'\n")
    headers += "\n/assets/*\n  Cache-Control: public, max-age=3600, must-revalidate\n"
    write(out, "_headers", headers)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin", default=DEFAULT_ORIGIN)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--standalone", type=Path)
    parser.add_argument("--production", action="store_true")
    parser.add_argument("--adsense-publisher")
    parser.add_argument("--search-token")
    parser.add_argument("--analytics", action="store_true")
    parser.add_argument("--ad-script", action="store_true")
    parser.add_argument("--contact-url")
    options = parser.parse_args()
    try:
        if options.standalone and (options.production or options.out):
            raise ValueError("--standalone se usa por separado.")
        origin = options.origin.rstrip("/")
        parsed = urlsplit(origin)
        if parsed.scheme != "https" or not parsed.hostname or parsed.netloc != parsed.hostname or parsed.path or parsed.query:
            raise ValueError("Indica una URL de origen HTTPS sin ruta, puerto ni parámetros.")
        if options.adsense_publisher and (not options.production or not re.fullmatch(r"pub-[0-9]{16}", options.adsense_publisher)):
            raise ValueError("Indica un identificador pub- de 16 cifras y usa --production.")
        if options.search_token and (not options.production or not re.fullmatch(r"[A-Za-z0-9_-]+", options.search_token)):
            raise ValueError("Indica un token de Search Console válido y usa --production.")
        if options.analytics and not options.production:
            raise ValueError("--analytics requiere --production.")
        if options.ad_script and not options.adsense_publisher:
            raise ValueError("--ad-script requiere --adsense-publisher.")
        if options.contact_url and not options.contact_url.startswith("https://"):
            raise ValueError("--contact-url debe ser una URL HTTPS pública.")
        out = options.standalone or options.out or ROOT / ("dist" if options.production else "dist-preview")
        build(out.resolve(), origin, options.production, bool(options.standalone), options.adsense_publisher,
              options.search_token, options.analytics, options.ad_script, options.contact_url)
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
