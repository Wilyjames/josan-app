// S5 · 24.12.2026 — L'IA de Wily, mesurée dans l'app montée (monde inventé, PGlite). L'app demande `assistent-ki` ; la demande part vers la base de TEST
//  sous un compte d'essai (…invalid), jamais ailleurs. Chaque « Ja » est refusé : rien n'est écrit.
//  KARTE=<clés.tsv> BANK_TMP=<d> DIST=<dist> [KI=aus|an] [MODELL=@cf/…] node scripts/ki-1224/messen.mjs <sortie.json> <fichier profil|phrase|sens>
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const REF = "sbiwnyrmfroabvnbjslj", [aus, datei] = process.argv.slice(2), KI = process.env.KI || "an", MODELL = process.env.MODELL || "", URL_T = process.env.VITE_SUPABASE_URL_STAGING || "", APIKEY = process.env.VITE_SUPABASE_KEY_STAGING;
if (KI === "an" && !URL_T.includes(REF)) throw new Error("seulement la base de TEST");
const anmelden = async () => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query/read-only`, { method: "POST", headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: "select u.email from public.profiles p join auth.users u on u.id=p.id where p.drole='chefin' and p.aktiv is not false and u.email like '%.invalid' order by u.email limit 1" }) });
  const [{ email }] = await r.json(), a = await fetch(`${URL_T}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: APIKEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: process.env.JOSAN_V10_KAMPAGNE_PASSWORT }) });
  if (!a.ok) throw new Error(`Anmeldung ${a.status}`); return (await a.json()).access_token;
};
const token = KI === "an" ? await anmelden() : null, je = new Map(), bericht = []; let rufe = [], unterwegs = 0;
for (const l of fs.readFileSync(datei, "utf8").split("\n")) { const [p, q, sinn = ""] = l.split("|").map((x) => x.trim()); if (q) je.set(p, [...(je.get(p) || []), { q, sinn }]); }
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [] });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', KARTE = '[data-anker="assistent.befehl"]';
for (const [p, saetze] of je) {
  let s; try {
    const ma = p === "ma"; s = await bank.sitzung({ drole: ma ? "mitarbeiter" : p, breite: ma ? 390 : 1440, hoehe: 900, planspiel: false });
    await s.page.route("**/functions/v1/assistent-ki", async (route) => {
      const kopf = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }; if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, headers: kopf });
      const b = JSON.parse(route.request().postData() || "{}"); if (KI !== "an") return route.fulfill({ status: 500, headers: kopf, contentType: "application/json", body: "{}" });
      unterwegs += 1; const t0 = Date.now(), r = await fetch(`${URL_T}/functions/v1/assistent-ki`, { method: "POST", headers: { apikey: APIKEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ ...b, ...(MODELL ? { modell: MODELL } : {}) }) }).catch((e) => ({ status: 599, text: async () => JSON.stringify({ error: String(e.message) }) })), body = await r.text(); unterwegs -= 1;
      rufe.push({ frage: b.frage, n: (b.beispiele || []).length, status: r.status, ms: Date.now() - t0, d: body.slice(0, 300) }); return route.fulfill({ status: r.status, headers: kopf, contentType: "application/json", body });
    });
    if (process.env.LAUT) { s.page.on("request", (r) => /functions/.test(r.url()) && console.log("REQ", r.url())); s.page.on("requestfailed", (r) => /functions/.test(r.url()) && console.log("FAIL", r.url(), r.failure()?.errorText)); s.page.on("pageerror", (e) => console.log("PERR", String(e.stack).slice(0, 700))); s.page.on("console", (m) => /ki|Import|error/i.test(m.text()) && console.log("CON", m.text().slice(0, 200))); }
    const hin = async () => { if (!ma) await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); } await s.page.locator(FELD).first().waitFor({ timeout: 30000 }); await s.ruhig(8000, 600); };
    await hin(); const ort = () => new URL(s.page.url()).pathname, daheim = ort();
    const bild = () => s.page.evaluate((K) => { const l = [...document.querySelectorAll(".ja-wechsel")], e = l.at(-1), a = e && e.querySelector(".ja-antwort"), k = e && e.querySelector(K), t = (n) => (n ? n.innerText.replace(/\s+/g, " ").slice(0, 600) : ""); return { n: l.length, a: t(a), k: t(k), ganz: t(e), chips: e ? [...e.querySelectorAll('[data-anker="assistent.vorschlag"]')].map((x) => x.innerText) : [] }; }, KARTE);
    for (const { q, sinn } of saetze) {
      const z = { p, q, sinn }; rufe = []; try {
        if (ort() !== daheim || !(await s.page.locator(FELD).count())) await hin();
        const vor = await bild(), feld = s.page.locator(FELD).first(); await feld.fill(q); await feld.press("Enter"); const t0 = Date.now(); let b, ruhe = 0, alt = "";
        do { await s.page.waitForTimeout(150); if (ort() !== daheim) { b = null; break; } b = await bild(); const fertig = (b.n !== vor.n || b.ganz !== vor.ganz) && b.ganz && !/denkt nach|wird gelesen|wird geprüft|Ich schaue in den Zwilling|noch nicht gelesen. Kommt/.test(b.ganz); ruhe = fertig && b.ganz === alt ? ruhe + 1 : 0; alt = b.ganz; } while (ruhe < 4 && Date.now() - t0 < 20000);
        z.ms = Date.now() - t0; if (!b) { await s.page.waitForTimeout(500); z.art = "schirm"; z.r = ort(); } else { z.art = b.k ? "karte" : "antwort"; z.r = b.k || b.a || b.ganz; z.chips = b.chips; await s.page.waitForTimeout(250); for (let i = 0; i < 60 && unterwegs; i++) await s.page.waitForTimeout(150); await s.page.waitForTimeout(200); z.oder = await s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="assistent.oder"] button')]; return l.length ? l.at(-1).innerText : null; }); z.als = (b.ganz.match(/Verstanden als: „([^“]*)“/) || [])[1] || null; }
        if (b && b.k) { const nein = s.page.locator('[data-anker="assistent.befehl.nein"]').last(); if (await nein.count()) await nein.click().catch(() => {}); }
      } catch (e) { z.art = "fehler"; z.r = String(e && e.message).slice(0, 200); }
      z.ki = rufe[0] || null; bericht.push(z); fs.writeFileSync(aus, JSON.stringify(bericht, null, 1));
    }
  } catch (e) { bericht.push({ p, art: "fehler", r: String(e && e.message).slice(0, 300) }); }
  try { await s?.zu?.(); } catch { /* rien */ } fs.writeFileSync(aus, JSON.stringify(bericht, null, 1));
}
await bank.zu?.(); process.exit(0);
