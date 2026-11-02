// ============================================================
//  LAUF 3 · 08.10.2026 — LE RECOURS DU MITARBEITER, QUI MANQUAIT DEPUIS LE
//  13.09 ET QUE RIEN NE DISAIT.
//
//  CE QUI A ETE MESURE. `deckung-plan.mjs` sur le Drehbuch v3 : 52 gestes du
//  profil mitarbeiter sortaient « frei » SANS AUCUN pas, donc sans recette,
//  donc sans verdict possible. La table `FREI_REZEPTE` de `spielen.mjs` les
//  laissait dehors avec un motif ecrit le 13.09 : « ses gestes ne designent
//  pas UN homme mais souvent les quinze ; il n'y a pas de profil Chrome
//  mitarbeiter, seulement m01 a m15 ».
//
//  LE MOTIF ETAIT JUSTE, LA CONCLUSION NE L'EST PLUS. L'homme se choisit
//  maintenant : `spielen.mjs` lit le MNN que le texte du geste nomme, et joue
//  sous SON compte ; quand le cahier ne nomme personne (il decrit ce que font
//  les quinze), c'est m01 — la meme convention que les neuf gestes composites
//  du 13.09, et elle est ECRITE la-bas, pas devinee ici. Ce fichier ne choisit
//  donc aucun homme : il lit ce que le joueur lui envoie.
//
//  Un verdict de lecture, et il le dit : voir _vt2609-l3-anker.mjs.
// ============================================================
import { recoursParAnker } from "./_vt2609-l3-anker.mjs";

export const probe = recoursParAnker({
  nom: "rz-frei-mitarbeiter",
  origine: "LAUF 3 · recours du profil mitarbeiter (concept §9 phase 0 point 5 ; le trou nomme par DECKUNG-PLAN-LAUF-3.json)",
  // Le Mitarbeiter lit sa journee le matin : Bestatigung, Check-in, Mappe.
  stunde: "07:00",
});
