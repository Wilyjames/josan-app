import { execFileSync } from "node:child_process";
const URL_ = process.env.VITE_SUPABASE_URL_STAGING, KEY = process.env.VITE_SUPABASE_KEY_STAGING, PW = process.env.JOSAN_V10_KAMPAGNE_PASSWORT;
if (!/sbiwnyrmfroabvnbjslj/.test(URL_)) throw new Error("not staging");
const Q = process.argv[2];
const sql = (s) => { const f = Q.replace("q.sh", "tmp_ef.sql"); require_write(f, s); return execFileSync(Q, ["sbiwnyrmfroabvnbjslj", f]).toString(); };
import { writeFileSync } from "node:fs"; function require_write(f, s) { writeFileSync(f, s); }
async function login(email) {
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: KEY, "content-type": "application/json" }, body: JSON.stringify({ email, password: PW }) });
  const j = await r.json(); if (!j.access_token) throw new Error("login " + r.status); return j.access_token;
}
async function ef(tok, f, body) {
  const r = await fetch(`${URL_}/functions/v1/${f}`, { method: "POST", headers: { apikey: KEY, authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify(body) });
  return r.status + " " + (await r.text()).slice(0, 60).replace(/\s+/g, " ");
}
const master = await login("p-rolle-master@josan-test.invalid");
const chefin = await login("p-rolle-chefin@josan-test.invalid");
const ma = await login("p-rolle-mitarbeiter@josan-test.invalid");
console.log("konfig pruefen master (aktiv):", (await ef(master, "konfig", { action: "pruefen" })).slice(0, 12));
console.log("konfig pruefen mitarbeiter:", await ef(ma, "konfig", { action: "pruefen" }));
console.log("backfill mitarbeiter:", await ef(ma, "backfill", { phase: 99 }));
const E = "p-rolle-chefin@josan-test.invalid";
try {
  console.log("set aktiv=false:", sql(`update public.profiles set aktiv = false where email = '${E}' returning aktiv;`));
  console.log("konfig pruefen chefin (deaktiviert):", await ef(chefin, "konfig", { action: "pruefen" }));
  console.log("backfill chefin (deaktiviert):", await ef(chefin, "backfill", { phase: 99 }));
} finally {
  console.log("restore aktiv=true:", sql(`update public.profiles set aktiv = true where email = '${E}' returning aktiv;`));
}
console.log("konfig pruefen chefin (wieder aktiv):", (await ef(chefin, "konfig", { action: "pruefen" })).slice(0, 12));
