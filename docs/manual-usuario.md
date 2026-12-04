# Manual de usuario

## 1. Antes de empezar

1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta `python -m http.server 8000`.
3. Abre <http://localhost:8000/index.html> en el navegador.

No necesitas instalar nada más. Cada correo tiene su propio espacio, guardado en el navegador: al volver a entrar con el mismo correo recuperas tus datos, y otra cuenta empieza vacía.

## 2. Portada y acceso

1. En la portada escribe un correo electrónico.
2. Pulsa **Entrar a mi tablero**.
3. También puedes usar **Continuar con Google (demo)**; no se conecta a Google, solo simula el acceso.

La primera vez verás un perfil de ejemplo con tres prioridades y diez actividades de la semana actual.

## 3. Configuración: perfil y presupuesto diario (Módulo 1)

1. Entra a **Configuración** desde el menú lateral.
2. Escribe tu nombre y tus horas de sueño. Se admiten medias horas (por ejemplo, `7.5`).
3. Pulsa **Guardar perfil**.
4. En **Compromisos fijos**, agrega cada actividad que ya ocupa tu día (trabajo, transporte, clases) con su nombre y minutos diarios.
5. Observa el panel **Presupuesto diario**: muestra los 1.440 minutos base, lo descontado por sueño y compromisos, y el saldo disponible.
6. Para eliminar un compromiso, pulsa **Eliminar** en su fila. El saldo se recalcula al instante.

Si el saldo llega a cero o los compromisos superan los 1.440 minutos, aparece un aviso en rojo.

## 4. Prioridades semanales (Módulo 2)

1. Entra a **Prioridades**.
2. Escribe el nombre de la prioridad y su meta semanal en minutos. Por ejemplo, `300` equivale a 5 horas.
3. Pulsa **Agregar prioridad**.
4. Repite el proceso hasta tener entre 2 y 4 prioridades activas.
5. Usa **Editar** para cambiar el nombre o la meta.
6. Usa **Desactivar** para conservar una prioridad sin que cuente como activa.
7. Usa **Eliminar** para borrarla. Sus actividades quedan como «Sin prioridad».

El sistema bloquea la quinta prioridad activa y también impide quedar con menos de dos.

## 5. Actividades y planificador (Módulo 3)

1. Entra a **Actividades**.
2. Completa el formulario:
   - Nombre de la actividad.
   - Fecha.
   - Hora inicial y hora final.
   - Categoría (Estudio, Trabajo, Personal, Salud, Familia, Ocio u Otros).
   - Prioridad asociada (opcional).
3. Mientras eliges las horas, la aplicación muestra la duración calculada.
4. Pulsa **Registrar actividad**.
5. Si la hora final no es posterior a la inicial, verás un mensaje de error.
6. Si el horario se cruza con otra actividad del mismo día, la aplicación lo bloquea e indica con cuál actividad choca.
7. Usa los filtros para buscar por nombre, categoría, prioridad o fecha exacta.
8. En **Inicio**, el planificador semanal muestra las actividades organizadas por día.

Puedes editar o eliminar cualquier actividad desde la lista. Al editar, la validación de cruces excluye la propia actividad.

## 6. Auditoría y eliminación consciente (Módulo 4)

1. Entra a **Auditoría**.
2. Revisa la distribución del tiempo por categoría: minutos, porcentaje y barra. Solo se consideran las actividades de la semana actual.
3. En la tabla **Clasificación consciente**, elige un estado para cada actividad:
   - **Mantener:** la actividad se conserva.
   - **Reducir:** aparece un campo adicional. Escribe la nueva meta en minutos (debe ser menor que la duración actual) y pulsa **Guardar**.
   - **Eliminar:** la actividad se marca para descartar.
4. El indicador **Ahorro potencial semanal** suma el tiempo que dejarías de ocupar con las actividades reducidas o eliminadas.

## 7. Revisión semanal (Módulo 5)

1. Entra a **Revisión**.
2. Consulta los indicadores: minutos planeados, minutos ejecutados, diferencia y cumplimiento global. La comparación usa las actividades de la semana actual.
3. En la tabla, compara cada prioridad:
   - **Planeado:** meta semanal definida en Prioridades.
   - **Ejecutado:** suma de las actividades asociadas.
   - **Diferencia:** ejecutado menos planeado.
   - **Avance:** porcentaje de la meta alcanzado.
4. Las actividades sin prioridad aparecen en una fila aparte para que veas el tiempo no asignado.

## 8. Cerrar sesión

1. Pulsa **Cerrar sesión** en el menú lateral.
2. Confirma con **Sí, cerrar sesión**.
3. Tus datos se conservan y vuelves a la portada. Marca «Borrar también todos los datos de esta cuenta» solo si quieres eliminarlos.
4. Al volver a entrar con el mismo correo recuperas todo; con otro correo verás un espacio distinto.

### Tu mascota

En Inicio verás a tu mascota con su nivel y su barra de experiencia; un resumen con su nivel y XP aparece también en la barra lateral de todas las páginas. Cada vez que ganas XP sale un aviso «+N XP». Gana XP cuando registras actividades, mantienes prioridades activas, decides reducir o eliminar una actividad y completas tu perfil. Puedes cambiarle el nombre con «Cambiar nombre».

## 9. Preguntas frecuentes

**¿Por qué no se guardan los datos al abrir el HTML con doble clic?**  
Porque el almacenamiento del navegador no se comparte de forma fiable entre archivos `file://`. Usa el servidor local indicado al inicio.

**¿Los datos se comparten entre pestañas?**  
Sí. La sesión es única para todo el navegador: todas las pestañas muestran la misma cuenta, cuyo correo aparece en la barra lateral. Si inicias o cierras sesión en una pestaña, las demás se actualizan solas.

**¿Puedo registrar una actividad que cruce la medianoche?**  
No. La hora final debe ser mayor que la inicial dentro del mismo día.

**¿Puedo tener una sola prioridad activa?**  
No. El sistema exige al menos dos prioridades activas.

**¿Qué pasa si elimino una prioridad con actividades?**  
Las actividades se conservan, pero quedan como «Sin prioridad» y aparecen así en Auditoría y Revisión.
