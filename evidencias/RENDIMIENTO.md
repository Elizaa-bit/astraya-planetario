# Evidencias de rendimiento — ASTRAYA

Medición previa (captura aportada por la usuaria, 8/12/2026, URL de producción de planetario):

| Métrica | 8.0 | 8.1 (por medir) |
|---|---:|---:|
| Performance | 39 | — |
| Accessibility | 100 | — |
| Best Practices | 96 | — |
| SEO | 90 | — |
| FCP | 5.0 s | — |
| LCP | 13.6 s | — |
| TBT | 700 ms | — |
| SI | 15.5 s | — |
| CLS | 0.012 | — |

Modo/dispositivo exactos de Lighthouse: confirmar en la siguiente medición. Mantener el mismo modo y condiciones para comparar.

1. Abrir la página de producción en Chrome, preferentemente ventana incógnita; Lighthouse Navigation, Desktop, mismas categorías y condiciones. Repetir tres veces y guardar la mediana y capturas.
2. Abrir la URL con `?directo=1` y medir también el arranque automático completo. Guardar ambas mediciones, sin sustituir una por otra. Probar en móvil y con 4G simulado.
3. En la página normal pulsar Iniciar exploración. F12 > Console: registrar los mensajes de primer cuadro y texturas iniciales. Registrar FPS del escenario una vez cargado. Verificar las tres vistas, tour, AR, catálogo y taller; probar cámara, micrófono y mano en HTTPS.
4. Si la puntuación no alcanza 80, revisar diagnósticos y el informe de `?directo=1` para decidir la siguiente optimización. No se han inventado datos de mediciones posteriores.
