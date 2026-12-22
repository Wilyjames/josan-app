// ============================================================
//  PLANSPIEL · WENN-EINS P4 (compte 2, 22.12.2026) — LE LUNDI MATIN (concept 1213, ch. 16) REJOUÉ PAR UN VRAI CALCUL.
//  Une semaine INVENTÉE (aucune personne réelle), lue et jugée par les mêmes moteurs que la vraie semaine :
//   05:40 un Sipo se déclare absent → 05:41 les remplacements possibles → 05:43 le choix → 05:44 tout ce qui bouge ensemble →
//   05:52 le remplaçant a dit oui : la semaine est RELUE avec lui, le verdict est recalculé, il redevient « bereit ».
//  Les HEURES du récit sont celles du concept ; tout le reste (états, noms proposés, Std., lits) sort du moteur, rien n'est écrit en dur.
//  La table à la main est dans le banc wenn-eins-montag-1222.test.jsx. Clé planspiel:wenn_eins_montag_1222. PUR.
//
//   Aucun véhicule : le permis se juge avec un outil que l'app dépose au démarrage ; le récit ne doit pas en dépendre.
//
//   Baustelle | Schicht               | plan                 | autre
//   Museum    | Mo 14.12. 14:00–22:00 | Alex (SI) + Bo (SA)  | Haus Museum : 2 lits, Alex et Bo
//   Brücke    | Mo 14.12. 14:00–22:00 | Chris (SI)           | déjà confirmée : elle ne doit pas bouger
//   Tunnel    | Di 15.12. 06:00–14:00 | Dani (SI)            | 8 Std. après 22:00 : le repos de 11 Std. interdit Dani le lundi
//   libres lundi : Eli, Fio, Gio (SI)
// ============================================================
import { berlinMinuten } from "../../v2/kern/zeit.js";
import { basisLesen, durchspielenAsync, ereignis, ereignisText, zustaendeAsync, zustandText } from "./wennEinsModell1222.js";
import { optionenRechnen, glieder } from "./wennEinsOptionen1222.js";
import { gruppenWort } from "./wennEins1222.js";

export const MONTAG = "2026-12-14";
const DI = "2026-12-15";
const LEUTE = Object.freeze({ alex: ["Alex", "SIPO"], bo: ["Bo", "SAKRA"], chris: ["Chris", "SIPO"], dani: ["Dani", "SIPO"], eli: ["Eli", "SIPO"], fio: ["Fio", "SIPO"], gio: ["Gio", "SIPO"] });
const mid = (k) => `montag-${k}`;
const kasten = (titel, tag, uhr, leute) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === tag ? titel : "")), days: Array.from({ length: 7 }, (_, i) => (i === tag ? { uhrzeit: uhr } : {})),
  soll: [...new Set(leute.map((k) => LEUTE[k][1]))].map((funktion) => ({ funktion, anzahl: leute.filter((k) => LEUTE[k][1] === funktion).length })),
  pers: leute.map((k) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { gemeldet: LEUTE[k][0], maId: mid(k), funktion: LEUTE[k][1] } : {})) })),
});
/** L'état inventé. `fuerAlex` : la clé de la personne qui tient son poste (le remplaçant confirmé). */
export function montagStand(fuerAlex = "alex") {
  const K = Object.keys(LEUTE), tage = Array.from({ length: 7 }, (_, i) => `2026-12-${14 + i}`);
  const week = { tag: "KW51-2026", monday: "2026-12-13T23:00:00.000Z", blocks: [kasten("Museum", 0, "14:00-22:00", [fuerAlex, "bo"]), kasten("Brücke", 0, "14:00-22:00", ["chris"]), kasten("Tunnel", 1, "06:00-14:00", ["dani"])] };
  return {
    weeks: [week], week,
    sd: { mitarbeiter: K.map((k) => ({ id: mid(k), name: LEUTE[k][0], kuerzel: LEUTE[k][0], gesperrteFunktionen: [LEUTE[k][1] === "SIPO" ? "150" : "100"] })) },
    verf: Object.fromEntries(K.map((k) => [mid(k), Object.fromEntries(tage.map((t) => [t, "ja"]))])),
    antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [], material: { inventar: [], bewegungen: [] },
    qualis: K.map((k) => ({ maId: mid(k), name: `Prüfungsschein ${LEUTE[k][1]}`, ablauf: "2027-06-30" })),
    fuhrpark: { fahrzeuge: [], zuordnungen: [] },
    unterkuenfte: [{ id: "montag-haus", name: "Haus Museum", baustelle: "Museum", status: "Aktiv", plaetze: 2, belegungen: [{ id: "mb1", maId: mid(fuerAlex), bett: "B1", von: MONTAG, bis: DI }, { id: "mb2", maId: mid("bo"), bett: "B2", von: MONTAG, bis: DI }] }],
  };
}

