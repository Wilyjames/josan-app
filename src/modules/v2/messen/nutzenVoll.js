// ============================================================
//  V2 · MESSEN · nutzenVoll.js — le tableau §18.6 COMPLET : gedaechtnis/nutzen.js (4 indicateurs lus par la mémoire,
//  NON modifié) + les six calculs de ./indikatoren.js. Un indicateur dont le fait n'est pas fourni (undefined) garde
//  exactement la sortie de nutzenMessen : sans faits nouveaux, nutzenVoll(e) ≡ nutzenMessen(e) (banc).
//  PUR. Appelé seulement derrière v2MessenAn() (clé concept:v2_messen_1219, AUS).
// ============================================================
import { nutzenMessen } from "../gedaechtnis/nutzen.js";
import { falschBereit, nichtErbrachteStd, reaktionszeit, vorlauf, planstabilitaet, entscheidungsaufwand } from "./indikatoren.js";

const RECHNER = Object.freeze({
  falsch_bereit: ["zusagen", falschBereit],
  nicht_erbrachte_std: ["schichten", nichtErbrachteStd],
  reaktionszeit: ["reaktionsFaelle", reaktionszeit],
  vorlauf: ["vorlaufFaelle", vorlauf],
  planstabilitaet: ["einsaetze", planstabilitaet],
  entscheidungsaufwand: ["uebungen", entscheidungsaufwand],
});

export function nutzenVoll(eingaben = {}) {
  const basis = nutzenMessen(eingaben);
  const indikatoren = basis.indikatoren.map((i) => {
    const r = RECHNER[i.key];
    if (!r || eingaben[r[0]] === undefined) return i;
    const m = r[1](eingaben[r[0]]);
    return { ...i, stand: m.stand, wert: m.wert, fehlt: m.fehlt, text: m.text, ...(m.signal !== undefined ? { signal: m.signal } : {}) };
  });
  const gemessen = indikatoren.filter((i) => i.stand !== "nicht gemessen").length;
  return { ...basis, indikatoren, zusammenfassung: `${gemessen} von ${indikatoren.length} Indikatoren mit Messung · Rest „nicht gemessen“` };
}
