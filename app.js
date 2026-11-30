const signupForm = document.querySelector("#signup-form");
const emailInput = document.querySelector("#email");
const statusMessage = document.querySelector("#status-message");
const googleButton = document.querySelector("#google-button");

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!signupForm.reportValidity()) {
    return;
  }

  statusMessage.textContent = "El registro por correo electrónico aún no está configurado.";
});

googleButton.addEventListener("click", () => {
  statusMessage.textContent = "El registro con Google aún no está configurado.";
});
