# Cambios

## 1.0.1 · 2026-12-14

- La calculadora científica rechaza números adyacentes sin operador y resultados no finitos aunque el desbordamiento se produzca en un paso intermedio. Las potencias con base negativa conservan los paréntesis en la explicación.
- Los formularios funcionan localmente y carecen de envío de respaldo si JavaScript falla. La compilación con AdSense mantiene las restricciones de envío de formularios y encuadre.
- Primera publicación en Cloudflare Pages, verificación de Search Console, sitemap enviado y AdSense en revisión. Consentimiento europeo publicado en el panel y analítica habilitada.
- 19.909 comprobaciones de fórmulas superadas. Las 25 calculadoras públicas se probaron a 390 px.

## 1.0.1 · 2026-12-14 · traspaso

- Documentación de traspaso a ChatGPT Work: arquitectura, dependencias, Cloudflare, estado de servicios, errores conocidos y punto de reanudación.
- Punto de recuperación: etiqueta `recuperacion-pre-traspaso-2026-12-14` y paquete Git `.bundle`.
- Proyecto `edumetrica` creado en Cloudflare Pages (subida directa), todavía sin despliegue.
- Sin cambios de código; pruebas repetidas con 0 fallos.

## 1.0.0 · 2026-12-13

- Primera versión: 25 calculadoras con pasos, fórmula, ejemplo, errores habituales, limitaciones, FAQ y práctica con corrección (24 de ellas).
- Motor de aritmética racional exacta, radicales, decimales periódicos, analizador de expresiones sin `eval` y figuras SVG compatibles con CSP.
- Pruebas: 19 901 comprobaciones de fórmulas y verificación de la web generada (vista previa, producción, publicidad y vista autónoma).
- SEO: canonical, sitemap con las 27 URL indexables, datos estructurados (WebApplication, BreadcrumbList, FAQPage), páginas legales `noindex`, 404 propia.
- AdSense preparado: `ads.txt`, código condicionado a `--ad-script`, botón de preferencias de privacidad del CMP de Google y políticas actualizadas.
