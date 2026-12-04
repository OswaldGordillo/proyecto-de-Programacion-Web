(function (global) {
  "use strict";

  var ETAPAS = [
    { desde: 1, emoji: "🥚", nombre: "Huevo" },
    { desde: 2, emoji: "🐣", nombre: "Cría" },
    { desde: 3, emoji: "🐥", nombre: "Pollito" },
    { desde: 5, emoji: "🦉", nombre: "Búho sabio" }
  ];

  var PUNTOS = {
    actividad: 10,
    prioridadActiva: 15,
    decisionConsciente: 5,
    perfilCompleto: 20
  };

  var XP_BASE_NIVEL = 20;

  function xpDeNivel(nivel) {
    return XP_BASE_NIVEL * (nivel - 1) * (nivel - 1);
  }

  function nivelDeXP(xp) {
    return Math.floor(Math.sqrt(xp / XP_BASE_NIVEL)) + 1;
  }

  function etapaDeNivel(nivel) {
    return ETAPAS.filter(function (etapa) {
      return nivel >= etapa.desde;
    }).pop();
  }

  function calcularXP(datos) {
    var prioridadesActivas = datos.prioridades.filter(function (prioridad) {
      return prioridad.activa;
    });
    var decisiones = datos.actividades.filter(function (actividad) {
      return actividad.estado === "reducir" || actividad.estado === "eliminar";
    });
    var perfilCompleto = datos.perfil.suenoMin > 0 && datos.perfil.compromisos.length > 0;

    return (
      datos.actividades.length * PUNTOS.actividad +
      prioridadesActivas.length * PUNTOS.prioridadActiva +
      decisiones.length * PUNTOS.decisionConsciente +
      (perfilCompleto ? PUNTOS.perfilCompleto : 0)
    );
  }

  function calcular(datos) {
    var xp = calcularXP(datos);
    var nivel = nivelDeXP(xp);
    var inicioNivel = xpDeNivel(nivel);
    var inicioSiguiente = xpDeNivel(nivel + 1);

    return {
      xp: xp,
      nivel: nivel,
      etapa: etapaDeNivel(nivel),
      progreso: Math.round(((xp - inicioNivel) / (inicioSiguiente - inicioNivel)) * 100),
      faltan: inicioSiguiente - xp
    };
  }

  function mensajeDelDia(datos) {
    var hoy = Estado.fechaISO(new Date());
    var actividadesHoy = datos.actividades.filter(function (actividad) {
      return actividad.fecha === hoy;
    });
    var hayPrioridades = datos.prioridades.some(function (prioridad) {
      return prioridad.activa;
    });

    if (!datos.actividades.length) {
      return "Aún no tengo nada que aprender de ti. Registra tu primera actividad.";
    }
    if (!hayPrioridades) {
      return "Define al menos una prioridad para que yo crezca más rápido.";
    }
    if (!actividadesHoy.length) {
      return "Hoy no tienes actividades planeadas. ¿Planeamos algo?";
    }
    return (
      "Hoy tienes " +
      actividadesHoy.length +
      (actividadesHoy.length === 1 ? " actividad" : " actividades") +
      ". ¡Vamos con propósito!"
    );
  }

  function htmlTarjeta(datos, info) {
    return (
      '<div class="mascota-avatar" aria-hidden="true">' + info.etapa.emoji + "</div>" +
      '<div class="mascota-info">' +
      '<h2 class="mascota-nombre">' + UI.esc(datos.mascota.nombre) +
      ' <span class="etiqueta etiqueta-marca">Nivel ' + info.nivel + " · " +
      UI.esc(info.etapa.nombre) + "</span></h2>" +
      '<p class="nota">' + UI.esc(mensajeDelDia(datos)) + "</p>" +
      '<div class="mascota-xp" role="progressbar" aria-label="Experiencia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + info.progreso + '">' +
      '<span style="width:' + info.progreso + '%"></span></div>' +
      '<p class="nota">' + info.xp + " XP · faltan " + info.faltan + " para el nivel " + (info.nivel + 1) + "</p>" +
      '<p class="nota mascota-reglas">Ganas XP por actividad registrada (+' + PUNTOS.actividad +
      "), prioridad activa (+" + PUNTOS.prioridadActiva +
      "), actividad que decides reducir o eliminar (+" + PUNTOS.decisionConsciente +
      ") y por completar tu perfil (+" + PUNTOS.perfilCompleto + ").</p>" +
      '<form class="mascota-form oculto" id="mascota-form">' +
      '<label class="visually-hidden" for="mascota-nombre">Nombre de la mascota</label>' +
      '<input id="mascota-nombre" type="text" maxlength="20" required value="' + UI.esc(datos.mascota.nombre) + '" />' +
      '<button class="btn btn-primario btn-sm" type="submit">Guardar</button></form>' +
      '<button class="btn btn-secundario btn-sm" type="button" data-accion="renombrar">Cambiar nombre</button>' +
      "</div>"
    );
  }

  function htmlInsignia(datos, info) {
    return (
      '<span class="mascota-insignia-emoji" aria-hidden="true">' + info.etapa.emoji + "</span>" +
      '<span class="mascota-insignia-texto">' + UI.esc(datos.mascota.nombre) +
      " · Nivel " + info.nivel + "<small>" + info.xp + " XP</small></span>" +
      '<span class="mascota-xp mascota-xp-mini" aria-hidden="true"><span style="width:' +
      info.progreso + '%"></span></span>'
    );
  }

  function pintar(datos, info) {
    var tarjeta = document.getElementById("mascota");
    var insignia = document.getElementById("mascota-insignia");
    var formularioAbierto = document.getElementById("mascota-form");
    var abierto = formularioAbierto && !formularioAbierto.classList.contains("oculto");

    if (tarjeta) {
      tarjeta.innerHTML = htmlTarjeta(datos, info);
      if (abierto) {
        document.getElementById("mascota-form").classList.remove("oculto");
      }
    }
    if (insignia) {
      insignia.innerHTML = htmlInsignia(datos, info);
    }
  }

  function avisarProgreso(datos, info) {
    var previo = datos.mascota.xp;
    if (previo !== null && info.xp > previo) {
      UI.alerta("+" + (info.xp - previo) + " XP para " + datos.mascota.nombre, "exito");
    }
    if (info.nivel > datos.mascota.nivelVisto) {
      UI.alerta("🎉 ¡" + datos.mascota.nombre + " subió al nivel " + info.nivel + "!", "exito");
    }
  }

  function sincronizar(datos) {
    var info = calcular(datos);
    avisarProgreso(datos, info);
    datos.mascota.xp = info.xp;
    datos.mascota.nivelVisto = info.nivel;
    pintar(datos, info);
  }

  function renombrar(nombre) {
    document.getElementById("mascota-form").classList.add("oculto");
    var datos = Estado.cargar();
    datos.mascota.nombre = nombre;
    Estado.guardar(datos);
    UI.alerta("Tu mascota ahora se llama " + nombre + ".", "exito");
  }

  function escucharTarjeta(tarjeta) {
    tarjeta.addEventListener("click", function (evento) {
      if (!evento.target.closest('[data-accion="renombrar"]')) {
        return;
      }
      var formulario = document.getElementById("mascota-form");
      var campo = document.getElementById("mascota-nombre");
      formulario.classList.toggle("oculto");
      if (!formulario.classList.contains("oculto")) {
        campo.focus();
        campo.select();
      }
    });

    tarjeta.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var nombre = document.getElementById("mascota-nombre").value.trim();
      if (!nombre) {
        UI.alerta("Escribe un nombre para tu mascota.", "error");
        return;
      }
      renombrar(nombre);
    });
  }

  function iniciar() {
    var tarjeta = document.getElementById("mascota");
    if (tarjeta) {
      escucharTarjeta(tarjeta);
    }
    Estado.guardar(Estado.cargar());
  }

  global.Mascota = {
    iniciar: iniciar,
    sincronizar: sincronizar,
    calcular: calcular
  };
})(window);
