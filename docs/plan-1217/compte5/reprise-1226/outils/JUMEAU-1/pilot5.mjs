// pilote : garde le banc ouvert ; POST du code JS sur :7711/<nom de session> ; variables : s, page, st (cadre de la ville), X, bank, auf(drole,breite)
import http from "node:http";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const X = "/tmp/claude-0/s/992484331454/scratchpad/j1";
const bank = await bankStarten({ karte: process.env.KARTE || X + "/karte.tsv", dist: process.env.DIST || X + "/dist", bauen: false, ...(process.env.WELT ? { welt: (await import(process.env.WELT)).default } : {}) });
const S = {};
async function auf(name, drole = "chefin", breite = 1440, opt = {}) {
  if (S[name]) await S[name].zu().catch(() => {});
  const s = await bank.sitzung({ drole, breite, planspiel: false, ...opt });
  // le banc ne sert pas la fonction de bord « admin-accounts » : la liste des comptes vient ici de la base du banc (monde inventé complet)
  await s.page.context().route("**/functions/v1/admin-accounts", async (route) => { try { const b = route.request().postDataJSON() || {}; if (b.action !== "list") return route.fallback(); const r = await bank.db.query("select * from public.profiles order by created_at"); return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ profiles: r.rows.map((p) => ({ ...p, confirmed: true, last_sign_in_at: null })) }) }); } catch (e) { return route.fallback(); } });
  // le banc n'a pas de réseau : les services de cartes répondent ici avec des points INVENTÉS, toujours les mêmes pour une même adresse (monde inventé complet)
  const punkt = (q) => { let h = 7; for (const c of String(q).toLowerCase().replace(/[^a-z0-9äöüß]/g, "")) h = (h * 31 + c.charCodeAt(0)) % 100003; return { lat: 48 + (h % 5000) / 1000, lon: 7 + ((h * 7) % 6000) / 1000 }; };
  const hav = (a, b) => { const t = (x) => x * Math.PI / 180, dA = t(b.lat - a.lat), dO = t(b.lon - a.lon), h = Math.sin(dA / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dO / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
  const json = (route, o) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
  await s.page.context().route(/^https:\/\/nominatim\.openstreetmap\.org\/search/, (route) => { const q = new URL(route.request().url()).searchParams.get("q") || "", p = punkt(q); return json(route, [{ lat: String(p.lat), lon: String(p.lon), name: q, address: { country_code: "de", road: "Übungsweg", city: "Musterstadt", postcode: "12345" } }]); });
  await s.page.context().route(/^https:\/\/router\.project-osrm\.org\/route/, (route) => { const m = /driving\/([\d.-]+),([\d.-]+);([\d.-]+),([\d.-]+)/.exec(route.request().url()); if (!m) return json(route, { code: "NoRoute", routes: [] }); const km = hav({ lon: +m[1], lat: +m[2] }, { lon: +m[3], lat: +m[4] }) * 1.25; return json(route, { code: "Ok", routes: [{ distance: Math.round(km * 1000) }] }); });
  await s.geh("/plan"); await s.ruhig();
  await s.geh("/mein_zwilling"); await s.ruhig(15000);
  const a = await s.page.$('[data-anker="zentrale.zwilling.mein_zwilling.stadt"]');
  if (a) { await a.click(); await s.page.waitForTimeout(2500); await s.ruhig(30000); }
  S[name] = s; return "ok " + s.page.frames().length;
}
const AF = Object.getPrototypeOf(async function () {}).constructor;
http.createServer(async (req, res) => {
  let b = ""; for await (const c of req) b += c;
  const name = req.url.slice(1) || "a"; const s = S[name]; const page = s && s.page; const st = page && page.frames().find((f) => /stadt\.html/.test(f.url()));
  try { const r = await new AF("s", "page", "st", "X", "bank", "auf", "S", b)(s, page, st, X, bank, auf, S); res.end(typeof r === "string" ? r : JSON.stringify(r, null, 1)); }
  catch (e) { res.end("ERR " + String(e && e.stack || e).slice(0, 1500)); }
}).listen(+process.env.PORT || 7711, "127.0.0.1", () => console.log("pilot prêt"));
