// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LE CROCHET DU REGISTRE DES
//  NICHTKONFORMITÄTEN POUR LE MENU.
//
//  La même requête que les deux cockpits (`NK_QK`, le cache de react-query la
//  partage), et le même calcul (`nichtkonformitaeten.js#nkQuellen`, qui est
//  `nkOffeneSchritte` sous les deux clés de la file). `undefined` pour chaque
//  clé tant que la lecture n'a pas répondu : la file écrit « nicht gemessen ».
//
//  POURQUOI UN FICHIER À PART. `nichtkonformitaeten.js` est le magasin et ses
//  portes, lu par des bancs en Node ; il ne prend pas React. Ce crochet est
//  la seule pièce qui en a besoin.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { nkListeGelesen } from "./nkGelesen1226.js"; import { NK_QK, nkQuellen, nkSichtbarFuer } from "./nichtkonformitaeten.js";
import { verlaufAkteur } from "../verlauf.js";
import { schreibRechteAktuell } from "../roles.js";

// Audit 10.11.2026 (écrans M5) : la pastille « Qualitätsmanagement » disait 2 quand le registre disait 0 — le compte
// lisait le registre ENTIER, l'écran (NkRegister) ce que le profil voit (`nkSichtbarFuer`). Le compte passe désormais
// par le MÊME filtre, avec le profil et la personne de la session (les mêmes que l'écran reçoit), et les droits réglés.
// Liste pas encore lue : `undefined` reste `undefined` (« nicht gemessen »), jamais une liste vide.
export function nkSichtbareQuellen(daten, { drole = "", person = null, schreibRechte = null, jetzt = null } = {}) {
  if (!Array.isArray(daten)) return nkQuellen(daten, { jetzt });
  return nkQuellen(nkSichtbarFuer(daten, { drole, person, schreibRechte }), { jetzt });
}

export function useNkQuellen() {
  const q = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const a = verlaufAkteur() || {};
  const drole = a.drole || "", person = a.name || null, rechte = schreibRechteAktuell();
  return useMemo(() => nkSichtbareQuellen(q.data, { drole, person, schreibRechte: rechte, jetzt: new Date().toISOString() }),
    [q.data, drole, person, rechte]);
}
