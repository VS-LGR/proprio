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
  var status = document.querySelector("#form-status");
  var ready = document.querySelector("#mensagem-pronta");
  var messageBox = document.querySelector("#mensagem");
  var copyBtn = document.querySelector("#copiar");

  var exitRoot = document.querySelector("#exit-card");
  var exitShown = false;
  var exitArmed = false;
  var lastFocus = null;

  function markExitDone() {
    try {
      sessionStorage.setItem("proprio-exit", "1");
    } catch (err) {}
  }

  function exitAlreadyDone() {
    try {
      return sessionStorage.getItem("proprio-exit") === "1";
    } catch (err) {
      return exitShown;
    }
  }

  function closeExit() {
    if (!exitRoot || exitRoot.hidden) return;
    exitRoot.hidden = true;
    document.body.style.overflow = "";
    markExitDone();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openExit() {
    if (!exitRoot || exitShown || exitAlreadyDone()) return;
    exitShown = true;
    lastFocus = document.activeElement;
    exitRoot.hidden = false;
    document.body.style.overflow = "hidden";
    var stayBtn = exitRoot.querySelector("#exit-stay");
    if (stayBtn && stayBtn.focus) stayBtn.focus();
  }

  window.setTimeout(function () {
    exitArmed = true;
  }, 6000);

  document.addEventListener("mouseout", function (event) {
    if (!exitArmed || event.relatedTarget || event.clientY > 8) return;
    openExit();
  });

  if (history.pushState && !exitAlreadyDone()) {
    history.pushState({ proprioHold: true }, "", location.href);
    window.addEventListener("popstate", function () {
      if (exitAlreadyDone() || exitShown) return;
      history.pushState({ proprioHold: true }, "", location.href);
      openExit();
    });
  }

  if (exitRoot) {
    exitRoot.addEventListener("click", function (event) {
      var close = event.target.closest("[data-close]");
      if (!close) return;
      closeExit();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeExit();
    });
  }

  if (!form) return;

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
    markExitDone();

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
