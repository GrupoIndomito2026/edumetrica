"use strict";
// Enlace «Preferencias de privacidad»: reabre el mensaje de consentimiento de Google (CMP certificada).
(() => {
  for (const button of document.querySelectorAll("[data-privacy-choices]")) {
    button.hidden = false;
    button.addEventListener("click", () => {
      const fc = window.googlefc;
      if (fc?.callbackQueue && typeof fc.showRevocationMessage === "function") {
        fc.callbackQueue.push(() => fc.showRevocationMessage());
      } else {
        location.href = "/cookies/#preferencias";
      }
    });
  }
})();
