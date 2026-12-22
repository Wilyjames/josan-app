// PLANSPIEL · PLAN 1222 · DINGE — la porte du morceau pour les autres fenêtres (aucun React ici).
//  · dingeLaden({ app, stand, profil }) → Promise<graph>      la même construction pour tous (gardée par lecture)
//  · dingeJetzt(app)                    → graph | null        le dernier graphe construit, sans attendre
//  · anleuchten(graph, id)              → { glieder, bedingungen, profile, ablaeufe, dinge, schichten }   « toucher allume »
//  · schichtZoom / projektZoom / abhaengigkeitenVon / geteiltSicht / kartenModell : les modèles des vues
//  · vorfaelleVon(graph, { jetzt })     → { liste, rot, orange, stunden }    un incident = une cause, comptée une fois ; chaque heure une fois
//  Identifiants : "schicht:<KW|Kasten|Tag>", "projekt:<id>", "baustelle:<nom>", "person:<id>", "fahrzeug:<id>", "unterkunft:<id>",
//  "material:<id>", "nachweis:<id>", "ln:<KW|Kasten|Tag>", "lv:<projet>|<nr>". Un id ne s'affiche jamais : lire ding.name.
export { dingeLaden } from "./laden.js";
export { dingeJetzt } from "./halten.js";
export { graphBauen, anleuchten, nachbarnVon, schichtenVon, dingId } from "./graph.js";
export { schichtZoom } from "./schicht.js";
export { projektZoom } from "./projekt.js";
export { abhaengigkeitenVon, geteiltSicht } from "./abhaengigkeiten.js";
export { kartenModell, artenLeiste, artListe, lichtMenge, lichtAmOrt } from "./karte.js";
export { vorfaelleVon } from "./vorfaelle.js";
export { ART, ZUSTAND, artVon, did } from "./_form.js";
