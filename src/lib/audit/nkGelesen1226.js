// K7 · 26.12.2026 — DAS REGISTER DER ABWEICHUNGEN, ODER EIN FEHLER, NIE EINE ERFUNDENE LEERE LISTE.
//  Gemessen : `liste()` macht aus einer gefallenen Lesung (sGet → null) eine leere Liste ; Wily sagte dann « Es ist keine Abweichung offen », während eine offen war.
//  Leer UND nicht gelesen → hier wird geworfen : react-query versucht es wieder, und bis dahin heißt es « nicht gelesen ».
import { nichtkonformitaetenRepository, NK_KEY } from "./nichtkonformitaeten.js"; import { frischGelesen } from "../storage.js"; import { leseFehlerFuer } from "../leseFehler.js";
export async function nkListeGelesen({ liste = () => nichtkonformitaetenRepository.liste(), gelesen = () => frischGelesen(NK_KEY) && !leseFehlerFuer(NK_KEY) } = {}) {
  const l = await liste(); if ((!Array.isArray(l) || !l.length) && !gelesen()) throw new Error("Abweichungen nicht gelesen"); return l;
}
