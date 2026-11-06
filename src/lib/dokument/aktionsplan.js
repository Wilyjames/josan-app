// ============================================================
//  K3 · 01.10.2026 : AGIR SUR ACCORD HUMAIN.
//  (Concept Datencenter v3 §10 « Agir sur accord humain » ; mission K3,
//  livrable ⑤ ; décision 55 : « aucune chaîne ne se déclenche sur un seul
//  oui ».)
//
//  UN PLAN EST UNE LISTE DE GESTES PROPOSÉS, JAMAIS EXÉCUTÉS ICI. Chaque étape
//  nomme SA porte (une porte existante de la maison, rien d'autre), ce qu'elle
//  relira avant d'agir (`vorbedingung`), si elle se défait et par quelle porte
//  de retour (`rueckweg`). L'exécution (`modules/datencenter/planAusfuehrung.js`)
//  demande un OUI PAR ÉTAPE : un plan accepté d'un clic serait la chaîne qu'on
//  déclenche par erreur, et les actes touchent des personnes et des plannings.
//
//  AUCUN ENVOI EXTERNE ET AUCUNE SIGNATURE NE DÉCOULENT D'UN PLAN. La liste des
//  portes permises est FERMÉE (`ERLAUBTE_TORE`) : rattacher, confirmer une
//  proposition, clore un rattachement avec motif, réclamer une pièce à son
//  porteur (une cloche interne, `unterlageAnfordern`), recalculer. Une étape
//  hors de cette liste est refusée par son nom.
//
//  LA DERNIÈRE ÉTAPE EST TOUJOURS LE RECALCUL : une tâche acceptée ne vaut pas
//  résolution tant que la couverture (ou la veille) recalculée ne le dit pas.
//
//  UN REPORT NE REVIENT QU'À SA DATE OU SUR UN FAIT NOUVEAU (`wiedervorlage`).
//
//  Pur : aucune I/O.
// ============================================================

export const TOR = Object.freeze({
  ZEIGER_SETZEN: "zeigerSetzen",
  VORSCHLAG_BESTAETIGEN: "vorschlagBestaetigen",
  ZEIGER_SCHLIESSEN: "zeigerSchliessen",
  UNTERLAGE_ANFORDERN: "unterlageAnfordern",
  NEU_BERECHNEN: "neuBerechnen",
});
export const ERLAUBTE_TORE = Object.freeze(Object.values(TOR));

/** Les portes de retour, nommées : une étape sans retour le dit (`null`). */
const RUECKWEG = Object.freeze({
  zeigerSetzen: "zeigerSchliessen",
  vorschlagBestaetigen: "zeigerSchliessen",
  zeigerSchliessen: "zeigerWiederOeffnen",
  unterlageAnfordern: null,          // une cloche partie ne se rappelle pas ; elle se retire par son émetteur
  neuBerechnen: null,                // ne change rien : rien à défaire
});

const txt = (v) => String(v == null ? "" : v).trim();

const schritt = (planId, n, tor, args, text, vorbedingung) => Object.freeze({
  id: `${planId}#${n}`, tor, args, text, vorbedingung,
  umkehrbar: RUECKWEG[tor] != null, rueckweg: RUECKWEG[tor],
  erlaubt: ERLAUBTE_TORE.includes(tor),
});

const plan = (id, anlass, schritte) => Object.freeze({ id, anlass, schritte: Object.freeze(schritte) });

/** Le plan pour une PROPOSITION de rattachement : la confirmer, recalculer. */
export function planFuerVorschlag(zeiger) {
  if (!zeiger || !txt(zeiger.id)) return null;
  const id = `vorschlag:${zeiger.id}`;
  return plan(id, { art: "vorschlag", zeigerId: zeiger.id }, [
    schritt(id, 1, TOR.VORSCHLAG_BESTAETIGEN, { id: zeiger.id }, "Vorgeschlagenen Zeiger bestätigen",
      "Der Zeiger ist noch offen und noch nicht bestätigt"),
    schritt(id, 2, TOR.NEU_BERECHNEN, {}, "Deckung neu berechnen", null),
  ]);
}

/** Le plan pour une couverture qui manque (un fait de la lage de K2) : une
 *  pièce échue se RÉCLAME à son porteur ; une pièce jamais déposée n'a pas de
 *  pièce à réclamer, et le plan se limite à dire qui peut la fournir. */
