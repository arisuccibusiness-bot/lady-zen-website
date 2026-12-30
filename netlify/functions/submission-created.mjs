// Runs automatically on every verified Netlify Forms submission.
// Sends a welcome email to new Cocky Hen invitation-list sign-ups.
// Needs env var RESEND_API_KEY (Functions scope). Optional: WELCOME_FROM, WELCOME_REPLY_TO.
// Without the key it does nothing, so the form keeps working.

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function cockyHenEmail(name) {
  const first = esc((name || "").trim().split(/\s+/)[0] || "friend");
  const subject = "You're on the list · The Cocky Hen";
  const text = [
    `Hi ${first},`,
    "",
    "You're on the list for The Cocky Hen: private, members-only evenings with an exclusive chef's table and personal music experiences with Lady Zen, coming in 2027.",
    "",
    "There are no public tickets. When the first evenings are set, invitations go to this list first, and only to this list. Keep an eye on your inbox.",
    "",
    "With warmth,",
    "Lady Zen",
    "",
    "—",
    "",
    `Hola ${first},`,
    "",
    "Ya estás en la lista de The Cocky Hen: noches privadas, solo para miembros, con una mesa de chef exclusiva y experiencias musicales personales con Lady Zen, a partir de 2027.",
    "",
    "No hay boletos al público. Cuando se definan las primeras fechas, las invitaciones llegarán primero, y solo, a esta lista.",
    "",
    "Con cariño,",
    "Lady Zen",
    "",
    "theladyzen.com",
  ].join("\n");
  const p = (t) => `<p style="margin:0 0 16px;font:16px/1.6 Georgia,serif;color:#2a2219">${t}</p>`;
  const html = `<!doctype html><html><body style="margin:0;background:#f5f0e8;padding:28px 12px">
<div style="max-width:560px;margin:0 auto;background:#fffdf9;border:1px solid #e2d3b5;padding:34px 30px">
<p style="margin:0 0 6px;font:700 11px/1 Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#9a7332">Invitation Only · 2027</p>
<h1 style="margin:0 0 22px;font:400 30px/1.2 Georgia,serif;color:#1a1a1a">The Cocky Hen</h1>
${p(`Hi ${first},`)}
${p("You're on the list for <b>The Cocky Hen</b>: private, members-only evenings with an exclusive chef's table and personal music experiences with Lady Zen, coming in 2027.")}
${p("There are no public tickets. When the first evenings are set, invitations go to this list first, and only to this list. Keep an eye on your inbox.")}
${p("With warmth,<br>Lady Zen")}
<hr style="border:0;border-top:1px solid #e2d3b5;margin:26px 0">
${p(`Hola ${first},`)}
${p("Ya estás en la lista de <b>The Cocky Hen</b>: noches privadas, solo para miembros, con una mesa de chef exclusiva y experiencias musicales personales con Lady Zen, a partir de 2027.")}
${p("No hay boletos al público. Cuando se definan las primeras fechas, las invitaciones llegarán primero, y solo, a esta lista.")}
${p("Con cariño,<br>Lady Zen")}
<p style="margin:26px 0 0;font:12px/1.5 Arial,sans-serif;color:#8a7a66"><a href="https://theladyzen.com" style="color:#9a7332">theladyzen.com</a> · San Miguel de Allende</p>
</div></body></html>`;
  return { subject, text, html };
}

export default async (req) => {
  let payload;
  try { payload = (await req.json()).payload; } catch { return new Response("bad payload", { status: 400 }); }
  if (!payload || payload.form_name !== "cocky-hen") return new Response("ignored");

  const key = process.env.RESEND_API_KEY;
  const to = (payload.data && payload.data.email) || payload.email;
  if (!key || !to) return new Response("skipped: " + (!key ? "no api key" : "no email"));

  const { subject, text, html } = cockyHenEmail(payload.data && payload.data.name);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.WELCOME_FROM || "Lady Zen <hello@theladyzen.com>",
      reply_to: process.env.WELCOME_REPLY_TO || "info@theladyzen.com",
      to: [to],
      subject, text, html,
    }),
  });
  if (!r.ok) { console.error("welcome email failed", r.status, await r.text()); return new Response("send failed", { status: 502 }); }
  return new Response("sent");
};
