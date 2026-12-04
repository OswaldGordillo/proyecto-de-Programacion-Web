(function (global) {
  "use strict";

  function buscarCruce(datos, fecha, inicio, fin, excluirId) {
    var desde = UI.parseHora(inicio);
    var hasta = UI.parseHora(fin);
    if (desde === null || hasta === null || hasta <= desde) {
      return null;
    }
    var actividades = datos.actividades || [];
    for (var i = 0; i < actividades.length; i += 1) {
      var actividad = actividades[i];
      if (actividad.id === excluirId || actividad.fecha !== fecha) {
        continue;
      }
      var inicioExistente = UI.parseHora(actividad.inicio);
      var finExistente = UI.parseHora(actividad.fin);
      if (inicioExistente === null || finExistente === null) {
        continue;
      }
      if (desde < finExistente && inicioExistente < hasta) {
        return actividad;
      }
    }
    return null;
  }

  function iniciar() {
    var datos = Estado.cargar();
    var form = document.getElementById("actividad-form");
    var idInput = document.getElementById("actividad-id");
    var nombreInput = document.getElementById("actividad-nombre");
    var fechaInput = document.getElementById("actividad-fecha");
    var inicioInput = document.getElementById("actividad-inicio");
    var finInput = document.getElementById("actividad-fin");
    var categoriaInput = document.getElementById("actividad-categoria");
    var prioridadInput = document.getElementById("actividad-prioridad");
    var duracionTexto = document.getElementById("duracion-calculada");
    var errorTexto = document.getElementById("form-error");
    var boton = document.getElementById("btn-actividad");
    var cancelar = document.getElementById("cancelar-actividad");
    var lista = document.getElementById("lista-actividades");
    var contador = document.getElementById("contador-actividades");
    var filtroTexto = document.getElementById("filtro-texto");
    var filtroCategoria = document.getElementById("filtro-categoria");
    var filtroPrioridad = document.getElementById("filtro-prioridad");
    var filtroFecha = document.getElementById("filtro-fecha");
    var limpiarFiltros = document.getElementById("limpiar-filtros");

    if (!form || !lista) {
      return;
    }

    function hoyISO() {
      return Estado.fechaISO(new Date());
    }

    function poblarCategorias() {
      categoriaInput.innerHTML =
        '<option value="">Selecciona una categoría</option>' +
        Estado.CATEGORIAS.map(function (categoria) {
          return '<option value="' + UI.esc(categoria) + '">' + UI.esc(categoria) + "</option>";
        }).join("");

      filtroCategoria.innerHTML =
        '<option value="">Todas las categorías</option>' +
        Estado.CATEGORIAS.map(function (categoria) {
          return '<option value="' + UI.esc(categoria) + '">' + UI.esc(categoria) + "</option>";
        }).join("");
    }

    function poblarPrioridades() {
      prioridadInput.innerHTML =
        '<option value="">Sin prioridad</option>' +
        datos.prioridades
          .map(function (prioridad) {
            return (
              '<option value="' +
              UI.esc(prioridad.id) +
              '">' +
              UI.esc(prioridad.nombre) +
              (prioridad.activa ? "" : " (inactiva)") +
              "</option>"
            );
          })
          .join("");

      filtroPrioridad.innerHTML =
        '<option value="">Todas las prioridades</option>' +
        '<option value="sin">Sin prioridad</option>' +
        datos.prioridades
          .map(function (prioridad) {
            return (
              '<option value="' +
              UI.esc(prioridad.id) +
              '">' +
              UI.esc(prioridad.nombre) +
              "</option>"
            );
          })
          .join("");
    }

    function actualizarDuracion() {
      if (!duracionTexto) {
        return;
      }
      var duracion = UI.minutosEntre(inicioInput.value, finInput.value);
      if (duracion === null) {
        duracionTexto.textContent = "Selecciona hora inicial y final.";
        return;
      }
      if (duracion <= 0) {
        duracionTexto.textContent =
          "La hora final debe ser estrictamente posterior a la inicial.";
        return;
      }
      duracionTexto.textContent =
        "Duración calculada: " + UI.formatearDuracion(duracion) + ".";
    }

    function error(mensaje) {
      if (errorTexto) {
        errorTexto.textContent = mensaje;
        errorTexto.classList.toggle("oculto", !mensaje);
      }
      if (mensaje) {
        UI.alerta(mensaje, "error");
      }
    }

    function limpiarFormulario() {
      form.reset();
      idInput.value = "";
      fechaInput.value = hoyISO();
      boton.textContent = "Registrar actividad";
      cancelar.classList.add("oculto");
      error("");
      actualizarDuracion();
    }

    function actividadesFiltradas() {
      var texto = (filtroTexto.value || "").trim().toLowerCase();
      var categoria = filtroCategoria.value;
      var prioridad = filtroPrioridad.value;
      var fecha = filtroFecha.value;

      return UI.ordenarActividades(
        datos.actividades.filter(function (actividad) {
          if (texto && actividad.nombre.toLowerCase().indexOf(texto) === -1) {
            return false;
          }
          if (categoria && actividad.categoria !== categoria) {
            return false;
          }
          if (prioridad === "sin" && actividad.prioridadId) {
            return false;
          }
          if (prioridad && prioridad !== "sin" && actividad.prioridadId !== prioridad) {
            return false;
          }
          if (fecha && actividad.fecha !== fecha) {
            return false;
          }
          return true;
        })
      );
    }

    function render() {
      var actividades = actividadesFiltradas();
      var totalMinutos = datos.actividades.reduce(function (suma, actividad) {
        var duracion = UI.minutosEntre(actividad.inicio, actividad.fin);
        return suma + (duracion && duracion > 0 ? duracion : 0);
      }, 0);

      if (contador) {
        contador.textContent =
          actividades.length +
          " actividad" +
          (actividades.length === 1 ? "" : "es") +
          " · " +
          UI.formatearDuracion(totalMinutos) +
          " registradas en total";
      }

      if (!actividades.length) {
        lista.innerHTML =
          '<p class="estado-vacio">No hay actividades que coincidan con los filtros.</p>';
        return;
      }

      var grupos = {};
      actividades.forEach(function (actividad) {
        if (!grupos[actividad.fecha]) {
          grupos[actividad.fecha] = [];
        }
        grupos[actividad.fecha].push(actividad);
      });

      lista.innerHTML = Object.keys(grupos)
        .sort()
        .map(function (fecha) {
          var items = grupos[fecha]
            .map(function (actividad) {
              var duracion = UI.minutosEntre(actividad.inicio, actividad.fin);
              return (
                "<li>" +
                '<span class="item-principal">' +
                '<span class="item-titulo">' +
                UI.esc(actividad.nombre) +
                "</span>" +
                '<span class="etiqueta etiqueta-marca">' +
                UI.esc(actividad.categoria) +
                "</span>" +
                '<span class="item-detalle">' +
                UI.esc(actividad.inicio) +
                " – " +
                UI.esc(actividad.fin) +
                " · " +
                UI.formatearDuracion(duracion && duracion > 0 ? duracion : 0) +
                "</span>" +
                '<span class="item-detalle">Prioridad: ' +
                UI.esc(UI.nombrePrioridad(datos, actividad.prioridadId)) +
                "</span>" +
                "</span>" +
                '<span class="acciones">' +
                '<button class="btn btn-secundario btn-sm" type="button" data-accion="editar" data-id="' +
                UI.esc(actividad.id) +
                '">Editar</button>' +
                '<button class="btn btn-peligro btn-sm" type="button" data-accion="eliminar" data-id="' +
                UI.esc(actividad.id) +
                '">Eliminar</button>' +
                "</span>" +
                "</li>"
              );
            })
            .join("");
          return (
            '<section class="grupo-fecha">' +
            "<h3>" +
            UI.formatearFecha(fecha) +
            "</h3>" +
            '<ul class="lista-items">' +
            items +
            "</ul>" +
            "</section>"
          );
        })
        .join("");
    }

    form.addEventListener("submit", function (evento) {
      evento.preventDefault();
      error("");

      if (!form.reportValidity()) {
        return;
      }

      var nombre = nombreInput.value.trim();
      var fecha = fechaInput.value;
      var inicio = inicioInput.value;
      var fin = finInput.value;
      var categoria = categoriaInput.value;
      var prioridadId = prioridadInput.value || null;
      var id = idInput.value;

      if (!nombre || !fecha || !inicio || !fin || !categoria) {
        error(
          "Debes completar nombre, fecha, hora inicial, hora final y categoría."
        );
        return;
      }

      var duracion = UI.minutosEntre(inicio, fin);
      if (duracion === null || duracion <= 0) {
        error(
          "La hora final debe ser estrictamente posterior a la hora inicial y la duración debe ser mayor que cero."
        );
        return;
      }

      var cruce = buscarCruce(datos, fecha, inicio, fin, id || null);
      if (cruce) {
        error(
          'El horario se cruza con "' +
            cruce.nombre +
            '" (' +
            cruce.inicio +
            " – " +
            cruce.fin +
            "). Elige otro rango."
        );
        return;
      }

      if (id) {
        var existente = datos.actividades.find(function (actividad) {
          return actividad.id === id;
        });
        if (existente) {
          existente.nombre = nombre;
          existente.fecha = fecha;
          existente.inicio = inicio;
          existente.fin = fin;
          existente.categoria = categoria;
          existente.prioridadId = prioridadId;
        }
        UI.alerta("Actividad actualizada.", "exito");
      } else {
        datos.actividades.push({
          id: Estado.uid("a"),
          nombre: nombre,
          fecha: fecha,
          inicio: inicio,
          fin: fin,
          categoria: categoria,
          prioridadId: prioridadId,
          estado: "mantener",
          metaReduccion: null
        });
        UI.alerta("Actividad registrada sin cruces de horario.", "exito");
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
      var actividad = datos.actividades.find(function (item) {
        return item.id === id;
      });
      if (!actividad) {
        return;
      }

      if (botonAccion.getAttribute("data-accion") === "editar") {
        idInput.value = actividad.id;
        nombreInput.value = actividad.nombre;
        fechaInput.value = actividad.fecha;
        inicioInput.value = actividad.inicio;
        finInput.value = actividad.fin;
        categoriaInput.value = actividad.categoria;
        prioridadInput.value = actividad.prioridadId || "";
        boton.textContent = "Actualizar actividad";
        cancelar.classList.remove("oculto");
        actualizarDuracion();
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        nombreInput.focus();
        return;
      }

      if (
        botonAccion.getAttribute("data-accion") === "eliminar" &&
        global.confirm('¿Eliminar la actividad "' + actividad.nombre + '"?')
      ) {
        datos.actividades = datos.actividades.filter(function (item) {
          return item.id !== actividad.id;
        });
        Estado.guardar(datos);
        if (idInput.value === actividad.id) {
          limpiarFormulario();
        }
        render();
        UI.alerta("Actividad eliminada.", "exito");
      }
    });

    [inicioInput, finInput].forEach(function (campo) {
      campo.addEventListener("input", actualizarDuracion);
    });

    [filtroTexto, filtroCategoria, filtroPrioridad, filtroFecha].forEach(function (campo) {
      campo.addEventListener("input", render);
      campo.addEventListener("change", render);
    });

    limpiarFiltros.addEventListener("click", function () {
      filtroTexto.value = "";
      filtroCategoria.value = "";
      filtroPrioridad.value = "";
      filtroFecha.value = "";
      render();
    });

    cancelar.addEventListener("click", limpiarFormulario);

    poblarCategorias();
    poblarPrioridades();
    fechaInput.value = hoyISO();
    actualizarDuracion();
    render();
  }

  global.Actividades = {
    iniciar: iniciar,
    buscarCruce: buscarCruce
  };
})(window);
