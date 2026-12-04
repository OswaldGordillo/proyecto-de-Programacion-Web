(function (global) {
  "use strict";

  function iniciar() {
    var datos = Estado.cargar();
    var tbody = document.getElementById("tabla-auditoria");
    var resumen = document.getElementById("resumen-categorias");
    var totalTexto = document.getElementById("auditoria-total");
    var ahorroTexto = document.getElementById("auditoria-ahorro");
    var cantidadTexto = document.getElementById("auditoria-actividades");
    var vacio = document.getElementById("auditoria-vacio");

    if (!tbody || !resumen) {
      return;
    }

    var actividadesSemana = datos.actividades.filter(function (actividad) {
      return UI.esEstaSemana(actividad.fecha);
    });

    function duracion(actividad) {
      var minutos = UI.minutosEntre(actividad.inicio, actividad.fin);
      return minutos && minutos > 0 ? minutos : 0;
    }

    function renderResumen() {
      var total = actividadesSemana.reduce(function (suma, actividad) {
        return suma + duracion(actividad);
      }, 0);

      var porCategoria = {};
      actividadesSemana.forEach(function (actividad) {
        porCategoria[actividad.categoria] =
          (porCategoria[actividad.categoria] || 0) + duracion(actividad);
      });

      var categorias = Object.keys(porCategoria).sort(function (a, b) {
        return porCategoria[b] - porCategoria[a];
      });

      if (!categorias.length) {
        resumen.innerHTML =
          '<p class="estado-vacio">Registra actividades para ver la distribución de tu tiempo.</p>';
      } else {
        resumen.innerHTML = categorias
          .map(function (categoria) {
            var minutos = porCategoria[categoria];
            var porcentaje = total ? Math.round((minutos / total) * 100) : 0;
            return (
              '<div class="barra-fila">' +
              '<span class="nombre">' +
              UI.esc(categoria) +
              "</span>" +
              '<div class="barra" role="img" aria-label="' +
              UI.esc(categoria) +
              ": " +
              porcentaje +
              '%"><div class="barra-relleno" style="width:' +
              porcentaje +
              '%"></div></div>' +
              '<span class="valor">' +
              UI.formatearDuracion(minutos) +
              " · " +
              porcentaje +
              "%</span>" +
              "</div>"
            );
          })
          .join("");
      }

      var ahorro = actividadesSemana.reduce(function (suma, actividad) {
        if (actividad.estado === "eliminar") {
          return suma + duracion(actividad);
        }
        if (actividad.estado === "reducir" && actividad.metaReduccion) {
          return suma + Math.max(0, duracion(actividad) - actividad.metaReduccion);
        }
        return suma;
      }, 0);

      if (totalTexto) {
        totalTexto.textContent = UI.formatearDuracion(total);
      }
      if (ahorroTexto) {
        ahorroTexto.textContent = UI.formatearDuracion(ahorro);
      }
      if (cantidadTexto) {
        cantidadTexto.textContent = String(actividadesSemana.length);
      }
      if (vacio) {
        vacio.classList.toggle("oculto", actividadesSemana.length > 0);
      }
    }

    function renderTabla() {
      if (!actividadesSemana.length) {
        tbody.innerHTML =
          '<tr><td colspan="6"><p class="estado-vacio">Aún no hay actividades registradas esta semana.</p></td></tr>';
        return;
      }

      var actividades = UI.ordenarActividades(actividadesSemana);
      tbody.innerHTML = actividades
        .map(function (actividad) {
          var esReducir = actividad.estado === "reducir";
          var opciones = [
            { valor: "mantener", texto: "Mantener" },
            { valor: "reducir", texto: "Reducir" },
            { valor: "eliminar", texto: "Eliminar" }
          ]
            .map(function (opcion) {
              return (
                '<option value="' +
                opcion.valor +
                '"' +
                (actividad.estado === opcion.valor ? " selected" : "") +
                ">" +
                opcion.texto +
                "</option>"
              );
            })
            .join("");

          return (
            "<tr>" +
            "<td>" +
            '<span class="item-titulo">' +
            UI.esc(actividad.nombre) +
            "</span>" +
            '<span class="item-detalle">' +
            UI.esc(UI.nombrePrioridad(datos, actividad.prioridadId)) +
            "</span>" +
            "</td>" +
            '<td class="numero">' +
            UI.formatearFechaCorta(actividad.fecha) +
            "</td>" +
            "<td>" +
            '<span class="etiqueta etiqueta-marca">' +
            UI.esc(actividad.categoria) +
            "</span>" +
            "</td>" +
            '<td class="numero">' +
            UI.formatearDuracion(duracion(actividad)) +
            "</td>" +
            "<td>" +
            '<form class="form-estado" data-id="' +
            UI.esc(actividad.id) +
            '">' +
            '<select name="estado" aria-label="Estado de ' +
            UI.esc(actividad.nombre) +
            '">' +
            opciones +
            "</select>" +
            '<input class="meta-reduccion' +
            (esReducir ? "" : " oculto") +
            '" name="metaReduccion" type="number" min="1" max="' +
            duracion(actividad) +
            '" placeholder="Nueva meta (min)" value="' +
            UI.esc(actividad.metaReduccion || "") +
            '"' +
            (esReducir ? " required" : ' disabled') +
            " />" +
            '<button class="btn btn-secundario btn-sm" type="submit">Guardar</button>' +
            "</form>" +
            "</td>" +
            "<td>" +
            (actividad.estado === "reducir"
              ? '<span class="etiqueta etiqueta-aviso">Reducir a ' +
                UI.formatearDuracion(actividad.metaReduccion) +
                "</span>"
              : actividad.estado === "eliminar"
                ? '<span class="etiqueta etiqueta-peligro">Eliminar</span>'
                : '<span class="etiqueta etiqueta-exito">Mantener</span>') +
            "</td>" +
            "</tr>"
          );
        })
        .join("");
    }

    function render() {
      renderResumen();
      renderTabla();
    }

    tbody.addEventListener("change", function (evento) {
      var select = evento.target.closest('select[name="estado"]');
      if (!select) {
        return;
      }
      var form = select.closest("form");
      var meta = form.querySelector('input[name="metaReduccion"]');
      var esReducir = select.value === "reducir";
      meta.classList.toggle("oculto", !esReducir);
      meta.disabled = !esReducir;
      meta.required = esReducir;
      if (esReducir) {
        meta.focus();
      }
    });

    tbody.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var form = evento.target.closest("form.form-estado");
      if (!form) {
        return;
      }

      var actividad = datos.actividades.find(function (item) {
        return item.id === form.getAttribute("data-id");
      });
      if (!actividad) {
        return;
      }

      var estado = form.querySelector('select[name="estado"]').value;
      var metaInput = form.querySelector('input[name="metaReduccion"]');
      var duracionActual = duracion(actividad);

      if (estado === "reducir") {
        var meta = Number(metaInput.value);
        if (!meta || meta <= 0) {
          UI.alerta(
            "Para marcar una actividad como Reducir debes indicar una meta en minutos mayor que cero.",
            "error"
          );
          return;
        }
        if (meta >= duracionActual) {
          UI.alerta(
            "La meta de reducción debe ser menor que la duración actual (" +
              UI.formatearDuracion(duracionActual) +
              ").",
            "error"
          );
          return;
        }
        actividad.estado = "reducir";
        actividad.metaReduccion = Math.round(meta);
      } else {
        actividad.estado = estado;
        actividad.metaReduccion = null;
      }

      Estado.guardar(datos);
      render();
      UI.alerta("Clasificación guardada.", "exito");
    });

    render();
  }

  global.Auditoria = { iniciar: iniciar };
})(window);
