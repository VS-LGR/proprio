const assert = require("node:assert/strict");
const test = require("node:test");
const { countLabel, formatArrival, renderVisitas } = require("../lib/visitas-view");

test("formats each arrival in São Paulo time", function () {
  const afternoon = formatArrival("2026-12-16T15:33:05.000Z");
  assert.equal(afternoon.time, "12:33:05");
  assert.match(afternoon.date, /16 de dezembro de 2026/);

  const late = formatArrival("2026-01-15T02:05:00.000Z");
  assert.equal(late.time, "23:05:00");
  assert.match(late.date, /14 de janeiro de 2026/);
});

test("lists every arrival, newest first, not only a total", function () {
  const html = renderVisitas([
    "2026-12-16T15:33:05.000Z",
    "2026-12-16T18:10:00.000Z",
    "2026-12-16T15:33:05.000Z"
  ]);
  assert.equal(html.match(/<time\b/g).length, 3);
  assert.match(html, /3 visitas/);
  assert.ok(html.indexOf("15:10:00") < html.indexOf("12:33:05"));
  assert.equal(countLabel(1), "1 visita");
});

test("empty log says nobody has arrived", function () {
  const html = renderVisitas([]);
  assert.match(html, /Ninguém entrou ainda/);
  assert.equal(html.includes("<time"), false);
  assert.match(html, /0 visitas/);
});
