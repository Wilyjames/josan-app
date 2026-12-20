// ============================================================
//  V2 · L7 AUTONOMIE · empfaenger1220.js (compte 3, 20.12.2026) — LE DESTINATAIRE RÉEL ET SON REMPLAÇANT, AVANT L'EXÉCUTION.
//  Concept V2 §14.5 (l. 1059, RESTE-CONCEPT-1220 ref 14-34), famille Terrain : « Le destinataire réel et son éventuel
//  remplacement sont à contrôler. » Clé concept:v2_empfaenger_pruefung_1220 (AUS) — lue par les appelants (ausfuehrung/tore.js,
//  autonomie/zulaessigkeit.js) sur la carte qu'ils reçoivent déjà ; clé AUS : ils ne nous appellent pas, rien ne change.
//  Le contrôle n'AJOUTE qu'un blocage : il ne débloque jamais rien. Il porte sur les gestes du terrain (domaine ou module
//  « terrain ») et sur toute opération qui déclare un champ `empfaenger`.
//  Entrée (ce que les lecteurs ont DÉJÀ lu, jamais lu ici) :
//    empfaenger : { gelesen: true, abwesend: true|false, vertretung?: { gelesen: true, keine?: true, abwesend?: true|false } }
//  Sans destinataire lisible : « Empfänger nicht gelesen ». Absent : seulement « Abwesend », jamais un motif. Aucun nom, aucun
//  identifiant dans le texte. PUR : aucun import, aucune horloge, aucun accès réseau.
// ============================================================

export const EMPFAENGER_SCHLUESSEL = "concept:v2_empfaenger_pruefung_1220";
export const EMPFAENGER_TEXT = Object.freeze({
  nichtGelesen: "Empfänger nicht gelesen",
  vertretungNichtGelesen: "Empfänger: Abwesend · Vertretung nicht gelesen",
  keineVertretung: "Empfänger: Abwesend · keine Vertretung",
  vertretungAbwesend: "Empfänger: Abwesend · Vertretung: Abwesend",
  vertretung: "Empfänger: Abwesend · die Vertretung erhält den Schritt",
  anwesend: "Empfänger gelesen",
});

/** La clé, lue sur une carte DÉJÀ lue ({ clé: "an" }) ; seul « an » allume. */
export function empfaengerPruefungAn(karte) {
  return !!karte && typeof karte === "object" && karte[EMPFAENGER_SCHLUESSEL] === "an";
}

/** Le contrôle s'applique-t-il ? Terrain (domaine ou module), ou un champ `empfaenger` déclaré par l'opération. */
export function empfaengerNoetig({ domaene = null, modul = null, op = null } = {}) {
  const t = (v) => (v == null ? "" : String(v)).trim();
  return t(domaene) === "terrain" || t(modul) === "terrain" || (!!op && typeof op === "object" && Object.prototype.hasOwnProperty.call(op, "empfaenger"));
}

/**
 * Le contrôle. → { ok: true, an: "empfaenger"|"vertretung", text } | { ok: false, code, text }
 * Toute forme incomplète est lue comme « nicht gelesen » : jamais de déblocage par défaut.
 */
export function empfaengerPruefen(empfaenger) {
  const e = empfaenger && typeof empfaenger === "object" ? empfaenger : null;
  if (!e || e.gelesen !== true || typeof e.abwesend !== "boolean") return { ok: false, code: "empfaenger_nicht_gelesen", text: EMPFAENGER_TEXT.nichtGelesen };
  if (e.abwesend === false) return { ok: true, an: "empfaenger", text: EMPFAENGER_TEXT.anwesend };
  const v = e.vertretung && typeof e.vertretung === "object" ? e.vertretung : null;
  if (!v || v.gelesen !== true) return { ok: false, code: "vertretung_nicht_gelesen", text: EMPFAENGER_TEXT.vertretungNichtGelesen };
  if (v.keine === true) return { ok: false, code: "keine_vertretung", text: EMPFAENGER_TEXT.keineVertretung };
  if (typeof v.abwesend !== "boolean") return { ok: false, code: "vertretung_nicht_gelesen", text: EMPFAENGER_TEXT.vertretungNichtGelesen };
  if (v.abwesend === true) return { ok: false, code: "vertretung_abwesend", text: EMPFAENGER_TEXT.vertretungAbwesend };
  return { ok: true, an: "vertretung", text: EMPFAENGER_TEXT.vertretung };
}