const ALLE = Object.freeze({ profil: "uebung", gelesen: true, darf: Object.freeze({ plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true }) });   // la semaine est inventée : rien à cacher
const FREI = Object.freeze(["eli", "fio", "gio"]);
const schluesselVon = (rid) => Object.keys(LEUTE).find((k) => mid(k) === rid) || null;
const lesen = (stand) => basisLesen(stand, { heute: MONTAG, jetzt: berlinMinuten(MONTAG, "05:40"), profil: "chefin", leser: ALLE });
const wort = (l) => l.map((x) => `${x.wo}: ${zustandText(x.zustand)}`).join(" · ");
const EL = "prof.einsatzleiter";

/**
 * Le récit, calculé. → { schritte: [{ uhr, titel, text, zeilen: [], marken }], werte } ; `werte` : ce que le banc vérifie.
 * @param rechnen  welt → résultat du moteur (Worker ou page)
 */
export async function montagSpielen(rechnen) {
  const b = lesen(montagStand()), vorher = await zustaendeAsync(b, rechnen);
  const E = [ereignis("person", mid("alex"))], r = await durchspielenAsync(b, E, rechnen), von = berlinMinuten(MONTAG, "14:00");
  const ohne = await durchspielenAsync(b, E, rechnen, { ohne: FREI.map((k) => ({ rid: mid(k), von })) });   // tant que personne ne remplace
  const { optionen } = await optionenRechnen(b, E, r, { rechnen });
  const A = optionen[0], museum = r.zeilen.find((z) => z.wo === "Museum"), offen = ohne.zeilen.find((z) => z.wo === "Museum");
  const kandidaten = r.roh.g.personal.verdikte.find((v) => v.engagementId === museum.id).detail.teams[0].posten.find((p) => p.funktion === "100").kandidaten;
  const warum = (k) => (kandidaten.find((x) => x.ressourceId === mid(k)) || {}).text || "";
  const neu = schluesselVon([...A.r.roh.je.values()][0].ersatz[0]), nachher = await zustaendeAsync(lesen(montagStand(neu)), rechnen);   // relu, avec le remplaçant inscrit
  const g = Object.fromEntries(glieder(b, A.r).map((x) => [x.id, x])), name = LEUTE[neu][0];
  const S = [
    { uhr: "05:40", titel: `${ereignisText(b, E[0])}`, text: "Die Meldung kommt aus der App des Mitarbeiters.", zeilen: [`Vorher: ${wort(vorher)}`], marken: { karte: { "org.sinne": ["Probe: Ereignis", "gold"] }, orte: ["org.sinne"] } },
    { uhr: "05:40", titel: "Der Zwilling misst die Wirkung", text: `${offen.wo}, ${offen.wann}: ${zustandText(offen.nachher)}, solange niemand einspringt. ${ohne.nachher.stundenNichtMoeglich} sind im Spiel, weil das Team nur zusammen arbeiten kann.`, zeilen: [`Nicht gedeckt: ${offen.fehlt.join(", ")}`],
      marken: { karte: { "org.sinne": ["Probe: Ereignis", "gold"], [EL]: gruppenWort([offen]) }, orte: ["org.sinne", EL], signal: { von: "org.sinne", nach: [EL] } } },
    { uhr: "05:41", titel: `${optionen.length} Möglichkeiten`, text: optionen.map((o, i) => `${"ABC"[i]}: ${[...o.r.roh.je.values()].flatMap((x) => x.ersatz).map((x) => LEUTE[schluesselVon(x)][0]).join(", ")}`).join(" · "),
      zeilen: [...new Set(["dani", "chris"].map(warum))].map((w) => `Nicht frei: ${["dani", "chris"].filter((k) => warum(k) === w).map((k) => LEUTE[k][0]).join(", ")} (${w})`).concat("Die anderen Schichten bleiben, wie sie sind."), marken: { karte: { [EL]: gruppenWort([offen]), "org.sim": ["Probe: durchgerechnet", "ok"] }, orte: [EL, "org.sim"], signal: { von: EL, nach: ["org.sim"] } } },
    { uhr: "05:43", titel: "Die Einsatzleitung wählt A", text: A.satz, zeilen: [`${A.r.nachher.stundenNichtMoeglich} nicht möglich`], marken: { karte: { "org.sim": ["Probe: durchgerechnet", "ok"], [EL]: gruppenWort(A.r.zeilen) }, orte: ["org.sim", EL], signal: { von: "org.sim", nach: [EL] } } },
    { uhr: "05:44", titel: "Was sich mitbewegt", text: `Bestätigung: ${g.bestaetigung.nachher} neu einzuholen. Unterkunft: ${g.bett.nachher} ohne Bett, bis das Bett von Alex auf ${name} umgeschrieben ist.`, zeilen: ["Nicht berechnet: Nachricht, Fahrgemeinschaft, Leistungsnachweis, Lohn."],
      marken: { karte: { [EL]: gruppenWort(A.r.zeilen), "prof.unterkunft": ["Probe: betroffen", "gold"], "prof.teamleiter": ["Probe: betroffen", "gold"] }, orte: [EL, "prof.unterkunft", "prof.teamleiter"], signal: { von: EL, nach: ["prof.unterkunft", "prof.teamleiter"] } } },
    { uhr: "05:52", titel: `${name} hat zugesagt`, text: "Die Woche wird mit der neuen Besetzung und dem Bett neu gelesen und neu gerechnet.", zeilen: [`Jetzt: ${wort(nachher)}`],
      marken: { karte: { [EL]: nachher.every((x) => x.zustand === "bereit") ? ["Probe: alles bereit", "ok"] : ["Probe: noch offen", "gold"] }, orte: [EL] } },
  ];
  return { schritte: S, werte: { vorher, offen, stundenOffen: ohne.nachher.stundenNichtMoeglich, optionen, nachher, neu, g, warum: { dani: warum("dani"), chris: warum("chris") } } };
}

