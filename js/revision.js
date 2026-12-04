(function (global) {
  "use strict";

  function iniciar() {
    var datos = Estado.cargar();
    var tbody = document.getElementById("tabla-revision");
    var vacio = document.getElementById("revision-vacio");
    var planeadoTexto = document.getElementById("planeado-total");
    var ejecutadoTexto = document.getElementById("ejecutado-total");
    var diferenciaTexto = document.getElementById("diferencia-total");
    var cumplimientoTexto = document.getElementById("cumplimiento-total");

    if (!tbody) {
      return;
    }

    var actividadesSemana = datos.actividades.filter(function (actividad) {
      return UI.esEstaSemana(actividad.fecha);
    });

    function duracion(actividad) {
      var minutos = UI.minutosEntre(actividad.inicio, actividad.fin);
      return minutos && minutos > 0 ? minutos : 0;
    }

    function ejecutadoDe(prioridadId) {
      return actividadesSemana.reduce(function (suma, actividad) {
        if (actividad.prioridadId === prioridadId) {
          return suma + duracion(actividad);
        }
        return suma;
      }, 0);
    }

    var filas = datos.prioridades
      .map(function (prioridad) {
        return {
          id: prioridad.id,
          nombre: prioridad.nombre,
          activa: prioridad.activa,
          planeado: Number(prioridad.metaMin) || 0,
          ejecutado: ejecutadoDe(prioridad.id)
        };
      })
      .filter(function (fila) {
        return fila.planeado > 0 || fila.ejecutado > 0;
      });

    var sinPrioridad = actividadesSemana.filter(function (actividad) {
      return !actividad.prioridadId;
    });
    if (sinPrioridad.length) {
      filas.push({
        id: null,
        nombre: "Sin prioridad asignada",
        activa: null,
        planeado: 0,
        ejecutado: sinPrioridad.reduce(function (suma, actividad) {
          return suma + duracion(actividad);
        }, 0)
      });
    }

    var planeadoTotal = filas.reduce(function (suma, fila) {
      return suma + fila.planeado;
    }, 0);
    var ejecutadoTotal = filas.reduce(function (suma, fila) {
      return suma + fila.ejecutado;
    }, 0);
    var diferenciaTotal = ejecutadoTotal - planeadoTotal;
    var cumplimiento = planeadoTotal
      ? Math.round((ejecutadoTotal / planeadoTotal) * 100)
      : 0;

    if (planeadoTexto) {
      planeadoTexto.textContent = UI.formatearDuracion(planeadoTotal);
    }
    if (ejecutadoTexto) {
      ejecutadoTexto.textContent = UI.formatearDuracion(ejecutadoTotal);
    }
    if (diferenciaTexto) {
      diferenciaTexto.textContent =
        (diferenciaTotal > 0 ? "+" : "") +
        UI.formatearDuracion(Math.abs(diferenciaTotal)) +
        (diferenciaTotal < 0 ? " pendientes" : "");
    }
    if (cumplimientoTexto) {
      cumplimientoTexto.textContent = cumplimiento + "%";
    }

    if (!filas.length) {
      tbody.innerHTML = "";
      if (vacio) {
        vacio.classList.remove("oculto");
      }
      return;
    }
    if (vacio) {
      vacio.classList.add("oculto");
    }

    tbody.innerHTML = filas
      .map(function (fila) {
        var diferencia = fila.ejecutado - fila.planeado;
        var porcentaje = fila.planeado
          ? Math.round((fila.ejecutado / fila.planeado) * 100)
          : fila.ejecutado
            ? 100
            : 0;
        var ancho = Math.min(100, porcentaje);

        return (
          "<tr>" +
          "<td>" +
          '<span class="item-titulo">' +
          UI.esc(fila.nombre) +
          "</span>" +
          (fila.activa === null
            ? ""
            : '<span class="item-detalle">' +
              (fila.activa ? "Prioridad activa" : "Prioridad inactiva") +
              "</span>") +
          "</td>" +
          '<td class="numero">' +
          UI.formatearDuracion(fila.planeado) +
          "</td>" +
          '<td class="numero">' +
          UI.formatearDuracion(fila.ejecutado) +
          "</td>" +
          '<td class="numero">' +
          (diferencia > 0 ? "+" : diferencia < 0 ? "−" : "") +
          UI.formatearDuracion(Math.abs(diferencia)) +
          "</td>" +
          "<td>" +
          '<div class="barra"><div class="barra-relleno' +
          (porcentaje > 100 ? " excedida" : "") +
          '" style="width:' +
          ancho +
          '%"></div></div>' +
          '<span class="item-detalle">' +
          porcentaje +
          "% de la meta</span>" +
          "</td>" +
          "<td>" +
          (porcentaje >= 100
            ? '<span class="etiqueta etiqueta-exito">Meta alcanzada</span>'
            : porcentaje > 0
              ? '<span class="etiqueta etiqueta-aviso">En curso</span>'
              : '<span class="etiqueta">Sin ejecutar</span>') +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  global.Revision = { iniciar: iniciar };
})(window);
