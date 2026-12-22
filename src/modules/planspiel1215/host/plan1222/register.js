// ============================================================
//  PLANSPIEL 1222 — LE REGISTRE des morceaux (contrat commun : docs/plan-1217/compte2/CONTRAT-PLAN-1222.md).
//  Chaque fenêtre a déjà SA ligne ici : elle remplit seulement son fichier <morceau>/teil.js, sans toucher ce registre
//  (aucun conflit de fusion). Un morceau vide (null) n'affiche rien.
//
//  teil.js exporte par défaut null, ou :
//  {
//    id: "dinge",
//    stand:  (app) => ({ … })            l'état commun, ou une partie (surtout stunde/ ; fusion au premier niveau)
//    modell: (k) => ({ punkte, linien }) modèle PUR ; les `linien` du point choisi sont tracées sur la ville (`punkte` : pas dessinés) :
//              punkte : [{ id, an, titel, text, zustand, stunden, ziel }]   an = où le poser : "g1".."g7", "bed.<key>", "prof.<key>",
//                        "soll" "summe" "regler" "stell" "stoerung" "voraus" "beobachter"
//                        zustand : "gut" | "achtung" | "rot" | "offen" | null (nicht gelesen) ; ziel : id ouvert au clic
//              linien : [{ von, nach, text, art, gestrichelt }]             von / nach : les mêmes ids que `an`
//    stadt (ou montieren):  (app) => { … }              se brancher dans la ville d'aujourd'hui (stadt.js) : panneaux, fiches, pastilles ; idempotent
//    plaetze: { <place>: ComposantReact }  reçoit { k } ; React.lazy permis (Suspense et garde d'erreur posés par bild/Plaetze.jsx).
//              La ville d'aujourd'hui reste ; chaque place est un panneau qui existe déjà, ou le bas de page :
//              fiche        en tête de « Was ist das? », le contenu d'hier reste dessous (k.wahl = le bâtiment ouvert)
//              kopf, unter_kette   sous la ville, tant qu'aucun projet, profil ou Schicht n'est choisi (kopf : toujours)
//              projekt · profil · schicht   sous la ville, après k.zoomen("projekt", id) ; la ville allume les liens
//              abhaengigkeiten     sous la ville, derrière le bouton « Abhängigkeiten zeigen »
//              unten        tout en bas de page
//  }
//  k (le contexte, le même pour tous) :
//    { app, profil, stand, gelesen, zoom: { stufe, id }, wahl, sicht: "netz" | "abhaengigkeiten", schmal,
//      waehlen(id | null), zoomen(stufe, id), sichtSetzen(sicht), oeffnen(id, reiter), innen(id), frage(name), neu() }
// ============================================================
import stunde from "./stunde/teil.js";
import dinge from "./dinge/teil.js";
import ablaeufe from "./ablaeufe/teil.js";
import motor from "./motor/teil.js";
import profile from "./profile/teil.js";
import simkern from "./simkern/teil.js";
import hand from "./hand/teil.js";
import design from "./design/teil.js";
import wenn from "./wenn/teil.js";
import fragen from "./fragen/teil.js";

export const TEILE = Object.freeze([stunde, dinge, ablaeufe, motor, profile, simkern, hand, design, wenn, fragen].filter(Boolean));

/** Les composants inscrits pour une place, dans l'ordre du registre. */
export const teileFuer = (platz, teile = TEILE) => teile.filter((t) => t.plaetze && t.plaetze[platz]).map((t) => ({ id: t.id, Teil: t.plaetze[platz] }));

/** Points et lignes de tous les morceaux ; un morceau en erreur est ignoré (jamais une page blanche). */
export function modelleSammeln(k, teile = TEILE) {
  const aus = { punkte: [], linien: [] };
  for (const t of teile) {
    if (typeof t.modell !== "function") continue;
    try {
      const m = t.modell(k) || {};
      for (const art of ["punkte", "linien"]) if (Array.isArray(m[art])) aus[art].push(...m[art].map((x) => ({ ...x, teil: t.id })));
    } catch (e) { console.error(e); }
  }
  return aus;
}

/** Le dernier état rendu, par app et par liste de morceaux : la carte le demande pour CHAQUE étiquette. */
const ZULETZT = new WeakMap();
const gleich = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => Object.hasOwn(b, x) && Object.is(a[x], b[x])); };
/** L'état commun : la fusion des `stand(app)` ; null tant que personne n'a rien rendu. Rien n'a changé : LE MÊME objet (les mémoires d'après comparent la référence). */
export function standSammeln(app, teile = TEILE) {
  let stand = null;
  for (const t of teile) {
    if (typeof t.stand !== "function") continue;
    try { const s = t.stand(app); if (s && typeof s === "object") stand = { ...(stand || {}), ...s }; } catch (e) { console.error(e); }
  }
  if (!stand || !app || typeof app !== "object") return stand;
  let je = ZULETZT.get(app); if (!je) ZULETZT.set(app, je = new WeakMap());
  const alt = je.get(teile); if (alt && gleich(alt, stand)) return alt;
  je.set(teile, stand);
  return stand;
}
