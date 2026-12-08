# Protocolo de verificación — completar en el navegador real

| ID | Acción | Resultado esperado | Resultado real / evidencia |
|---|---|---|---|
| M1a | Laboratorio → Fases de Venus; ángulo 60°, 90°, 180° | 75%, 50%, 0%; sonido cambia con ángulo | Pendiente |
| M1b | Lunas de Júpiter, acelerar y pausar | Ío, Europa, Ganímedes, Calisto orbitan y pausan | Pendiente |
| M1c | Observatorio, catálogo cargado | ≥300 estrellas identificadas con magnitud, no fondo ficticio | Pendiente |
| M2 | Calendario, elegir diciembre y otro mes | Eventos aproximados del mes local, selección cambia cielo | Pendiente |
| M3 | Copiloto: ¿qué puedo ver esta noche a las 9? | Fecha de hoy en Perú, 21:00, lista por altura descendente | Pendiente |
| IA | Prueba fases de Venus, lunas galileanas, viaje a Saturno, taller, calendario | Cambia la escena y reporta acción | Pendiente |
| IA | Pregunta desconocida; luego prueba por voz y mano | No lo sé; micrófono y gestos funcionales o aviso | Pendiente |
| 3D | En cada modelo, separar, mover una pieza, rearmar, física, deshacer | Tres modelos manipulables y restauración correcta | Pendiente |
| GSAP | Sistema solar, recorrido cinematográfico; interrumpir clic | Transiciones continuas; no se queda bloqueada | Pendiente |
| Costa | Amanecer, día, atardecer, noche; vista limpia | Costa 3D visible, fase lunar finita, paneles recuperables | Pendiente |
| Élite | HTTPS en móvil, sensor, calibración norte, rotar y desactivar | Orientación real con respuesta; manual disponible | Pendiente |
| QA | Consola F12 durante todos los pasos | Sin errores de ejecución | Pendiente |

## Evidencia científica
k = (1 + cos α)/2. Con α=60°, cos α=0,5; k=0,75. Con 90°, k=0,50; con 180°, k=0. Ejecuta `npm test`: los tests verifican fórmula y vectores, hora peruana, calendario y catálogo de hechos. Los eventos y efemérides son aproximaciones; contrastar fechas reales con fuentes de precisión y registrar diferencias. No se ha verificado la precisión observacional en esta entrega.

## Prueba adicional de AR (8.0)
1. Abrir sitio HTTPS en el celular. Observatorio → Explorar cielo real; permitir cámara y sensor. Comprobar imagen de la cámara trasera.
2. Apuntar hacia norte geográfico cerca del horizonte; calibrar. Registrar rumbo y altura, girar hacia este y verificar aproximadamente 90°. Inclinar arriba y abajo.
3. Contrastar Luna o una estrella brillante visible con una referencia astronómica independiente para la misma hora y localidad. Ajustar campo visual y registrar error aproximado; no confundir etiquetas con detección óptica.
4. Cerrar y comprobar que el indicador de cámara desaparezca. Si se deniega permiso, comprobar aviso y salida hacia modo manual.
Resultado físico: pendiente. Prueba aislada Chromium: cámara de canvas y sensor sintético, apertura, calibración, proyección y cierre correctos.
