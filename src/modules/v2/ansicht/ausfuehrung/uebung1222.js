// ============================================================
//  V2 · ANSICHT · ausfuehrung/uebung1222.js (C2-KONZEPT-RESTE P9, 22.12.2026) — UNE DÉCISION D'ÉCOLE, jouée avec les vrais moteurs (R15 à R18 ;
//  14.3, 14.4). La décision naît de dossier/entscheidung.js ; relecture, exécution et reprise sont celles de v2/ausfuehrung, inchangées.
//  Seule la porte des modules est une porte d'ÉCOLE, en mémoire. Lu seulement par l'exercice du Planspiel
//  (host/uebungPanne1222.js, clé planspiel:uebung_panne_1222, chargé à la demande) : clé AUS, rien ne charge ce fichier.
//  PUR : `jetzt` est passé ; rien n'est réservé, envoyé ni enregistré.
// ============================================================
import { dossierOeffnen, varianteHinzufuegen, waehlen, uebergang, operationPlanen } from "../../dossier/entscheidung.js";
import { ausfuehren, menschAntwort } from "../../ausfuehrung/ausfuehren.js";
import { vorAnwendung } from "../../ausfuehrung/vorpruefung.js";
import { teilStand } from "../../ausfuehrung/wiederaufnahme.js";
export { menschAntwort, vorAnwendung, teilStand };

/** La porte d'école : une demande = une clé ; la même clé ne réserve qu'une fois ; une unité ne va qu'à une décision. `gesendet` compte les demandes du véhicule. */
export function schulTuer({ antwortWeg = false } = {}) {
  const reserviert = new Map(), halter = new Map(); let gesendet = 0;
  const hand = async ({ schluessel, ziel }) => {
    if (ziel.startsWith("fahrzeug:")) gesendet += 1;
    if (reserviert.has(schluessel)) return "ok";
    if (halter.has(ziel)) return "belegt";
    reserviert.set(schluessel, ziel); halter.set(ziel, schluessel);
    if (antwortWeg && ziel.startsWith("fahrzeug:")) throw new Error("Antwort verloren");
    return "ok";
  };
  return { hand, nachsehen: async (k) => (reserviert.has(k) ? "da" : "nicht_da"), stand: () => ({ gesendet, reserviert: [...reserviert.values()].filter((z) => z.startsWith("fahrzeug:")).length }) };
}

export const SCHUL_QUELLEN = Object.freeze({ wochenplan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" });
// les clés de l'exercice, pas celles de l'app : la porte est d'école, l'exercice se joue même si l'exécution réelle est éteinte
const SCHUL_KARTE = Object.freeze({ "concept:v2_ausfuehrung_1216": "an", "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an" });
const WAGEN = "res-fz-bedarf-zuordnen", FAHRT = "res-fg-analyse", ANREISE = "res-uk-nachfassen";

/** Une décision autorisée, prête à être exécutée : véhicule → trajet ; lit (un humain répond) → arrivée. */
export function schulEntscheidung(s, wer, jetzt) {
  let d = dossierOeffnen({ mandat: { objekt: `schicht:${s.id}`, verantwortlich: wer, ziel: "Schicht bereitstellen", geschuetzt: [], kostenGrenze: null }, ausgang: { stichtag: jetzt, versionen: {}, quellen: SCHUL_QUELLEN } });
  d = varianteHinzufuegen(d, { name: "Übung" });
  d = waehlen(d, { varianteId: d.varianten[0].id, autor: wer }).dossier;
  for (const p of ["autorisiert", "revalidierung", "in_ausfuehrung"]) d = uebergang(d, p, { zeit: jetzt }).dossier;
  const op = (schritt) => d.operationen.find((o) => o.schritt === schritt).id;
  d = operationPlanen(d, { schritt: "fahrzeug", modul: "fuhrpark", geste: WAGEN, art: "umkehrbar", ziel: `fahrzeug:${s.fahrzeug.id}` }).dossier;
  d = operationPlanen(d, { schritt: "fahrt", modul: "fahrgemeinschaft", geste: FAHRT, art: "vorbereitend", ziel: `fahrt:${s.id}`, abhaengig: [op("fahrzeug")] }).dossier;
  if (s.haus) {
    d = operationPlanen(d, { schritt: "bett", modul: "unterkunft", geste: "aufgabe", art: "zustimmungspflichtig", ziel: `haus:${s.haus.id}`, extern: true }).dossier;
    d = operationPlanen(d, { schritt: "anreise", modul: "unterkunft", geste: ANREISE, art: "umkehrbar", ziel: `anreise:${s.id}`, abhaengig: [op("bett")] }).dossier;
  }
  return d;
}
/** Un passage de la vraie exécution, devant la porte d'école. */
export const schulLauf = async (d, tuer, jetzt, pruefung = vorAnwendung(d, { quellen: SCHUL_QUELLEN })) => ({ pruefung, ...(await ausfuehren(d, { lage: { karte: SCHUL_KARTE, stufen: { res: 4 }, jetzt }, haende: { [WAGEN]: tuer.hand, [FAHRT]: tuer.hand, [ANREISE]: tuer.hand },
  nachsehen: tuer.nachsehen, pruefung, rechte: Object.fromEntries(d.operationen.map((o) => [o.id, true])) })) });
