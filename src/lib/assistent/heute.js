// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — L'ONGLET « HEUTE » DE L'ASSISTANT.
//  (Concept Assistent V4 §5 : le briefing du matin par profil et le compte
//   rendu du soir ; concept V5 SMART V2 §7.2 règle 6 et clause 384 réponse 3 :
//   les ordres permanents, « avec un oui à chaque fois ».)
//
//  `morgen.js`, `abend.js` et `dauerauftraege.js` étaient écrits et testés,
//  et lus par leurs seuls bancs. Ce fichier les RASSEMBLE pour l'écran, sans
//  rien recalculer :
//   · le matin : `morgenLage(profil, welt)`, la file unique rangée par poste ;
//   · le soir : `abendBericht(auftraege, tag)`, où « ce qui attend demain » se
//     lit dans le Kompass du profil (les tâches dont l'échéance tombe demain),
//     la seule source datée que l'écran tient ; sans file, le soir le dit ;
//   · les ordres permanents : `dauerauftraegeLage`, ce qui est dû à cette
//     heure, et rien ne s'exécute ici.
//
//  TROIS ÉTATS PARTOUT : `null` = non lu, et l'écran écrit « nicht gemessen ».
// ============================================================
import { morgenLage } from "./morgen.js";
import { abendBericht, abendSaetze } from "./abend.js";
import { dauerauftraegeLage } from "./dauerauftraege.js";
import { kompassFuerProfil } from "../kompass.js";

/** Le « tag » que le soir attend, tiré du Kompass : `{ gemessen, geplant, offen }`. */
export function abendTagAusKompass(profil, welt, { jetzt = null, aufschuebe = null } = {}) {
  if (!welt || typeof welt !== "object") return null;
  const k = kompassFuerProfil(String(profil || ""), welt, { jetzt, aufschuebe });
  if (!k || !k.gelesen) return null;
  return {
    gemessen: true,
    geplant: [],
    offen: k.aufgaben.map((a) => ({ ...a, frist: a.frist || a.tag || null })),
  };
}

/**
 *  @param p.profil        le profil
 *  @param p.welt          le monde de la file (celui de la coque), ou `null`
 *  @param p.auftraege     la liste des travaux de l'appareil, ou `null`
 *  @param p.dauerauftraege les ordres permanents de l'appareil, ou `null`
 *  @param p.jetzt / p.aufschuebe
 *  @returns `{ morgen, abend: { bericht, saetze }, dauer }`
 */
export function heuteLage({ profil, welt = null, auftraege = null, dauerauftraege = null,
  jetzt = null, aufschuebe = null } = {}) {
  const zeit = jetzt || new Date().toISOString();
  const morgen = welt ? morgenLage(profil, welt) : null;
  const tag = abendTagAusKompass(profil, welt, { jetzt: zeit, aufschuebe });
  const bericht = abendBericht(auftraege, tag, { jetzt: zeit });
  return {
    morgen,
    abend: { bericht, saetze: abendSaetze(bericht) },
    dauer: dauerauftraegeLage(dauerauftraege, { jetzt: zeit }),
  };
}

/** Les jours d'un rythme, dans l'ordre de la maison (0 = lundi). */
export const WOCHENTAGE = Object.freeze(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);

/** Le rythme d'un ordre permanent, en mots (clés de traduction et heure). */
export function rhythmusWorte(r) {
  if (!r || typeof r !== "object") return null;
  if (r.taeglich) return { tag: "Täglich", uhrzeit: r.uhrzeit || "" };
  //  BUGS-947/S037-3 — UN JOUR ABSENT DEVENAIT LUNDI. `Number(null)` et
  //  `Number("")` valent ZÉRO, et zéro est le lundi de la maison : un rythme
  //  sans jour s'affichait « Montag », un jour que personne n'avait choisi. Un
  //  jour qu'on n'a pas vaut `null` — l'écran dira qu'il manque.
  if (r.wochentag == null || r.wochentag === "") return null;
  const t = WOCHENTAGE[Number(r.wochentag)];
  return t ? { tag: t, uhrzeit: r.uhrzeit || "" } : null;
}
