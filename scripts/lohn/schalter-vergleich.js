// ============================================================
//  17.11.2026 · LOHN — WAS ÄNDERT EIN SCHALTER AM LOHN-MONAT ? (Messwerkzeug, KEIN App-Code)
//
//  Inhaber (17.11.) : die Korrekturen des Lohns sollen eingeschaltet werden. Bevor ein Schalter, der RECHNET,
//  in der Produktion angeht, will er die Zahl sehen. Der Lohn steht nirgends : er wird im Browser gerechnet
//  (berechneLohnMonat). Eine SQL-Abfrage kann ihn nicht beziffern.
//
//  Dieses Werkzeug rechnet jeden Monat einer SICHERUNG der App (« Sicherung herunterladen », lib/backup.js,
//  Feld `keys`) durch dieselbe Tafel wie scripts/ln-abgleich-vergleich.mjs (lnAbgleichVergleich : dieselben
//  Türen wie der Lohn-Schirm) — einmal mit der Schalterkarte, wie sie ist (`karte` = app_config.read_from),
//  einmal mit EINEM Schalter mehr auf « an ». Rein : liest nur, schreibt nichts in die App.
//
//  WAS ES NICHT SIEHT (ehrlich benannt, steht auch im Ergebnis unter `grenzen`) :
//   · die Befund-Karte des Schirms (Anwesenheit, Durchführung) geht nicht in diese Tafel ein ;
//   · Schalter, die nur einen Schirm oder die Uhr betreffen (Abzüge « verfügbar », Nachtschicht von gestern) ;
//   · geschlossene Monate behalten in der App ihre Photo — hier werden sie gerechnet, als wären sie offen.
//  Das Ergebnis ist darum eine SCHÄTZUNG der offenen Monate, nicht die Abrechnung.
// ============================================================
import { lnAbgleichVergleich } from "../../src/modules/lohn/lnAbgleichVergleich.js";
import { _readFromFuerBank } from "../../src/data/backendFlag.js";

export const RECHEN_SCHALTER = [
  "lohn:nz_ohne_pause_1117", "lohn:fz_ganze_schicht_okt_1117", "lohn:fz_beginn_plantag_1117",
  "lohn:urlaub_arbeit_mit_ist_1117", "lohn:buero_arbeit_vor_urlaub_1117", "lohn:feiertag_im_urlaub_1117",
  "lohn:ist_gilt_bestaetigt_1117", "lohn:abrechnung_gilt_bestaetigt_1117", "lohn:abrechnung_fenster_nur_ok_1117",
  "lohn:azk_kette_befund_1117", "lohn:doppelzeile_einmal_1117",
];
export const GRENZEN = [
  "ohne die Befund-Karte des Schirms (Anwesenheit, Durchführung)",
  "nicht gemessen : lohn:abzug_verfuegbar_alles_1117 (nur der Schirm Lohnabzüge), lohn:nachtschicht_gestern_1117 (nur zwischen Mitternacht und Schichtende)",
  "geschlossene Monate sind gerechnet, als wären sie offen",
];
const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

function tafel(keys, karte, monate, heute) {
  _readFromFuerBank({ ...karte });
  const erg = lnAbgleichVergleich({ keys, monate, heute, bezahltAlt: "aus" });
  const out = new Map();
  for (const z of erg.zeilen) out.set(`${z.monat}|${z.bereich}|${z.name}`, Object.fromEntries(FELDER.map((f) => [f, z[f + "Neu"] || 0])));
  return out;
}

/** Der Unterschied zweier Tafeln, je Monat : nur Zahlen, keine Namen. */
function unterschied(vor, nach, monate) {
  const je = {};
  for (const monat of monate) {
    const s = { personen: 0, betroffen: 0, stunden: 0, grundlohn: 0, zuschlaege: 0, abwesenheiten: 0, brutto: 0, vma: 0, bruttoVorher: 0, groessterEinzelBrutto: 0 };
    const schluessel = new Set([...vor.keys(), ...nach.keys()].filter((k) => k.startsWith(monat + "|")));
    for (const k of schluessel) {
      const a = vor.get(k) || {}, n = nach.get(k) || {};
      s.personen++; s.bruttoVorher += a.brutto || 0;
      const d = Object.fromEntries(FELDER.map((f) => [f, R2((n[f] || 0) - (a[f] || 0))]));
      if (FELDER.some((f) => d[f] !== 0)) s.betroffen++;
      for (const f of ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "brutto", "vma"]) s[f] += d[f];
      if (Math.abs(d.brutto) > Math.abs(s.groessterEinzelBrutto)) s.groessterEinzelBrutto = d.brutto;
    }
    for (const f of Object.keys(s)) s[f] = R2(s[f]);
    je[monat] = s;
  }
  return je;
}

/** `karte` : app_config.read_from der Welt, die man misst. `schalter` : die zu prüfenden Schlüssel.
 *  Rend { grundlage, je: { <schalter>: { <monat>: {...} } }, alle: { <monat>: {...} }, grenzen }. */
export function schalterVergleich({ keys = {}, karte = {}, monate = [], heute = null, schalter = RECHEN_SCHALTER } = {}) {
  const basis = { ...(karte || {}) };
  try {
    const vor = tafel(keys, basis, monate, heute);
    const je = {};
    for (const s of schalter) je[s] = basis[s] === "an" ? "schon an" : unterschied(vor, tafel(keys, { ...basis, [s]: "an" }, monate, heute), monate);
    const alleKarte = { ...basis }; for (const s of schalter) alleKarte[s] = "an";
    const alle = unterschied(vor, tafel(keys, alleKarte, monate, heute), monate);
    return { monate, schalter, je, alle, grenzen: GRENZEN };
  } finally { _readFromFuerBank(null); }
}

/** Die Tafel als Text (Semikolon, deutsches Komma) — ohne einen einzigen Namen. */
export function schalterVergleichCsv(erg) {
  const de = (x) => String(x).replace(".", ",");
  const K = ["personen", "betroffen", "stunden", "grundlohn", "zuschlaege", "abwesenheiten", "brutto", "vma", "bruttoVorher", "groessterEinzelBrutto"];
  const zeilen = [["schalter", "monat", ...K].join(";")];
  const block = (name, je) => { for (const m of erg.monate) zeilen.push([name, m, ...K.map((k) => de(je[m][k]))].join(";")); };
  for (const s of erg.schalter) { if (typeof erg.je[s] === "string") zeilen.push([s, erg.je[s]].join(";")); else block(s, erg.je[s]); }
  block("ALLE ZUSAMMEN", erg.alle);
  return zeilen.join("\n") + "\n";
}
