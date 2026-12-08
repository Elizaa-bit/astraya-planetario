# ASTRAYA · Observatorio digital
Reto 16 · Proyecto integrador, versión de desarrollo.

## Inicio
Descomprimir ASTRAYA.zip. Abrir la carpeta ASTRAYA (no solo planetario) en VS Code. Clic derecho en `index.html` → Open with Live Server. Requiere Internet para Three.js, Cannon-es y GSAP, y para el catálogo ampliado. No necesita GLB, Blender ni suscripciones. No abrir por file://. En caso de pantalla negra verificar F12 → Consola y conexión a cdn.jsdelivr.net. Se conserva el motor y las efemérides aproximadas del planetario del docente.

## Novedades
- Portada sobre escena 3D, navegación, fichas y selector de planetas; 15 texturas 2K locales (Venus superficie se alterna en Simulaciones), Tierra día/noche/nubes, halo atmosférico, anillos con canal alfa, Sol con resplandor y fondo galáctico. Escala visual comprimida, rotación ilustrativa; no fotografía como sustitución de geometría.
- Fases de Venus: producto escalar de las direcciones Venus–Sol y Venus–Tierra. k=(1+cos α)/2; α=60° → 0,75 (75%). Simulación de lunas galileanas en órbitas circulares y fase inicial ilustrativa; períodos aproximados NASA. El disco del panel representa la fase vista desde la Tierra, no necesariamente la orientación de cámara del planeta 3D. Sonificación educativa, no sonido propagándose en el vacío.
- Calendario: luna llena media, aproximación diaria de conjunciones <5° y picos típicos de lluvias de meteoros. No sustituye efemérides de precisión. 
- Laboratorio: telescopio, satélite y sonda con 12 piezas, separación, rearmado, gizmo, gravedad de prueba terrestre y deshacer.
- Copiloto original basado en intenciones, no LLM: seis nuevas herramientas, 12 datos con fuente, texto/voz/manos. Navegadores y permisos condicionan las funciones de voz y cámara.
- Cielo: catálogo Hipparcos de d3-celestial cargado desde CDN (hasta 2400 entradas más estrellas de referencia); en caso de error, solo las 30 estrellas identificadas de la base son de catálogo y se avisa. No se cuenta el fondo ilustrativo como catálogo real. Sensor móvil relativo, requiere calibración para apuntar al norte real; HTTPS y permiso. Reto élite aún por comprobar en teléfono.

## Arquitectura
`planetario/app.js`: integración y efemérides originales; `visual.js`: materiales y efectos; `ciencia.js`: cálculo y datos; `interfaz.js` y `astraya.css`: UI; `taller.js`: estructuras. `motor/`: base común Three.js, Cannon-es, UI, Web Audio, copiloto.

