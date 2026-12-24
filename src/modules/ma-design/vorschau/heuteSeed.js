// ============================================================
//  SEED DE DEV — Heute, les données des images de la palette (ecrans/heute-*.png, dk-heute.png).
//  JAMAIS EN PROD : importé seulement par vorschau/HeuteVorschau.jsx, que l'app n'importe pas.
//  Sert le banc d'écart (scripts/maquette/ecart.cjs) : MA-13, Mo. 09.11.2026, BS-014.
// ============================================================
import { alsBerlin } from "../../../lib/dates.js";
const D = (iso) => alsBerlin(new Date(iso));   // l'heure écrite ici est celle de Berlin (h125), quelle que soit l'horloge de la machine

export const SEED_JETZT = {
  vor: D("2026-11-09T06:40:00"),
  laeuft: D("2026-11-09T11:30:00"),
  nach: D("2026-11-09T16:30:00"),
  frei: D("2026-11-08T09:00:00"),
};

const schicht = {
  id: "s5", weekTag: "KW46", block: 0, tag: 0, baustelle: "BS-014 · Nordring · Gleis 3", von: "07:00", bis: "16:00",
  tp: "Parkplatz an der Ladestraße", funktion: "150 SA", binSakra: true, sakra: "MA-13", ref: "s5",
  team: [{ id: "ma14", name: "MA-14", funktion: "100 SI" }, { id: "ma17", name: "MA-17", funktion: "200 HELFER" }],
  dd: D("2026-11-09T12:00:00"),
};

const W = [["Mo", 9, "BS-014"], ["Di", 10, "BS-014"], ["Mi", 11, "BS-021"], ["Do", 12, null], ["Fr", 13, "BS-021"], ["Sa", 14, "BS-040"], ["So", 15, null]];
const woche = (heuteNr) => W.map(([kurz, nr, b], i) => ({ tag: `2026-11-${String(nr).padStart(2, "0")}`, idx: i, kurz, nr, heute: nr === heuteNr, weekTag: "KW46",
  schichten: b ? [{ block: 0, tag: i, baustelle: b, von: "07:00" }] : [] }));

const z = (id, g, verb, sub, due, zahl = null) => ({ id, g, verb, sub, due, zahl, tuer: () => {} });
const Z = {
  zu2: z("unterschreiben", 0, "Dokumente zur Unterschrift", "Leistungsnachweis BS-021 · Checkliste BS-014", "in der App", 2),
  zu3: z("unterschreiben", 0, "Dokumente zur Unterschrift", "Leistungsnachweis BS-021 · Checkliste BS-014", "in der App", 3),
  psaV: z("psa-s5", 0, "PSA & Kleidung bestätigen", "8 Punkte · 150 SA", "vor Beginn"),
  psaO: z("psa-s5", 1, "PSA & Kleidung bestätigen", "8 Punkte · 150 SA", "offen"),
  einw: z("einweisung-s5", 0, "Einweisung SAS · 06:45", "am Stellwerk · MA-3 · Pflicht für diese Schicht", "geplant"),
  praes: z("praesenz-s5", 0, "Präsenz deines Teams melden", "Zeiterfassung — mein Team · 0 von 2", "Schichtbeginn"),
  ln: z("ln", 0, "Leistungsnachweise offen", "BS-014 · Fr., 06.11. abgelehnt: Unterschrift fehlt · +2 weitere", "überfällig", 3),
  unt: z("unterweisung", 1, "Unterweisung lesen und bestätigen", "Arbeiten im Gleisbereich · in Team", "bis Di., 10.11."),
  fg: z("fg", 1, "Fahrgemeinschaft: Ich komme?", "Di., 10.11. · MA-14 fährt · Abfahrt 06:15", "bis heute Abend"),
  tank1: z("tankbeleg", 1, "Tankbeleg seit einer Woche offen", "KA-118 · 68,40 € gesendet am Mo., 02.11. · +1 weiterer", "seit 7 Tagen"),
  tank0: z("tankbeleg", 0, "Tankbeleg seit einer Woche offen", "KA-118 · 68,40 € gesendet am Mo., 02.11. · +1 weiterer", "seit 7 Tagen"),
  best: z("bestaetigen", 1, "Schichten bestätigen", "5 offen · eine davon geändert", "diese Woche"),
  verf: z("verfuegbarkeit", 2, "Verfügbarkeit pflegen", "Nächste 3 Wochen · im Profil", "kein Termin"),
};

const zuDok = (id, wort, baustelle, von, bis, version, u, n, fuer, art, fehlt) => ({ id, wort, baustelle, von, bis, version, gabarit: true,
  unterschrieben: u, imApp: n, fuerMich: Array.from({ length: fuer }, (_, i) => i), art, fehlt, vorlage: wort.toLowerCase() });
// läuft / nach : la Kontrolle BS-014 est signable (1/2 · 1 zu unterschreiben), comme sur heute-waehrend/nach.png.
const zu = (mitLn014 = true, kontrolleOffen = false) => ({ gemessen: true, liste: [
  zuDok("ln021", "Leistungsnachweis", "BS-021", "2026-11-02", "2026-11-03", 2, 2, 5, 2, "unterschreiben"),
  zuDok("cl014", "Checkliste", "BS-014", "2026-11-09", "2026-11-10", 1, 2, 3, 1, "unterschreiben"),
  kontrolleOffen ? zuDok("kb014", "Kontrolle", "BS-014", "2026-11-09", "2026-11-09", 1, 1, 2, 1, "unterschreiben")
    : zuDok("kb014", "Kontrolle", "BS-014", "2026-11-09", "2026-11-09", 1, 0, 2, 0, "wartet", ["Feststellungen des Kontrolleurs"]),
  ...(mitLn014 ? [zuDok("ln014", "Leistungsnachweis", "BS-014", "2026-11-09", "2026-11-10", 1, 0, 2, 0, "wartet", ["bis Uhrzeit Di., 10.11."])] : []),
] });

