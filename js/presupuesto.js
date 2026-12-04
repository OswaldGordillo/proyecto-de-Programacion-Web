(function (global) {
  "use strict";

  function calcular(perfil) {
    var total = Estado.PRESUPUESTO_DIARIO;
    var sueno = Math.max(0, Number(perfil && perfil.suenoMin) || 0);
    var compromisos = ((perfil && perfil.compromisos) || []).reduce(function (
      suma,
      compromiso
    ) {
      return suma + Math.max(0, Number(compromiso.minutos) || 0);
    },
    0);
    var disponible = total - sueno - compromisos;
    return {
      total: total,
      sueno: sueno,
      compromisos: compromisos,
      disponible: disponible,
      excedido: disponible < 0
    };
  }

  function minutosDeActividad(actividad) {
    var duracion = UI.minutosEntre(actividad.inicio, actividad.fin);
    return duracion && duracion > 0 ? duracion : 0;
  }

  function iniciarConfiguracion() {
    var datos = Estado.cargar();
    var perfilForm = document.getElementById("perfil-form");
    var nombreInput = document.getElementById("nombre");
    var suenoInput = document.getElementById("sueno");
    var compromisoForm = document.getElementById("compromiso-form");
    var compromisoNombre = document.getElementById("compromiso-nombre");
    var compromisoMinutos = document.getElementById("compromiso-minutos");
    var lista = document.getElementById("lista-compromisos");

    if (!perfilForm || !suenoInput || !lista) {
      return;
    }

    nombreInput.value = datos.perfil.nombre || "";
    suenoInput.value = String(Math.round(((datos.perfil.suenoMin || 0) / 60) * 2) / 2);

    function renderCompromisos() {
      if (!datos.perfil.compromisos.length) {
        lista.innerHTML =
          '<li><p class="estado-vacio">Aún no hay compromisos fijos registrados.</p></li>';
        return;
      }
      lista.innerHTML = datos.perfil.compromisos
        .map(function (compromiso) {
          return (
            "<li>" +
            '<span class="item-principal">' +
            '<span class="item-titulo">' +
            UI.esc(compromiso.nombre) +
            "</span>" +
            '<span class="item-detalle">' +
            UI.formatearDuracion(compromiso.minutos) +
            " al día</span>" +
            "</span>" +
            '<button class="btn btn-peligro btn-sm" type="button" data-accion="eliminar" data-id="' +
            UI.esc(compromiso.id) +
            '">Eliminar</button>' +
            "</li>"
          );
        })
        .join("");
    }

    function actualizarVista() {
      var horas = Number(suenoInput.value) || 0;
      var perfilTemporal = {
        suenoMin: Math.round(horas * 60),
        compromisos: datos.perfil.compromisos
      };
      var calculo = calcular(perfilTemporal);
      var disponible = Math.max(0, calculo.disponible);

      var campoDisponible = document.getElementById("presupuesto-disponible");
      var campoSueno = document.getElementById("presupuesto-sueno");
      var campoCompromisos = document.getElementById("presupuesto-compromisos");
      var campoTotal = document.getElementById("presupuesto-total");
      var aviso = document.getElementById("aviso-presupuesto");

      if (campoTotal) {
        campoTotal.textContent = String(calculo.total);
      }
      if (campoSueno) {
        campoSueno.textContent = UI.formatearDuracion(calculo.sueno);
      }
      if (campoCompromisos) {
        campoCompromisos.textContent = UI.formatearDuracion(calculo.compromisos);
      }
      if (campoDisponible) {
        campoDisponible.textContent = UI.formatearDuracion(disponible);
      }
      if (aviso) {
        aviso.textContent = calculo.excedido
          ? "Tus compromisos superan los 1.440 minutos diarios. Ajusta el sueño o elimina compromisos."
          : "";
        aviso.classList.toggle("oculto", !calculo.excedido);
      }
    }

    perfilForm.addEventListener("submit", function (evento) {
      evento.preventDefault();
      if (!perfilForm.reportValidity()) {
        return;
      }
      datos.perfil.nombre = nombreInput.value.trim();
      datos.usuario.nombre = datos.perfil.nombre || "Usuario";
      datos.perfil.suenoMin = Math.round((Number(suenoInput.value) || 0) * 60);
      Estado.guardar(datos);
      actualizarVista();
      UI.alerta("Perfil actualizado correctamente.", "exito");
    });

    suenoInput.addEventListener("input", actualizarVista);

    compromisoForm.addEventListener("submit", function (evento) {
      evento.preventDefault();
      if (!compromisoForm.reportValidity()) {
        return;
      }
      var nombre = compromisoNombre.value.trim();
      var minutos = Number(compromisoMinutos.value);
      if (!nombre) {
        UI.alerta("Escribe un nombre para el compromiso.", "error");
        return;
      }
      if (!minutos || minutos <= 0) {
        UI.alerta("Los minutos del compromiso deben ser mayores que cero.", "error");
        return;
      }
      datos.perfil.compromisos.push({
        id: Estado.uid("c"),
        nombre: nombre,
        minutos: Math.round(minutos)
      });
      Estado.guardar(datos);
      compromisoForm.reset();
      renderCompromisos();
      actualizarVista();
      UI.alerta("Compromiso agregado.", "exito");
    });

    lista.addEventListener("click", function (evento) {
      var boton = evento.target.closest('[data-accion="eliminar"]');
      if (!boton) {
        return;
      }
      var id = boton.getAttribute("data-id");
      datos.perfil.compromisos = datos.perfil.compromisos.filter(function (item) {
        return item.id !== id;
      });
      Estado.guardar(datos);
      renderCompromisos();
      actualizarVista();
      UI.alerta("Compromiso eliminado. El saldo se recalculó.", "exito");
    });

    renderCompromisos();
    actualizarVista();
  }

  function iniciarInicio() {
    var datos = Estado.cargar();
    var calculo = calcular(datos.perfil);
    var disponible = Math.max(0, calculo.disponible);

    document.querySelectorAll("[data-nombre-usuario]").forEach(function (elemento) {
      elemento.textContent = datos.perfil.nombre || datos.usuario.nombre || "Usuario";
    });

    var semana = document.getElementById("semana");
    if (semana) {
      semana.textContent = UI.semanaTexto();
    }

    var kpiDisponible = document.getElementById("kpi-disponible");
    var kpiPrioridades = document.getElementById("kpi-prioridades");
    var kpiActividades = document.getElementById("kpi-actividades");
    var kpiMinutos = document.getElementById("kpi-minutos");
    var bannerDisponible = document.getElementById("banner-disponible");

    var prioridadesActivas = datos.prioridades.filter(function (prioridad) {
      return prioridad.activa;
    });
    var actividadesSemana = datos.actividades.filter(function (actividad) {
      return UI.esEstaSemana(actividad.fecha);
    });
    var minutosSemana = actividadesSemana.reduce(function (suma, actividad) {
      return suma + minutosDeActividad(actividad);
    }, 0);

    if (kpiDisponible) {
      kpiDisponible.textContent = UI.formatearDuracion(disponible);
    }
    if (kpiPrioridades) {
      kpiPrioridades.textContent = prioridadesActivas.length + " / 4";
    }
    if (kpiActividades) {
      kpiActividades.textContent = String(actividadesSemana.length);
    }
    if (kpiMinutos) {
      kpiMinutos.textContent = UI.formatearDuracion(minutosSemana);
    }
    if (bannerDisponible) {
      bannerDisponible.textContent = calculo.excedido
        ? "Tus compromisos superan el presupuesto diario. Revisa Configuración."
        : "Te quedan " +
          UI.formatearDuracion(disponible) +
          " disponibles hoy después de descontar " +
          UI.formatearDuracion(calculo.sueno) +
          " de sueño y " +
          UI.formatearDuracion(calculo.compromisos) +
          " de compromisos fijos.";
    }

    var desgloseSueno = document.getElementById("desglose-sueno");
    var desgloseCompromisos = document.getElementById("desglose-compromisos");
    var desgloseDisponible = document.getElementById("desglose-disponible");
    var desgloseTotal = document.getElementById("desglose-total");
    if (desgloseTotal) {
      desgloseTotal.textContent = "1.440 min";
    }
    if (desgloseSueno) {
      desgloseSueno.textContent = UI.formatearDuracion(calculo.sueno);
    }
    if (desgloseCompromisos) {
      desgloseCompromisos.textContent = UI.formatearDuracion(calculo.compromisos);
    }
    if (desgloseDisponible) {
      desgloseDisponible.textContent = UI.formatearDuracion(disponible);
    }

    var resumenCompromisos = document.getElementById("resumen-compromisos");
    if (resumenCompromisos) {
      if (!datos.perfil.compromisos.length) {
        resumenCompromisos.innerHTML =
          '<li><p class="estado-vacio">Sin compromisos fijos registrados.</p></li>';
      } else {
        resumenCompromisos.innerHTML = datos.perfil.compromisos
          .map(function (compromiso) {
            return (
              "<li>" +
              '<span class="item-principal"><span class="item-titulo">' +
              UI.esc(compromiso.nombre) +
              '</span><span class="item-detalle">' +
              UI.formatearDuracion(compromiso.minutos) +
              "</span></span>" +
              "</li>"
            );
          })
          .join("");
      }
    }

    UI.renderPlanificador(document.getElementById("planificador"), datos);
  }

  global.Presupuesto = {
    calcular: calcular,
    iniciarConfiguracion: iniciarConfiguracion,
    iniciarInicio: iniciarInicio
  };
})(window);
