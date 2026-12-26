// Z0 · 24.12.2026 — die Sätze, die das Konzept V5 wörtlich nennt, in der montierten App (erfundene Welt), jeder unter dem Profil seines Bereichs.
//  Frage : die Antwort. Auftrag : die Karte vor dem « Ja » wird gelesen und verworfen, nie bestätigt. Nichts wird geschrieben.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-smart-v5/saetze.mjs <sortie.json> <fichier profil|phrase> [profil,…]
import { VERSATZ, schieben } from "./uhr.mjs"; import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const neueKarte = (b, vor) => b.kn > vor.kn || (b.kn === vor.kn && b.kn > 0 && !!b.k && b.k !== vor.k && /„Ja“|dein Ja|deinem Ja|fehlt noch etwas|so nicht möglich/u.test(b.k) && b.a === vor.a);   // im Handy steht nur die letzte Karte : ihr Text sagt, ob sie neu ist
const [aus, datei, nur = ""] = process.argv.slice(2), je = new Map();
for (const l of fs.readFileSync(datei, "utf8").split("\n")) { const i = l.indexOf("|"), p = l.slice(0, i).trim(), q = l.slice(i + 1).trim(); if (i > 0 && q && (!nur || nur.split(",").includes(p))) je.set(p, [...(je.get(p) || []), q]); }
//  KI=an : la demande à `assistent-ki` part vers la base de TEST, sous un compte d'essai (…invalid), comme scripts/ki-1224/messen.mjs (S5). Sans KI : le serveur du banc répond, l'IA est éteinte.
const KI = process.env.KI === "an", REF = "sbiwnyrmfroabvnbjslj", URL_T = process.env.VITE_SUPABASE_URL_STAGING || "", APIKEY = process.env.VITE_SUPABASE_KEY_STAGING; if (KI && !URL_T.includes(REF)) throw new Error("seulement la base de TEST");
let token = null, seit = 0, rufe = [], gesamt = 0;
const anmelden = async () => {
  if (token && Date.now() - seit < 40 * 60000) return token;
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query/read-only`, { method: "POST", headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: "select u.email from public.profiles p join auth.users u on u.id=p.id where p.drole='chefin' and p.aktiv is not false and u.email like '%.invalid' order by u.email limit 1" }) });
  const [{ email }] = await r.json(), a = await fetch(`${URL_T}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: APIKEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: process.env.JOSAN_V10_KAMPAGNE_PASSWORT }) });
  if (!a.ok) throw new Error(`Anmeldung ${a.status}`); token = (await a.json()).access_token; seit = Date.now(); return token;
};
if (KI) await anmelden();
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [], ...(process.env.SAAT ? { weltFertig: (db) => db.exec(fs.readFileSync(process.env.SAAT, "utf8")) } : {}) }), bericht = fs.existsSync(aus) ? JSON.parse(fs.readFileSync(aus, "utf8")).filter((x) => !je.has(x.p)) : [];
if (VERSATZ) { const neu = bank.browser.newContext.bind(bank.browser); bank.browser.newContext = async (...a) => { const c = await neu(...a); await c.addInitScript(`(${schieben.toString()})(${VERSATZ})`); return c; }; }
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', KARTE = '[data-anker="assistent.befehl"]';
for (const [p, saetze] of je) {
  let s; try {
    const ma = p === "ma"; s = await bank.sitzung({ drole: ma ? "mitarbeiter" : p, breite: ma ? 390 : 1440, hoehe: 900, planspiel: false });
    if (KI) await s.page.route("**/functions/v1/assistent-ki", async (route) => {
      const kopf = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }; if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, headers: kopf });
      if (gesamt >= Number(process.env.KI_MAX || 60)) return route.fulfill({ status: 503, headers: kopf, contentType: "application/json", body: "{}" }); gesamt += 1;   // jamais plus d'appels que permis (COORD : 60)
      const t0 = Date.now(), r = await fetch(`${URL_T}/functions/v1/assistent-ki`, { method: "POST", headers: { apikey: APIKEY, Authorization: `Bearer ${await anmelden()}`, "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(route.request().postData() || "{}"), ...(process.env.MODELL ? { modell: process.env.MODELL } : {}) }) }).catch((e) => ({ status: 599, text: async () => JSON.stringify({ error: String(e.message) }) })), body = await r.text();
      rufe.push({ status: r.status, ms: Date.now() - t0, d: body.slice(0, 300) }); return route.fulfill({ status: r.status, headers: kopf, contentType: "application/json", body });
    });
    const hin = async () => { if (!ma) await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); } await s.ruhig(15000, 900); };
    await hin(); if (!ma) await s.page.waitForFunction(() => { const x = document.querySelector('[data-anker="assistent.briefing"]'), w = x && x.closest(".ja-wechsel"); return w && w.querySelector(".ja-antwort") && !/denkt nach|wird gelesen/.test(w.innerText); }, null, { timeout: 8000 }).catch(() => {}); await s.page.waitForTimeout(300); const ort = () => new URL(s.page.url()).pathname, daheim = ort();
    const bild = () => s.page.evaluate((K) => { const a = [...document.querySelectorAll(".ja-antwort")], k = [...document.querySelectorAll(K)], t = (n) => (n ? n.innerText.replace(/\s+/g, " ").slice(0, 1600) : ""); return { n: a.length, a: t(a[a.length - 1]), kn: k.length, k: t(k[k.length - 1]), alle: [...document.querySelectorAll(`.ja-antwort, ${K}`)].filter((x) => !x.parentElement.closest(`.ja-antwort, ${K}`)).map((x) => t(x)) }; }, KARTE);
    for (const q of saetze) {
      const z = { p, q }; let b, vor2 = 0; try { await s.page.evaluate(() => { try { for (const st of [sessionStorage, localStorage]) for (const k of Object.keys(st)) if (/faden|gespraech|wily|josan-verlauf/i.test(k)) st.removeItem(k); } catch { /* */ } }); await s.page.reload(); await s.page.waitForLoadState("domcontentloaded"); await s.ruhig(15000, 700); await hin();
        if (ort() !== daheim || !(await s.page.locator(FELD).count())) await hin();
        const vor = await bild(); vor2 = vor.alle.length; const feld = s.page.locator(FELD).first(); rufe = []; await feld.fill(q); await feld.press("Enter"); const t0 = Date.now();
        do { await s.page.waitForTimeout(150); b = ort() === daheim ? await bild() : null; }
        while (b && (b.kn === vor.kn && b.k === vor.k && (b.n === vor.n && b.a === vor.a || /denkt nach|versteht gerade|wird gelesen|wird geprüft|Ich schaue in den Zwilling|noch nicht gelesen. Kommt/.test(b.a) || !b.a) || (b.kn !== vor.kn || b.k !== vor.k) && /wird geprüft|Wily liest nach/.test(b.k || "") || b.alle.slice(ma ? 0 : vor2).some((x) => /denkt nach|versteht gerade|wird gelesen …|Wily liest nach|wird geprüft/.test(x))) && Date.now() - t0 < (KI ? 20000 : 12000));
        if (KI && b) { let alt = b, ruhe = 0; while (ruhe < 5 && Date.now() - t0 < 22000) { await s.page.waitForTimeout(200); if (ort() !== daheim) { b = null; break; } b = await bild(); ruhe = b.a === alt.a && b.kn === alt.kn && !/denkt nach/.test(b.a) ? ruhe + 1 : 0; alt = b; } }
        z.ms = Date.now() - t0;
        if (b && neueKarte(b, vor)) { await s.page.waitForTimeout(700); if (ort() === daheim) { const c = await bild(); if (c.kn !== b.kn || c.k !== b.k) { z.frueh = b.k; b = c; } } }   // une carte peut encore être remplacée par la garde : lire après
        if (!b) { z.art = "schirm"; z.r = ort(); await s.page.waitForTimeout(600); z.r = ort(); }
        else if (neueKarte(b, vor)) { z.art = "karte"; z.r = b.k; const nein = s.page.locator('[data-anker="assistent.befehl.nein"]').last(); if (await nein.count()) await nein.click().catch(() => {}); await s.page.waitForTimeout(250); }
        else if (b.n === vor.n && b.a === vor.a) { z.art = "nichts"; z.r = await s.page.evaluate(() => (document.querySelector('[data-anker="assistent.faden"], .ja-faden') || document.body).innerText.replace(/\s+/g, " ").slice(-400)); }
        else { z.art = "antwort"; z.r = b.a; }
      } catch (e) { await s.page.screenshot({ path: "/tmp/claude-0/s/129357222990/scratchpad/ma-f-"+process.env.NR+".png" }); console.log("ORT", ort(), daheim, await s.page.locator(FELD).count()); z.art = "fehler"; z.r = String(e && e.message).slice(0, 200); }
      if (b && b.alle && b.alle.length > (ma ? 1 : vor2 + 1)) z.r = b.alle.slice(ma ? 0 : vor2).join(" ⏎ DANN: ");   // zwei Bitten : zwei Antworten
      if (b && z.art !== "schirm" && ort() === daheim) { const od = await s.page.evaluate(() => { const w = [...document.querySelectorAll(".ja-wechsel")].pop(), o = w && w.querySelector('[data-anker="assistent.oder"]'); return o ? o.innerText.replace(/\s+/g, " ") : ""; }).catch(() => ""); if (od) { z.oder = od; z.r = `${z.r} ⏎ KNOPF DARUNTER: ${od}`; } }
      if (rufe.length) z.ki = rufe; bericht.push(z); fs.writeFileSync(aus, JSON.stringify(bericht));
    }
    z_schreiben(s, p);
  } catch (e) { bericht.push({ p, art: "fehler", r: String(e && e.message).slice(0, 300) }); }
  try { await s?.zu?.(); } catch { /* rien */ }
  fs.writeFileSync(aus, JSON.stringify(bericht));
}
function z_schreiben(s, p) { const w = (s.schreiben || []).filter((x) => !/zwilling_fakten_melden|messung|puls|gedaechtnis|verlauf|eventlog|app:ui|josan/i.test(JSON.stringify(x))); if (w.length) bericht.push({ p, art: "geschrieben", r: JSON.stringify(w).slice(0, 600) }); }
await bank.zu?.(); process.exit(0);
