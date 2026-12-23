// ============================================================
//  LE NACHFASSEN DU QM — pointer, sans ordonner.
//
//  LA LOI. Wortlaut 287 fixe la limite du profil : « il propose, il
//  n'ordonne pas ». §0 bis l.280 (22.10.2026, 21 h 05 heure réelle), Proprietaire,
//  réponse à la question (1) d'O6 : « nn il ne decident rien mais il dois
//  lire pour pouvoir voir ce qui n a pas ete vite repondu et pointer cela
//  pour que ca soit rapidemnt fait ». Le Nachfassen EST cette limite rendue
//  concrète : il relance celui qui doit décider, il s'écrit au Verlauf, et il
//  ne touche PAS à l'état de la demande.
//
//  POURQUOI CE FICHIER EST PUR, ET LE MAGASIN À CÔTÉ. La maison l'écrit dans
//  le Waechter du Kraftstoff : « le dépôt n'a ni jsdom ni testing-library,
//  aucun banc ne peut monter ce composant, et une copie qui dérive rend un
//  PASS qui commente le désastre ». Une règle de relance se mesure donc sans
//  monter d'écran : elle vit ici.
//
//  JAMAIS UNE SECONDE LISTE DE RÔLES — ET UNE DETTE QUI EN DÉCOULE.
//  À qui part la relance ? On ne l'écrit pas : on le DEMANDE à la matrice
//  (`SCHREIB_BEREICHE[...].standard`), seule autorité des droits.
//    · Tankanfrage → le domaine `kraftstoff`. C'est exact : le module
//      Kraftstoff ne porte aucune liste en dur, ses décideurs SONT les
//      porteurs du domaine.
//    · Antrag → le domaine `antraege`. C'est un SUR-ENSEMBLE des décideurs
//      réels, et je le dis : l'autorité qui tranche « qui décide un Antrag »
//      est `darfEntscheiden`, et elle vit DANS `src/legacy/App.jsx` (l.13202-
//      13206), donc hors de tout import. La recopier ici en ferait une
//      seconde liste de rôles — précisément ce que la maison interdit. Pour
//      une RELANCE, prévenir tous ceux qui peuvent agir sur les Anträge est
//      juste et n'invente rien. La dette (« sortir `darfEntscheiden` dans une
//      lib importable ») part à O1 par ROUTAGE.jsonl : c'est la même dette
//      que `monatsSperrSatz`, routée par O6 le 22.10.
//
//  L'IDENTITÉ DE LA CLOCHE NE PORTE PAS LE COMPTE QUI CHANGE (n°453).
//  `qm-nachfass:<art>:<refId>` — l'identifiant nomme la DEMANDE, pas son âge.
//  Deux relances sur la même demande remplacent la même cloche au lieu d'en
//  empiler une par matin, et `meldungUnveraendert` n'a plus de raison de
//  réécrire toute la liste `state:notifv2` au premier chargement du jour.
// ============================================================
import { SCHREIB_BEREICHE, istProfil } from "../../lib/roles.js";
import { antwortStufe } from "../../lib/antwortzeit.js";

/** Le domaine de la matrice qui répond pour une file. */
export const NACHFASS_DOMAENE = Object.freeze({
  tankanfrage: "kraftstoff",
  antrag: "antraege",
});

/** À QUI part la relance — DEMANDÉ à la matrice, jamais écrit ici.
 *  Le QM est retiré : on ne se relance pas soi-même. Une file inconnue n'a
 *  pas de destinataire — et surtout pas un repli sur « tout le monde ». */
export function nachfassEmpfaenger(art) {
  const domaene = NACHFASS_DOMAENE[String(art || "")];
  const bereich = domaene && SCHREIB_BEREICHE[domaene];
  return ohneQm((bereich && bereich.standard) || []);
}

/** « On ne se relance pas soi-même » — EXPORTÉ pour être mesuré.
 *  Aucun des deux domaines actuels ne porte `qm`, donc une clause qui se
 *  contenterait de vérifier l'absence du QM dans le résultat passerait À VIDE
 *  et ne prouverait rien. Mesuré : une sonde qui retirait ce filtre laissait
 *  le banc tout vert. La règle vit donc ici, et le banc l'éprouve sur une
 *  liste qui contient vraiment le QM. */
export const ohneQm = (liste) => (liste || []).filter((r) => r !== "qm");

/** A2 1223 — un cas de la liste du QM (« Läuft alles so, wie es soll? ») : le destinataire est le profil qui porte la règle (`besitzer`), donné avec le cas ; jamais le QM lui-même. */
export const NACHFASS_FALL = "fall";

/** L'identifiant déterministe de la cloche d'une relance.
 *  Il nomme la FILE et la DEMANDE — jamais l'âge. Deux relances sur la même
 *  demande portent donc le même identifiant, et la seconde REMPLACE la
 *  première au lieu d'empiler une cloche par matin (n°453). */
export function nachfassId(art, refId) {
  const a = String(art || "").trim();
  const r = String(refId || "").trim();
  return a && r ? `qm-nachfass:${a}:${r}` : "";
}

/** La cloche d'une relance, prête pour `notificationsRepository.sendeAlle`.
 *
 *  ELLE NE PORTE AUCUN STATUT. C'est la limite de Wortlaut 287 écrite dans la
 *  forme même de l'objet : un champ `status` ici finirait, un jour, par être
 *  recopié dans la demande par un appelant pressé. La cloche RAPPELLE, elle
 *  ne tranche pas — et son texte évite jusqu'au vocabulaire de la décision.
 *
 *  Rend `null` quand il n'y a rien à pointer : on ne relance pas le vide. */
