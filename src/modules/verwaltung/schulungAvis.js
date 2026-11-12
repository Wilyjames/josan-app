// ============================================================
//  23.10.2026 · LES AVIS DE LA SCHULUNG — ANNULATION, RETOUR, ET LE LIEU.
//
//  Ordre de le propriétaire §0 bis (780b40e76) : une Schulung inscrite prévient le
//  Mitarbeiter, « avec la date, le lieu et l'intitulé », et « une modification
//  OU UNE ANNULATION le prévient de la même façon ».
//
//  Ma mesure en lecture seule (e8e323d2d) avait trouvé que l'annonce existait
//  déjà — création ET modification, avec sa garde de répétition et son push —
//  mais que trois choses manquaient : l'annulation ne prévenait personne, le
//  retour prévenait le bureau et pas l'homme, et le modèle ne portait aucun
//  lieu.
//
//  POURQUOI CE FICHIER EXISTE, ET NON TROIS BLOCS DANS `ereignisse.js`.
//  `notifications/ereignisse.js` est cité 67 fois par numéro de ligne dans
//  `docs`, et `verwaltung/repository.js` 2605 fois. Y insérer quoi que ce soit
//  périmerait ces citations en silence. Tout ce qui est neuf vit donc ici, et
//  `ereignisse.js` n'est PAS touché d'un octet : l'annonce existante est
//  ENVELOPPÉE (`schulungAngekuendigtMitOrt`), pas réécrite.
//
//  ET LE SENS DES DÉPENDANCES EST RESPECTÉ : `verwaltung` importe déjà
//  `notifications` (repository.js l.45). L'inverse serait un cycle, et c'est la
//  seconde raison pour laquelle l'enveloppe est de ce côté-ci.
// ============================================================
import { clean } from "../../lib/format.js";
import { schulungAngekuendigtNotif } from "../notifications/ereignisse.js";

export const SCHULUNG_ABGESAGT_PRAEFIX = "schulung-abgesagt:";
export const SCHULUNG_ABGESAGT_TYP = "schulung_abgesagt";
export const SCHULUNG_WIEDER_PRAEFIX = "schulung-wieder:";
export const SCHULUNG_WIEDER_TYP = "schulung_wieder_angesetzt";

/** Les titres, en allemand ; la cloche les passe à `tt()` comme les autres. */
export const SCHULUNG_AVIS_TEXT = Object.freeze({
  abgesagt: "Schulung abgesagt",
  wieder: "Schulung wieder angesetzt",
});

/** LE SORT D'UN AVIS, EN UN SEUL MOT — et un seul libelle pour le dire.
 *  Les trois portes rendent `{ ok, grund }`, ou `null` quand il n'y avait rien
 *  a envoyer (le rappel idempotent `clientRequestId`). L'ecran pose la MEME
 *  question aux QUATRE endroits ou il appelle une porte ; elle est donc ecrite
 *  ICI une fois, plutot que recopiee quatre fois a quatre endroits qui
 *  divergeraient (lecon n°275 : une seule question, posee une fois).
 *
 *  `null` N'EST PAS UN ECHEC : un rappel qui ne resonne pas n'a rien a dire, et
 *  un « avis non parti » sur un doublon serait une fausse alarme. */
export const AVIS_WEG_TEXT = "Hinweis an den Mitarbeiter ist nicht rausgegangen";
export const avisWeg = (r) => !!(r && r.avis && r.avis.ok === false);

/** « 2026-11-03 » → « 03.11.2026 ». Même règle que l'annonce
 *  (`ereignisse.js`) : un morceau `{ v }` se recopie tel quel, il ne doit donc
 *  dépendre d'aucune locale active au moment de l'ÉMISSION — c'est le lecteur
 *  qui compte, et il lira la même date que le contrat. */
const tagDe = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "").trim());
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
};

/** LE LIEU, EN MORCEAUX TRADUISIBLES. `Ort` voyage comme JETON (`{ t }`), pas
 *  comme texte figé : `textAusTeilen` le passe à `tt()`, et la clé existe déjà
 *  dans les cinq blocs — ce libellé n'a donc rien coûté en traduction. Le lieu
 *  lui-même est une VALEUR (`{ v }`) : un nom de centre de formation ne se
 *  traduit pas. */
