(function (global) {
  "use strict";

  var PREFIJO_DATOS = "tcp:datos:";
  var CLAVE_SESION = "tcp:sesion";
  var CUENTA_DEMO = "demo@google.com";
  var PRESUPUESTO_DIARIO = 1440;
  var CATEGORIAS = ["Estudio", "Trabajo", "Personal", "Salud", "Familia", "Ocio", "Otros"];
  var ESTADOS = ["mantener", "reducir", "eliminar"];

  var datosEnMemoria = {};
  var sesionEnMemoria = null;

  function uid(prefijo) {
    return (
      prefijo +
      "-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function fechaISO(fecha) {
    var anio = fecha.getFullYear();
    var mes = String(fecha.getMonth() + 1).padStart(2, "0");
    var dia = String(fecha.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
  }

  function lunesDeSemana(base) {
    var referencia = base || new Date();
    var fecha = new Date(
      referencia.getFullYear(),
      referencia.getMonth(),
      referencia.getDate()
    );
    var dia = fecha.getDay();
    var diferencia = dia === 0 ? -6 : 1 - dia;
    fecha.setDate(fecha.getDate() + diferencia);
    return fecha;
  }

  function sumarDias(fecha, cantidad) {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + cantidad);
  }

  function normalizarEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function nombreDesdeEmail(email) {
    var local = String(email || "").split("@")[0].replace(/[._-]+/g, " ").trim();
    if (!local) {
      return "Usuario";
    }
    return local.charAt(0).toUpperCase() + local.slice(1);
  }

  function mascotaInicial() {
    return { nombre: "Chrono", xp: null, nivelVisto: 1 };
  }

  function datosVacios(email) {
    var nombre = nombreDesdeEmail(email);
    return {
      usuario: { nombre: nombre, email: email || "", activo: true },
      perfil: { nombre: nombre, suenoMin: 480, compromisos: [] },
      prioridades: [],
      actividades: [],
      mascota: mascotaInicial()
    };
  }

  function datosDemo() {
    var lunes = lunesDeSemana(new Date());
    var dia = function (indice) {
      return fechaISO(sumarDias(lunes, indice));
    };

    return {
      usuario: {
        nombre: "Usuario",
        email: "",
        activo: false
      },
      perfil: {
        nombre: "Usuario",
        suenoMin: 480,
        compromisos: [
          { id: "c-trabajo", nombre: "Trabajo", minutos: 480 },
          { id: "c-transporte", nombre: "Desplazamiento", minutos: 60 }
        ]
      },
      prioridades: [
        {
          id: "p-proyecto",
          nombre: "Terminar el proyecto web",
          metaMin: 300,
          activa: true
        },
        {
          id: "p-examen",
          nombre: "Preparar el examen final",
          metaMin: 240,
          activa: true
        },
        {
          id: "p-ejercicio",
          nombre: "Hacer ejercicio",
          metaMin: 150,
          activa: true
        }
      ],
      actividades: [
        {
          id: "a-1",
          nombre: "Repasar apuntes de programación",
          fecha: dia(0),
          inicio: "08:00",
          fin: "10:00",
          categoria: "Estudio",
          prioridadId: "p-examen",
          estado: "mantener",
          metaReduccion: null
        },
        {
          id: "a-2",
          nombre: "Reunión de equipo",
          fecha: dia(0),
          inicio: "14:00",
          fin: "17:00",
          categoria: "Trabajo",
          prioridadId: "p-proyecto",
          estado: "mantener",
          metaReduccion: null
        },
        {
          id: "a-3",
          nombre: "Ejercicio y estiramiento",
          fecha: dia(1),
          inicio: "07:00",
          fin: "08:00",
          categoria: "Salud",
          prioridadId: "p-ejercicio",
          estado: "mantener",
          metaReduccion: null
        },
        {
          id: "a-4",
          nombre: "Desarrollo del proyecto web",
          fecha: dia(1),
          inicio: "09:00",
          fin: "12:00",
          categoria: "Trabajo",
          prioridadId: "p-proyecto",
          estado: "mantener",
          metaReduccion: null
        },
        {
          id: "a-5",
          nombre: "Investigación de referencias",
          fecha: dia(2),
          inicio: "10:00",
          fin: "12:00",
          categoria: "Estudio",
          prioridadId: "p-examen",
          estado: "reducir",
          metaReduccion: 90
        },
        {
          id: "a-6",
          nombre: "Revisión con el cliente",
          fecha: dia(2),
          inicio: "15:00",
          fin: "17:00",
          categoria: "Trabajo",
          prioridadId: "p-proyecto",
          estado: "mantener",
          metaReduccion: null
        },
        {
          id: "a-7",
          nombre: "Caminata",
          fecha: dia(3),
          inicio: "06:30",
          fin: "07:30",
          categoria: "Salud",
          prioridadId: "p-ejercicio",
          estado: "eliminar",
          metaReduccion: null
        },
        {
          id: "a-8",
          nombre: "Práctica de ejercicios",
          fecha: dia(3),
          inicio: "09:00",
          fin: "11:00",
          categoria: "Estudio",
          prioridadId: "p-examen",
          estado: "mantener",
          metaReduccion: null
        },
        {
          id: "a-9",
          nombre: "Cierre semanal del trabajo",
          fecha: dia(4),
          inicio: "08:00",
          fin: "12:00",
          categoria: "Trabajo",
          prioridadId: "p-proyecto",
          estado: "reducir",
          metaReduccion: 180
        },
        {
          id: "a-10",
          nombre: "Almuerzo con la familia",
          fecha: dia(4),
          inicio: "13:00",
          fin: "14:00",
          categoria: "Familia",
          prioridadId: null,
          estado: "mantener",
          metaReduccion: null
        }
      ]
    };
  }

  function normalizar(datos) {
    var base = datos && typeof datos === "object" ? datos : {};
    base.usuario = base.usuario || { nombre: "Usuario", email: "", activo: false };
    base.perfil = base.perfil || { nombre: "Usuario", suenoMin: 480, compromisos: [] };
    base.perfil.compromisos = Array.isArray(base.perfil.compromisos)
      ? base.perfil.compromisos
      : [];
    base.prioridades = Array.isArray(base.prioridades) ? base.prioridades : [];
    base.actividades = Array.isArray(base.actividades) ? base.actividades : [];
    base.mascota = base.mascota && typeof base.mascota === "object" ? base.mascota : mascotaInicial();
    base.mascota.nombre = base.mascota.nombre || "Chrono";
    base.mascota.xp = typeof base.mascota.xp === "number" ? base.mascota.xp : null;
    base.mascota.nivelVisto = Number(base.mascota.nivelVisto) || 1;
    return base;
  }

  function sesionActiva() {
    try {
      return global.localStorage.getItem(CLAVE_SESION) || null;
    } catch (error) {
      return sesionEnMemoria;
    }
  }

  function fijarSesion(email) {
    sesionEnMemoria = email;
    try {
      global.localStorage.setItem(CLAVE_SESION, email);
    } catch (error) {
      return;
    }
  }

  function cerrarSesion() {
    sesionEnMemoria = null;
    try {
      global.localStorage.removeItem(CLAVE_SESION);
    } catch (error) {
      return;
    }
  }

  function leerCuenta(email) {
    try {
      var guardado = global.localStorage.getItem(PREFIJO_DATOS + email);
      if (guardado) {
        return JSON.parse(guardado);
      }
    } catch (error) {
      return datosEnMemoria[email] || null;
    }
    return datosEnMemoria[email] || null;
  }

  function escribirCuenta(email, datos) {
    datosEnMemoria[email] = datos;
    try {
      global.localStorage.setItem(PREFIJO_DATOS + email, JSON.stringify(datos));
    } catch (error) {
      return;
    }
  }

  function eliminarCuenta(correo) {
    var email = normalizarEmail(correo);
    delete datosEnMemoria[email];
    try {
      global.localStorage.removeItem(PREFIJO_DATOS + email);
    } catch (error) {
      return;
    }
  }

  function listarCuentas() {
    var cuentas = Object.keys(datosEnMemoria);
    try {
      for (var i = 0; i < global.localStorage.length; i += 1) {
        var clave = global.localStorage.key(i);
        if (clave && clave.indexOf(PREFIJO_DATOS) === 0) {
          cuentas.push(clave.slice(PREFIJO_DATOS.length));
        }
      }
    } catch (error) {
      return cuentas;
    }
    return cuentas
      .filter(function (email, indice) {
        return cuentas.indexOf(email) === indice;
      })
      .sort();
  }

  function almacenamientoDisponible() {
    var prueba = "tcp:prueba";
    try {
      global.localStorage.setItem(prueba, "1");
      global.localStorage.removeItem(prueba);
      return true;
    } catch (error) {
      return false;
    }
  }

  function alCambiarSesion(accion) {
    var sesionInicial = sesionActiva();
    global.addEventListener("storage", function (evento) {
      if (evento.key === CLAVE_SESION && evento.newValue !== sesionInicial) {
        accion();
      }
    });
  }

  function iniciarSesion(correo) {
    var email = normalizarEmail(correo);
    var existente = leerCuenta(email);
    var datos = normalizar(
      existente || (email === CUENTA_DEMO ? datosDemo() : datosVacios(email))
    );
    datos.usuario.email = email;
    datos.usuario.activo = true;
    fijarSesion(email);
    escribirCuenta(email, datos);
    return datos;
  }

  function cargar() {
    var email = sesionActiva();
    if (!email) {
      return normalizar(datosVacios(""));
    }
    var datos = leerCuenta(email);
    return datos ? normalizar(datos) : iniciarSesion(email);
  }

  function guardar(datos) {
    var normalizado = normalizar(datos);
    var email = sesionActiva();
    if (!email) {
      return normalizado;
    }
    normalizado.usuario.email = email;
    if (global.Mascota) {
      global.Mascota.sincronizar(normalizado);
    }
    escribirCuenta(email, normalizado);
    return normalizado;
  }

  global.Estado = {
    PRESUPUESTO_DIARIO: PRESUPUESTO_DIARIO,
    CATEGORIAS: CATEGORIAS,
    ESTADOS: ESTADOS,
    CUENTA_DEMO: CUENTA_DEMO,
    uid: uid,
    fechaISO: fechaISO,
    lunesDeSemana: lunesDeSemana,
    sumarDias: sumarDias,
    normalizarEmail: normalizarEmail,
    sesionActiva: sesionActiva,
    iniciarSesion: iniciarSesion,
    cerrarSesion: cerrarSesion,
    almacenamientoDisponible: almacenamientoDisponible,
    alCambiarSesion: alCambiarSesion,
    eliminarCuenta: eliminarCuenta,
    listarCuentas: listarCuentas,
    cargar: cargar,
    guardar: guardar
  };
})(window);
