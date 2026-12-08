# ASTRAYA 6.0 — cómo ejecutar y entregar

## 1. Probar la aplicación como antes
1. Descomprime el ZIP en una carpeta nueva. Abre la carpeta ASTRAYA completa en VS Code.
2. Clic derecho en `planetario/index.html` → Open with Live Server. Internet necesario para bibliotecas, voz/mano según navegador y catálogo remoto si no se descarga.
3. Abre F12 → Consola. Revisa Sistema solar, Observatorio y Laboratorio. Usa `pruebas/VERIFICACION.md` para registrar resultados reales.

## 2. Preparar producción (desde terminal en ASTRAYA)
Instala Node.js compatible con Vite 7 (20.19+ o 22.12+). Ejecuta:

```sh
npm install
npm test
npm run catalogo
npm run build
npm run preview
```

`npm run catalogo` descarga hasta 2400 entradas reales; requiere internet. Si falla, no declares el catálogo offline completo. El build incluye el catálogo local si existe. Conserva créditos y licencia de datos. El build reporta el peso real de `dist`; meta <5 MB. Si falla npm install, revisa conexión y versión de Node. No se requiere Node para el modo Live Server.

## 3. Publicación
Crea un repositorio GitHub con el equipo; cada integrante realiza sus propios commits reales. Sube fuentes y package-lock.json generado por npm; no node_modules ni dist. Vercel: Add New → Project → importar repo → Framework Vite → Deploy. Alternativa: Netlify desde GitHub, build `npm run build`, publish `dist`. Configuración incluida. Comprueba la URL HTTPS. No se ha creado ni publicado una URL desde este ZIP.

## 4. Telescopio móvil
Desde la URL HTTPS, abre Observatorio en tu celular. Activa Sensor móvil, acepta permisos, mueve el teléfono. Apunta hacia el norte geográfico cerca del horizonte y pulsa Calibrar norte; luego apunta al cielo. Compara con la brújula/astro conocido. Si no llegan datos, utiliza modo manual. El modelo depende del sensor, no equivale a un instrumento calibrado profesional. Firefox puede no ofrecer reconocimiento de voz: usa texto.

## 5. Entrega
Guarda las capturas reales, mediciones, encuesta y video. Utiliza las plantillas de `pruebas/` y `evidencias/`. No rellenes con datos ficticios. La guía del profesor, páginas 12–19, prevalece sobre esta guía auxiliar.
