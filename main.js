(function () {
  var header = document.querySelector(".site-header");
  if (header) {
    var syncHeader = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  var dock = document.querySelector(".dock");
  var hero = document.querySelector(".hero");
  var contato = document.querySelector("#contato");
  if (dock && hero && contato && "IntersectionObserver" in window) {
    var pastHero = false;
    var formVisible = false;
    var syncDock = function () {
      var hidden = !pastHero || formVisible;
      dock.classList.toggle("is-hidden", hidden);
      dock.setAttribute("aria-hidden", hidden ? "true" : "false");
      dock.tabIndex = hidden ? -1 : 0;
    };
    syncDock();
    new IntersectionObserver(function (entries) {
      pastHero = !entries[0].isIntersecting;
      syncDock();
    }, { threshold: 0 }).observe(hero);
    new IntersectionObserver(function (entries) {
      formVisible = entries[0].isIntersecting;
      syncDock();
    }, { threshold: 0.2 }).observe(contato);
  }

  var form = document.querySelector("#contato");
  if (!form) return;

  var status = document.querySelector("#form-status");
  var ready = document.querySelector("#mensagem-pronta");
  var messageBox = document.querySelector("#mensagem");
  var copyBtn = document.querySelector("#copiar");

  function whatsappDigits() {
    var raw = window.PROPRIO && window.PROPRIO.whatsapp ? window.PROPRIO.whatsapp : "";
    var digits = String(raw).replace(/\D/g, "");
    if (digits.length === 10 || digits.length === 11) digits = "55" + digits;
    return digits;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    var data = new FormData(form);
    var message = [
      "Olá, quero conversar sobre um sistema próprio.",
      "",
      "Nome: " + String(data.get("nome") || "").trim(),
      "Operação: " + String(data.get("operacao") || "").trim(),
      "Sobre: " + String(data.get("sobre") || "").trim()
    ].join("\n");

    var digits = whatsappDigits();
    var submit = form.querySelector("[type='submit']");
    if (submit) submit.disabled = true;

    if (digits.length >= 12) {
      var url = "https://wa.me/" + digits + "?text=" + encodeURIComponent(message);
      window.open(url, "_blank", "noopener,noreferrer");
      ready.hidden = true;
      status.hidden = false;
      status.textContent = "O WhatsApp abriu com a sua mensagem. Se a janela não aparecer, permita pop-ups e envie de novo.";
    } else {
      messageBox.value = message;
      ready.hidden = false;
      status.hidden = false;
      status.textContent = "Mensagem pronta. Copie e envie no WhatsApp.";
    }

    window.setTimeout(function () {
      if (submit) submit.disabled = false;
    }, 600);
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = messageBox.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = "Mensagem copiada";
        }).catch(function () {
          messageBox.focus();
          messageBox.select();
          status.hidden = false;
          status.textContent = "Selecione a mensagem e copie.";
        });
        return;
      }
      messageBox.focus();
      messageBox.select();
      status.hidden = false;
      status.textContent = "Selecione a mensagem e copie.";
    });
  }
})();
