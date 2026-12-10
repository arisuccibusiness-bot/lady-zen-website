// Returns Lady Zen's upcoming public Ticket Tailor events, one card per event series.
// Needs the env var TICKET_TAILOR_API_KEY (scope: Functions). Served at /.netlify/functions/shows

const API = "https://api.tickettailor.com/v1/events";
const BOX_OFFICE = "https://www.tickettailor.com/events/ladyzenevents1";

export default async () => {
  const key = Netlify.env.get("TICKET_TAILOR_API_KEY");
  if (!key) return json({ events: [], boxOffice: BOX_OFFICE, note: "no api key" });

  const now = Math.floor(Date.now() / 1000);
  const auth = "Basic " + btoa(key + ":");
  const raw = [];
  let cursor = null;

  try {
    // Newest first, stop once events are in the past.
    for (let page = 0; page < 5; page++) {
      const url = new URL(API);
      url.searchParams.set("status", "published");
      url.searchParams.set("limit", "100");
      url.searchParams.set("newest_first", "true");
      if (cursor) url.searchParams.set("ending_before", cursor);
      const res = await fetch(url, { headers: { Authorization: auth, Accept: "application/json" } });
      if (!res.ok) throw new Error("Ticket Tailor " + res.status);
      const body = await res.json();
      const data = body.data || [];
      raw.push(...data);
      if (!data.length || !body.links || !body.links.previous) break;
      if (data.every((e) => (e.end?.unix || e.start?.unix || 0) < now)) break;
      cursor = data[data.length - 1].id;
    }
  } catch (err) {
    console.error(err);
    return json({ events: [], boxOffice: BOX_OFFICE, error: true }, 60);
  }

  const bySeries = new Map();
  for (const e of raw) {
    const start = e.start?.unix || 0;
    const end = e.end?.unix || start;
    if (end < now) continue;                       // past
    if (e.status !== "published") continue;
    if (e.access_code) continue;                   // crew / code-only tickets
    if (String(e.hidden) === "true" || String(e.private) === "true") continue;
    const k = e.event_series_id || e.id;
    const card = bySeries.get(k);
    if (!card) {
      bySeries.set(k, {
        name: e.name,
        start: e.start?.iso,
        startUnix: start,
        startFormatted: e.start?.formatted,
        venue: e.venue?.name || "",
        image: e.images?.header || e.images?.thumbnail || "",
        url: e.url,
        cta: e.call_to_action || "Get tickets",
        onSale: String(e.tickets_available) === "true",
        dates: 1,
      });
    } else {
      card.dates += 1;
      if (start < card.startUnix) {
        card.startUnix = start; card.start = e.start?.iso; card.startFormatted = e.start?.formatted;
      }
    }
  }

  const events = [...bySeries.values()].sort((a, b) => a.startUnix - b.startUnix);
  return json({ events, boxOffice: BOX_OFFICE });
};

function json(obj, ttl = 600) {
  return new Response(JSON.stringify(obj), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": `public, durable, s-maxage=${ttl}, stale-while-revalidate=86400`,
    },
  });
}
