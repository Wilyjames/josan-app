// C2-PS-INNEN-W3 · 22.12.2026 — GESCHÄFTSFÜHRUNG : « Was wartet auf meine Entscheidung? » (CONTRAT-INNEN-1222). PUR.
// Placement : l'ordre dans lequel décider. Les objets sont ceux des domaines (mêmes ids, mêmes gestes) ; seuls ceux qui demandent une main montent ici.
import { txt, liste, istObj, kontext, modellBauen } from "./_w3.js";
import { modell as antraege } from "./antraege.js";
import { modell as finanzen } from "./finanzen.js";
import { modell as qm } from "./qm.js";
import { modell as signale } from "./signale.js";
import { nachtragObjekt } from "./projektmanager.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "signal", name: "Signale", raum: { name: "Vorzimmer", moebel: "pult" } },
  { id: "geld", name: "Geld", raum: { name: "Finanzraum", moebel: "tresor" } },
  { id: "qualitaet", name: "Qualität", raum: { name: "Qualitätsraum", moebel: "tafel" } },
  { id: "entscheidung", name: "Entscheidung", raum: { name: "Chefbüro", moebel: "schreibtisch" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Einsatzleitung", domaene: "profil/einsatzleiter" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/rechnung|zahlung|defizit|finanz|kosten|erl[öo]s|nachtrag|rentab|statistik/i, "geld"], [/qualit|abweichung|nichtkonform|audit|einweis|schulung|unfall|\bqm\b|^qm/i, "qualitaet"], [/signal|meldung|nachricht|austausch|schirm/i, "signal"], [/./, "entscheidung"]]);
export function modell(ein = {}) {
  // les pièces reçues (H.4) et les notes sont dans leurs bâtiments, pas dans le Chefbüro : la source n'est ni lue ni dite « nicht gelesen » ici
  const k = kontext(ein), hier = { ...ein, gelesen: { ...(istObj(ein.gelesen) ? ein.gelesen : {}), belege: { zeilen: [] }, noten: { personen: [], faelle: [], offen: [] } } }, an = (m, stufe, nimm) => ({ objekte: m.objekte.filter(nimm).map((o) => ({ ...o, stufe })), nichtGelesen: m.nichtGelesen });
  const N = k.lies("nachtraege");
  const teile = [
    an(antraege(hier), "entscheidung", (o) => o.stufe === "pruefung" || o.stufe === "gestellt"),
    an(finanzen(hier), "geld", (o) => o.stufe === "defizit" || o.stufe === "ueberfaellig" || o.stufe === "ohne_rechnung" || (o.stufe === "vertrag" && o.zustand === "blockiert")),
    an(qm(hier), "qualitaet", (o) => o.zustand === "blockiert" || o.stufe === "wirksamkeit"),
    an(signale(ein), "signal", (o) => o.stufe === "ueberfaellig" || o.stufe === "heute"),
  ];
  const nachtraege = liste(N).filter((n) => txt(n.id) && n.status === "eingereicht").map((n) => ({ ...nachtragObjekt(k, n), stufe: "entscheidung" }));
  for (const t of teile) for (const w of t.nichtGelesen) k.fehlt(w);
  return modellBauen(k, { frage: "Was wartet auf meine Entscheidung?", stufen: STUFEN, leer: "chefin", ausgang: AUSGANG, orte: INHALT_ORT, objekte: [...nachtraege, ...teile.flatMap((t) => t.objekte)] });
}
