// ressourcen:platz_1223 — la clé et la largeur (Platz1223.jsx). Lue UNE fois, au montage : tourner le téléphone ne remonte rien et ne perd aucune saisie.
import { useState } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";

export const PLATZ_SCHALTER = "ressourcen:platz_1223";
export function platzAn() {
  try { return schalterAn(PLATZ_SCHALTER) === true && typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width:40rem)").matches === true; } catch { return false; }
}
export const usePlatz = () => useState(platzAn)[0];