/** Ce que la simulation ne calcule pas (dit à l'écran, mot pour mot). Chaque ligne est vraie du code du 22.12.2026 (banc ③). */
export const NICHT_GERECHNET = Object.freeze([
  ["Geld", "Kosten, Rechnung und Lohn einer Möglichkeit."],
  ["Fahrten", "Fahrgemeinschaft, Strecken und Fahrzeiten. Beim Fahrzeug zählen nur Plätze, Prüfung und Fahrer."],
  ["Leistungsnachweis", "Was sich im Leistungsnachweis ändert."],
  ["Zusage", "Ob jemand wirklich zusagt. Ein Ersatz ist zulässig, nicht zugesagt."],
  ["Frist", "Die App kennt keine Vorlaufzeit. Die Frist ist deine Annahme."],
  ["Funktionen", "Beim neuen Auftrag nur Funktionen, die in dieser Woche vorkommen."],
  ["Tausch", "Nur ein Tausch auf einmal, keine Kette über mehrere Personen."],
  ["Bett", "Das Bett einer Person, die ausfällt, bleibt in der Rechnung belegt."],
  ["Material", "Nur Material, das im Plan der Schicht steht."],
  ["Zeitraum", "Immer eine Woche. Schichten, die schon begonnen haben, bleiben unverändert."],
  ["Einstellungen", "Was Wochenkontingent oder Planungs-Strategie bewirken."],
]);
