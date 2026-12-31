const SUPABASE_URL = "https://iogxgdujnobwxwanbvyl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qoANpZB--JAQJs_mcvZb8w_XUhHl599";
const DEFAULT_WHATSAPP = "85298884497";
async function sb(path, opts = {}) {
  const r = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...opts,
    headers: { apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json", Prefer: "return=representation", ...(opts.headers || {}) }
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
const REF = new URLSearchParams(location.search).get("ref") || "";
async function getWhatsApp() {
  if (!REF) return DEFAULT_WHATSAPP;
  try {
    const rows = await sb("staff_qr?code=eq." + encodeURIComponent(REF) + "&select=phone");
    if (rows[0]) return rows[0].phone.replace(/\D/g, "").replace(/^(\d{8})$/, "852$1");
  } catch (e) { console.warn(e); }
  return DEFAULT_WHATSAPP;
}
async function logEvent(type, detail = {}) {
  try {
    await sb("usage_logs", { method: "POST", body: JSON.stringify({
      ref_code: REF || null, event_type: type,
      page: location.pathname.split("/").pop() || "index.html",
      detail, user_agent: navigator.userAgent }) });
  } catch (e) { console.warn(e); }
}
if (!location.pathname.endsWith("admin.html") && !location.pathname.endsWith("staff-qr.html"))
  logEvent("pageview");
