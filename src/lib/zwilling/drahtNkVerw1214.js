// ============================================================
//  ZWILLING · AUTO-1214 (14.12.2026) — LES NICHTKONFORMITÄTEN OUVERTES D'AUTO-VERW, BRANCHÉES SUR LE NETZ (DOK, délégation de
//  la propriétaire : « le lien neuf vers l'Ablauf nichtkonformitaet est APPROUVÉ »).
//
//  LES FAITS (serveur) : public.verw_nk_offene_schritte (AUTO-VERW, migration 20261214180100) calcule les deux files du registre
//  des NK ; public.tagesbericht_netz_ereignisse_regel (redéfinie par 20261214120700) les rend dans le groupe « regel » — sous
//  netz:regel_server_1204 ET les clés autopilot:verw_1214 + zwilling:autopilot_1214 (sinon : rien), objet = l'id du dossier NK :
//   · regel:nk_frist_ueberschritten  une mesure vivante, non déclarée faite, dont la Frist est passée ;
//   · regel:nk_wirksamkeit_offen     toutes les mesures faites, l'efficacité pas encore vérifiée.
//  LES LIENS (DOK 14.12 : « le but est une RELANCE ») : R40 / R41 « meldet » l'étape #2 (Maßnahme umsetzen) / #3 (Wirksamkeit
//  prüfen) de l'Ablauf « nichtkonformitaet » QUI TOURNE pour ce dossier (netzLauf : un « melden » de règle seulement si l'Ablauf
//  tourne) ; S110 / S111 « startet » SEULEMENT quand aucun ne tourne (netzLauf `laeuft`), et jamais deux : les deux faits
//  s'excluent pour un même dossier (Frist dépassée = une mesure non faite ; Wirksamkeit = toutes faites). Des liens comme les
//  autres : le niveau (Leitung / Selbstständigkeit) décide ; décider, déclarer, vérifier, clore restent humains.
//  CLÉS : seul « an » allume (zwilling:autopilot_1214 ET autopilot:verw_1214) ; AUS : le catalogue d'hier, le MÊME objet.
//  PUR : ni React, ni I/O, ni horloge ; aucun nom ; aucune paie.
// ============================================================
export const NK_VERW_SCHALTER = Object.freeze(["zwilling:autopilot_1214", "autopilot:verw_1214"]);
export const NK_REGELN = Object.freeze(["nk_frist_ueberschritten", "nk_wirksamkeit_offen"]);

export const DRAHT_NK_VERW_1214 = Object.freeze([
  Object.freeze({ id: "R40", von: "regel:nk_frist_ueberschritten", nach: "nichtkonformitaet#2", wirkung: "meldet",
    wenn: "Relance : die Maßnahme ist überfällig — Schritt « Maßnahme umsetzen und melden » des laufenden Ablaufs (Schalter autopilot:verw_1214)" }),
  Object.freeze({ id: "R41", von: "regel:nk_wirksamkeit_offen", nach: "nichtkonformitaet#3", wirkung: "meldet",
    wenn: "Relance : Maßnahmen gemeldet, Wirksamkeit offen — Schritt « Wirksamkeit prüfen » des laufenden Ablaufs (Schalter autopilot:verw_1214)" }),
  Object.freeze({ id: "S110", von: "regel:nk_frist_ueberschritten", nach: "nichtkonformitaet", wirkung: "startet",
    wenn: "Eine Maßnahme zu einem Mangel ist überfällig und nicht als erledigt gemeldet (Schalter autopilot:verw_1214)" }),
  Object.freeze({ id: "S111", von: "regel:nk_wirksamkeit_offen", nach: "nichtkonformitaet", wirkung: "startet",
    wenn: "Alle Maßnahmen zu einem Mangel sind gemeldet, die Wirksamkeit ist noch nicht geprüft (Schalter autopilot:verw_1214)" }),
]);

/** true | false. `lesen` : la carte read_from (objet : seul "an" allume) OU un lecteur ((k) => schalterAn(k) === true). */
export function nkVerwSchalter(lesen) {
  try {
    if (typeof lesen === "function") return NK_VERW_SCHALTER.every((k) => lesen(k) === true);
    return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && NK_VERW_SCHALTER.every((k) => lesen[k] === "an");
  } catch { return false; }
}

/** Le catalogue `basis` plus, À LA FIN, les deux liens quand la clé est AN. AUS : `basis`, le même objet. Un id déjà présent
 *  n'est jamais ajouté une seconde fois. */
export function drahtKatalogNkVerw(basis, an = false) {
  if (an !== true || !Array.isArray(basis)) return basis;
  const da = new Set(basis.map((d) => d && d.id));
  const dazu = DRAHT_NK_VERW_1214.filter((d) => !da.has(d.id));
  return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
}

/** Le lien d'id `id` si la clé est AN, sinon undefined (textes de l'écran des propositions). */
export function nkVerwDraht(id, an = false) {
  return an === true ? DRAHT_NK_VERW_1214.find((d) => d.id === id) : undefined;
}
