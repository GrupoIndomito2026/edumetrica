# Pendientes y punto de reanudación

Actualizado el 14/12/2026, hora peninsular.

| Hito | Estado |
|---|---|
| Cloudflare Pages | Producción en https://edumetrica.pages.dev/. Subida directa `e1aaf489`, revisión de código `47b3a69`. Despliegue anterior `200d2481` disponible para revertir. |
| Cálculos | 25 herramientas en 7 categorías. 19.909 comprobaciones automáticas de fórmulas y pruebas de HTML, enlaces, SEO, recursos y configuraciones de compilación. Las 25 herramientas devolvieron un resultado con pasos a 390 px en la primera versión pública. |
| Search Console | Propiedad de prefijo verificada mediante etiqueta HTML. Sitemap de 27 URL enviado. El informe inicial mostró «No se ha podido obtener». El XML se abrió por HTTPS. Indexación por confirmar. |
| AdSense | Editor comprobado en la cuenta. Propiedad verificada mediante ads.txt, estado «Preparando» y revisión solicitada. Archivo público comprobado y «Autorizado» en el panel. Etiqueta oficial cargada y anuncios automáticos desactivados para este sitio. |
| Consentimiento | Mensaje europeo de Google publicado solo para EduMétrica, español predeterminado, rechazo directo en todos los territorios del mensaje, gestión de opciones y política HTTPS. En producción se observa carga de Funding Choices. La prueba forzada aún no muestra el diálogo; falta comprobar los tres recorridos y la reapertura. |
| Analítica | Web Analytics activada y beacon comprobado en producción. Tráfico e ingresos aún sin datos confirmados. Gasto adicional 0 €. |

## Recompilar y publicar

```bash
python3 package.py edumetrica-consentimiento.zip \
  --adsense-publisher pub-1129058538559051 --analytics --ad-script \
  --search-token vGGwD3Zws5t3PdPwUCq67ecVJWCPq_9JsGjWgoass1I \
  --contact-url https://github.com/GrupoIndomito2026/edumetrica/issues
```

Publica el ZIP en Cloudflare, Workers & Pages → edumetrica → Create deployment → Production. `package.py` ejecuta las pruebas. El token de Search Console es una etiqueta pública de verificación. Si se necesita una versión sin etiqueta de AdSense, compila con las mismas opciones omitiendo `--ad-script`; se conserva ads.txt.

## Próximas comprobaciones

1. Ejecutar `python3 scripts/check_production.py --publisher pub-1129058538559051` desde una terminal con red. En esta sesión la terminal no pudo resolver el host; el navegador sí abrió la portada, las herramientas, sitemap, robots, ads.txt y la página 404.
2. Confirmar que Search Console lea el sitemap y consultar la indexación. Registrar por separado envío, lectura e indexación.
3. Con el dominio aprobado, volver a probar `/?fc=alwaysshow&fctype=gdpr` en una sesión limpia. Verificar consentir, no consentir, gestionar opciones y reapertura desde el pie. Comprobar las opciones de tratamiento por edad y personalización aplicables al inventario educativo de EduMétrica antes de activar Auto Ads para este dominio. Evitar formatos que tapen la interfaz de cálculo.
4. Consultar el primer periodo comparable de Search Console, Cloudflare Web Analytics y AdSense. Mantener métricas e ingresos como desconocidos hasta disponer de datos. Revisar demanda y denominación según `SEO.md`.
