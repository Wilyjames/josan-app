// ============================================================
//  PLANSPIEL 1222 · K7 — AU-6.9, AU-3.5, AU-5.14, AU-9.8 DANS L'APP MONTÉE (vrais clics, base inventée) :
//  erreur répétée → expliquée → « Bereich anhalten » écrit au serveur → rendu ; moteur arrêté → dit ; nombres vieillis → gestes retenus.
//  node scripts/planspiel-ville-autopilot-1222/lage.mjs --karte <CLES….tsv> --fehler [--dist <build>] [--aus <captures>]
// ============================================================
import { bank, KEY, BILD, AUS, arg, q, soll, kat, stufe, hinein, rot, rotPlus } from "./saat.mjs";
const netz = async () => { const r = (await q("select stufe from public.zwilling_selbststaendigkeit where bereich = 'ablaeufe' order by version desc limit 1"))[0]; return r ? r.stufe : null; };
try {
  await bank.kartePosen([KEY, BILD], ["planspiel:fassung_1223"]);
  for (const breite of [1440, 390]) {
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page, wie = await hinein(s, "org.haende"); await p.waitForSelector('[data-haus="ap.netz"]', { timeout: 20000 }); await s.ruhig(8000);
    soll(`${breite} : les Hände ouvertes`, /^clic/.test(wie), wie); await p.click('[data-haus="ap.netz"]'); await p.waitForTimeout(400);
    const w = await p.textContent(".va-wache"); soll(`${breite} : erreur répétée expliquée`, /2-mal hintereinander nicht gelungen/.test(w) && /Selbst weitermachen/.test(w), w);
    const bild = async (n, sel) => { if (AUS) { await p.evaluate((x) => document.querySelector(x).scrollIntoView({ block: "center" }), sel); await s.bild(`${AUS}/app-${n}-${breite}.png`); } }; await bild("lage", ".va-zahlen");
    const z = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-zahl]")].map((b) => [b.dataset.zahl, b.querySelector("strong").textContent]))); soll(`${breite} : quatre nombres`, z.abgeschlossen === "1" && z.wartet === "5" && z.korrigiert === "1" && z.blockiert === "2", z);
    await p.click('[data-zahl="blockiert"]'); const o = await p.textContent(".vz-offen"); soll(`${breite} : règle, historique, exceptions`, /Regel:.*\d\d\.\d\d\.\d{4}.*Ausnahmen:/.test(o), o.slice(0, 200));
    const g = await p.textContent(".va-gerade"); soll(`${breite} : preuve attendue, de qui, prochaine relance`, /Nachweis von: (?!nicht gelesen).*Nächste Erinnerung: (?!nicht gelesen)/.test(g), g);
    await p.click('[data-stufe="4"]'); const k = await p.textContent(".vt-karte"); soll(`${breite} : niveau 4 expliqué`, /Beispiele:.*Zeit zum Widersprechen\d+ Stunden.*Letzter Fehler.*Korrekturen.*Anhalten.*Höher stellen/.test(k), k); await bild("stufe4", ".vt-karte");
    const vorher = await netz(); await p.click('[data-geste="autopilot-stopp"]'); await p.waitForSelector(".va-meldung", { timeout: 10000 }); soll(`${breite} : « Bereich anhalten » écrit au serveur`, (await netz()) === 1, `${await p.textContent(".va-meldung")} · ${vorher} → ${await netz()}`);
    const da = await p.waitForSelector('.vw-karte[data-art="gestoppt"]', { timeout: 10000 }).then(() => true, () => false); soll(`${breite} : arrêté, dit après relecture`, da); await bild("angehalten", ".va-wache");
    await p.click('[data-geste="autopilot-halt-zurueck"]'); await p.waitForFunction(() => !document.querySelector('.vw-karte[data-art="gestoppt"]'), null, { timeout: 10000 }).catch(() => {}); soll(`${breite} : rendu`, (await netz()) === vorher, `→ ${await netz()}`);
    const quer = await p.evaluate(() => [...document.querySelectorAll(".va > *")].filter((x) => x.getBoundingClientRect().right > innerWidth + 1).map((x) => x.className)); soll(`${breite} : rien ne déborde`, !quer.length, quer);
    await q("update public.netz_motor_uhr set letzter_lauf = now() - interval '3 hours' where id = 1"); await p.click('[data-geste="autopilot-neu"]'); const st = await p.waitForSelector('.vw-karte[data-art="steht"]', { timeout: 10000 }).then(() => true, () => false); soll(`${breite} : moteur arrêté, dit et expliqué`, st, st ? await p.textContent('.vw-karte[data-art="steht"]') : ""); await bild("steht", ".va-wache");
    await q("update public.netz_motor_uhr set letzter_lauf = now() - interval '4 minutes' where id = 1"); soll(`${breite} : console sans erreur du morceau`, !s.konsole.some((x) => /ville-autopilot|pageerror/.test(x)), s.konsole.filter((x) => !/Failed to load/.test(x))); await s.zu();
  }
  for (const drole of ["master", "teamleiter"]) { const s = await bank.sitzung({ drole, breite: 1440 }); await hinein(s, "org.haende"); await s.page.waitForSelector(".va-wache", { timeout: 20000 }); await s.ruhig(8000); const mag = drole === "master"; soll(`${drole} : bouton d'arrêt ${mag ? "présent (droit « Selbstständigkeit einstellen » au serveur)" : "absent"}`, !!(await s.page.$('[data-geste="autopilot-stopp"],[data-geste="autopilot-start"]')) === mag, (await s.page.textContent(".va-wache")).slice(0, 260)); await s.zu(); }
} catch (e) { rotPlus(); console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
