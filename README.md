# EduMétrica

Calculadoras de matemáticas gratuitas con resolución paso a paso para estudiantes, docentes y familias de España y Latinoamérica.

- Producción: https://edumetrica.pages.dev/ (Cloudflare Pages, subida directa).
- Repositorio: https://github.com/GrupoIndomito2026/edumetrica. El historial original se conserva en el repositorio local y su copia de recuperación.
- 25 calculadoras en 7 categorías: aritmética, álgebra, geometría, estadística, probabilidad, trigonometría y matemáticas avanzadas.
- Web estática generada con Python 3 (biblioteca estándar). Sin dependencias, sin base de datos y sin servidores de cálculo.
- Todo se calcula en el navegador con JavaScript propio: aritmética racional exacta con `BigInt`, radicales simplificados, decimales periódicos y un analizador de expresiones sin `eval`.
- Sin inteligencia artificial por visitante: pasos, explicaciones y ejercicios se generan con algoritmos deterministas.

## Estructura

| Ruta | Contenido |
|---|---|
| `catalog.py` | Catálogo: campos, valores de ejemplo, fórmula, explicación, errores habituales, limitaciones, FAQ, relacionadas y valor esperado del ejemplo. |
| `build.py` | Generador del HTML, sitemap, robots, `ads.txt`, `_headers` y páginas legales. |
| `assets/js/core.js` | Motor: números racionales exactos, lectura segura de entradas, formato español, radicales, figuras SVG, semillas de práctica y corrección de respuestas. |
| `assets/js/tools/*.js` | Fórmulas por categoría. Cada herramienta devuelve filas de resultado, pasos y figura opcional; cada práctica, un enunciado reproducible. |
| `assets/js/ui.js` | Formularios, errores accesibles, resultados, pasos y práctica. |
| `assets/js/consent.js` | Botón «Preferencias de privacidad» (mensaje de Google CMP). Solo se carga con publicidad. |
| `tests/math.test.js` | Casos de fórmulas: resultados conocidos, negativos, decimales, fracciones, división por cero, extremos, entradas incorrectas, sin solución y varias soluciones. |
| `tests/site.py` | Ejecuta las pruebas de fórmulas y verifica la web generada (HTML, SEO, enlaces, sitemap, cabeceras, AdSense). |
| `package.py` | ZIP de producción validado para la subida directa a Cloudflare Pages. |
| `scripts/check_production.py` | Comprobación de la web publicada (solo lectura). |
| `scripts/new_tool.py` | Esqueleto de una calculadora nueva. |

## Comandos

```bash
python3 tests/site.py                      # todas las pruebas (usa Node.js o JavaScriptCore de macOS)
python3 build.py                           # vista previa no indexable en dist-preview/
python3 build.py --production --out dist --adsense-publisher pub-1129058538559051 --analytics --ad-script
python3 package.py /ruta/edumetrica.zip --adsense-publisher pub-1129058538559051 --analytics --ad-script --search-token vGGwD3Zws5t3PdPwUCq67ecVJWCPq_9JsGjWgoass1I --contact-url https://github.com/GrupoIndomito2026/edumetrica/issues
python3 scripts/check_production.py https://edumetrica.pages.dev --publisher pub-1129058538559051
python3 scripts/new_tool.py nombre-herramienta --group algebra --name "Nombre"
```

Opciones de `build.py`: `--production` (canonical, sitemap, indexable), `--adsense-publisher pub-…` (ads.txt), `--ad-script` (carga el código de AdSense y el botón de consentimiento; mantiene las restricciones de envío de formularios, URL base y uso en marcos), `--search-token` (etiqueta de Search Console), `--analytics` (Cloudflare Web Analytics en CSP y políticas), `--contact-url` (canal público de contacto). Sin `--production` todo lleva `noindex` y `X-Robots-Tag`.

## Arquitectura

1. `catalog.py` declara cada calculadora (campos, contenido y valor esperado del ejemplo).
2. `build.py` genera HTML estático por página: portada, 25 calculadoras en `/calculadoras/<slug>/`, metodología, contacto, privacidad, cookies, aviso legal y 404, además de `sitemap.xml`, `robots.txt`, `ads.txt`, `_headers` y `favicon.svg`.
3. En el navegador, cada página carga `core.js`, el archivo de su categoría en `tools/` y `ui.js`. `ui.js` lee el formulario, llama a `EduMath.tools[slug](valores)` y pinta filas, figura SVG y pasos. La práctica usa `EduMath.practice[slug](semilla)` y corrige con `EduMath.accepts`.
4. No hay servidor, base de datos, cuentas, formularios de contacto, cookies propias ni llamadas a APIs. Única carga externa: la etiqueta de AdSense cuando se compila con `--ad-script`. Cloudflare Web Analytics se activa desde el panel de Cloudflare (inyecta su propio script).

Diseño propio (verde azulado `#0f3d3e`, ámbar `#f4b942`, papel `#fbfaf6`), responsive (puntos de corte 900 y 560 px), HTML semántico, etiquetas vinculadas, errores con `aria-invalid` y región de resultado `aria-live`. Con anuncios desactivados, `_headers` aplica una CSP estricta (`script-src 'self'`).

## Dependencias y entorno

- Python 3.9 o superior, solo biblioteca estándar.
- Para las pruebas de fórmulas: Node.js si está instalado; si no, JavaScriptCore de macOS (`/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc`).
- Sin npm, sin paquetes externos, sin claves ni variables de entorno.

## Despliegue en Cloudflare Pages

- Cuenta: la cuenta existente de Cloudflare del propietario (la misma que alberga las demás webs de la fábrica).
- Proyecto: `edumetrica`, creado el 14/12/2026 por **subida directa** (sin integración Git, igual que las demás webs). Un proyecto de subida directa no puede convertirse después en proyecto con Git.
- Sin variables, sin dominio personalizado, sin funciones.
- Para publicar: `python3 package.py <ruta>.zip` con las opciones de `CLOUDFLARE_BUILD` (en `PENDIENTES.md`) y subir el ZIP en *Workers & Pages → edumetrica → Create deployment → Deploy site*.
- Después: `python3 scripts/check_production.py https://edumetrica.pages.dev --publisher pub-1129058538559051`.

## Mantenimiento

1. Cambia fórmulas en `assets/js/tools/` y contenidos en `catalog.py`.
2. Añade pruebas en `tests/math.test.js`; si cambias el ejemplo de una página, actualiza `expect`.
3. Ejecuta `python3 tests/site.py`.
4. Actualiza `CHANGELOG.md` y `PENDIENTES.md`; haz commit en `main`, sincroniza GitHub y publica el ZIP validado.
5. Tras el despliegue, `python3 scripts/check_production.py`.

Consulta `AGENTS.md` para las reglas de trabajo y `SEO.md` para la investigación y el mapa de palabras clave.
