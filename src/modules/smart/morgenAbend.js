// ============================================================
//  SMART · CH11 (PLAN-SMART-1112, fenêtre M2-F1) — LE MATIN ET LE SOIR DANS
//  LA LAGE DE CHAQUE PROFIL DE BUREAU. (Concept V5 §4.3 : « lire le matin…
//  rendre compte le soir » ; Wortlaut 268.)
//
//  AVANT : `morgen.js` et `abend.js` n'étaient lus que par l'onglet Heute de
//  l'assistant (HeuteReiter, AssistentFrage). La Lage du bureau ne disait pas
//  « par quoi commencer ».
//
//  APRÈS (interrupteur `smart.morgen_abend` sur « ein ») :
//   · « Heute zuerst » : la première lecture du matin de CE poste
//     (`MORGEN_JE_PROFIL`, mot pour mot) qui porte une tâche ouverte, avec sa
//     première tâche et son geste. Les tâches sont celles du Kompass déjà
//     jugé pour le profil (`lage.kompass` : droit, report, refus) — rien n'est
//     relu ni recalculé, on RANGE par les règles que `morgen.js` nomme.
//   · le soir (à partir de 16 h) : « Was heute erledigt ist, was offen
//     bleibt » — `abendBericht` + `abendSaetze`, sur le livre des ordres que
//     la Lage tient déjà et sur le Kompass (ce qui tombe demain).
//
//  TROIS ÉTATS. Kompass non lu → `gelesen: false` (« nicht gelesen », aucun
//  chiffre). Lu sans tâche ouverte → « Heute ist nichts zuerst zu tun ».
//  Une lecture dont toutes les règles se taisent n'est pas zéro : elle se
//  saute pour « zuerst » et se compte dans `stumm`.
//
//  AUS (par défaut) : `null`, la Lage d'aujourd'hui au caractère près.
// ============================================================
import { MORGEN_JE_PROFIL } from "../../lib/assistent/morgen.js";
import { abendBericht, abendSaetze } from "../../lib/assistent/abend.js";
import { smartSchalterAn, SMART_SCHALTER } from "./schalter.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** L'heure (locale) à partir de laquelle la Lage propose le compte rendu du soir. */
export const ABEND_AB_STUNDE = 16;

/** Les mots de l'écran (clés de traduction, aucun nombre dedans). */
export const MORGEN_ABEND_TEXT = Object.freeze({
  ZUERST: "Heute zuerst",
  NICHTS: "Heute ist nichts zuerst zu tun.",
  NICHT_GELESEN: "Die Warteschlange wurde nicht gelesen.",
  LAEDT: "Wird geladen …",   // Z4 23.12 : les cas de ce navigateur ne sont pas encore revenus du serveur (lageEhrlich.js)
  ABEND: "Was heute erledigt ist, was offen bleibt",
});

/**
 *  LE MATIN DU POSTE, rangé sur le Kompass déjà jugé.
 *  @returns `{ gelesen, zuerst, lesungen, stumm }` — `zuerst` = la première
 *  lecture qui porte une tâche (`{ wort, zahl, aufgabe }`), ou `null`.
 */
export function morgenAusKompass(profil, kompass) {
  const lesungen0 = MORGEN_JE_PROFIL[txt(profil)] || [];
  if (!kompass || !kompass.gelesen || !Array.isArray(kompass.aufgaben)) {
    return { gelesen: false, zuerst: null, lesungen: [], stumm: 0, ...(kompass && kompass.laedt ? { laedt: true } : {}) };
  }
  const stummRegeln = new Set((Array.isArray(kompass.stumm) ? kompass.stumm : []).map((s) => txt(s && s.regel)));
  const lesungen = lesungen0.map((l) => {
    const regeln = Array.isArray(l.liest) ? l.liest : [];
    if (!regeln.length) return { wort: l.wort, gemessen: false, zahl: null, aufgaben: [], fehlt: txt(l.fehlt) || null };
    const gemessen = regeln.some((r) => !stummRegeln.has(r));
    const aufgaben = kompass.aufgaben.filter((a) => a && regeln.includes(txt(a.regel)));
    return { wort: l.wort, gemessen, zahl: gemessen ? aufgaben.length : null, aufgaben, fehlt: null };
  });
  // Le poste n'a pas de lecture servie par la file, ou aucune ne porte de
  // tâche : « zuerst » vient alors de la tâche la plus haute du Kompass (il
  // les range déjà, du plus grave au moins grave).
  // A2 n° 63 : ce que ce profil voit sans le trancher n'est jamais « zuerst » ; il le retrouve dans « Deine Aufgaben ».
  const erste = lesungen.find((l) => l.gemessen && l.zahl > 0 && !l.aufgaben[0].nurSehen);
  const eigene = kompass.aufgaben.filter((a) => !(a && a.nurSehen));
  const zuerst = erste
    ? { wort: erste.wort, zahl: erste.zahl, aufgabe: erste.aufgaben[0] }
    : (eigene.length ? { wort: null, zahl: eigene.length, aufgabe: eigene[0] } : null);
  return { gelesen: true, zuerst, lesungen, stumm: lesungen.filter((l) => !l.gemessen).length };
}

/** Le « tag » que `abendBericht` attend, lu sur le Kompass de la Lage. */
function tagAusKompass(kompass) {
  if (!kompass || !kompass.gelesen || !Array.isArray(kompass.aufgaben)) return null;
  return { gemessen: true, geplant: [], offen: kompass.aufgaben.map((a) => ({ ...a, frist: a.frist || a.tag || null })) };
}

/**
 *  LE MATIN ET LE SOIR D'UNE LAGE.
 *  @param profil  le profil de bureau
 *  @param lage    ce que `lageFuer` a rendu
 *  @param opt     `{ jetzt }`
 *  @returns `null` (AUS) ou `{ morgen, abend }` — `abend` est `null` avant 16 h.
 */
export function lageMorgenAbend(profil, lage, { jetzt = null } = {}) {
  if (!smartSchalterAn(SMART_SCHALTER.MORGEN_ABEND)) return null;
  const l = lage && typeof lage === "object" ? lage : {};
  const k = l.kompass || null;
  const zeit = txt(jetzt) || new Date().toISOString();
  const morgen = morgenAusKompass(profil, k);
  const stunde = new Date(zeit).getHours();
  let abend = null;
  if (Number.isFinite(stunde) && stunde >= ABEND_AB_STUNDE) {
    const auftraege = l.auftraege && l.auftraege.gelesen ? l.auftraege.liste : null;
    const bericht = abendBericht(auftraege, tagAusKompass(k), { jetzt: zeit });
    abend = { bericht, saetze: abendSaetze(bericht) };
  }
  return { morgen, abend };
}