export function planFuerFehlendeDeckung(fall) {
  if (!fall || !txt(fall.id)) return null;
  const id = `deckung:${fall.id}`;
  const beleg = Array.isArray(fall.belege) && fall.belege.length ? fall.belege[0] : null;
  const schritte = [];
  if (beleg && fall.ergebnis === "abgelaufen") {
    schritte.push(schritt(id, 1, TOR.UNTERLAGE_ANFORDERN, { wurzel: beleg },
      "Neues Dokument beim Träger anfordern", "Die Unterlage ist noch abgelaufen und es liegt kein neueres Exemplar vor"));
  }
  schritte.push(schritt(id, schritte.length + 1, TOR.NEU_BERECHNEN, {}, "Deckung neu berechnen", null));
  return plan(id, { art: "deckung", fallId: fall.id, ergebnis: fall.ergebnis, loesbarDurch: fall.autoritaet || null }, schritte);
}

/** Le plan pour une anomalie de la veille. Clore un Zeiger exige un MOTIF,
 *  que l'humain écrit : le plan ne l'invente pas (`args.grund: null`). */
export function planFuerAuffaelligkeit(a, { vorschlaege = [] } = {}) {
  if (!a || !txt(a.id)) return null;
  const id = `auffaelligkeit:${a.id}`;
  const schritte = [];
  if (a.art === "ohne_zeiger") {
    const v = (Array.isArray(vorschlaege) ? vorschlaege : []).filter((z) => z && (a.wurzeln || []).includes(z.wurzel) && !z.geschlossenAm && !z.bestaetigt);
    v.forEach((z) => schritte.push(schritt(id, schritte.length + 1, TOR.VORSCHLAG_BESTAETIGEN, { id: z.id },
      "Vorgeschlagenen Zeiger bestätigen", "Der Zeiger ist noch offen und noch nicht bestätigt")));
  }
  if (a.art === "zeiger_ohne_ziel" && a.werte && a.werte.ziel) {
    schritte.push(schritt(id, 1, TOR.ZEIGER_SCHLIESSEN, { wurzel: a.wurzeln[0], ziel: a.werte.ziel, grund: null },
      "Zeiger mit Grund schließen", "Der Zeiger ist noch offen und sein Ziel ist noch unbekannt"));
  }
  schritte.push(schritt(id, schritte.length + 1, TOR.NEU_BERECHNEN, {}, "Prüfung neu berechnen", null));
  return plan(id, { art: "auffaelligkeit", auffaelligkeitId: a.id, art2: a.art }, schritte);
}

/** Le plan pour RATTACHER une pièce à une cible CHOISIE PAR L'HUMAIN. La cible
 *  et le sens arrivent de l'appelant (un sélecteur où rien n'est pré-choisi) ;
 *  sans l'un des deux, il n'y a pas de plan : le code ne devine jamais une
 *  cible. `zielText` n'est que le nom lisible pour la question posée. */
export function planFuerZuordnung({ wurzel, name = "", ziel, rolle, zielText = "" } = {}) {
  if (!txt(wurzel) || !ziel || !txt(ziel.art) || !txt(ziel.id) || !txt(rolle)) return null;
  const id = `zuordnung:${txt(wurzel)}>${txt(ziel.art)}:${txt(ziel.id)}>${txt(rolle)}`;
  const bis = `${txt(name) || txt(wurzel)} → ${txt(zielText) || txt(ziel.id)} (${txt(ziel.art)} · ${txt(rolle)})`;
  return plan(id, { art: "zuordnung", wurzel: txt(wurzel), ziel: { art: txt(ziel.art), id: txt(ziel.id) }, rolle: txt(rolle) }, [
    schritt(id, 1, TOR.ZEIGER_SETZEN, { wurzel: txt(wurzel), ziel: { art: txt(ziel.art), id: txt(ziel.id) }, rolle: txt(rolle) },
      `Zuordnung setzen: ${bis}`, "Das Dokument steht im Register und ist nicht gelöscht"),
    schritt(id, 2, TOR.NEU_BERECHNEN, {}, "Deckung neu berechnen", null),
  ]);
}

/** UN REPORT REVIENT À SA DATE, OU SUR UN FAIT NOUVEAU. `fakt` est
 *  l'empreinte du fait au moment du report ; `faktJetzt` celle d'aujourd'hui. */
export function wiedervorlage({ bis = null, fakt = null } = {}, { heute = null, faktJetzt = null } = {}) {
  if (txt(bis) && txt(heute) && txt(heute).slice(0, 10) >= txt(bis).slice(0, 10)) return { zurueck: true, grund: "datum" };
  if (txt(fakt) && txt(faktJetzt) && fakt !== faktJetzt) return { zurueck: true, grund: "neuer_fakt" };
  return { zurueck: false, grund: null };
}
