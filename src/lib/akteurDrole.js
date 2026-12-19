// ============================================================
//  19.12.2026 · TERRAIN O1 (fix:lesen_ohne_schreiben_1219) — LE PROFIL DE
//  L'ACTEUR, POUR UNE SENTINELLE QUI N'A PAS DE PROPRIÉTÉ `drole`.
//  Même source que les portes de droit des repositories : `verlaufAkteur()`
//  (posé par App.jsx à la connexion). Un acteur pas encore connu rend "" :
//  la porte attend (`aufAkteur`) au lieu de juger un profil vide pour toujours.
//  Lecture seule : aucune écriture, aucun réseau.
// ============================================================
import { useEffect, useState } from "react";
import { verlaufAkteur, aufAkteur } from "./verlauf.js";

const droleVon = (a) => String((a && a.drole) || "");

export function useAkteurDrole() {
  const [drole, setDrole] = useState(() => droleVon(verlaufAkteur()));
  useEffect(() => aufAkteur(() => setDrole(droleVon(verlaufAkteur()))), []);
  return drole;
}
