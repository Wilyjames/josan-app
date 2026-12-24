// ============================================================
//  LE RELAIS ENTRE PROFILS — « Staffelstab » (SMART lot D, §7.3 ; le huitième
//  devoir du §4.3).
//
//  07.10.2026. Josan refuse souvent pour une bonne raison : la personne n'a
//  pas le droit. Jusqu'ici, le refus était un mur — « ce n'est pas pour toi »
//  — et la personne devait deviner qui demander, ouvrir une autre fenêtre,
//  réécrire sa question. Le relais transforme ce mur en PORTE : Josan nomme
//  qui peut, propose de lui passer le témoin avec les faits déjà réunis, et
//  rapporte la réponse dans le fil de celui qui a demandé.
//
//  TROIS RÈGLES, ET UN BANC LES MESURE.
//
//  ① UN RELAIS N'EST PROPOSÉ QUE POUR UNE AFFAIRE DE DROIT. Si la phrase
//    manque d'une date ou d'un nom, ce n'est pas un relais qu'il faut, c'est
//    une précision : `relaisVorschlagen` rend `null`, et l'assistant demande
//    comme avant. Proposer « veux-tu que je demande à la Verwaltung ? » pour
//    une question mal formée ferait porter à autrui un travail qui n'est pas
//    le sien.
//
//  ② LE PORTEUR SE LIT DANS `roles.js`, JAMAIS ICI. Qui peut voir un écran est
//    déjà écrit (`DISPO_ALLOW`, `profileMitAnsicht`) ; la file nomme parfois
//    elle-même un responsable (`besitzer`), et celui-là passe devant, parce
//    qu'il est désigné pour CETTE tâche et pas seulement pour cet écran.
//
//  ③ RIEN NE PART SANS UN OUI. `relaisVorschlagen` PRÉPARE : un message, un
//    destinataire, un texte. Le départ est un ordre du livre
//    (`auftragLauf.js`), au niveau « vorbereiten », donc après le clic. Un
//    assistant qui écrit à la Verwaltung sans qu'on le lui demande est un
//    assistant qu'on n'ose plus interroger.
//
//  CE FICHIER EST PUR : aucune porte, aucun magasin, aucun écran.
// ============================================================
import { clean } from "../format.js";
import { DROLE_LABEL, profileMitAnsicht, ansichtenVon, istProfil } from "../roles.js";
import { STUFE } from "./auftraege.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** Le type de notification d'un relais. Il est NOMMÉ, pour que l'écran du
 *  demandeur reconnaisse la réponse quand elle revient. */
export const RELAIS_TYP = "assistent_relais";

/** 477 : les clés stables du relais. La question : `assistent-relais:<de>:<à>:<empreinte>` ;
 *  la réponse : `assistent-relais-antwort:<clé de la question>`. */
export const RELAIS_PRAEFIX = "assistent-relais:";
export const RELAIS_ANTWORT_PRAEFIX = "assistent-relais-antwort:";

