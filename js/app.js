(function (global) {
  "use strict";

  var MENSAJE_SIN_ALMACENAMIENTO =
    "Tu navegador está bloqueando el almacenamiento local, así que no se puede mantener la sesión. " +
    "Abre la app con un servidor local (http://localhost) y permite el almacenamiento del sitio.";

  function entrar(correo) {
    if (!Estado.almacenamientoDisponible()) {
      UI.alerta(MENSAJE_SIN_ALMACENAMIENTO, "error");
      return;
    }
    Estado.iniciarSesion(correo);
    global.location.href = "inicio.html";
  }

  function iniciarAcceso() {
    var form = document.getElementById("acceso-form");
    var email = document.getElementById("acceso-email");
    var estado = document.getElementById("estado-acceso");
    var cuentas = document.getElementById("cuentas-guardadas");

    if (!form || !email) {
      return;
    }

    var activa = Estado.sesionActiva();
    if (!Estado.almacenamientoDisponible() && estado) {
      estado.textContent = MENSAJE_SIN_ALMACENAMIENTO;
      estado.classList.remove("oculto");
    } else if (activa) {
      email.value = activa;
      if (estado) {
        estado.textContent =
          "Ya tienes una sesión activa como " + activa + ". Puedes entrar directamente.";
        estado.classList.remove("oculto");
      }
    }

    if (cuentas) {
      var lista = Estado.listarCuentas();
      cuentas.classList.toggle("oculto", !lista.length);
      var contenedor = cuentas.querySelector("[data-lista-cuentas]");
      if (contenedor) {
        contenedor.innerHTML = lista
          .map(function (correo) {
            return (
              '<button class="chip-cuenta" type="button" data-correo="' +
              UI.esc(correo) +
              '">' +
              UI.esc(correo) +
              "</button>"
            );
          })
          .join("");
        contenedor.addEventListener("click", function (evento) {
          var chip = evento.target.closest("[data-correo]");
          if (chip) {
            email.value = chip.getAttribute("data-correo");
            email.focus();
          }
        });
      }
    }

    form.addEventListener("submit", function (evento) {
      evento.preventDefault();
      if (!form.reportValidity()) {
        return;
      }
      entrar(email.value);
    });

    var google = document.getElementById("google-button");
    if (google) {
      google.addEventListener("click", function () {
        entrar(Estado.CUENTA_DEMO);
      });
    }
  }

  function iniciarCierre() {
    var confirmar = document.getElementById("confirmar-cierre");
    var cancelar = document.getElementById("cancelar-cierre");
    var borrar = document.getElementById("borrar-datos");
    if (confirmar) {
      confirmar.addEventListener("click", function () {
        var cuenta = Estado.sesionActiva();
        if (borrar && borrar.checked && cuenta) {
          Estado.eliminarCuenta(cuenta);
        }
        Estado.cerrarSesion();
        global.location.href = "index.html";
      });
    }
    if (cancelar) {
      cancelar.addEventListener("click", function () {
        global.location.href = "inicio.html";
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var pagina = document.body.getAttribute("data-pagina") || "";

    if (pagina !== "acceso" && !Estado.sesionActiva()) {
            global.location.replace("index.html");
      return;
    }

    if (pagina !== "acceso") {
      UI.renderSidebar(pagina);

      var semana = document.getElementById("semana");
      if (semana) {
        semana.textContent = UI.semanaTexto();
      }

      Mascota.iniciar();
      Estado.alCambiarSesion(function () {
        global.location.reload();
      });

      var datos = Estado.cargar();
      document.querySelectorAll("[data-nombre-usuario]").forEach(function (elemento) {
        elemento.textContent = datos.perfil.nombre || datos.usuario.nombre || "Usuario";
      });
    }

    if (pagina === "acceso") {
      iniciarAcceso();
    } else if (pagina === "inicio") {
      Presupuesto.iniciarInicio();
    } else if (pagina === "configuracion") {
      Presupuesto.iniciarConfiguracion();
    } else if (pagina === "prioridades") {
      Prioridades.iniciar();
    } else if (pagina === "actividades") {
      Actividades.iniciar();
    } else if (pagina === "auditoria") {
      Auditoria.iniciar();
    } else if (pagina === "revision") {
      Revision.iniciar();
    } else if (pagina === "cerrar") {
      iniciarCierre();
    }
  });
})(window);
