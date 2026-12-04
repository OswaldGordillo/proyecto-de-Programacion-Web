(function (global) {
  "use strict";

  var NAVEGACION = [
    { id: "inicio", href: "inicio.html", texto: "Inicio" },
    { id: "prioridades", href: "prioridades.html", texto: "Prioridades" },
    { id: "actividades", href: "actividades.html", texto: "Actividades" },
    { id: "auditoria", href: "auditoria.html", texto: "Auditoría" },
    { id: "revision", href: "revision.html", texto: "Revisión" },
    { id: "configuracion", href: "configuracion.html", texto: "Configuración" }
  ];

  function esc(valor) {
    return String(valor === null || valor === undefined ? "" : valor).replace(
      /[&<>"']/g,
      function (caracter) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[caracter];
      }
    );
  }

  function parseHora(hora) {
    if (!hora || hora.indexOf(":") === -1) {
      return null;
    }
    var partes = hora.split(":");
    var horas = Number(partes[0]);
    var minutos = Number(partes[1]);
    if (
      Number.isNaN(horas) ||
      Number.isNaN(minutos) ||
      horas < 0 ||
      horas > 23 ||
      minutos < 0 ||
      minutos > 59
    ) {
      return null;
    }
    return horas * 60 + minutos;
  }

  function minutosEntre(inicio, fin) {
    var desde = parseHora(inicio);
    var hasta = parseHora(fin);
    if (desde === null || hasta === null) {
      return null;
    }
    return hasta - desde;
  }

  function formatearDuracion(minutos) {
    var total = Math.max(0, Math.round(Number(minutos) || 0));
    var horas = Math.floor(total / 60);
    var resto = total % 60;
    if (horas && resto) {
      return horas + " h " + resto + " min";
    }
    if (horas) {
      return horas + " h";
    }
    return resto + " min";
  }

  function fechaLocal(iso) {
    if (!iso || iso.indexOf("-") === -1) {
      return null;
    }
    var partes = iso.split("-");
    return new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  }

  function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function formatearFecha(iso) {
    var fecha = fechaLocal(iso);
    if (!fecha) {
      return "Fecha sin definir";
    }
    return capitalizar(
      fecha.toLocaleDateString("es-CO", {
        weekday: "long",
        day: "numeric",
        month: "long"
      })
    );
  }

  function formatearFechaCorta(iso) {
    var fecha = fechaLocal(iso);
    if (!fecha) {
      return "";
    }
    return fecha.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short"
    });
  }

  function nombreDia(iso) {
    var fecha = fechaLocal(iso);
    if (!fecha) {
      return "";
    }
    return capitalizar(fecha.toLocaleDateString("es-CO", { weekday: "short" }));
  }

  function semanaTexto() {
    var lunes = Estado.lunesDeSemana();
    var domingo = Estado.sumarDias(lunes, 6);
    var mesLunes = lunes.toLocaleDateString("es-CO", { month: "long" });
    var mesDomingo = domingo.toLocaleDateString("es-CO", { month: "long" });
    if (mesLunes === mesDomingo) {
      return (
        "Semana del " +
        lunes.getDate() +
        " al " +
        domingo.getDate() +
        " de " +
        mesDomingo
      );
    }
    return (
      "Semana del " +
      lunes.getDate() +
      " de " +
      mesLunes +
      " al " +
      domingo.getDate() +
      " de " +
      mesDomingo
    );
  }

  function esEstaSemana(iso) {
    var lunes = Estado.fechaISO(Estado.lunesDeSemana());
    var domingo = Estado.fechaISO(Estado.sumarDias(Estado.lunesDeSemana(), 6));
    return iso >= lunes && iso <= domingo;
  }

  function alerta(mensaje, tipo) {
    var zona = document.getElementById("zona-alertas");
    if (!zona) {
      zona = document.createElement("div");
      zona.id = "zona-alertas";
      zona.className = "zona-alertas";
      zona.setAttribute("aria-live", "polite");
      document.body.appendChild(zona);
    }
    var elemento = document.createElement("div");
    elemento.className = "alerta alerta-" + (tipo || "info");
    elemento.textContent = mensaje;
    zona.appendChild(elemento);
    global.setTimeout(function () {
      elemento.remove();
    }, 4500);
  }

  function renderSidebar(pagina) {
    var aside = document.getElementById("sidebar");
    if (!aside) {
      return;
    }

    var enlaces = NAVEGACION.map(function (item) {
      var activo = item.id === pagina ? ' class="activo" aria-current="page"' : "";
      return (
        "<li><a href=\"" +
        item.href +
        "\"" +
        activo +
        ">" +
        item.texto +
        "</a></li>"
      );
    }).join("");

    aside.innerHTML =
      "<header>" +
      "<h2>Tiempo con propósito</h2>" +
      '<p class="barra-subtitulo">1.440 minutos, una decisión</p>' +
      '<p class="barra-cuenta" title="' + esc(Estado.sesionActiva()) + '">' + esc(Estado.sesionActiva()) + "</p>" +
      "</header>" +
      "<nav aria-label=\"Menú principal\"><ul>" +
      enlaces +
      '<li><a class="cerrar" href="cerrar-sesion.html">Cerrar sesión</a></li>' +
      "</ul></nav>" +
      '<a id="mascota-insignia" class="mascota-insignia" href="inicio.html" aria-label="Tu mascota"></a>' +
      '<p class="barra-pie">Presupuesto diario: 1.440 min</p>';
  }

  function nombrePrioridad(datos, prioridadId) {
    if (!prioridadId) {
      return "Sin prioridad";
    }
    var prioridad = (datos.prioridades || []).find(function (item) {
      return item.id === prioridadId;
    });
    return prioridad ? prioridad.nombre : "Sin prioridad";
  }

  function ordenarActividades(actividades) {
    return actividades.slice().sort(function (a, b) {
      if (a.fecha !== b.fecha) {
        return a.fecha < b.fecha ? -1 : 1;
      }
      return (parseHora(a.inicio) || 0) - (parseHora(b.inicio) || 0);
    });
  }

  function renderPlanificador(contenedor, datos) {
    if (!contenedor) {
      return;
    }
    var lunes = Estado.lunesDeSemana();
    var hoy = Estado.fechaISO(new Date());
    var dias = [];

    for (var i = 0; i < 7; i += 1) {
      var fecha = Estado.sumarDias(lunes, i);
      var iso = Estado.fechaISO(fecha);
      var actividades = ordenarActividades(
        (datos.actividades || []).filter(function (actividad) {
          return actividad.fecha === iso;
        })
      );

      var bloques = actividades.length
        ? actividades
            .map(function (actividad) {
              var duracion = Math.max(0, minutosEntre(actividad.inicio, actividad.fin) || 0);
              return (
                '<article class="bloque">' +
                '<span class="hora">' +
                esc(actividad.inicio) +
                " – " +
                esc(actividad.fin) +
                " · " +
                esc(formatearDuracion(duracion)) +
                "</span>" +
                '<span class="nombre">' +
                esc(actividad.nombre) +
                "</span>" +
                '<span class="categoria">' +
                esc(actividad.categoria) +
                "</span>" +
                "</article>"
              );
            })
            .join("")
        : '<p class="dia-vacio">Sin bloques</p>';

      dias.push(
        '<section class="dia-plan' +
          (iso === hoy ? " hoy" : "") +
          '">' +
          "<header>" +
          "<h3>" +
          esc(nombreDia(iso)) +
          "</h3>" +
          '<span class="fecha-dia">' +
          esc(formatearFechaCorta(iso)) +
          "</span>" +
          "</header>" +
          bloques +
          "</section>"
      );
    }

    contenedor.innerHTML = dias.join("");
  }

  global.UI = {
    esc: esc,
    parseHora: parseHora,
    minutosEntre: minutosEntre,
    formatearDuracion: formatearDuracion,
    formatearFecha: formatearFecha,
    formatearFechaCorta: formatearFechaCorta,
    nombreDia: nombreDia,
    semanaTexto: semanaTexto,
    esEstaSemana: esEstaSemana,
    alerta: alerta,
    renderSidebar: renderSidebar,
    nombrePrioridad: nombrePrioridad,
    ordenarActividades: ordenarActividades,
    renderPlanificador: renderPlanificador
  };
})(window);