export function nachfassMeldung(eingabe) {
  const e = eingabe || {};
  const art = String(e.art || "").trim();
  const refId = String(e.refId || "").trim();
  const id = nachfassId(art, refId);
  if (!id) return null;
  const fall = art === NACHFASS_FALL, rollen = fall ? ohneQm([e.wer].filter(istProfil)) : nachfassEmpfaenger(art);
  if (!rollen.length || (fall && !String(e.titel || "").trim())) return null;
  const stufe = antwortStufe(e.werkstunden);
  return {
    id,
    typ: "qm_nachfass",
    rollen,
    prioritaet: (stufe && stufe.prioritaet) || "info",
    // Le TITRE prend celui de l'étage quand un étage est franchi : l'étage est
    // un palier, pas un compte — il ne change pas chaque matin.
    titel: (stufe && stufe.titel) || "Nachfassen: Anfrage wartet auf Antwort",
    text: "Das Qualitätsmanagement erinnert an diese offene Anfrage.",
    autor: String(e.autor || "").trim(),
    ts: e.ts || "",
    ref: { art, refId },
    ...(fall ? { titel: `Nachfassen: ${String(e.titel).trim()}`, text: `Das Qualitätsmanagement erinnert: ${String(e.titel).trim()}${e.ort ? `, ${String(e.ort).trim()}` : ""}. Bitte erledigen.`, view: String(e.view || "").trim() || "lage" } : {}),
    // R3.3 (27.10.2026, Inhaber, Etappe 2 point 4) : le rang de CETTE relance
    // pour la demande (1, 2, 3 …). Il entre dans l'identité de la cloche.
    nummer: Number.isInteger(e.nummer) && e.nummer > 1 ? e.nummer : 1,
  };
}

// ============================================================
//  TRAIN 5 (23.10.2026) — LA CLOCHE QUI NE PARTAIT JAMAIS.
//
//  `nachfassMeldung` rend la relance « prête pour `sendeAlle` » — mais
//  AUCUN appelant ne l'envoyait : le marqueur s'écrivait dans
//  `state:nachfassen` et le décideur n'en savait rien. Et elle n'était pas
//  prête : la maison adresse une cloche par `an: "dispo:<profil>"`, et
//  « l'ID PORTE LE DESTINATAIRE » (n°60, App.jsx, krankImUrlaubWirkung) —
//  sans lui, le second avis écrase le premier et un seul profil est servi.
//
//  Les deux règles vivent donc ici, pures, à côté de la meldung qu'elles
//  déclinent : une cloche PAR profil destinataire, l'identité de la relance
//  suivie du profil, et la porte de l'écran qui porte la décision.
// ============================================================

/** L'écran où se prend la décision — une cloche mène là où l'on peut agir
 *  (n°33 : « on ne réclame pas une décision à quelqu'un qui n'a nulle part
 *  où la prendre »). Une file sans écran ne sonne pas. */
export const NACHFASS_ZIEL = Object.freeze({
  tankanfrage: "fuel",
  antrag: "antr",
});

/** Les cloches d'une relance, une par profil destinataire. `[]` quand il
 *  n'y a rien à sonner. Aucune ne porte de statut (Wortlaut 287). */
export function nachfassGlocken(meldung) {
  const m = meldung || {};
  const art = String((m.ref && m.ref.art) || "").trim();
  const view = art === NACHFASS_FALL ? m.view : NACHFASS_ZIEL[art];
  if (!m.id || !view) return [];
  // R3.3 (27.10.2026, Inhaber, Etappe 2 point 4) : UNE IDENTITE PAR RELANCE.
  //  L'id fixe par demande rendait la seconde relance identique a la premiere :
  //  `sende` l'ecartait comme une reemission, et celui qui avait lu la
  //  premiere ne voyait rien. La premiere garde l'id d'avant ; la n-ieme porte
  //  « #n ». La precedente est retiree a l'envoi (nachfassGlockeLaeuten).
  const nr = Number.isInteger(m.nummer) && m.nummer > 1 ? `#${m.nummer}` : "";
  return (m.rollen || []).filter(Boolean).map((rolle) => ({
    id: `${m.id}${nr}:${rolle}`,
    an: "dispo:" + rolle,
    typ: m.typ || "qm_nachfass",
    prioritaet: m.prioritaet || "info",
    titel: m.titel,
    text: m.text,
    ziel: { view },
    ref: m.ref,
  }));
}

/** Le DERNIER regard de chaque demande d'une file, avec son auteur —
 *  `{ refId: { ts, autor, akteurRolle } }`. C'est ce que la carte du
 *  décideur montre : quand, et qui, a pointé. Lu sur les entrées du magasin
 *  (`nachfassenRepository.liste()`), jamais sur un champ de la demande. */
export function nachfassRegardeVon(eintraege, art) {
  const a = String(art || "").trim();
  const raus = {};
  for (const e of eintraege || []) {
    if (!e || String(e.art || "").trim() !== a) continue;
    const r = String(e.refId || "").trim();
    const ts = String(e.ts || "").trim();
    if (!r || !ts) continue;
    if (raus[r] && raus[r].ts >= ts) continue;
    raus[r] = { ts, autor: String(e.autor || "").trim(), akteurRolle: String(e.akteurRolle || "").trim() };
  }
  return raus;
}
