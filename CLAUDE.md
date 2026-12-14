# EduMétrica · Claude Code

**Proyecto traspasado a ChatGPT Work el 14/12/2026.** No modifiques EduMétrica salvo que el propietario lo pida expresamente, para evitar conflictos. Estado y reanudación: `PENDIENTES.md`.

Lee `AGENTS.md` (reglas) y `README.md` (estructura y comandos). Estado y próximos pasos: `PENDIENTES.md`.

- Pruebas: `python3 tests/site.py`. No hay Node.js obligatorio: en macOS se usa JavaScriptCore.
- Vista previa local: `python3 build.py` y sirve `dist-preview/` con `python3 -m http.server`.
- Usa aritmética exacta del motor (`core.js`); muestra `≈` en todo valor aproximado.
- Los números se muestran con coma decimal y espacio de miles a partir de 5 cifras; en coordenadas y listas separa con punto y coma.
- No toques otras webs de la carpeta padre.

- Publicación: `package.py` genera el ZIP de subida directa. Usa la configuración vigente de `PENDIENTES.md`.
