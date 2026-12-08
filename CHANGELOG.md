## 8.0.0 — Exploración del cielo real
- Antes: sensor orientaba únicamente la escena virtual; ahora: botón visible, cámara trasera, superposición aproximada de astros y líneas calculadas, hora actual, calibración, campo visual ajustable y liberación de cámara.
- Preferencia por eventos de orientación absoluta cuando existen; mantiene modo virtual y manual.
- Seis pruebas nuevas de orientación/proyección y comprobación aislada con cámara y eventos simulados.
- Pendientes: build en equipo del estudiante, precisión de alineación en celular real, nueva medición de FPS y usabilidad.

# ASTRAYA 7.0 — Atlas y física planetaria

- Comparador interactivo de cuerpos con diámetro relativo, período orbital y gravedad de referencia NASA.
- Laboratorio de caída libre con dos mundos, altura, masa, tiempos, velocidad y peso; ejemplo manual y sonido al llegar.
- Carta celeste cenital interactiva con filtros y fecha.
- Tres comandos del copiloto adicionales.
- Se conservan escena solar, costa 3D, taller y funciones anteriores.

# Antes → después
- Interfaz original de paneles → portada y navegación ASTRAYA, paneles a demanda, fichas y selector visual.
- Esferas de colores → texturas 2K aportadas, anillos, nubes y efecto día/noche.
- Catálogo pequeño → integración de catálogo remoto con aviso de fallo y respaldo original.
- Movimiento orbital original → laboratorio de fases de Venus y lunas galileanas, calendario aproximado.
- Copiloto original → seis herramientas y doce datos nuevos con fuentes.
- Herramientas comunes → 3 estructuras espaciales desmontables.
- Recorridos originales → timeline GSAP y audio educativo asociado.
- Sensor de orientación añadido (pendiente de prueba real).

## Revisión 2
- Vista general de órbitas pequeñas → composición cinematográfica 3D con planetas ampliados y etiquetas, modo orbital conservado por separado.
- Observatorio con fecha desincronizada y bajo contraste → selector con aplicación explícita, panel oscuro, gradiente día/noche, acceso a noche y telescopio manual.
- Activación de sensor sin verificar eventos → confirmación solo al recibir datos reales y regreso a manual si no se reciben.
- Cinco pestañas → tres; calendario en Observatorio e ingeniería en Laboratorio.

## 3.0 — Observatorio costero
- Se conserva el sistema solar, las texturas y los módulos de ingeniería de 2.0.
- Nuevo cielo 3D con crepúsculo orientado al Sol, horizonte costero procedural por capas, mar y control de contaminación lumínica ilustrativa.
- Panel lunar con fase geométrica aproximada y sombreado del disco; brújula y altura de la cámara; control de fecha/hora, preajustes y avance temporal.
- Búsqueda y selección de astros, etiquetas proyectadas, selector de tres constelaciones y modos educativo/realista.
- Ocular circular con retícula, zoom manual y cierre con Escape; acceso al sensor móvil anterior con mensajes de compatibilidad.
- Paneles plegables y navegación adaptada a móvil. El calendario se conserva.
- Pruebas: sintaxis JS, ZIP, interacción de la UI con API simulada en Chromium. Pendiente: renderizado WebGL integrado, FPS, sensores físicos y pruebas con usuarios.

## 4.0 — Mollendo
- Panorama oficial ilustrado de Castillo Forga; acceso separado a la carta celeste 3D.
- Recorte del litoral proyectado en un sector nocturno (orientación artística, no calibrada).
- Fase lunar: corrección del acceso a coordenadas ecuatoriales (array).
- Sistema solar y taller conservados.

## 5.0 — Costa en volumen
- Plano recortado visible solo de noche → escenario 3D continuo día y noche, con arquitectura, acantilado y mar procedural.
- Entrada por imagen fija → entrada directa a la carta celeste con costa 3D; imagen oficial separada.
- Nuevo preajuste Día (12:00); luces ligadas a altura solar.
- Arquitectura repetida instanciada para reducir llamadas de dibujo.
- Sistema solar, taller, catálogo, copiloto y calendario conservados.

## 6.0
- Hora del copiloto: usa día de Perú, admite horas/minutos y números escritos; «esta noche» toma la fecha actual, no la simulada.
- Calendario lunar: límites civiles del mes en UTC−5. Pruebas automáticas de fechas, geometría de Venus y conjunciones sintéticas.
- Sensor: calibración explícita al norte geográfico; no afirmar precisión sin prueba real. Catálogo: contador de estrellas identificadas y magnitud visible.
- Taller: snapshot antes de gravedad y pausa al deshacer desde el panel. Conserva tres estructuras.
- Cache de texturas, rutas estáticas aptas para Vite, compresión WebP de ocho mapas 2K; importmap preservado en Live Server.
- Configuración de build, descarga opcional de catálogo y despliegue, plantillas QA/SUS, capturas históricas y matriz de rúbrica. Build, pruebas reales y publicación pendientes.

## 8.1.0 — Optimización de arranque
- Antes: Lighthouse reportó rendimiento 39, FCP 5,0 s, LCP 13,6 s, TBT 700 ms, SI 15,5 s, CLS 0,012 (captura de la evaluación de la usuaria en producción).
- Después (implementación, pendiente de medir): bienvenida HTML sin motor ni fuentes remotas bloqueantes; el botón ya existente carga el 3D, mide primer cuadro y texturas; costa y taller se construyen al acceder; iluminación ambiental, GSAP y catálogo fuera del arranque crítico; render 3D omitido cuando no es visible durante AR/foto o pestaña oculta. Se conservan modelos, texturas 2K, animaciones y AR.
- Se evita pedir el catálogo local inexistente en el build; si se genera antes del build se usa primero. Añadida descripción HTML.
- No se afirma un puntaje Lighthouse posterior hasta medirlo en producción. Probar también `?directo=1` y registrar el tiempo de inicio 3D, además de la portada.
