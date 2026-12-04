(function (global) {
  "use strict";

  var MAXIMO = 4;
  var MINIMO = 2;

  function iniciar() {
    var datos = Estado.cargar();
    var form = document.getElementById("prioridad-form");
    var idInput = document.getElementById("prioridad-id");
    var nombreInput = document.getElementById("prioridad-nombre");
    var metaInput = document.getElementById("prioridad-meta");
    var boton = document.getElementById("btn-prioridad");
    var cancelar = document.getElementById("cancelar-prioridad");
    var contador = document.getElementById("contador-prioridades");
    var lista = document.getElementById("lista-prioridades");
    var aviso = document.getElementById("aviso-prioridades");

    if (!form || !lista) {
      return;
    }

    function activas() {
      return datos.prioridades.filter(function (prioridad) {
        return prioridad.activa;
      });
    }

    function limpiarFormulario() {
      form.reset();
      idInput.value = "";
      boton.textContent = "Agregar prioridad";
      cancelar.classList.add("oculto");
    }

    function render() {
      var totalActivas = activas().length;
      contador.textContent = totalActivas + " de " + MAXIMO + " activas";

      if (!datos.prioridades.length) {
        lista.innerHTML =
          '<p class="estado-vacio">Todavía no has definido prioridades para esta semana.</p>';
      } else {
        lista.innerHTML = datos.prioridades
          .map(function (prioridad) {
            return (
              '<article class="tarjeta-prioridad' +
              (prioridad.activa ? "" : " inactiva") +
              '">' +
              '<div class="prioridad-cabecera">' +
              "<h3>" +
              UI.esc(prioridad.nombre) +
              "</h3>" +
              '<span class="etiqueta ' +
              (prioridad.activa ? "etiqueta-exito" : "etiqueta") +
              '">' +
              (prioridad.activa ? "Activa" : "Inactiva") +
              "</span>" +
              "</div>" +
              '<p class="item-detalle">Meta semanal: <strong>' +
              UI.formatearDuracion(prioridad.metaMin) +
              "</strong></p>" +
              '<div class="acciones">' +
              '<button class="btn btn-secundario btn-sm" type="button" data-accion="editar" data-id="' +
              UI.esc(prioridad.id) +
              '">Editar</button>' +
              '<button class="btn btn-secundario btn-sm" type="button" data-accion="alternar" data-id="' +
              UI.esc(prioridad.id) +
              '">' +
              (prioridad.activa ? "Desactivar" : "Activar") +
              "</button>" +
              '<button class="btn btn-peligro btn-sm" type="button" data-accion="eliminar" data-id="' +
              UI.esc(prioridad.id) +
              '">Eliminar</button>' +
              "</div>" +
              "</article>"
            );
          })
          .join("");
      }

      if (aviso) {
        if (totalActivas < MINIMO) {
          aviso.textContent =
            "Necesitas al menos " +
            MINIMO +
            " prioridades activas. Actualmente tienes " +
            totalActivas +
            ".";
          aviso.classList.remove("oculto");
        } else {
          aviso.classList.add("oculto");
          aviso.textContent = "";
        }
      }
    }

    form.addEventListener("submit", function (evento) {
      evento.preventDefault();
      if (!form.reportValidity()) {
        return;
      }

      var nombre = nombreInput.value.trim();
      var meta = Number(metaInput.value);
      var id = idInput.value;

      if (!nombre) {
        UI.alerta("Escribe el nombre de la prioridad.", "error");
        return;
      }
      if (!meta || meta <= 0) {
        UI.alerta("La meta semanal debe ser mayor que cero minutos.", "error");
        return;
      }

      if (id) {
        var existente = datos.prioridades.find(function (prioridad) {
          return prioridad.id === id;
        });
        if (existente) {
          existente.nombre = nombre;
          existente.metaMin = Math.round(meta);
        }
        UI.alerta("Prioridad actualizada.", "exito");
      } else {
        if (activas().length >= MAXIMO) {
          UI.alerta(
            "No puedes tener más de " +
              MAXIMO +
              " prioridades activas. Desactiva o elimina una antes de crear otra.",
            "error"
          );
          return;
        }
        datos.prioridades.push({
          id: Estado.uid("p"),
          nombre: nombre,
          metaMin: Math.round(meta),
          activa: true
        });
        UI.alerta("Prioridad agregada.", "exito");
      }

      Estado.guardar(datos);
      limpiarFormulario();
      render();
    });

    lista.addEventListener("click", function (evento) {
      var botonAccion = evento.target.closest("[data-accion]");
      if (!botonAccion) {
        return;
      }
      var id = botonAccion.getAttribute("data-id");
      var accion = botonAccion.getAttribute("data-accion");
      var prioridad = datos.prioridades.find(function (item) {
        return item.id === id;
      });
      if (!prioridad) {
        return;
      }

      if (accion === "editar") {
        idInput.value = prioridad.id;
        nombreInput.value = prioridad.nombre;
        metaInput.value = String(prioridad.metaMin);
        boton.textContent = "Actualizar prioridad";
        cancelar.classList.remove("oculto");
        nombreInput.focus();
        return;
      }

      if (accion === "alternar") {
        if (prioridad.activa && activas().length <= MINIMO) {
          UI.alerta(
            "Debes mantener al menos " +
              MINIMO +
              " prioridades activas durante la semana.",
            "error"
          );
          return;
        }
        if (!prioridad.activa && activas().length >= MAXIMO) {
          UI.alerta(
            "Ya tienes " +
              MAXIMO +
              " prioridades activas. Desactiva una antes de activar otra.",
            "error"
          );
          return;
        }
        prioridad.activa = !prioridad.activa;
        Estado.guardar(datos);
        render();
        UI.alerta(
          prioridad.activa ? "Prioridad activada." : "Prioridad desactivada.",
          "exito"
        );
        return;
      }

      if (accion === "eliminar") {
        if (prioridad.activa && activas().length <= MINIMO) {
          UI.alerta(
            "No puedes eliminar una prioridad si quedarías con menos de " +
              MINIMO +
              " activas.",
            "error"
          );
          return;
        }
        if (!global.confirm('¿Eliminar la prioridad "' + prioridad.nombre + '"?')) {
          return;
        }
        datos.prioridades = datos.prioridades.filter(function (item) {
          return item.id !== prioridad.id;
        });
        datos.actividades.forEach(function (actividad) {
          if (actividad.prioridadId === prioridad.id) {
            actividad.prioridadId = null;
          }
        });
        Estado.guardar(datos);
        if (idInput.value === prioridad.id) {
          limpiarFormulario();
        }
        render();
        UI.alerta("Prioridad eliminada.", "exito");
      }
    });

    cancelar.addEventListener("click", limpiarFormulario);
    render();
  }

  global.Prioridades = { iniciar: iniciar };
})(window);
