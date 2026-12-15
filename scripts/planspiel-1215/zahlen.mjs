// Planspiel 1215 · maquette — les chiffres du monde FACTICE FIXE, calculés par les VRAIS moteurs (aucun calcul ici).
// Usage : node scripts/planspiel-1215/zahlen.mjs  → docs/planspiel-1215/daten.json (listes + chiffres, lu par adapter.js)
// Monde « (erfunden) » : KW 51/2026, Mo 14.12.–So 20.12., trois Baustellen A/B/C, aucune personne nommée.
// Les maillons 6 et 7 ne sont pas mesurés pour une semaine dont le mois n'est pas clos : « nicht gemessen », jamais 0.
import fs from "node:fs";
import path from "node:path";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const { ketteSumme, GLIEDER, BEDINGUNGEN } = await import(path.join(WURZEL, "src/modules/zwillingRegler/stundenKette.js"));
const listen = JSON.parse(fs.readFileSync(path.join(WURZEL, "docs/planspiel-1215/listen.json"), "utf8"));

const STAND = "2026-12-14T05:30:00+01:00";
const g = (q, h) => ({ stunden: h, quelle: q, stand: STAND });
const Q = { 1: "Projekte · LV-Soll", 2: "Wochenplan", 3: "Bestätigung", 4: "Durchführung", 5: "Leistungsnachweise" };
const welt = (h) => ({ glieder: Object.fromEntries(h.map((x, i) => [i + 1, x == null ? {} : g(Q[i + 1], x)])) });
const WELT = {   // heures par maillon 1..7 (erfunden)
  // = les 3 Kästen du monde W11 du registre Z (src/__tests__/zahlen-1215/welt.js, R51) : Mo 14.12., rien encore constaté après Bestätigt.
  "Baustelle A (erfunden)": welt([127.5, 127.5, 76.5, null, null, null, null]),   // G : 15 × 8,5 ; 6 non confirmées
  "Baustelle B (erfunden)": welt([72, 72, 72, null, null, null, null]),            // W : 9 × 8
  "Baustelle C (erfunden)": welt([81, 81, 63, null, null, null, null]),            // B : 9 × 9 ; 2 non confirmées
};
const kette = ketteSumme(WELT);
// Le poids de chaque profil : le MÊME moteur que le Leitstand (leitstand/kette.js#profilSollAusGesamt), lecture seule, sans Soll réglé
// (W11 n'en a pas). Aucune ligne du registre Z ne donne ces valeurs en or : la maquette les affiche « nicht gelesen » (décision REPRISE).
let gewichte = null;
try {
  const { profilSollAusGesamt } = await import(path.join(WURZEL, "src/modules/zwillingRegler/leitstand/kette.js"));
  gewichte = { _gold: false, _quelle: "leitstand/kette.js#profilSollAusGesamt (W11, ohne Soll)", werte: profilSollAusGesamt(kette, {}, []) };
} catch (e) { gewichte = { _gold: false, _fehler: String(e && e.message) }; }
// Les conditions : dans LEUR unité ; « offene Fälle » de la file (erfunden). En heures seulement si bedingungInStunden le fait.
const FAELLE = { person_regel: 2, einweisung: 1, fahrzeug: 1, fahrt: 3, unterkunft: 0, material: 2, kraftstoff: 7, system: 0 };
// en production fix:stundenkette_wahrheit_1213 et zwilling:q1_konzept_1213 sont « an » : Kraftstoff compte en heures (bedingungInStunden),
// System reçoit la règle « konto_fehlt » et compte en heures (stundenKette.js:296). On passe la clé AN explicitement aux fonctions de l'app.
const { bedingungInStunden } = await import(path.join(WURZEL, "src/modules/zwillingRegler/stundenKette.js"));
const { SYSTEM_REGELN } = await import(path.join(WURZEL, "src/modules/zwillingRegler/q1Konzept/q1Konzept.js"));
const BED_PROD = BEDINGUNGEN.map((b) => (b.key === "system" ? { ...b, regeln: [...SYSTEM_REGELN], stunden: true } : { ...b, stunden: bedingungInStunden(b, true) }));
const bedingungen = BED_PROD.map((b) => ({ key: b.key, label: b.label, profil: b.profil, regeln: b.regeln, inStunden: b.stunden,
  offen: FAELLE[b.key], einheit: b.key === "kraftstoff" ? "Belege ohne Betrag" : b.key === "system" ? "Störungen" : "offene Fälle",
  stunden: null, stundenText: b.stunden ? "nicht gemessen" : "keine Stunden (eigene Einheit)" }));

const daten = {
  _quelle: "scripts/planspiel-1215/zahlen.mjs — monde factice fixe (erfunden), calculé par stundenKette.js#ketteSumme ; ne pas éditer à la main",
  welt: { name: "Übungswelt (erfunden)", kw: "KW 51/2026", von: "Mo 14.12.", bis: "So 20.12.", stand: "Mo 14.12., 05:30", basis: "3 Baustellen (erfunden)" },
  kette: { glieder: kette.glieder, luecke: kette.luecke, engpass: kette.engpass,
    projekte: kette.projekte.map((p) => ({ projekt: p.projekt, luecke: p.luecke, engpass: p.engpass, basis: p.basis, ende: p.ende,
      glieder: p.glieder.map((x) => ({ nr: x.nr, stunden: x.stunden, wirksam: x.wirksam, verlust: x.verlust, gemessen: x.gemessen })) })) },
  glieder: GLIEDER, bedingungen, gewichte,
  listen,
};
fs.writeFileSync(path.join(WURZEL, "docs/planspiel-1215/daten.json"), JSON.stringify(daten) + "\n");
console.log("Lücke", kette.luecke, "Engpass", kette.engpass, kette.glieder.map((x) => `${x.nr}:${x.stunden}/${x.verlust}`).join(" "));
