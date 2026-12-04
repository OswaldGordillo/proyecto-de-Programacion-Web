# Documentación técnica

## 1. Objetivo y alcance

Tiempo con Propósito es una aplicación Front-End académica que convierte los seis planteamientos de gestión consciente del tiempo en cinco módulos interactivos. No tiene backend ni autenticación real: el acceso es simulado y el estado vive en el navegador.

El alcance técnico es deliberadamente simple:

- HTML5 semántico en cada vista.
- CSS3 con variables, Flexbox, CSS Grid y media queries.
- JavaScript ES6+ en archivos clásicos organizados por responsabilidad.
- Persistencia por cuenta y sesión activa compartida entre pestañas, ambas en `localStorage`.

## 2. Arquitectura general

La aplicación es **multipágina**. Cada vista es un documento HTML independiente y comparte el estado a través del almacenamiento del navegador (un espacio independiente por cuenta):

```text
index.html ──► inicio.html ──► prioridades.html
                    │              │
                    ├──► actividades.html
                    ├──► auditoria.html
                    ├──► revision.html
                    └──► configuracion.html
```

Los scripts son clásicos (no ES modules) y se encapsulan con IIFEs que exponen un único espacio de nombres global:

- `Estado`: datos y persistencia.
- `UI`: navegación, formato, alertas, planificador.
- `Presupuesto`, `Prioridades`, `Actividades`, `Auditoria`, `Revision`: lógica de cada módulo.
- `app.js`: arranque según `document.body.dataset.pagina`.

Esta decisión evita problemas de CORS con módulos ES al abrir archivos locales y mantiene el orden de carga explícito en cada HTML.

## 3. Flujo de arranque

1. Cada página declara `data-pagina` en `<body>` (`inicio`, `configuracion`, etc.).
2. `app.js` espera `DOMContentLoaded`.
3. `UI.renderSidebar(pagina)` construye el menú lateral y marca el enlace activo con `aria-current="page"`.
4. Se lee el estado con `Estado.cargar()`.
5. Se ejecuta el inicializador del módulo correspondiente.

La zona de alertas `#zona-alertas` es un contenedor `aria-live="polite"`; `UI.alerta(mensaje, tipo)` inserta mensajes temporales sin recargar la página.

## 4. Estado compartido

### Clave y esquema

Datos de cada cuenta: `localStorage`, clave `tcp:datos:<correo>`. Cuenta activa (compartida por todas las pestañas): `localStorage`, clave `tcp:sesion`. Si otra pestaña inicia o cierra sesión, las demás se recargan (`Estado.alCambiarSesion`) para no mostrar ni guardar datos en la cuenta equivocada. Cada correo (normalizado a minúsculas) tiene su propio perfil, prioridades, actividades y mascota, de modo que dos cuentas nunca comparten tareas.

```json
{
  "usuario": { "nombre": "Usuario", "email": "", "activo": false },
  "perfil": {
    "nombre": "Usuario",
    "suenoMin": 480,
    "compromisos": [{ "id": "c-trabajo", "nombre": "Trabajo", "minutos": 480 }]
  },
  "prioridades": [
    { "id": "p-proyecto", "nombre": "Terminar el proyecto web", "metaMin": 300, "activa": true }
  ],
  "actividades": [
    {
      "id": "a-1",
      "nombre": "Repasar apuntes",
      "fecha": "2026-12-02",
      "inicio": "08:00",
      "fin": "10:00",
      "categoria": "Estudio",
      "prioridadId": "p-examen",
      "estado": "mantener",
      "metaReduccion": null
    }
  ]
}
```

### Funciones de `estado.js`

| Función | Responsabilidad |
|---|---|
| `iniciarSesion(correo)` | Activa la cuenta; si es nueva crea un espacio vacío (o la demo para `demo@google.com`). |
| `cerrarSesion()` | Termina la sesión; los datos de la cuenta se conservan. |
| `eliminarCuenta(correo)` | Borra los datos guardados de esa cuenta. |
| `listarCuentas()` | Lista los correos con datos en este navegador. |
| `sesionActiva()` | Devuelve el correo de la sesión activa o `null`. |
| `cargar()` | Lee y normaliza los datos de la cuenta activa. |
| `guardar(datos)` | Normaliza y escribe en la clave de la cuenta activa. |
| `uid(prefijo)` | Genera identificadores únicos. |
| `fechaISO`, `lunesDeSemana`, `sumarDias` | Utilidades de fecha para la semana actual. |

Si el navegador bloquea el almacenamiento, se usa un respaldo en memoria para que la página siga funcionando dentro de esa carga. Ese respaldo no se comparte entre páginas: por eso la aplicación debe servirse por HTTP.

### Datos demo

Solo la cuenta `demo@google.com` (botón «Continuar con Google (demo)») recibe datos de ejemplo. `datosDemo()` construye tres prioridades y diez actividades sobre la semana actual. Los estados de ejemplo incluyen una actividad en `reducir` (con meta) y otra en `eliminar`, para que Auditoría y Revisión tengan contenido desde el inicio.

### Mascota y experiencia

`js/mascota.js` muestra en Inicio una mascota por cuenta (`datos.mascota = { nombre, xp, nivelVisto }`). La experiencia **se calcula** a partir de los datos (+10 por actividad, +15 por prioridad activa, +5 por actividad en `reducir`/`eliminar`, +20 por perfil con sueño y al menos un compromiso), por lo que no se puede inflar creando y borrando registros. El nivel `n` empieza en `20·(n−1)²` XP y la etapa (huevo, cría, pollito, búho) depende del nivel. `Estado.guardar()` llama a `Mascota.sincronizar()`: compara la XP guardada con la recalculada, muestra el aviso «+N XP» o de subida de nivel y actualiza la tarjeta de Inicio y la insignia de la barra lateral, que aparece en todas las páginas.

