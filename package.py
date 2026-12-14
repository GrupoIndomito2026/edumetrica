"""Genera un ZIP de producción validado para la subida directa (Direct Upload) a Cloudflare Pages.

Ejemplo (configuración publicada):
  python3 package.py /tmp/edumetrica.zip --adsense-publisher pub-1129058538559051 --analytics \
      --contact-url https://github.com/USUARIO/edumetrica/issues
Añade --search-token TOKEN tras obtenerlo en Search Console y --ad-script cuando AdSense
y el mensaje de consentimiento estén listos.
"""
import argparse
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from build import DEFAULT_ORIGIN, ROOT


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("output", type=Path, help="Ruta del ZIP que se subirá a Cloudflare Pages")
    parser.add_argument("--origin", default=DEFAULT_ORIGIN)
    parser.add_argument("--adsense-publisher")
    parser.add_argument("--search-token")
    parser.add_argument("--analytics", action="store_true")
    parser.add_argument("--ad-script", action="store_true")
    parser.add_argument("--contact-url")
    options = parser.parse_args()
    subprocess.run([sys.executable, str(ROOT / "tests/site.py")], check=True)
    with TemporaryDirectory() as folder:
        output = Path(folder)
        command = [sys.executable, str(ROOT / "build.py"), "--production", "--out", folder, "--origin", options.origin]
        for flag in ("adsense_publisher", "search_token", "contact_url"):
            if getattr(options, flag):
                command += ["--" + flag.replace("_", "-"), getattr(options, flag)]
        for flag in ("analytics", "ad_script"):
            if getattr(options, flag):
                command.append("--" + flag.replace("_", "-"))
        subprocess.run(command, check=True)
        home = (output / "index.html").read_text(encoding="utf-8")
        if f'rel="canonical" href="{options.origin.rstrip("/")}/"' not in home:
            sys.exit("El canonical de la portada no coincide con el origen solicitado.")
        if options.search_token and f'content="{options.search_token}"' not in home:
            sys.exit("Falta la etiqueta de verificación de Search Console.")
        with ZipFile(options.output, "w", ZIP_DEFLATED) as package:
            for file in sorted(output.rglob("*")):
                if file.is_file():
                    package.write(file, file.relative_to(output))
    print(options.output.resolve())


if __name__ == "__main__":
    main()
