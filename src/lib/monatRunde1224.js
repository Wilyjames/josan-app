import { createElement, useEffect, useState } from "react";
import { aufMonatGelesen, behauptetZu, monatAusSatz, monatRunde } from "./monatUngelesen1224.js";
import { MonatUngelesenHinweis } from "../components/MonatUngelesenHinweis.jsx";

/** Un compteur qui avance quand le Monatsabschluss est de nouveau lu : à mettre dans les dépendances d'un effet qui a retenu « zu ». */
export function useMonatRunde() {
  const [n, setN] = useState(monatRunde);
  useEffect(() => aufMonatGelesen(() => setN(monatRunde())), []);
  return n;
}

/** Le toast de l'app : un refus « abgeschlossen » sur un mois pas lu devient la phrase vraie et son bouton ; tout le reste, tel quel. */
export const monatUngelesenToast = (msg, type) => (type !== "ok" && behauptetZu(msg) ? createElement(MonatUngelesenHinweis, { monat: monatAusSatz(msg) }) : msg);
