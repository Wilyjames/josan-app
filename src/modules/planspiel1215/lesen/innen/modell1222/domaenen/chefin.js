// C2-PS-INNEN-W3 · 22.12.2026 — GESCHÄFTSFÜHRUNG : « Was wartet auf meine Entscheidung? » (CONTRAT-INNEN-1222). PUR.
// Placement : l'ordre dans lequel décider. Les objets sont ceux des domaines (mêmes ids, mêmes gestes) ; seuls ceux qui demandent une main montent ici.
import { txt, liste, kontext, modellBauen } from "./_w3.js";
import { modell as antraege } from "./antraege.js";
import { modell as finanzen } from "./finanzen.js";
import { modell as qm } from "./qm.js";
import { modell as signale } from "./signale.js";
import { nachtragObjekt } from "./projektmanager.js";

export const STUFEN = Object.freeze([
  { id: "entscheidung", name: "Entscheidung" }, { id: "geld", name: "Geld" }, { id: "qualitaet", name: "Qualität" }, { id: "signal", name: "Signale" },
]);
export function modell(ein = {}) {
  const k = kontext(ein), an = (m, stufe, nimm) => ({ objekte: m.objekte.filter(nimm).map((o) => ({ ...o, stufe })), nichtGelesen: m.nichtGelesen });
  const N = k.lies("nachtraege");
  const teile = [
    an(antraege(ein), "entscheidung", (o) => o.stufe === "pruefung" || o.stufe === "gestellt"),
    an(finanzen(ein), "geld", (o) => o.stufe === "defizit" || o.stufe === "ueberfaellig" || o.stufe === "ohne_rechnung"),
    an(qm(ein), "qualitaet", (o) => o.zustand === "blockiert" || o.stufe === "wirksamkeit"),
    an(signale(ein), "signal", (o) => o.stufe === "ueberfaellig" || o.stufe === "heute"),
  ];
  const nachtraege = liste(N).filter((n) => txt(n.id) && n.status === "eingereicht").map((n) => ({ ...nachtragObjekt(k, n), stufe: "entscheidung" }));
  for (const t of teile) for (const w of t.nichtGelesen) k.fehlt(w);
  return modellBauen(k, { frage: "Was wartet auf meine Entscheidung?", art: "zustand", stufen: STUFEN, objekte: [...nachtraege, ...teile.flatMap((t) => t.objekte)] });
}