export const ortTeile = (s) => {
  const ort = clean(s && s.ort);
  return ort ? [{ t: "Ort" }, { v: ort }] : [];
};

/** L'adresse : l'homme nommé, ou tout le monde pour une Gruppenschulung
 *  (n°425, « alle » = chacun) — la MÊME règle que l'annonce. */
const an = (s) => {
  const maId = clean(s && s.mitarbeiterId);
  return maId ? "ma:" + maId : "ma:*";
};

/** L'annonce EXISTANTE, augmentée du lieu. `ereignisse.js` n'est pas touché :
 *  on lui demande son avis, puis on y ajoute les morceaux du lieu et on
 *  recompose le texte plat (celui que le push et les exports lisent). */
export function schulungAngekuendigtMitOrt(schulung) {
  const n = schulungAngekuendigtNotif(schulung);
  if (!n) return null;
  const teile = ortTeile(schulung);
  if (!teile.length) return n;
  const ort = clean(schulung && schulung.ort);
  return { ...n, textTeile: [...(n.textTeile || []), ...teile], text: `${n.text} · ${ort}` };
}

/** L'ANNULATION. Elle ferme un fait que l'homme avait lu : elle se dit avec le
 *  même soin que l'annonce — thème, date, lieu s'il existe, et le MOTIF, que
 *  la porte exige déjà de celui qui annule (`Grund ist Pflicht`).
 *  `null` quand il n'y a rien à annoncer, comme l'annonce. */
export function schulungAbgesagtNotif(schulung, grund = "") {
  const s = schulung || {};
  const id = clean(s.id);
  const thema = clean(s.thema);
  const von = tagDe(s.von || s.datum); const bis = von ? tagDe(s.bis || s.bisDatum) : ""; const ende = bis && bis !== von ? bis : ""; // r29c-01 (11.11.2026) : la période von–bis (Wortlaut 72), comme l'annonce — un seul jour ne dit pas « bis »
  if (!id || !thema) return null;
  const g = clean(grund);
  const ort = clean(s.ort); // 23.10 (lot C ②) : le plat le porte aussi, pas seulement les morceaux
  const teile = [{ v: thema }];
  if (von) teile.push({ t: "von" }, { v: von }); if (ende) teile.push({ t: "bis" }, { v: ende });
  teile.push(...ortTeile(s));
  if (g) teile.push({ t: "Grund" }, { v: g });
  return {
    id: SCHULUNG_ABGESAGT_PRAEFIX + id,
    an: an(s),
    typ: SCHULUNG_ABGESAGT_TYP,
    // `wichtig` comme l'annonce : l'homme doit le LIRE (ses journées se
    // rouvrent), et la maison ne lui demande pas d'accuser réception d'une
    // décision qui ne lui laisse pas le choix (§5).
    prioritaet: "wichtig",
    titel: SCHULUNG_AVIS_TEXT.abgesagt,
    // Le plat reste allemand — c'est la retombée de tout ce qui ne connaît pas
    // `textTeile` (push, exports). `textTeile` est ce que la cloche lit.
    // 23.10 (relecture lot C, decision ②) : LE LIEU AUSSI, comme l'annonce le
    // fait a la l.74. Le plat est ce que lisent le push et les exports : un avis
    // d'annulation qui tait le lieu laisse l'homme deviner QUELLE seance tombe
    // quand deux portent le meme theme. Vide = rien, pas de separateur orphelin.
    text: `${thema}${von ? ` · ${von}` : ""}${ende ? `–${ende}` : ""}${ort ? ` · ${ort}` : ""}${g ? ` — ${g}` : ""}`,
    textTeile: teile,
    ziel: { tab: "profil" },
  };
}

/** LE RETOUR. La pièce revient du Papierkorb et l'homme redevient « in
 *  Schulung » sur la période : il l'apprend, au lieu de le découvrir le matin
 *  sur un chantier où il n'est plus posé. */
export function schulungZurueckNotif(schulung, grund = "") {
  const n = schulungAbgesagtNotif(schulung, grund);
  if (!n) return null;
  return { ...n,
    id: SCHULUNG_WIEDER_PRAEFIX + clean(schulung.id),
    typ: SCHULUNG_WIEDER_TYP,
    titel: SCHULUNG_AVIS_TEXT.wieder };
}
