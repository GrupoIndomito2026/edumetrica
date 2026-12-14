"""Genera el esqueleto de una calculadora nueva (entrada del catálogo y función JavaScript).

Uso: python3 scripts/new_tool.py slug-de-la-herramienta --group algebra --name "Nombre visible"
Escribe dos borradores en drafts/<slug>/ (ignorado por Git). Después:
  1. Pega la función en assets/js/tools/<grupo>.js y completa el cálculo con aritmética exacta (Q).
  2. Pega la entrada en catalog.py, redacta contenido original y añade la herramienta a «related» de otras.
  3. Añade casos en tests/math.test.js (normales, negativos, decimales, errores, extremos).
  4. Ejecuta python3 tests/site.py.
"""
import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from catalog import GROUPS, TOOLS  # noqa: E402

JS = '''  tools["{slug}"] = v => {{
    const x = exact(v.x, "x", "Dato x");
    const result = x; // TODO: cálculo exacto
    const steps = [
      step("Escribe la fórmula.", "TODO"),
      step("Resultado.", "TODO = " + fq(result)),
    ];
    return {{ rows: [row("Resultado", fq(result))], steps }};
  }};
  practice["{slug}"] = seed => {{
    const r = rng(seed);
    const x = r.int(2, 20);
    return {{ question: "TODO con " + x + ".", inputs: {{ x: String(x) }}, kind: "exact", expected: q(x) }};
  }};
'''

PY = '''    "{slug}": tool(
        group="{group}", js="{group}", name="{name}",
        title="TODO título SEO original (máx. 60 caracteres)",
        h1="TODO",
        intro="TODO metadescripción de 120 a 160 caracteres.",
        fields=[num("x", "Dato x", 12)],
        formula=["TODO"],
        explain=["TODO explicación original."],
        example="TODO ejemplo resuelto con los valores por defecto.",
        expect="12",
        errors=["TODO", "TODO"],
        limits="TODO",
        faq=[("TODO pregunta", "TODO respuesta"), ("TODO pregunta", "TODO respuesta")],
        related=[], practice=True),
'''


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("slug")
    parser.add_argument("--group", required=True, choices=sorted(GROUPS))
    parser.add_argument("--name", required=True)
    options = parser.parse_args()
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", options.slug):
        parser.error("El slug solo admite minúsculas, números y guiones.")
    if options.slug in TOOLS:
        parser.error("Ya existe una herramienta con ese slug.")
    folder = ROOT / "drafts" / options.slug
    folder.mkdir(parents=True, exist_ok=True)
    data = dict(slug=options.slug, group=options.group, name=options.name.replace('"', "'"))
    (folder / "tool.js").write_text(JS.format(**data), encoding="utf-8")
    (folder / "catalog_entry.py").write_text(PY.format(**data), encoding="utf-8")
    print(f"Borradores creados en {folder.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