## 5. Módulos JavaScript

| Archivo | Módulo | Funciones principales |
|---|---|---|
| `presupuesto.js` | 1 | `calcular(perfil)`, `iniciarConfiguracion()`, `iniciarInicio()` |
| `prioridades.js` | 2 | CRUD de prioridades, límite 2–4 y bloqueo de la quinta |
| `actividades.js` | 3 | `buscarCruce(...)`, validaciones, filtros y agenda |
| `auditoria.js` | 4 | Totales por categoría, ahorro potencial y clasificación |
| `revision.js` | 5 | Comparativa planeado/ejecutado por prioridad |
| `ui.js` | Transversal | `formatearDuracion`, `semanaTexto`, `renderSidebar`, `renderPlanificador`, `alerta` |

Auditoría y Revisión filtran las actividades con `UI.esEstaSemana(fecha)`. Así ambas vistas trabajan sobre la semana en curso, mientras que Actividades permite registrar fechas de otras semanas.

## 6. Reglas de negocio y su implementación

### 6.1 Presupuesto de 1.440 minutos

`presupuesto.js` calcula:

```text
disponible = 1440 − sueñoMin − suma(compromisos.minutos)
```

Si el resultado es negativo, se muestra un aviso y el saldo visible se limita a cero. En `configuracion.html` el cálculo se ejecuta en cada evento `input` del campo de sueño y al agregar o eliminar compromisos, actualizando el DOM de inmediato.

### 6.2 Integridad de campos

El formulario de actividades usa `required` en nombre, fecha, hora inicial, hora final y categoría. Antes de guardar se vuelve a comprobar en JavaScript y se muestra el mensaje en `#form-error`.

### 6.3 Coherencia temporal

`UI.minutosEntre(inicio, fin)` convierte `HH:MM` a minutos. Si el resultado es `null` o menor o igual a cero, se rechaza el registro. No se permiten actividades que crucen la medianoche: la hora final debe ser del mismo día y estrictamente mayor.

### 6.4 Límite de prioridades

`prioridades.js` mantiene las constantes `MINIMO = 2` y `MAXIMO = 4`:

- Al crear una prioridad activa, si ya hay cuatro, se bloquea y se muestra una alerta.
- Al desactivar o eliminar, si quedarían menos de dos activas, se bloquea.
- Las prioridades inactivas siguen visibles y conservan su meta.

### 6.5 Detección de colisiones

La función `Actividades.buscarCruce(datos, fecha, inicio, fin, excluirId)` aplica la fórmula de solapamiento de intervalos:

```text
inicioA < finB  &&  inicioB < finA
```

Solo compara actividades de la misma fecha y excluye la actividad que se está editando. Si encuentra una coincidencia, muestra el nombre y el rango de la actividad existente.

### 6.6 Meta de reducción

En Auditoría, el selector de estado dispara un evento `change`:

- `Mantener` y `Eliminar` deshabilitan y ocultan el campo de meta.
- `Reducir` muestra el campo, lo marca como `required` y lo enfoca.
- Al guardar se exige una meta numérica mayor que cero y menor que la duración actual.

El ahorro potencial se calcula como la suma de `duración − meta` para las actividades en Reducir y de la duración completa para las actividades en Eliminar.

## 7. Interfaz y diseño responsive

`css/estilos.css` concentra el sistema de diseño:

- Variables en `:root` para colores, radios, sombras y transiciones.
- Layout principal con Flexbox (barra lateral + contenido).
- Rejillas con CSS Grid para KPIs, formularios, prioridades y planificador.
- Tablas con envoltura horizontal (`overflow-x: auto`).
- Puntos de quiebre: `1100px`, `900px`, `768px` y `520px`.
- En móvil la barra lateral pasa a la parte superior y la navegación se envuelve.
- Se respeta `prefers-reduced-motion`.

## 8. Accesibilidad

- Etiquetas `<label>` asociadas a cada campo.
- `aria-label` en el menú, tablas y botones de estado.
- `aria-live="polite"` en la zona de alertas.
- `aria-current="page"` en el enlace activo.
- Tablas con `caption` (visible u oculto) y `th scope="col"`.
- Foco visible con `:focus-visible`.
- Contraste alto entre texto y fondos principales.

## 9. Limitaciones conocidas

- Los datos viven en el navegador: no se sincronizan entre navegadores ni dispositivos.
- No hay autenticación real ni contraseña: cualquiera que use este navegador puede entrar con el correo de otra cuenta guardada.
- Las páginas internas redirigen a `index.html` si la pestaña no tiene sesión.
- Las actividades no pueden cruzar la medianoche.
- No se valida que un compromiso fijo se solape con una actividad; el planificador solo controla actividades entre sí.

## 10. Cómo extender

1. Agrega el nuevo campo a `datosDemo()` y a `normalizar()` en `js/estado.js`.
2. Implementa la lógica en un archivo propio dentro de `js/`.
3. Incluye el script en el HTML antes de `app.js`.
4. Añade el inicializador en el `switch` de `js/app.js`.
5. Documenta la regla y agrega su caso en `docs/matriz-pruebas.md`.