/** Empreinte FNV-1a (32 bits, base 36) d'un texte : courte, stable, sans I/O. */
function empreinte(s) {
  let h = 0x811c9dc5;
  const t = txt(s).toLowerCase();
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

/** La clé d'une question relayée : la même question, du même profil au même
 *  porteur, a toujours la même clé. */
export const relaisId = (von, an, frage) => `${RELAIS_PRAEFIX}${txt(von) || "?"}:${txt(an) || "?"}:${empreinte(frage)}`;

/** Une notification est-elle une QUESTION relayée (pas sa réponse) ? C'est à
 *  elle, et à elle seule, que la cloche offre « Antworten ». */
export const istRelaisFrage = (meldung) =>
  !!meldung && txt(meldung.typ) === RELAIS_TYP && !(meldung.ref && meldung.ref.relais) && !!txt(meldung.von);

/** Les refus et les phrases de ce module, en allemand ; l'écran les traduit. */
export const RELAIS_TEXT = Object.freeze({
  FRAGE: "Das darf ich für dich nicht. Soll ich fragen?",
  TITEL: "Frage von Wily, für eine andere Stelle",
  ANTWORT_TITEL: "Antwort auf deine Frage",
  OHNE_TRAEGER: "Diese Frage darf hier niemand beantworten; sie geht an niemanden.",
  KEIN_RECHT_GRUND: "Dafür fehlt dir das Recht auf diesem Schirm.",
});

/** Les manques qui sont une affaire de DROIT, et eux seuls. Tout le reste
 *  (une date, un nom, un objet) est une précision à demander, pas un relais. */
export const RECHT_FEHLT = Object.freeze(["recht", "ansicht", "tuer"]);

/** Le nom lisible d'un profil ; à défaut, son code, jamais un vide. */
export const profilWort = (p) => DROLE_LABEL[txt(p)] || txt(p);

/** Est-ce une affaire de droit ? Deux formes : un `fehlt` qui nomme le droit
 *  (« recht », « ansicht », « tuer:… ») ou un refus de porte de la maison
 *  (`{ code: "kein_recht" }`). */
export function istRechtsfrage(fehlt, refus = null) {
  if (refus && txt(refus.code) === "kein_recht") return true;
  const liste = Array.isArray(fehlt) ? fehlt : [];
  return liste.some((f) => {
    const s = txt(f);
    return RECHT_FEHLT.includes(s) || s.startsWith("tuer:") || s.startsWith("recht:");
  });
}

/**
 *  QUI PEUT, pour cette demande.
 *
 *  Dans cet ordre, et l'ordre est la règle : le responsable que la FILE a
 *  nommé pour cette tâche (il est désigné pour elle), puis les profils qui
 *  portent la vue. Le demandeur lui-même n'est jamais un porteur : on ne se
 *  passe pas le témoin à soi-même.
 */
export function traegerFuer({ ansicht = null, besitzer = null, profil = null, nur = null } = {}) {
  const ich = txt(profil);
  const aus = [];
  const b = txt(besitzer);
  if (b && b !== ich && istProfil(b)) aus.push(b);
  for (const p of (ansicht ? profileMitAnsicht(txt(ansicht)) : [])) {
    if (p !== ich && !aus.includes(p) && (!Array.isArray(nur) || nur.includes(p))) aus.push(p);   // `nur` (S1, 23.12) : la vue ne suffit pas, le refus dit qui voit vraiment (montants du Lohn : le QM ouvre l'écran, sans eux)
  }
  for (const p of (Array.isArray(nur) ? nur : [])) if (istProfil(txt(p)) && txt(p) !== ich && !aus.includes(txt(p))) aus.push(txt(p));   // Z0 24.12 (COORD) : le refus sait qui a le droit, même quand l'écran n'est pas dans la table des vues ; avant : « sie geht an niemanden »
  //  477, mesuré en direct le 08.10 : la matrice range l'Administrator en
  //  tête, il porte TOUTES les vues. Une question de Lohn partait donc chez
  //  lui, pas chez la Lohnbuchhaltung. Il reste porteur, mais en dernier
  //  recours : on demande d'abord au métier.
  metierZuerst(aus, b && aus[0] === b ? 1 : 0); const i = aus.indexOf("master");   // L-REFUS-8 · 477-3.4.2b : le métier (vue la plus étroite) avant la direction
  if (i >= 0 && aus.length > 1 && txt(b) !== "master") { aus.splice(i, 1); aus.push("master"); }
  return aus;
}

/**
 *  LE RELAIS PROPOSÉ, ou `null`.
 *
 *  @param lesart   la lecture de `grammatik.js` (pour le texte d'origine).
 *  @param opt.profil     le profil qui demande.
 *  @param opt.fehlt      ce que `zuFrage` ou `zuAuftrag` a rendu.
 *  @param opt.refus      le refus de la maison, s'il y en a un.
 *  @param opt.ansicht    la vue que la demande visait.
 *  @param opt.besitzer   le responsable nommé par la file, s'il existe.
 *  @param opt.fakten     ce que Josan a déjà réuni, et qui part avec la
 *                        question : celui qui reçoit ne recommence pas.
 *  @returns `{ an, anLabel, text, grund, meldung, stufe }` ou `null`.
 */
export function relaisVorschlagen(lesart, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  if (!istRechtsfrage(o.fehlt, o.refus)) return null;

  const profil = txt(o.profil);
  const an = traegerFuer({ ansicht: o.ansicht, besitzer: o.besitzer, profil, nur: (o.refus && o.refus.nur) || null });
  const frage = txt(lesart && lesart.roh) || txt(o.frage);

  //  PERSONNE NE PEUT : on le DIT, au lieu d'envoyer dans le vide. Un message
  //  adressé à « niemand » serait perdu sans que personne ne le sache.
  if (!an.length) {
    return { an: [], anLabel: [], text: RELAIS_TEXT.OHNE_TRAEGER, grund: RELAIS_TEXT.KEIN_RECHT_GRUND,
      meldung: null, stufe: STUFE.ZEIGEN };
  }

  const anLabel = an.map(profilWort);
  return {
    an, anLabel,
    text: RELAIS_TEXT.FRAGE,
    grund: RELAIS_TEXT.KEIN_RECHT_GRUND,
    stufe: STUFE.VORBEREITEN,
    meldung: {
      //  477 : une clé DÉRIVÉE de la question (qui demande, à qui, quoi). La
      //  même question passée deux fois ne fait qu'une cloche chez celui qui
      //  reçoit, et sa réponse peut la retirer par cette clé.
      id: relaisId(profil, an[0], frage),
      an: `dispo:${an[0]}`,
      typ: RELAIS_TYP,
      //  Une question attend une réponse : elle se range dans « Zu erledigen »
      //  et compte au badge jusqu'à ce qu'on l'ait lue ou qu'on y ait répondu.
      prioritaet: "wichtig",
      titel: RELAIS_TEXT.TITEL,
      //  LA QUESTION D'ORIGINE ET LES FAITS DÉJÀ RÉUNIS. Celui qui reçoit lit
      //  ce que Josan a compris et ce qu'il a trouvé : il répond, il ne
      //  refait pas le chemin.
      text: frage,
      fakten: Array.isArray(o.fakten) ? o.fakten : [],
      von: profil || null,
      //  AUDIT-2 S2 (07.11) : `auftragAusfuehren` estampille `von` du NOM de
      //  l'acteur à chaque étape ; la réponse partait alors à « dispo:<nom> »,
      //  que le serveur range chez le Master. Le profil qui attend la réponse
      //  voyage dans son propre champ, que l'estampille ne touche pas.
      antwortAn: profil || null, ...(txt(o.konto) ? { antwortKonto: txt(o.konto) } : {}),   // L-REFUS-8 · 477-7.3 : le COMPTE qui attend la réponse
      vonLabel: profil ? profilWort(profil) : null,
      ziel: { view: "assistent" },
    },
  };
}

/**
 *  LA RÉPONSE QUI REVIENT, préparée.
 *
 *  Elle repart par la MÊME porte (`sende`) et porte `ref` vers la demande :
 *  c'est ce `ref` qui la fait atterrir dans le fil de celui qui a demandé, au
 *  lieu d'une notification de plus que personne ne relie à rien.
 */
export function relaisAntworten(meldung, antwort, opt = {}) {
  const m = meldung && typeof meldung === "object" ? meldung : null;
  const text = txt(antwort);
  if (!m || !text) return null;
  const an = txt(m.antwortAn) || txt(m.von);   // AUDIT-2 S2 : le profil demandeur d'abord
  if (!an && !txt(m.antwortKonto)) return null;   // L-REFUS-8 · 477-7.3
  return {
    //  477 : la réponse porte la clé de la question : une seule réponse par
    //  question chez celui qui l'a posée (la seconde remplace la première).
    ...(txt(m.id) ? { id: RELAIS_ANTWORT_PRAEFIX + txt(m.id) } : {}),
    an: txt(m.antwortKonto) ? `konto:${txt(m.antwortKonto)}` : `dispo:${an}`,   // L-REFUS-8 · 477-7.3 : au compte qui a demandé ; sans lui (question d'avant), au profil comme avant
    typ: RELAIS_TYP,
    titel: RELAIS_TEXT.ANTWORT_TITEL,
    text,
    ref: { relais: txt(m.id) || null, frage: txt(m.text) || null },
    von: txt(opt.profil) || null,
    vonLabel: opt.profil ? profilWort(opt.profil) : null,
    ziel: { view: "assistent" },
  };
}

/** Un relais, mis en ordre pour le livre (`auftragLauf.js`). Le départ se fait
 *  par la porte `sende` et par elle seule, après le oui. */
export function relaisAlsAuftrag(vorschlag) {
  const v = vorschlag && vorschlag.meldung ? vorschlag : null;
  if (!v) return null;
  return {
    id: "staffelstab",
    titel: RELAIS_TEXT.TITEL,
    stufe: STUFE.VORBEREITEN,
    schritte: [{
      porte: "sende",
      args: v.meldung,
      text: "Die Frage an die zuständige Stelle weitergeben",
    }],
    vorschau: ["Die Frage an die zuständige Stelle weitergeben", "Den Vorgang im Verlauf eintragen"],
  };
}

/** Une notification qui revient est-elle la réponse d'un relais ? L'écran le
 *  demande avant de l'afficher dans le fil. */
export const istRelaisAntwort = (meldung) =>
  !!meldung && txt(meldung.typ) === RELAIS_TYP && !!(meldung.ref && meldung.ref.relais);

/** Les vues qu'un profil ne porte pas, pour qu'un appelant sache DIRE que
 *  c'est une affaire de droit avant même de demander un relais. */
export const ohneRecht = (profil, ansicht) =>
  !!txt(ansicht) && istProfil(txt(profil)) && !ansichtenVon(txt(profil)).includes(txt(ansicht));

// ------------------------------------------------------------
//  L-REFUS-8 (12.11.2026) — DEUX RESTES NOMMÉS DE 477 (AUDIT.md §3.4 et §7.3).
//  477-3.4.2b : l'ordre des porteurs suivait la matrice ; une question de Lohn
//    partait à la Geschäftsführung avant la Lohnbuchhaltung (mesuré). On
//    demande d'abord au MÉTIER : parmi les porteurs de la vue, le profil qui
//    porte le MOINS de vues passe devant (le plus spécialisé) ; à égalité,
//    l'ordre de la matrice. Le responsable nommé par la file reste premier,
//    l'Administrator reste le dernier recours. Rien n'est lu ailleurs que dans
//    roles.js (règle ②).
//  477-7.3 : la réponse allait au PROFIL demandeur (`dispo:<profil>`) : deux
//    personnes du même profil la voyaient toutes deux. Avec `konto` (l'id du
//    compte qui demande, passé par l'appelant), la question le porte
//    (`antwortKonto`) et la réponse va à `konto:<id>` (Q21), à lui seul. Sans
//    lui — une question posée avant, ou un appelant qui ne le passe pas encore —
//    la réponse va au profil, comme avant.
// ------------------------------------------------------------
function metierZuerst(aus, ab = 0) {
  const kopf = aus.slice(0, ab);
  const rest = aus.slice(ab).map((p, i) => ({ p, i, n: ansichtenVon(p).length }))
    .sort((x, y) => (x.n - y.n) || (x.i - y.i)).map((x) => x.p);
  aus.splice(0, aus.length, ...kopf, ...rest);
  return aus;
}
