// ============================================================
//  Le monde ERFUNDEN du banc ln:postfach_design_1212 (aucun nom réel).
//  Quatre Baustellen à A-Nummer (flux classique : Mitarbeiter, Sakra, Büro) et quatre Baustellen de PROJET
//  Büro sans A-Nummer (Projekt-Nr G0000000xx dans days[].pnr) dont les LN, nés dans l'app, portent
//  `lnProjekt` et un numéro F/K/L/M-AAAA-NNNN — quatre « zu ergänzen » (KW 51) et un « gesendet » (KW 50).
//  Une Baustelle de projet a AUSSI un dépôt classique (Büro) : il est LN de projet par son Kasten.
//  Pur : aucune horloge, aucun import du code mesuré (le même fichier sert à prendre l'empreinte d'avant).
// ============================================================
const WOCHEN_DEF = [
  ["16.11-22.11.26", [2026, 10, 16]], ["23.11-29.11.26", [2026, 10, 23]], ["30.11-06.12.26", [2026, 10, 30]],
  ["07.12-13.12.26", [2026, 11, 7]], ["14.12-20.12.26", [2026, 11, 14]],
];
export const SITES = [
  { titel: "P-Bf Musterstadt", anr: "A700101", kunde: "P-Kunde" },
  { titel: "P-Hbf Beispielburg", anr: "A700202", kunde: "P-Kunde" },
  { titel: "(P-FSG) ESTW Nordtal", anr: "A700303", kunde: "P-FSG" },
  { titel: "P-Brücke Westhafen", anr: "A700404", kunde: "P-Kunde" },
  { titel: "P-Nordufer", anr: "", pnr: "G000000011", kunde: "P-Kunde" },
  { titel: "P-Hafenkante", anr: "", pnr: "G000000012", kunde: "P-Kunde" },
  { titel: "P-Lederhalle", anr: "", pnr: "G000000013", kunde: "P-Kunde" },
  { titel: "P-Altmarkt", anr: "", pnr: "G000000014", kunde: "P-Kunde" },
];
export const BUCHSTABEN = ["F", "K", "L", "M"];
const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "" });
function block(s) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(""), days: Array.from({ length: 7 }, leererTag), pers: [], mat: [] };
  for (const d of [0, 1, 2, 3, 4]) { b.titles[d] = s.titel; b.days[d] = { uhrzeit: "07:00-15:00", kunde: s.kunde, anr: s.anr, ...(s.pnr ? { pnr: s.pnr } : {}) }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return b;
}
const iso = (w, d) => { const [y, m, t] = WOCHEN_DEF[w][1]; const x = new Date(Date.UTC(y, m, t + d, 12)); return x.toISOString().slice(0, 10); };
export const T = WOCHEN_DEF.map((w) => w[0]);
export function welt({ vorlage }) {
  const WEEKS = WOCHEN_DEF.map(([tag, [y, m, t]]) => ({ tag, monday: new Date(y, m, t).toISOString(), blocks: SITES.map(block) }));
  const key = (tag, bi, d) => `${tag}|${bi}|${d}`;
  const up = (id, o) => ({ fileId: "f-" + id, ts: "2026-12-08T09:00:00.000Z", quelle: "sakra", baustelle: "", anr: "", ...o });
  const LN_STATE = {
    [key(T[1], 0, 0)]: up(1, { st: "hochgeladen", quelle: "ln_manager", wer: "P-Büro A", von: iso(1, 0), bis: iso(1, 1), tage: [0, 1], fname: "LNW P-Bf Musterstadt 23-24.11.26.pdf" }),
    [key(T[0], 1, 6)]: up(2, { st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter B", von: iso(0, 6), bis: iso(0, 6), tage: [6], fname: "LNW Beispielburg 22.11.2026.pdf" }),
    [key(T[0], 2, 0)]: up(3, { st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter C", von: iso(0, 0), bis: iso(0, 0), tage: [0], fname: "Nordtal.pdf" }),
    [key(T[3], 3, 0)]: up(4, { st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter D", von: iso(3, 0), bis: iso(3, 0), tage: [0], fname: "CamScanner 12-7-26.pdf" }),
    [key(T[2], 1, 1)]: up(5, { st: "geprueft", quelle: "sakra", wer: "P-Sakra E", von: iso(2, 1), bis: iso(2, 1), tage: [1], fname: "Beispielburg-KW49.pdf" }),
    [key(T[1], 3, 3)]: up(6, { st: "abgelehnt", quelle: "mitarbeiter", wer: "P-Mitarbeiter D", motiv: "unleserlich", von: iso(1, 3), bis: iso(1, 3), tage: [3], fname: "IMG_2041.pdf" }),
    [key(T[3], 5, 1)]: up(7, { st: "hochgeladen", quelle: "ln_manager", wer: "P-Büro A", von: iso(3, 1), bis: iso(3, 1), tage: [1], fname: "LNW P-Hafenkante KW50.pdf" }),
  };
  const DOKS = [4, 5, 6, 7].map((bi, i) => ({
    id: `dok-p-${i}`, wurzel: `dok-p-${i}`, version: 1, vorlage,
    baustelle: `${T[4]}|${bi}`, zeitraum: { von: iso(4, 0), bis: iso(4, 4) }, zustand: "zu ergänzen",
    lnNummer: `${BUCHSTABEN[i]}-2026-00${11 + i}`, lnProjekt: "prj-" + i,
    kunde: "P-Kunde", felder: {}, unterschriften: [], entscheidungen: [], erstelltAm: "2026-12-11T08:00:00.000Z",
  }));
  DOKS.push({
    id: "dok-p-alt", wurzel: "dok-p-alt", version: 1, vorlage,
    baustelle: `${T[3]}|4`, zeitraum: { von: iso(3, 0), bis: iso(3, 4) }, zustand: "gesendet",
    lnNummer: "F-2026-0007", lnProjekt: "prj-0", kunde: "P-Kunde", felder: {}, unterschriften: [], entscheidungen: [],
    erstelltAm: "2026-12-07T08:00:00.000Z",
  });
  const PROJEKTE = SITES.slice(4).map((x, i) => ({ id: "prj-" + i, titel: "P-Projekt " + x.titel.slice(2), pnr: x.pnr, kunde: "P-Kunde",
    ln_modus: "infrago_buero", ln_buchstabe: BUCHSTABEN[i], baustellen: [x.titel], anrs: [] }));
  return { WEEKS, LN_STATE, DOKS, PROJEKTE };
}
