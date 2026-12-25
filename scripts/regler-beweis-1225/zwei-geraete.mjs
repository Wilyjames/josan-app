// Z3 · 25.12.2026 — LE RÉGLEUR, vite : dans l'app montée (monde inventé), un appareil change une valeur dans « Einstellungen », un deuxième l'a déjà ouverte. Mesuré : du clic « Übernehmen » jusqu'à
//  « Übernommen » ici, et jusqu'à la nouvelle valeur là-bas, sans recharger. Le signal est celui du serveur (20261224019300, 022200) ; le banc le porte aux appareils qui écoutent.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=<dist> [BREITE=390] node scripts/regler-beweis-1225/zwei-geraete.mjs <dossier>
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "zwei-geraete"] = process.argv.slice(2), B = Number(process.env.BREITE) || 390, THEMA = "zwilling_einstellung", L = { grenze_ms: 2000, zeilen: [] }; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214"], dist: process.env.DIST, an: ["zwilling:einstellung_sofort_1225"] }), q = async (x, a) => (await bank.db.query(x, a)).rows;
await bank.db.exec("create schema if not exists realtime; create table if not exists realtime.probe (nr serial, payload jsonb, event text, topic text); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql security definer as $$ insert into realtime.probe (payload, event, topic) values (payload, event, topic) $$;");
for (const m of ["20261224022200_regler_sofort_und_spur_1225", "20261224022300_regler_spur_und_stufe_1225"]) await bank.db.exec(fs.readFileSync(`supabase/migrations/${m}.sql`, "utf8"));
const geraete = [], warte = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise((r) => setTimeout(r, 25)); } return false; };
const zustellen = async () => { const m = (await q("delete from realtime.probe returning payload, event, topic")).filter((x) => x.topic === THEMA);
  for (const x of m) for (const s of geraete) { const t = `realtime:${THEMA}`, k = s.kanaele.get(t); if (!k) continue; const p = { type: "broadcast", event: x.event, payload: x.payload }; k.ws.send(JSON.stringify(k.arr ? [null, null, t, "broadcast", p] : { topic: t, event: "broadcast", payload: p, ref: null })); } return m.length; };
const auf = async (o) => { const s = await bank.sitzung({ planspiel: false, skala: 2, ...o }); geraete.push(s); await s.geh("/zwilling_regler"); await s.ruhig(20000);
  const m = s.page.locator('[data-geste="zst-mehr"]'); if (await m.count()) { await m.first().click(); await s.ruhig(8000); }
  await s.page.getByRole("tab", { name: "Einstellungen", exact: true }).or(s.page.getByRole("button", { name: "Einstellungen", exact: true })).first().click(); await s.page.waitForSelector(".ez-suche", { timeout: 60000 }); await s.ruhig(15000, 1500); return s; };
const zeigen = async (s, wort, id) => { await s.page.locator(".ez-suche").fill(wort); await s.page.waitForSelector(`li[data-ez="${id}"]`, { timeout: 15000 }); };
const wert = (s, id) => s.page.evaluate((x) => { const e = document.querySelector(`li[data-ez="${x}"] input`); return e ? e.value : null; }, id), klein = (s, id) => s.page.evaluate((x) => [...document.querySelectorAll(`li[data-ez="${x}"] small`)].map((e) => e.innerText), id);
const PROBEN = [["offene Schicht dringend", "frist.vorwarnung.abfahrt", "60"], ["Bestätigung nach dem Versand", "betriebswert.deadline_bestaetigung_h", "30"], ["Preis einer Nacht", "wert.nacht", "41"], ["Tankbeleg zu prüfen", "frist.objektiv.beleg_48h", "60"]];
let rot = 0;
try {
  const a = await auf({ drole: "chefin", breite: 1440 }), b = await auf({ drole: "master", breite: B });
  for (const [wort, id, neu] of PROBEN) {
    await zeigen(a, wort, id); await zeigen(b, wort, id); await zustellen(); const vorher = await wert(b, id), z = { id, vorher, neu };
    const lauf = async (soll) => { const t0 = Date.now(), r = {}; let fertig = false; const bote = (async () => { while (!fertig) { await zustellen(); await new Promise((x) => setTimeout(x, 25)); } })();
      await a.page.locator(soll === "zurueck" ? "[data-ez-zurueck]" : "[data-ez-uebernehmen]").click(); const ziel = soll === "zurueck" ? vorher : neu;
      await Promise.all([warte(async () => (soll === "zurueck" ? (await wert(a, id)) === ziel : (await a.page.locator('[data-ez-leiste="fertig"]').count()) > 0)).then((ok) => { r.hier = ok ? Date.now() - t0 : null; }), warte(async () => (await wert(b, id)) === ziel).then((ok) => { r.dort = ok ? Date.now() - t0 : null; })]); fertig = true; await bote; return r; };
    const e = a.page.locator(`li[data-ez="${id}"] input`).first(); await e.fill(neu); await e.blur(); z.setzen = await lauf("neu"); await warte(async () => (await klein(a, id)).some((t) => /Zuletzt geändert/.test(t)), 5000); z.klein = await klein(a, id);
    if (id.startsWith("frist.")) { await a.page.screenshot({ path: path.join(aus, `hier-${id}.png`) }); await b.page.screenshot({ path: path.join(aus, `dort-${B}-${id}.png`) }); }
    z.zurueck = await lauf("zurueck"); z.ok = [z.setzen, z.zurueck].every((r) => r.hier != null && r.dort != null && r.hier < L.grenze_ms && r.dort < L.grenze_ms); if (!z.ok) rot++; L.zeilen.push(z); console.log(z.ok ? "ok  " : "ROT ", JSON.stringify(z));
  }
  L.konsole = geraete.flatMap((s) => s.konsole).slice(0, 8);
} catch (e) { rot++; L.fehler = String((e && e.stack) || e).slice(0, 900); console.log("ROT ", L.fehler); for (const [i, s] of geraete.entries()) await s.page.screenshot({ path: path.join(aus, `fehler-${i}.png`) }).catch(() => {}); }
fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(L, null, 1)); await bank.zu(); process.exit(rot ? 1 : 0);
