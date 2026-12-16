const { listArrivals } = require("../lib/visitas-store");
const { renderVisitas, renderVisitasError } = require("../lib/visitas-view");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).end();
    return;
  }
  try {
    const arrivals = await listArrivals();
    const html = renderVisitas(arrivals);
    if (req.method === "HEAD") {
      res.status(200).end();
      return;
    }
    res.status(200).send(html);
  } catch (err) {
    console.error("visitas-list-failed");
    res.status(200).send(renderVisitasError());
  }
};
