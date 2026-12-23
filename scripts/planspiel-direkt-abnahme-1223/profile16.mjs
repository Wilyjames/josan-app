// C2-PLAN-ABNAHME · 23.12.2026 — 16 PROFILE: LIEST JEDER ALLES, WAS DIE GESCHÄFTSFÜHRUNG LIEST ? (Auftrag RECHTE-PLANSPIEL-1223)
//   KARTE=… [DIST=…] [ROLLEN=lnb,qm] [AN=schluessel,…] node scripts/planspiel-direkt-abnahme-1223/profile16.mjs
//  Maß: dieselbe Seite, dieselbe erfundene Welt. Je Profil: geöffnet, 4 Ansichten, jedes Haus, 9 Motoren, Beträge. Verglichen wird die ZEILENMENGE jeder Stelle mit der der Geschäftsführung.
//  Dazu: tote Knöpfe (ein Knopf ohne Wirkung und ohne Satz) zählt gesten.mjs ; Verweigern durch den Server prüft rechte-server.mjs.
import { direktStarten } from "./bank-direkt.mjs"; import { stadtOeffnen, stand } from "./stadt.mjs"; import path from "node:path"; import fs from "node:fs";
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), AUS = path.join(TMP, "profile16"); fs.mkdirSync(AUS, { recursive: true });
const BUERO = "chefin master teamleiter einsatzleiter unterkunft fahrgemeinschaft statistiker projektmanager lohn kraftstoff fuhrpark verwaltung material lnb qm mitarbeiter".split(" "), NUR = process.env.ROLLEN ? ["chefin", ...process.env.ROLLEN.split(",")] : BUERO;
const bank = await direktStarten({ karte: process.env.KARTE, an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", ...(process.env.AN || "").split(",").filter(Boolean)], dist: process.env.DIST || path.join(TMP, "dist-motor"), bauen: !process.env.DIST });
const ERNTE = async () => {
  const r = (ms) => new Promise((x) => setTimeout(x, ms)), aus = {}, sag = () => (document.getElementById("tafelR") || document.body).innerText.replace(/\s+\n/g, "\n"), warte = async () => { for (let i = 0; i < 60 && /[Ww]ird (gerade )?gerechnet/.test(sag()); i++) await r(500); };
  for (const [n, l] of [["Ansicht Jetzt", ["modus:0"]], ["Ansicht Verlauf", ["modus:1", "verl:0"]], ["Ansicht Simulation", ["modus:2", "sim:0"]], ["Ansicht Vorschau", ["modus:3"]], ["Motor Vom Ziel her", ["modus:2", "sim:1"]], ["Motor Geht es auf", ["modus:2", "sim:2"]], ["Motor Der beste Plan", ["modus:2", "sim:3"]], ["Motor Was hält es aus", ["modus:2", "sim:4"]], ["Motor Was kostet es", ["modus:2", "sim:5"]], ["Motor Was folgt", ["modus:0", "folgen"]], ["Motor Was kommt", ["modus:3"]], ["Motor Gelernt", ["modus:1", "verl:2"]], ["Motor Autopilot", ["mauto"]]]) {
    try { for (const a of l) { act(a); await r(150); } await warte(); aus[n] = sag(); } catch (e) { aus[n] = "FEHLER " + e.message; } }
  act("modus:0"); act("raus");
  for (const h of Object.keys(HAUS)) { let t = ""; try { act("haus:" + h); await r(60); const n = (HAUS[h].r || []).length; for (let i = 0; i < n; i++) { act("raum:" + i); await r(40); t += "\n" + sag(); } if (!n) t = sag(); } catch (e) { t = "FEHLER " + e.message; } aus["Haus " + (HAUS[h].n || h)] = t; }
  act("raus"); return { aus, profil: S.profil, faelle: FALL.length, meine: faelle().length, ich: ZUSATZ.profil.ich, ng: (() => { try { return window.parent.PSBUEHNE.meta(window).ng.map((y) => y.was + " (" + y.grund + ")"); } catch { return []; } })() };
};
const satz = (t) => new Set(String(t).split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => x.length > 2 && !/^\d\d:\d\d|Stand/.test(x))), EUR = /\d[\d.]*(,\d+)?\s?€/g; let ref = null; const tab = [];
for (const drole of NUR) {
  const z = { drole }; let s; try {
    s = await bank.sitzung({ drole, planspiel: false }); const t0 = Date.now(), o = await stadtOeffnen(s, 90000); z.offen = o.f ? Math.round((Date.now() - t0) / 100) / 10 : null; if (!o.f) { z.grund = o.grund; throw new Error(o.grund); }
    const bis = Date.now() + 90000; while ((await stand(o.f)) == null && Date.now() < bis) await s.page.waitForTimeout(300); await s.ruhig(60000, 3000); await s.page.waitForTimeout(4000);
    const e = await o.f.evaluate(ERNTE); fs.writeFileSync(path.join(AUS, drole + ".json"), JSON.stringify(e, null, 1)); if (!ref) ref = e; const alles = Object.values(e.aus).join("\n");
    z.faelle = `${e.meine}/${e.faelle}`; z.euro = (alles.match(EUR) || []).length; z.verdeckt = (alles.match(/•••/g) || []).length; z.nicht = (alles.match(/für dein Profil nicht sichtbar/g) || []).length; z.ng = e.ng.length; z.fehlt = [];
    let g = 0, n = 0; for (const [k, t] of Object.entries(ref.aus)) { const a = satz(t), b = satz(e.aus[k] || ""); let da = 0; for (const x of a) if (b.has(x)) da++; g += a.size; n += da; if (!e.aus[k]) z.fehlt.push([k, "fehlt ganz"]); else if (a.size && da / a.size < 0.9) z.fehlt.push([k, `${da}/${a.size}`]); }
    z.gleich = g ? Math.round((n / g) * 1000) / 10 : 0; z.stellen = Object.keys(ref.aus).length; z.verweigert = s.http4.filter((x) => /^40[13]/.test(x)).length; z.fehler = s.konsole.filter((x) => /pageerror/.test(x)).length; await s.page.screenshot({ path: path.join(AUS, drole + ".png") });
  } catch (e) { z.rot = String(e.message).slice(0, 200); } if (s) await s.zu().catch(() => {}); tab.push(z);
  console.log(z.rot ? `${drole.padEnd(17)} NICHT OFFEN: ${z.rot}` : `${drole.padEnd(17)} offen ${z.offen} s · Fälle ${z.faelle} · gleich wie die GF ${z.gleich} % · unter 90 %: ${z.fehlt.length}/${z.stellen} · € ${z.euro} · „•••“ ${z.verdeckt} · „nicht sichtbar“ ${z.nicht} · Teile ohne Lesung ${z.ng} · 401/403 ${z.verweigert} · Fehler ${z.fehler}`);
  if (z.fehlt && z.fehlt.length) console.log("    " + z.fehlt.slice(0, 40).map((x) => x.join(" ")).join(" ; "));
}
fs.writeFileSync(path.join(AUS, "tabelle.json"), JSON.stringify(tab, null, 1)); await bank.zu(); process.exit(0);
