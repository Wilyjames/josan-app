// RECHTE-1223 · « Planspiel: Wer darf was? » in der wirklichen App, auf der erfundenen Welt (PGlite, 127.0.0.1) : Menü, Adresse,
// Umlegen, Wirkung bei der Person, Verlauf, Rückgängig, zu für alle anderen, Schalter AUS.
//   KARTE=<CLES-PROD.tsv> BANK_TMP=<Ordner> [DIST=<gebaut>] node scripts/c2-rollen16/freigabe-wirklich.mjs <Ausgabe>
import path from "node:path"; import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { prodRechtePosen } from "./prod-rechte.mjs";
const aus = process.argv[2]; fs.mkdirSync(aus, { recursive: true }); let rot = 0;
const soll = (ok, was) => { if (!ok) rot += 1; console.log((ok ? "✓ " : "✗ ") + was); };
const bank = await bankStarten({ karte: process.env.KARTE, an: ["planspiel:rechte_1223"], ...(process.env.DIST ? { dist: process.env.DIST } : {}), welt: prodRechtePosen });
const darf = async (drole) => { const { rows } = await bank.db.query("select p.id from public.profiles p where p.drole = $1 and p.role = 'disposition' limit 1", [drole]);
  return (await bank.db.query("select public.planspiel_darf_fuer($1, 'planspiel.lesen') l, public.planspiel_darf_fuer($1, 'planspiel.simulieren') s, public.planspiel_darf_fuer($1, 'planspiel.einstellen') e, public.planspiel_darf_fuer($1, 'planspiel.tief') t", [rows[0].id])).rows[0]; };
for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: "master", breite, planspiel: false }), P = s.page, T = (sel) => P.locator(sel);
  if (breite === 1440) soll(await T('[data-anker="menue-eintrag-planspiel_freigabe"]').count() > 0, "das Menü des Administrators zeigt die Ansicht");
  await s.geh("/planspiel_freigabe"); await T(".pfg-zeile").first().waitFor({ timeout: 20000 }); await s.ruhig(8000, 600);
  soll((await T(".pfg-zeile").count()) === 15 && (await T(".pfg [role=switch]").count()) === 42, `${breite} : 15 Profile, 14 × 3 Schalter, der Administrator ohne Schalter`);
  soll((await T(".pfg-fest").innerText()) === "Soll, Abläufe und Motoren stellt nur der Administrator ein.", `${breite} : der feste Satz`);
  soll((await T(".pfg-tief").count()) === 14 && /Tiefe Einstellungen/.test(await T(".pfg").innerText()), `${breite} : die vierte Spalte steht da und ist nicht umzulegen`);
  soll(await P.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll(".pfg *")].every((e) => e.getBoundingClientRect().right <= innerWidth + 1)), `${breite} : nichts ragt hinaus`);
  await s.bild(path.join(aus, `freigabe-${breite}.jpg`));
  const q = (id) => T(`.pfg-zeile[data-profil=qm] [data-schalter=${id}]`);
  await q("einstellen").click(); await T('[data-anker="planspiel.freigabe.meldung"]').waitFor(); await s.ruhig(8000, 600);
  let d = await darf("qm"); soll(d.l && !d.s && d.e && !d.t, `${breite} : Einstellen an → der Server lässt es beim Profil gleich zu`);
  soll(/Qualitätsmanagement: Einstellen: aus → an/.test(await T(".pfg-verlauf li").first().innerText()) && !/Unbekannt|nicht gelesen/.test(await T(".pfg-verlauf li").first().innerText()), `${breite} : im Verlauf mit Person und Zeit : ${(await T(".pfg-verlauf li small").first().innerText())}`);
  await s.bild(path.join(aus, `freigabe-${breite}-geaendert.jpg`));
  await T('[data-anker="planspiel.freigabe.meldung"] button').click(); await P.waitForTimeout(300); await s.ruhig(8000, 600);
  d = await darf("qm"); soll(d.l && !d.e, `${breite} : Rückgängig stellt den alten Stand her`);
  await q("lesen").click(); await P.waitForTimeout(300); await s.ruhig(8000, 600); d = await darf("qm"); soll(!d.l && !d.s && !d.e, `${breite} : ohne Ansehen gilt nichts`);
  await q("simulieren").click(); await P.waitForTimeout(300); await s.ruhig(8000, 600); d = await darf("qm"); soll(d.l && d.s && !d.e, `${breite} : Simulieren bringt das Ansehen mit`);
  await T(".pfg-verlauf li button").first().click(); await P.waitForTimeout(300); await s.ruhig(8000, 600); await q("lesen").click(); await P.waitForTimeout(300); await s.ruhig(8000, 600);
  d = await darf("qm"); soll(d.l && !d.s && !d.e, `${breite} : wieder wie am Anfang`);
  const k = s.konsole.filter((x) => !/Failed to load resource/.test(x)), h = s.http4.filter((x) => /planspiel_freigabe|rechte_setzen/.test(x)); soll(!k.length && !h.length, `${breite} : kein Fehler der Seite ${k.concat(h).slice(0, 3).join(" | ")}`);
  if (breite === 1440) { await s.geh("/stamm"); const tuer = T('[data-anker="stammdaten.planspiel_freigabe"]'); await tuer.waitFor({ timeout: 30000 }); await tuer.click(); await T(".pfg-zeile").first().waitFor({ timeout: 20000 }); soll(true, "aus den Stammdaten : ein Klick"); }
  await s.zu();
}
{ // aus der Seite des Planspiels : dieselbe Nachricht wie ihr Knopf « Freigabe für Profile »
  const s = await bank.sitzung({ drole: "master", breite: 1440 }), P = s.page; await P.locator("iframe").first().waitFor({ timeout: 60000 }); await s.ruhig(15000, 800);
  const f = await (await P.locator("iframe").first().elementHandle()).contentFrame();
  const antwort = await f.evaluate(() => new Promise((gut) => { addEventListener("message", (e) => { if (e.data && e.data.art === "geste-antwort") gut(JSON.stringify(e.data)); }); setTimeout(() => gut("keine Antwort"), 8000); parent.postMessage({ art: "geste-oeffnen", nr: 1, pfad: "/planspiel_freigabe" }, location.origin); })).catch(() => "Seite schon zu");
  const da = await P.locator(".pfg-zeile").first().waitFor({ timeout: 20000 }).then(() => true, () => false);
  soll(da, `aus der Seite des Planspiels : ein Klick (${antwort})`); await s.zu(); }
for (const drole of ["chefin", "einsatzleiter"]) { const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }); await s.geh("/planspiel_freigabe"); await s.ruhig(8000, 600);
  soll(!(await s.page.locator(".pfg").count()) && !(await s.page.locator('[data-anker="menue-eintrag-planspiel_freigabe"]').count()), `${drole} : weder Menü noch Ansicht`); await s.zu(); }
await bank.kartePosen(["planspiel:rechte_1223"].slice(1)); const s = await bank.sitzung({ drole: "master", breite: 1440, planspiel: false });
soll(!(await s.page.locator('[data-anker="menue-eintrag-planspiel_freigabe"]').count()), "Schalter AUS : das Menü von gestern"); await s.zu();
console.log(rot ? `${rot} ROT` : "alles grün"); await bank.zu?.(); process.exit(rot ? 1 : 0);
