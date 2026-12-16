const ZONE = "America/Sao_Paulo";
const LIMIT = 200;

const timeFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone: ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone: ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatArrival(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return {
    iso: date.toISOString(),
    time: timeFormat.format(date),
    date: dateFormat.format(date)
  };
}

function countLabel(count) {
  return count === 1 ? "1 visita" : count + " visitas";
}

function page(body) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="30">
  <title>Visitas — próprio</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect fill='%238c2f2c' width='32' height='32'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Serif:wght@500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <style>
    .visit-log { padding: clamp(1.75rem, 4vw, 3.25rem) 0 3rem; }
    .visit-log .lead { max-width: 36rem; color: var(--muted); }
    .visit-count { margin: 0 0 1rem; color: var(--muted); }
    .visit-actions { margin: 0 0 1.25rem; }
    .visit-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--ink); }
    .visit-list li {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.2rem 1.25rem;
      padding: 0.95rem 0;
      border-bottom: 1px solid var(--line);
    }
    .visit-time {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
      font-size: 1.15rem;
      letter-spacing: -0.02em;
    }
    .visit-date { color: var(--muted); }
    .visit-empty { margin: 0; padding: 1.1rem 0; border-top: 1px solid var(--ink); }
    .visit-note { margin: 0.85rem 0 0; color: var(--muted); font-size: 0.92rem; }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/"><span class="mark" aria-hidden="true"></span>próprio</a>
      <a class="button button-ghost" href="/visitas">Atualizar</a>
    </div>
  </header>
  <main class="visit-log">
    <div class="wrap">
      ${body}
    </div>
  </main>
</body>
</html>`;
}

function renderVisitas(isoTimes) {
  const arrivals = [];
  for (const iso of isoTimes) {
    const formatted = formatArrival(iso);
    if (formatted) arrivals.push(formatted);
  }
  arrivals.sort(function (a, b) {
    return a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : 0;
  });

  const shown = arrivals.slice(0, LIMIT);
  const extra = arrivals.length > shown.length
    ? `<p class="visit-note">Mostrando as ${LIMIT} chegadas mais recentes.</p>`
    : "";
  const list = shown.length
    ? `<ol class="visit-list">
        ${shown.map(function (arrival) {
          return `<li>
            <time class="visit-time" datetime="${escapeHtml(arrival.iso)}">${escapeHtml(arrival.time)}</time>
            <span class="visit-date">${escapeHtml(arrival.date)}</span>
          </li>`;
        }).join("")}
      </ol>${extra}`
    : `<p class="visit-empty">Ninguém entrou ainda. Quando alguém abrir a página, a chegada aparece aqui.</p>`;

  return page(`<p class="label">Chegadas</p>
      <h1><span class="h-sans">Cada vez</span><br><span class="h-serif">que alguém entra.</span></h1>
      <p class="lead">Cada linha é uma entrada na página. Horário de São Paulo.</p>
      <p class="visit-count">${escapeHtml(countLabel(arrivals.length))}</p>
      ${list}`);
}

function renderVisitasError() {
  return page(`<p class="label">Chegadas</p>
      <h1><span class="h-sans">Visitas</span><br><span class="h-serif">indisponíveis.</span></h1>
      <p class="visit-empty">Não foi possível carregar as visitas agora.</p>`);
}

module.exports = {
  LIMIT,
  countLabel,
  formatArrival,
  renderVisitas,
  renderVisitasError
};
