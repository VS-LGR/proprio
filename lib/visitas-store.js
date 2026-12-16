const crypto = require("crypto");
const { list, put } = require("@vercel/blob");

const PREFIX = "visitas/";

async function recordArrival() {
  const arrivedAt = new Date();
  const inverted = String(9999999999999 - arrivedAt.getTime()).padStart(13, "0");
  const suffix = crypto.randomBytes(4).toString("hex");
  await put(
    PREFIX + inverted + "-" + suffix + ".json",
    JSON.stringify({ arrivedAt: arrivedAt.toISOString() }),
    {
      access: "private",
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60
    }
  );
  return arrivedAt.toISOString();
}

async function listArrivals() {
  const arrivals = [];
  let cursor;
  let pages = 0;
  do {
    const result = await list({ prefix: PREFIX, cursor: cursor, limit: 1000 });
    for (const blob of result.blobs) {
      const when = new Date(blob.uploadedAt);
      if (!Number.isNaN(when.getTime())) arrivals.push(when.toISOString());
    }
    cursor = result.hasMore ? result.cursor : undefined;
    pages += 1;
  } while (cursor && pages < 20);
  return arrivals;
}

module.exports = { listArrivals, recordArrival };