const mappe = (kontrolleOffen) => ({ schichten: [{ einsatz: { id: "s5", baustelle: "BS-014", kunde: "Schienenwechsel Gleis 3", funktion: "Betra 4711 · SiPla", anr: "2291" },
  kontakte: { liste: [{ name: "MA-2", label: "Einsatzleitung" }, { name: "MA-14", label: "Kollege" }, { name: "MA-17", label: "Kollege" }] },
  hinweise: { liste: [{ text: "Gleis 4 bleibt befahren" }, { text: "Zufahrt Ladestraße" }] },
  dokumente: { liste: [{ id: "d1", wort: "Betra" }, { id: "d2", wort: "SiPla" }, { id: "cl014", wort: "Checkliste", fuerMich: [1], offen: 1 }, kontrolleOffen ? { id: "kb014", wort: "Kontrollbogen", fuerMich: [1], offen: 1 } : { id: "kb014", wort: "Kontrollbogen" }] },
  material: { erwartet: ["Warnleuchten-Kiste", "Warnweste", "Handlampe", "Absperrbake", "Funkgerät", "Erste-Hilfe-Tasche"], beiMir: ["Warnweste", "Handlampe", "Funkgerät"] } }] });

const aushaenge = [{ id: "au1", titel: "Sicherheitsunterweisung Winterbetrieb", grund: "neu", autor: "Geschäftsführung", gueltigBis: "31.12.2026" }];
const neuInTeam = { ungelesen: 3, onTeam: () => {}, eintraege: [
  { id: "a", art: "abteilung", wer: "MA-2", wo: "Einsatzleitung", text: "Sperrpause ab 07:20 bestätigt. Gleis 4 bleibt befahren, Posten bitte ständig besetzt.", ts: "2026-11-09T06:31:00" },
  { id: "d", art: "dispo", wer: "Disposition", wo: "", text: "Bitte bis morgen 12:00 deine Verfügbarkeit für KW 48 angeben.", ts: "2026-11-08T15:00:00" },
  { id: "b", art: "baustelle", wer: "MA-14", wo: "BS-014", text: "Ich bringe die zweite Warnleuchten-Kiste mit.", ts: "2026-11-08T18:00:00" }] };
const josanHinweis = { text: "Dein Führerschein-Nachweis läuft am 30.11. ab.", onZiel: () => {} };
const leer = () => {};

/** Les props de MaHeute pour un moment (vor | laeuft | nach | frei), et le check-in à poser dans le cache. */
export function heuteSeed(moment = "vor") {
  const frei = moment === "frei";
  const liste = moment === "vor" ? [Z.zu2, Z.psaV, Z.einw, Z.praes, Z.ln, Z.unt, Z.fg, Z.tank1, Z.best, Z.verf]
    : moment === "laeuft" ? [Z.zu3, Z.praes, Z.ln, Z.psaO, Z.unt, Z.fg, Z.tank1, Z.best, Z.verf]
      : moment === "nach" ? [Z.zu3, Z.praes, Z.ln, Z.tank0, Z.psaO, Z.unt, Z.fg, Z.best]
        : [Z.tank0, { ...Z.ln, g: 0 }, Z.verf];
  const erledigt = moment === "vor" ? 0 : moment === "frei" ? 0 : 1;
  // Une Übergabe am Einsatzort à confirmer (heute-vor.png : pastille Material « 1 », rouge).
  const UEBERGABE = [{ id: "bw-1", typ: "ausgabe", uebergabeArt: "depot", artikelId: "art-warnleuchte", menge: 4,
    baustelle: "BS-014", empfaengerId: "ma13", empfaenger: "MA-13", ts: "2026-11-08T16:00:00Z" }];
  const q = { data: null, me: { id: "ma13", name: "MA-13" }, nurLesen: false, toast: leer, mappe: frei ? null : mappe(moment === "laeuft" || moment === "nach"), istSakra: true,
    teamUngelesen: 3, materialBewegungen: UEBERGABE, onTab: leer, onChat: leer, onSchicht: leer, onProfil: leer, verf: {}, psaq: {}, anwesen: {} };
  return {
    kopf: { name: "MA-13", jetzt: SEED_JETZT[moment], phase: frei ? null : moment, glockeZahl: 5, zusatz: frei ? "🌙 Nicht stören" : "" },
    props: { q, name: "MA-13", jetzt: SEED_JETZT[moment], zurUnterschrift: zu(true, moment !== "vor"), kw: frei ? "KW 45" : "KW 46",
      naechste: frei ? { wochentag: "Mo.", von: "07:00", baustelle: "BS-014" } : null,
      onPlan: leer, onDokument: leer, onNichtErhalten: leer, onAushaenge: leer, onAbweichung: leer, onJosan: leer,
      josanHinweis, neuInTeam,
      vorgabe: { heute: frei ? [] : [schicht], woche: woche(frei ? 0 : 9), aushaenge, fgText: frei ? "" : "Fahrgemeinschaft: MA-14 fährt",
        aufgaben: { liste, erledigt, gelesen: true } } },
    checkins: moment === "laeuft" || moment === "nach" ? [{ zuweisungRef: "s5", am: "2026-11-09T06:52:00", stufe: "puenktlich" }] : [],
  };
}
