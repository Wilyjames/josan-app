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
//
//  NUR SUMMEN (M5, 18.11.2026) : das Ergebnis trägt keinen Namen UND keinen Betrag einer einzelnen Person — die Spalte
//  « größter Einzelbetrag » ist darum gestrichen. Zeigt ein Monat nur EINE betroffene Person, ist die Summe ihr Betrag :
//  diese Zeile dann nicht in den Bus, nur dem Inhaber.
//  DER MESSLAUF IM BANK IST ÜBERSPRUNGEN (`describe.skipIf`), solange LOHN_SV_SICHERUNG und LOHN_SV_AUS fehlen : das ist
//  gewollt und zugelassen (M5) — der Lauf braucht eine echte Sicherung, die nie im Dépôt liegt. Die Rechnung selbst
//  ist durch die Fälle der erfundenen Welt gedeckt.
// ============================================================
import { lnAbgleichVergleich } from "../../src/modules/lohn/lnAbgleichVergleich.js";
import { _readFromFuerBank } from "../../src/data/backendFlag.js";
import { uezFalschAngelegt, uezNach8hUmwandeln } from "../../src/modules/lohn/zuschlagSaetze.js";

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
    const s = { personen: 0, betroffen: 0, stunden: 0, grundlohn: 0, zuschlaege: 0, abwesenheiten: 0, brutto: 0, vma: 0, bruttoVorher: 0 };
    const schluessel = new Set([...vor.keys(), ...nach.keys()].filter((k) => k.startsWith(monat + "|")));
    for (const k of schluessel) {
      const a = vor.get(k) || {}, n = nach.get(k) || {};
      s.personen++; s.bruttoVorher += a.brutto || 0;
      const d = Object.fromEntries(FELDER.map((f) => [f, R2((n[f] || 0) - (a[f] || 0))]));
      if (FELDER.some((f) => d[f] !== 0)) s.betroffen++;
      for (const f of ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "brutto", "vma"]) s[f] += d[f];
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

// ------------------------------------------------------------
//  18.11.2026 · DIE ÜZ-REGEL ALS WOCHENTAG-REGEL (Befund LOHN, Lesung der Produktion). Eine Regel « Ü… » vom Typ
//  « tag » über Mo–So zahlt ihren Satz auf JEDE Stunde (zuschlagSaetze.js#uezAlsWochentag). Zwei Heilungen, beide
//  nur HIER gerechnet, nie geschrieben :
//   · « umgewandelt ab <Datum> » — der Knopf der App (uezNach8hUmwandeln : neue Version « nach X h/Tag » ab dem Datum ;
//     alles davor rechnet weiter wie heute) ;
//   · « Wochentag-Regel aus » — die falsche Regel ist nicht mehr aktiv (wirkt auf alle Monate).
// ------------------------------------------------------------
const lohnTeilOrt = (keys) => (keys["state:lohnsaetze"] && keys["state:lohnsaetze"].zuschlaege ? "state:lohnsaetze" : "app:stammdaten");
const falscheRegeln = (keys) => { const Z = (keys[lohnTeilOrt(keys)] || {}).zuschlaege || {}; const r = Z.regeln || []; return r.map((x, i) => i).filter((i) => r[i] && r[i].aktiv !== false && uezFalschAngelegt(r, i)); };
function mitZuschlaegen(keys, zuschlaege) { const ort = lohnTeilOrt(keys); return { ...keys, [ort]: { ...(keys[ort] || {}), zuschlaege } }; }

/** Rend { gefunden, ab, umgewandelt: {<monat>: …} | "fehler: …", aus: {<monat>: …}, grenzen } — nur Summen. */
export function uezVergleich({ keys = {}, karte = {}, monate = [], heute = null, ab = null } = {}) {
  const idx = falscheRegeln(keys);
  if (!idx.length) return { gefunden: 0, ab: null, umgewandelt: null, aus: null, monate, grenzen: GRENZEN };
  const sdTeil = keys[lohnTeilOrt(keys)], datum = ab || `${[...monate].sort()[0]}-01`;
  try {
    const vor = tafel(keys, karte, monate, heute);
    let umgewandelt;
    try {
      let sd = sdTeil; for (const i of idx) sd = uezNach8hUmwandeln(sd, i, { gueltigAb: datum }).sd;
      umgewandelt = unterschied(vor, tafel(mitZuschlaegen(keys, sd.zuschlaege), karte, monate, heute), monate);
    } catch (e) { umgewandelt = "fehler: " + ((e && e.message) || String(e)); }
    const Z = sdTeil.zuschlaege, ausZ = { ...Z, regeln: Z.regeln.map((r, i) => (idx.includes(i) ? { ...r, aktiv: false } : r)) };
    const aus = unterschied(vor, tafel(mitZuschlaegen(keys, ausZ), karte, monate, heute), monate);
    return { gefunden: idx.length, ab: datum, umgewandelt, aus, monate, grenzen: GRENZEN };
  } finally { _readFromFuerBank(null); }
}

/** Die Tafel als Text (Semikolon, deutsches Komma) — ohne einen einzigen Namen. */
export function schalterVergleichCsv(erg) {
  const de = (x) => String(x).replace(".", ",");
  const K = ["personen", "betroffen", "stunden", "grundlohn", "zuschlaege", "abwesenheiten", "brutto", "vma", "bruttoVorher"];
  const zeilen = [["schalter", "monat", ...K].join(";")];
  const block = (name, je) => { for (const m of erg.monate) zeilen.push([name, m, ...K.map((k) => de(je[m][k]))].join(";")); };
  for (const s of erg.schalter) { if (typeof erg.je[s] === "string") zeilen.push([s, erg.je[s]].join(";")); else block(s, erg.je[s]); }
  block("ALLE ZUSAMMEN", erg.alle);
  if (erg.uez && erg.uez.gefunden) {
    if (typeof erg.uez.umgewandelt === "string") zeilen.push(["ÜZ-REGEL umgewandelt ab " + erg.uez.ab, erg.uez.umgewandelt].join(";")); else block("ÜZ-REGEL umgewandelt ab " + erg.uez.ab, erg.uez.umgewandelt);
    block("ÜZ-REGEL (Wochentag Mo–So) aus", erg.uez.aus);
  } else if (erg.uez) zeilen.push("ÜZ-REGEL;keine falsch angelegte ÜZ-Regel gefunden");
  return zeilen.join("\n") + "\n";
}
