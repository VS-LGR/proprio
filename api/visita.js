const { recordArrival } = require("../lib/visitas-store");

function hostOf(value) {
  return String(value || "").split(",")[0].trim();
}

function sameSite(req) {
  const site = req.headers["sec-fetch-site"];
  if (site === "same-origin" || site === "same-site") return true;
  const host = hostOf(req.headers["x-forwarded-host"] || req.headers.host);
  const origin = req.headers.origin;
  if (!host || !origin) return false;
  try {
    return new URL(origin).host === host;
  } catch (err) {
    return false;
  }
}

function isBot(req) {
  const ua = String(req.headers["user-agent"] || "");
  if (!ua) return true;
  return /bot\b|crawler|spider|slurp|headless|lighthouse|facebookexternalhit|embedly|slackbot|telegrambot|wget\/|curl\//i.test(ua);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).end();
    return;
  }
  const length = Number(req.headers["content-length"] || 0);
  if (length > 1000 || !sameSite(req) || isBot(req)) {
    res.status(204).end();
    return;
  }
  try {
    await recordArrival();
    res.status(204).end();
  } catch (err) {
    console.error("visita-record-failed");
    res.status(500).end();
  }
};
