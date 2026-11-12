// PROFILS 1111 · Teamleiter · axe C — la file hors ligne là où elle croise un geste du Teamleiter.
// Hors ligne 30 s : Ist von d'une personne (Präsenz), puis retour du réseau ; on compte ce qui part au retour
// (écritures par clé, et les rpc/dokument_setzen par document) pendant 60 s.
// TZ=UTC node scripts/profils-1111/tl-c-offline.mjs → docs/PROFILS-1111/mesures/tl-c-offline.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";
const w = await weltStarten();
const tl = await w.sitzung("teamleiter", { viewport: { width: 1440, height: 900 } }); const p = tl.page;
const dok = []; p.on("request", (r) => { if (/rpc\/dokument_setzen/.test(r.url())) { let id = "?"; try { const j = JSON.parse(r.postData() || "{}"); id = j.p_id || j.p_dokument?.id || j.p_wert?.id || Object.keys(j).join(","); } catch { /* */ } dok.push({ t: Date.now(), id }); } });
await menue(p, "Durchführung"); await p.waitForSelector(".pkx-name"); await p.waitForTimeout(3000);
const KEY = "09.11-15.11.26_0_0_1";
const feld = p.locator('div:has(> .pkx-name b:text-is("Fabian Nack"))').first().locator('input[aria-label="Ist von"]');
const zaehl = (seit) => { const o = {}; for (const e of tl.log.schreiben.filter((x) => x.t >= seit)) { const k = e.methode + " " + (e.key || e.pfad) + " " + e.status; o[k] = (o[k] || 0) + 1; } return o; };
const tAus = Date.now(); const dok0 = dok.length;
await tl.ctx.setOffline(true); const kap = tl.netz.kappen(/./); await p.waitForTimeout(1500);
await feld.fill("07:20"); await feld.blur(); await p.waitForTimeout(1500);
const offline = { feld: await feld.inputValue(), toasts: await tl.toasts(), bandeau: await p.evaluate(() => (document.body.innerText.match(/Kein Netz[^\n]*\n?[^\n]*/) || [""])[0]) };
await p.waitForTimeout(28000);
kap(); await tl.ctx.setOffline(false); const tAn = Date.now();
await p.waitForTimeout(60000);
const ids = {}; for (const d of dok.slice(dok0)) if (d.t >= tAn) ids[d.id] = (ids[d.id] || 0) + 1;
const ist = (await w.kv("state:ist")).wert[KEY] || null;
const aus = { sonde: "tl-c-offline", offline, istNachher: ist, schreibenNachRueckkehr: zaehl(tAn), dokumentSetzenNachRueckkehr: { aufrufe: dok.filter((d) => d.t >= tAn).length, verschiedene: Object.keys(ids).length, mehrfach: Object.fromEntries(Object.entries(ids).filter(([, n]) => n > 1).slice(0, 10)) },
  dokumenteZeilen: (await w.kv("state:dokumente")).version, toastsNach: await tl.toasts(), fehler: tl.log.fehler, fremd: w.fremd.length, dauerAusMs: tAn - tAus };
console.log(JSON.stringify(aus));
relevé("tl-c-offline.json", aus);
await w.schliessen();