## Fuentes y créditos
- Código base: material docente S16_Apps, Reto 16. Mantiene su autoría original. Adaptación educativa con ChatGPT; declarar uso de IA y revisar/explicar el código individualmente en la demo.
- Texturas originales: Solar System Scope (https://www.solarsystemscope.com/textures/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Se mantienen archivos suministrados por el usuario. Materiales y composición modificados en Three.js. Las texturas de las lunas galileanas son aproximaciones, no mapas propios.
- Datos planetarios: https://ssd.jpl.nasa.gov/planets/phys_par.html ; https://science.nasa.gov/solar-system/ ; lunas: https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html ; https://science.nasa.gov/jupiter/jupiter-moons/ .
- Catálogo remoto: Olaf Frohn, d3-celestial, https://github.com/ofrohn/d3-celestial ; documentación https://ofrohn.github.io/data/ ; licencia del repositorio https://github.com/ofrohn/d3-celestial/blob/master/LICENSE .
- Meteoros: https://www.imo.net/resources/calendar/ (picos típicos orientativos).

## Evidencias y pruebas pendientes
Sintaxis JS y cálculo unitario de fracción iluminada comprobados. La sesión de creación no tuvo acceso a CDN; no se pudo ejecutar WebGL completo ni verificar catálogo remoto, GSAP, voz, manos, física, giroscopio o FPS. No afirmar que se ha completado la rúbrica. Deben realizarse pruebas de 5 usuarios/5 tareas, SUS, mejoras y segunda medición; build minificado, deploy HTTPS desde GitHub, Lighthouse >=80, Chrome/Edge/Firefox y celular, >=30 FPS y tamaño de dist <5 MB. No confundir peso del ZIP o fuente con build de producción. Verificar fechas y cálculos frente a fuentes astronómicas antes de presentar.

## ASTRAYA 2 · vista general y observatorio
- Vista general inicial: composición de exhibición con geometría 3D texturizada, Sol ampliado, iluminación propia, etiquetas seleccionables y rotación ilustrativa. No representa posiciones ni tamaños físicos. «Órbitas calculadas» conserva la escena orbital aproximada para la fecha elegida. «Vista limpia» oculta etiquetas y controles.
- Observatorio: gradiente de cielo según altura solar, panel con contraste, fecha aplicada desde un único estado temporal, acceso rápido a las 21:30, listado de astros con orientación al seleccionarlos, zoom manual y botones cardinales. Fondo decorativo opcional, no un mapa de posiciones reales.
- Telescopio móvil: requiere HTTPS, permiso y datos alpha/beta/gamma reales; si no llegan, vuelve al modo manual. La orientación sigue siendo relativa y depende del hardware/calibración. Debe probarse en un teléfono real; el navegador de PC no tiene por qué tener sensores.
- Calendario integrado en Observatorio; ingeniería accesible desde Laboratorio, con tres estructuras conservadas.
- Verificación de esta revisión: sintaxis de los módulos y contenido del ZIP. No se ha verificado el render WebGL ni el sensor en este entorno por bloqueo de acceso a CDN. Pendiente build de producción y pruebas de la rúbrica.

### Observatorio 3.0
Entra en Observatorio. Elige fecha/hora o los accesos Amanecer, Atardecer y Noche. Arrastra el cielo para cambiar de dirección. Usa el buscador de la derecha para centrar un astro; el filtro no predice clima ni brillo. En Instrumentos activa Telescopio y ajusta el campo de visión; Escape o Salir del telescopio recupera la vista amplia. En móvil los paneles comienzan plegados; usa + para abrir uno. El sensor necesita HTTPS, permisos y un dispositivo compatible; orientación relativa, no brújula de precisión. La fase lunar usa una elongación eclíptica aproximada. Los discos están ampliados por motivos didácticos y la vista ocular no representa el rendimiento óptico de un telescopio real. El paisaje costero, la contaminación lumínica y la textura de Vía Láctea son representaciones artísticas, no datos medidos; las posiciones de estrellas y planetas se calculan con el motor original. Las tres constelaciones disponibles son Orión, Cruz del Sur y Centauro (trazados parciales). El catálogo ampliado depende de conexión a Internet; se conserva el respaldo local de la versión anterior. Se necesita Internet para las bibliotecas CDN. Pruebas de UI realizadas con API simulada; el renderizado completo y los sensores quedan por comprobar en equipos reales.

## Panorama de Mollendo
La ilustración local `mollendo-panorama.webp` fue generada con IA a partir de las fotografías de referencia proporcionadas por la usuaria. No es una fotografía ni un mapa astronómico. «Explorar cielo interactivo» abre el observatorio calculado; En 4.0 se proyectaba un recorte nocturno; en 5.0 se elimina ese plano. No es un panorama fotográfico de 360°. Se mantienen los cálculos aproximados y las dependencias originales.

## 5.0 — Costa en volumen
Observatorio abre en la escena 3D. `costa3d.js` crea terreno, acantilado, rocas instanciadas, un castillo inspirado en Forga con torre, ventanas apuntadas, cornisas y balcones, e iluminación dependiente de la altura solar. Mar continuo con espuma y oleaje procedural; la costa permanece en todas las horas. La ilustración oficial se mantiene en «Imagen oficial» como fondo independiente, no como objeto 3D. El modelo de costa es artístico y de escala aproximada, no un escaneo ni una reconstrucción exacta. Las posiciones de los astros conservan el cálculo anterior. Se ha comprobado sintaxis e integridad del ZIP, no render WebGL completo (CDN inaccesible), FPS ni sensores.

## 6.0 — cumplimiento y preparación para entrega
Consulta `PRIMEROS_PASOS.md`, `pruebas/VERIFICACION.md` y `evidencias/RUBRICA.md`. Se mantiene el diseño de 5.0 y las 15 texturas; ocho mapas se recomprimieron sin cambiar su resolución. El catálogo opcional se descarga con `npm run catalogo`, si no está presente se intenta la fuente remota y se informa del respaldo de 30. Vite preparado con dos entradas HTML y GSAP de npm, manteniendo compatibilidad con Live Server por importmap. Build y deploy todavía no comprobados: no había acceso a npm ni a CDN en el entorno de trabajo. Las nueve pruebas automáticas de `npm test` son de lógica, no sustituyen pruebas de usuarios o WebGL. No se publicaron resultados ni URL ficticios. Calibración norte del sensor requiere referencia física y móvil HTTPS. Los autores del equipo deben completar nombres, roles y sus propios commits; se utilizó ChatGPT para adaptar y revisar código y generar la ilustración artística.


## ASTRAYA 7.0
Sistema solar → Comparar mundos; Laboratorio → Experimento de gravedad; Observatorio → Carta celeste circular. Datos de gravedad: https://nssdc.gsfc.nasa.gov/planetary/factsheet/ (valores de referencia aproximados, no suelo sólido para gigantes). La caída es un modelo ideal sin resistencia del aire; la carta usa las posiciones calculadas por el motor. Comandos: «compara planetas», «simula gravedad», «abre la carta celeste». 13 pruebas de Node y prueba aislada de interfaz con datos simulados. Pendiente build, renderizado integrado y sensores reales.
