# EduMétrica · instrucciones para agentes

**Traspaso 14/12/2026:** el desarrollo y mantenimiento pasan a ChatGPT Work. Empieza por `PENDIENTES.md` (estado real y punto de reanudación). La web aún no está desplegada y GitHub está vacío.

Trabaja solo en EduMétrica. No modifiques otras webs de la fábrica ni sus cuentas, proyectos de Cloudflare, propiedades de Search Console o sitios de AdSense.

## Reglas de cálculo

- Las fórmulas viven en `assets/js/tools/*.js` y usan el motor de `core.js`. Usa números racionales exactos (`Q`, `q()`, `exact()`) siempre que el resultado sea racional; la coma flotante solo para funciones trascendentes, y muéstrala con `≈`.
- Nunca evalúes como código lo que escribe el visitante (`eval`, `new Function`, `innerHTML` con datos). La calculadora científica usa el analizador de `avanzadas.js`.
- Valida cada campo con `fail(campo, mensaje)`: el mensaje se muestra junto al campo. Rechaza en lugar de adivinar.
- Los pasos deben terminar en el valor mostrado. Las pruebas lo comprueban.
- Las prácticas usan `rng(semilla)`: deben ser reproducibles y su solución debe coincidir con la calculadora.
- No publiques una herramienta cuyo resultado no esté verificado con pruebas.

## Contenido y SEO

- Cada calculadora tiene URL propia, título y descripción únicos, fórmula, explicación, ejemplo resuelto, errores habituales, limitaciones, FAQ y relacionadas. Texto original; no copies de terceros.
- No generes páginas en masa ni variantes casi duplicadas. Añade herramientas solo cuando aporten una intención de búsqueda distinta (ver `SEO.md`).
- Terminología válida en España y Latinoamérica (desviación típica/estándar, tg/tan, sen/sin).
- No inventes volúmenes de búsqueda: usa Search Console o fuentes citadas con fecha.

## Publicidad y privacidad

- Público con menores: evita pedir datos personales, edad o registro. Antes de activar publicidad, verifica las opciones de tratamiento por edad y personalización aplicables a EduMétrica. Mantén los anuncios fuera de los formularios y resultados.
- No actives anuncios automáticos hasta que AdSense apruebe el sitio y se compruebe el mensaje de consentimiento en producción para EduMétrica, incluidos el rechazo directo y la reapertura.
- No pulses anuncios, no generes tráfico artificial, no crees cuentas publicitarias.
- No publiques credenciales, tokens, nombres ni correos personales. El autor de los commits es la identidad del proyecto.

## Antes de publicar

`python3 tests/site.py` sin fallos → commit → `python3 package.py` con las opciones de CLOUDFLARE_BUILD → subida directa en Cloudflare Pages (`edumetrica`) → `python3 scripts/check_production.py`. El proyecto de Cloudflare no tiene integración Git. Actualiza `CHANGELOG.md`, `PENDIENTES.md`, `NEXO.md` y la ficha de EduMétrica en `../FABRICA-WEBS.md` si existe.
