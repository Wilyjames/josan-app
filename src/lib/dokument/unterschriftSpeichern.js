// ============================================================
//  R35 · 27.10.2026 — L1 (Staging, Écran-Tester) : « Unterschrift speichern »
//  NE DISAIT RIEN.
//
//  Le Mitarbeiter trace sa signature, touche « Unterschrift speichern » : ni
//  requête visible, ni toast, ni refus, le compteur reste 0/2. Le refus de la
//  porte existait ; il s'écrivait en tête du panneau (`dokument.refus`), à
//  plusieurs écrans au-dessus du pad. Au téléphone, personne ne le voyait.
//
//  La règle : une signature NON enregistrée ne se tait jamais. Ce module dit,
//  pour l'écran (DokumentAnsicht), ce qui est arrivé et la phrase à montrer
//  SOUS le pad — avec, pour une fiche encore à libérer, QUI la libère.
//  PUR, hors l'appel du fil que l'hôte passe.
// ============================================================

export const UNTERSCHRIFT_NICHT_HIER =
  "Auf diesem Gerät kann hier nicht unterschrieben werden — die Unterschrift wurde nicht gespeichert.";
export const UNTERSCHRIFT_OHNE_ANTWORT =
  "Die Unterschrift wurde nicht gespeichert: keine Antwort. Der Strich bleibt — bitte erneut versuchen.";
export const FREIGABE_DURCH_LN = "Freigeben kann das LN-Management; danach lässt sich unterschreiben.";
// K1-BAU-SIGNATUR (31.10.2026, Diagnose #43 6549525164 ⑦) — DIE REGEL A-N2
// (20261031171600…:181-211, Schalter `schreib_zeile.dokumente` EIN) lehnt für
// ein MA-Konto jede Änderung an einer schon unterschriebenen bzw. versendeten
// Fiche ab, die nicht REIN eine Unterschrift hinzufügt. Weicht ein alter
// Unterschrift-Eintrag auf dem Gerät vom Server ab, kam nach zehn Versuchen
// « Kollision: … nichts wurde überschrieben » als Toast — laut, aber
// irreführend, und nicht unter dem Pad. Der Server nennt die Regel
// (`regel: "unterschrieben"`, zeilenListeTuer.js) : der Satz sagt, was ist.
export const UNTERSCHRIFT_REGEL_UNTERSCHRIEBEN =
  "Die Unterschrift wurde nicht gespeichert: Das Dokument ist schon unterschrieben oder versendet, "
  + "und eine vorhandene Unterschrift auf diesem Gerät weicht vom Server ab. "
  + "Bitte das Dokument neu laden und erneut unterschreiben.";

/** Die Ablehnung der Regel A-N2 (Konflikt `unterschrieben`) ? */
export function istRegelUnterschrieben(e) {
  return !!(e && e.kollision && e.zeilenKonflikt && e.zeilenKonflikt.regel === "unterschrieben");
}

/** La phrase d'un refus de signature : son motif, les champs ou personnes
 *  qu'il nomme, et qui libère quand c'est la libération qui manque.
 *  `t` traduit (tt), l'identité par défaut. */
export function unterschriftRefusText(n, t = (x) => x) {
  if (!n) return t(UNTERSCHRIFT_OHNE_ANTWORT);
  const teile = [t(n.text || n.code || "Aktion fehlgeschlagen")];
  if (Array.isArray(n.felder) && n.felder.length) teile.push(n.felder.join(", "));
  if (Array.isArray(n.personen) && n.personen.length) teile.push(n.personen.join(", "));
  if (n.code === "pflicht_vor_unterschrift") teile.push(t(FREIGABE_DURCH_LN));
  return teile.join(" — ");
}

/** Le geste. Rend `{ r, nein }` : `nein` est la phrase à montrer sous le pad
 *  (et au toast) quand rien n'a été enregistré, sinon `null`. */
export async function unterschriftSpeichernAusfuehren(onUnterschreiben, dokId, angaben, t = (x) => x) {
  if (typeof onUnterschreiben !== "function") return { r: null, nein: t(UNTERSCHRIFT_NICHT_HIER) };
  let r;
  try { r = await onUnterschreiben(dokId, angaben); }
  catch (e) { if (istRegelUnterschrieben(e)) return { r: null, nein: t(UNTERSCHRIFT_REGEL_UNTERSCHRIEBEN) }; throw e; }
  if (!r) return { r: null, nein: t(UNTERSCHRIFT_OHNE_ANTWORT) };
  if (r.refus) return { r, nein: unterschriftRefusText(r.refus, t) };
  return { r, nein: null };
}
