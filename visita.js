(function () {
  function send() {
    try {
      fetch("/api/visita", {
        method: "POST",
        keepalive: true,
        credentials: "same-origin"
      }).catch(function () {});
    } catch (err) {}
  }

  window.addEventListener("pageshow", function () {
    send();
  });
})();
