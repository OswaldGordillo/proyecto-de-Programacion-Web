# Matriz de pruebas funcionales

**Fecha de ejecución:** 2 de diciembre de 2026  
**Entorno:** Microsoft Edge 158 en Windows, servidor local `python -m http.server 8000`.  
**Automatización:** Node.js 26 con jsdom para los módulos y Puppeteer Core para el flujo entre páginas.  
**Resoluciones verificadas:** 375×900, 390×900 y 1440×1000.

## Casos ejecutados

| ID | Módulo | Caso de prueba | Acción o datos | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|---|
| CP-01 | Portada | Carga de la pantalla de acceso | Abrir `index.html` | Formulario de correo y botón de Google visibles | Formulario y botón presentes | Aprobado |
| CP-02 | 1 | Presupuesto inicial | Abrir `inicio.html` con datos demo | 1.440 − 480 de sueño − 540 de compromisos = 420 min (7 h) | 7 h | Aprobado |
| CP-03 | 1 | Recálculo por sueño | Cambiar horas de sueño de 8 a 9 | Saldo pasa de 7 h a 6 h en el DOM | 6 h | Aprobado |
| CP-04 | 1 | Agregar compromiso | Agregar «Clases» con 120 min | Saldo baja 2 h y el compromiso queda en la lista | 4 h con sueño de 9 h | Aprobado |
| CP-05 | 1 | Eliminar compromiso | Eliminar «Clases» | Saldo sube 2 h y el compromiso desaparece | 6 h | Aprobado |
| CP-06 | 1 | Persistencia entre páginas | Agregar «Clases» en Configuración y navegar a Inicio | El saldo y el compromiso se conservan en la sesión | 5 h y «Clases» visible | Aprobado |
| CP-07 | 2 | Cuarta prioridad | Crear una prioridad con 60 min de meta | Se permite: 4 de 4 activas | Tarjeta creada y contador 4 de 4 | Aprobado |
| CP-08 | 2 | Quinta prioridad | Intentar crear otra prioridad activa | Se bloquea y se muestra un mensaje informativo | Sin tarjeta nueva; alerta de máximo 4 | Aprobado |
| CP-09 | 2 | Mínimo de prioridades | Desactivar hasta quedar con 2 y volver a intentarlo | Se impide bajar de 2 activas | Siguen 2 activas; alerta de mínimo | Aprobado |
| CP-10 | 3 | Campos obligatorios | Enviar el formulario de actividad vacío | No se guarda la actividad | Lista permanece con 10 registros | Aprobado |
| CP-11 | 3 | Registro válido | Actividad 10:00–11:00 del 6/01/2030, categoría Estudio | Se guarda y aparece en la agenda | Actividad creada | Aprobado |
| CP-12 | 3 | Coherencia temporal | Actividad 12:00–11:00 | Se rechaza por hora final no posterior | Mensaje «estrictamente posterior» | Aprobado |
| CP-13 | 3 | Cruce de horario | Actividad 10:30–11:30 en la misma fecha que CP-11 | Se rechaza y se informa el cruce | Mensaje con nombre y rango del cruce | Aprobado |
| CP-14 | 3 | Filtro por categoría | Filtrar la agenda por «Trabajo» | Solo se muestran actividades de esa categoría | 4 actividades visibles de 10 | Aprobado |
| CP-15 | 4 | Totales de auditoría | Abrir `auditoria.html` con datos demo | 21 h registradas, 2 h 30 min de ahorro potencial y 4 categorías | 21 h, 2 h 30 min, 4 barras | Aprobado |
| CP-16 | 4 | Habilitar meta | Cambiar una actividad a «Reducir» | Se muestra el campo de meta y pasa a obligatorio | Campo visible, `required` y enfocado | Aprobado |
| CP-17 | 4 | Meta obligatoria | Guardar «Reducir» sin meta | Se rechaza y no cambia el estado | Alerta; la actividad sigue en «Mantener» | Aprobado |
| CP-18 | 4 | Meta válida | Guardar «Reducir» con meta de 60 min sobre una actividad de 2 h | Se guarda y el ahorro sube 60 min | Estado «reducir», ahorro 3 h 30 min | Aprobado |
| CP-19 | 5 | Comparativa semanal | Abrir `revision.html` con datos demo | Planeado 11 h 30 min, ejecutado 21 h, cumplimiento 183 % | Valores coinciden y hay 4 filas | Aprobado |
| CP-20 | Transversal | Navegación activa | Abrir `actividades.html` | El menú marca «Actividades» con `aria-current` | Enlace activo correcto | Aprobado |
| CP-21 | Transversal | Responsive | Capturas a 375, 390 y 1440 px | Sin desbordamiento horizontal de la página | `scrollWidth` igual al viewport; el planificador tiene scroll propio | Aprobado |
| CP-22 | Transversal | Cerrar sesión | Confirmar el cierre y volver a la portada | Se cierra la sesión y los datos de la cuenta se conservan | Vuelve a la portada; al reingresar reaparecen los datos | Aprobado |
| CP-23 | Transversal | Aislamiento entre cuentas | Registrar una actividad con `ana@mail.com` y entrar con `luis@mail.com` en otra pestaña | La cuenta nueva no muestra las tareas de la otra | Luis ve 0 actividades; Ana conserva la suya | Aprobado |
| CP-24 | Transversal | Acceso protegido | Abrir `inicio.html` sin sesión | Redirige a `index.html` | Redirige a la portada | Aprobado |
| CP-25 | Mascota | XP y nivel con datos demo | Entrar con `demo@google.com` | 180 XP, nivel 4, barra al 0 % | Valores coinciden | Aprobado |
| CP-26 | Mascota | Aviso de XP al registrar | Registrar tres actividades con una cuenta nueva | Avisos «+10 XP» y subida a nivel 2 al llegar a 20 XP; la barra lateral se actualiza sin cambiar de página | 10, 20 y 30 XP; avisos correctos | Aprobado |

## Pruebas de lógica aislada

| ID | Función | Caso | Resultado |
|---|---|---|---|
| CL-01 | `UI.minutosEntre` | 08:00–10:00 | 120 min |
| CL-02 | `UI.minutosEntre` | 10:00–10:00 | 0 min (rechazado) |
| CL-03 | `UI.formatearDuracion` | 150 min | «2 h 30 min» |
| CL-04 | `Actividades.buscarCruce` | 09:00–11:00 contra 08:00–10:00 | Devuelve la actividad existente |
| CL-05 | `Actividades.buscarCruce` | 11:00–12:00 contra 08:00–10:00 | Sin cruce |
| CL-06 | `Actividades.buscarCruce` | Editar la misma actividad sin cambiar el horario | Se excluye a sí misma y no reporta cruce |
| CL-07 | `Estado.cargar` | Dos lecturas consecutivas | Mantiene los datos guardados de la cuenta activa en `localStorage` |

## Observaciones

- El planificador semanal usa desplazamiento horizontal interno en móvil; esto es intencional y no genera desbordamiento de toda la página.
- Las pruebas se ejecutaron sobre los datos demo. La demo (`demo@google.com`) usa fechas de la semana en curso.
- La aplicación no requiere servicios externos; el único recurso remoto es la tipografía Poppins, con degradación a `sans-serif` si no hay conexión.
