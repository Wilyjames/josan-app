const URL_ = process.env.VITE_SUPABASE_URL_STAGING, KEY = process.env.VITE_SUPABASE_KEY_STAGING, PW = process.env.JOSAN_V10_KAMPAGNE_PASSWORT;
if (!/sbiwnyrmfroabvnbjslj/.test(URL_)) throw new Error("not staging");
async function login(email) {
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: KEY, "content-type": "application/json" }, body: JSON.stringify({ email, password: PW }) });
  const j = await r.json(); if (!j.access_token) throw new Error(email + " login " + r.status); return j.access_token;
}
async function rpc(tok, f, body = {}) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${f}`, { method: "POST", headers: { apikey: KEY, authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify(body) });
  const t = await r.text(); let code = ""; try { code = JSON.parse(t).code || ""; } catch {}
  return { s: r.status, code, t: t.slice(0, 80) };
}
async function sel(tok, t) { const r = await fetch(`${URL_}/rest/v1/${t}?select=*&limit=1`, { headers: { apikey: KEY, authorization: "Bearer " + tok } }); return r.status; }
const POS = [["eigene_mitarbeiter_id"], ["jwt_rolle"], ["authorize", { p_permission: "lohn.select" }], ["app_state_lesbar", { p_key: "state:lohn" }],
  ["plan_woche_lesen", { p_tag: "2026-10-26" }], ["meine_lohnabrechnungen"], ["stammdaten_fichen_lesen", { p_refs: [] }], ["app_speicher_statistik"], ["betriebsdaten_zaehlen"], ["push_kette_bereit"]];
const NEG = [["agg_ma_stunden_delta", { p_mitarbeiter: "00000000-0000-0000-0000-000000000000", p_tag: "2000-01-01", p_delta_min: 0, p_delta_cnt: 0 }],
  ["log_event", { p_typ: "a01.probe", p_tabelle: "x", p_ref_id: null, p_payload: {}, p_idempotenz_key: null }],
  ["ln_anfordern", { p_schicht_id: "00000000-0000-0000-0000-000000000000", p_request_id: null }], ["divergenz_offen"], ["erinnerungen_verarbeiten"]];
for (const who of process.argv.slice(2)) {
  const tok = await login(`p-rolle-${who}@josan-test.invalid`);
  const out = [];
  for (const [f, b] of POS) { const r = await rpc(tok, f, b); out.push(`${f}:${r.s}${r.code ? "/" + r.code : ""}`); }
  for (const t of ["app_state", "schichten", "zuweisungen", "notifications"]) out.push(`T ${t}:${await sel(tok, t)}`);
  for (const [f, b] of NEG) { const r = await rpc(tok, f, b); out.push(`NEG ${f}:${r.s}/${r.code}`); }
  console.log(who, "\n  " + out.join("\n  "));
}
