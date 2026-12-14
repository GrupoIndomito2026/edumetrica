# SEO de EduMétrica

Investigación del 13/12/2026 con búsquedas web estándar (Google/Bing vía buscador del asistente). **No hay volúmenes de búsqueda medidos**: no se dispone de herramientas de palabras clave y no se estiman. La demanda se validará con Search Console (impresiones y consultas por país) a partir de las 4–8 semanas de indexación.

## Mercado e intención

Estudiantes de ESO, bachillerato, FP y primeros cursos universitarios, docentes y familias de España y Latinoamérica. Intención principal: resolver o comprobar un ejercicio concreto y entender el procedimiento («paso a paso»). Las consultas observadas combinan la operación con «calculadora», «online», «paso a paso», «resolver» o «con explicación».

## Competencia observada (SERP del 13/12/2026)

| Competidor | Observación |
|---|---|
| [Omni Calculator · ecuaciones de segundo grado](https://omnicalculator.com/es/matematicas/calculadora-de-ecuaciones-de-segundo-grado-cuadraticas) | Muy presente en matemáticas y estadística. Resultado decimal; pasos limitados. |
| [Omni · desviación estándar](https://www.omnicalculator.com/es/estadistica/calculadora-de-desviacion-estandar) | Explicación larga; pocas comprobaciones intermedias. |
| [Hacé Cuentas · ecuaciones](https://hacecuentas.com/resolver-ecuaciones), [MCD y MCM](https://hacecuentas.com/calculadora-mcd-mcm-maximo-divisor-minimo-multiplo), [regla de tres](https://hacecuentas.com/calculadora-regla-de-tres-simple) | Argentina; muchas herramientas, foco en resultado. |
| [MiniWebtool · simplificar fracciones](https://miniwebtool.com/es/simplificador-de-fracciones/), [científica](https://miniwebtool.com/es/calculadora-cientifica/) | Traducciones; poco contenido educativo. |
| [Calcuris · proporciones](https://calcuris.com/es/matematicas/calculo-proporcion/) | Proporciones y regla de tres. |
| [CodeItBro · sistemas](https://www.codeitbro.com/es/tool/system-of-equations-calculator) | Sistemas lineales traducidos. |
| [Omni · notas con porcentaje](https://www.omnicalculator.com/es/otros/calculadora-de-notas-con-porcentaje), [Economipedia · media ponderada](https://economipedia.com/definiciones/media-ponderada.html) | Media ponderada de notas: intención muy escolar. |

La denominación «EduMétrica» no mostró resultados en conflicto en buscadores el 13/12/2026. Comprobación en OEPM/TMview: pendiente (ver `PENDIENTES.md`).

## Diferenciación

- Resultados exactos: fracciones, radicales (6√2), π (25π) y decimales periódicos (0,8(3)), además del decimal.
- Pasos generados por algoritmo con comprobación final (sustitución, A·A⁻¹ = I, Vieta, a·b = mcd·mcm).
- Ejercicios de práctica reproducibles con corrección y solución paso a paso.
- Figuras SVG (parábola, rectas, triángulos, circunferencia goniométrica, diagramas de Venn, histogramas).
- Terminología de España y Latinoamérica; escalas de notas 0–10, 1–7 y 0–5.

## Mapa de páginas y consulta objetivo

Cada URL apunta a una intención distinta; no hay variantes por número ni páginas generadas en masa.

| URL | Consulta objetivo (observada en SERP) |
|---|---|
| `/calculadoras/porcentajes/` | calculadora de porcentajes paso a paso |
| `/calculadoras/regla-de-tres/` | regla de tres directa e inversa calculadora |
| `/calculadoras/fracciones/` | calculadora de fracciones (suma, resta, multiplicación, división) |
| `/calculadoras/simplificar-fracciones/` | simplificar fracciones · decimal a fracción generatriz |
| `/calculadoras/maximo-comun-divisor/` | calculadora mcd |
| `/calculadoras/minimo-comun-multiplo/` | calculadora mcm |
| `/calculadoras/numeros-primos/` | es primo · descomposición en factores primos |
| `/calculadoras/potencias-y-raices/` | calculadora de potencias · simplificar raíces |
| `/calculadoras/notacion-cientifica/` | convertir a notación científica |
| `/calculadoras/ecuacion-primer-grado/` | resolver ecuaciones de primer grado paso a paso |
| `/calculadoras/ecuacion-segundo-grado/` | ecuaciones de segundo grado paso a paso |
| `/calculadoras/sistemas-de-ecuaciones/` | sistemas de ecuaciones 2x2 y 3x3 |
| `/calculadoras/teorema-de-pitagoras/` | calculadora teorema de Pitágoras |
| `/calculadoras/areas-figuras/` | calculadora de áreas de figuras planas |
| `/calculadoras/volumenes/` | calculadora de volúmenes de cuerpos geométricos |
| `/calculadoras/media-mediana-moda/` | calculadora de media, mediana y moda |
| `/calculadoras/desviacion-estandar/` | calculadora desviación típica / estándar |
| `/calculadoras/media-ponderada/` | calcular nota media ponderada |
| `/calculadoras/probabilidad/` | calculadora de probabilidad |
| `/calculadoras/combinatoria/` | combinaciones y variaciones calculadora |
| `/calculadoras/grados-radianes/` | convertir grados a radianes |
| `/calculadoras/razones-trigonometricas/` | calculadora seno coseno tangente |
| `/calculadoras/logaritmos/` | calculadora de logaritmos |
| `/calculadoras/matrices-determinantes/` | calculadora de determinantes · matriz inversa |
| `/calculadoras/calculadora-cientifica/` | calculadora científica online |

## Canibalización con otras webs de la fábrica

- FinanMétrica cubre variación porcentual, descuentos e IVA; EduMétrica solo el porcentaje escolar (parte, tanto por ciento y total) y no enlaza a precios ni impuestos.
- HogarMétrico calcula metros cuadrados de estancias y volumen de piscinas; EduMétrica, áreas y volúmenes de figuras geométricas con fórmula y deducción.
- PsicoTest cubre psicotécnicos; EduMétrica no tiene series ni cálculo mental cronometrado.

## Técnico

Canonical absoluto a `https://edumetrica.pages.dev`, sitemap con 27 URL (portada, metodología y 25 calculadoras) y `lastmod`, `robots.txt` con sitemap, legales y contacto `noindex, follow`, 404 propia `noindex`, vistas previas `noindex` (meta y `X-Robots-Tag`). Datos estructurados: `WebSite` (portada), `WebApplication` + `BreadcrumbList` + `FAQPage` (calculadoras). Sin dependencias externas salvo AdSense cuando está activo.

## Contraste del 14/12/2026

Las búsquedas de «ecuaciones de segundo grado paso a paso» y «desviación típica muestral» mostraron calculadoras que ya publican raíces exactas, gráficas y tablas de cálculo. EduMétrica debe competir por la combinación de práctica corregida, comprobación del resultado y claridad del procedimiento. Se mantiene una sola URL por intención. No se midieron posiciones, tráfico ni volúmenes. [Toolmio](https://toolmio.es/es/resolver-ecuaciones/) · [Clic Tools](https://clic.tools/es/tools/ecuacion-segundo-grado/) · [Pocketnote](https://pocketnote.app/es/tools/standard-deviation-calculator)

Search Console verificó el prefijo de producción y aceptó el envío de `sitemap.xml`. El XML público contiene 27 URL; quedan por comprobar la lectura en el informe y la indexación.

## Próximas ampliaciones (solo con datos de Search Console)

Inecuaciones, polinomios (Ruffini), derivadas básicas, funciones (dominio, vértice), interés compuesto escolar, estadística bidimensional (correlación). Añadir solo si hay impresiones relacionadas o consultas sin página.
