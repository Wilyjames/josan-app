// ============================================================
//  SMART · LOT F — LE DOSSIER DE DÉCISION, COMME OBJET.
//  (Concept Assistent V5 + SMART, version 2, §8.)
//
//  « La phrase fondatrice des sept dimensions dit : chaque événement ouvre un
//  dossier de décision qui rassemble ses conséquences dans les autres modules,
//  propose des solutions et permet de suivre leur résolution. La file unique le
//  fait déjà pour vingt-neuf règles ; CE QUI MANQUE EST QUE CE DOSSIER SOIT UN
//  OBJET QUE L'ON VOIT ET QUE L'ON PARCOURT. »
//
//  C'est tout ce que ce fichier fait, et c'est tout ce qu'il a le droit de
//  faire : il RASSEMBLE. Il n'ouvre aucun dossier, n'en ferme aucun, ne
//  propose rien et ne juge rien. Chaque morceau vient d'un producteur qui
//  existe déjà — la file unique (`entscheidungenFuer`), son catalogue
//  (`ENTSCHEIDUNG_REGELN`), le Kompass (`ABSCHLUSS_BEDINGUNG`, `aufschubFuer`),
//  le catalogue des dimensions (`dimensionVonRegel`), la chaîne
//  (`kettenRepository.dossierStand`, lue par l'hôte et passée ici), le Verlauf.
//
//  ============================================================
//  POURQUOI « UN SEUL ÉVÉNEMENT, UN SEUL DOSSIER » EST LE CŒUR.
//
//  Le §8.2 l'écrit : « Trois tâches différentes ne naissent plus d'un même
//  événement. » La file unique a déjà payé ce prix deux fois — `ln_fehlt` et
//  `schicht_unbestaetigt` portent chacune DEUX sources pour une seule règle,
//  « deux règles auraient fait deux vérités ». Le dossier prolonge cette
//  règle : ses `folgen` sont les AUTRES tâches qui partagent le même objet
//  (la même vacation, le même chantier, la même personne), montrées comme des
//  conséquences du même fait, et non comme des dossiers concurrents.
//
//  CE QUI N'EST PAS UNE CONSÉQUENCE : la tâche elle-même (on ne se compte pas
//  comme sa propre suite), et une tâche « nicht gemessen ». Un inconnu n'est
//  pas une conséquence : c'est une source qui n'a pas répondu, et il figure
//  déjà là où il doit figurer, dans l'état de la lecture.
//
//  ============================================================
//  TROIS ÉTATS PARTOUT, ET LA SOURCE ABSENTE SE DIT.
//
//  Chaque section porte `gelesen` et, quand elle est fausse, un `grund`. La
//  règle est celle du volet « Verbunden » et celle de la file : une clé
//  ABSENTE du monde se lit « on ne sait pas », une clé posée à vide se lit
//  « il n'y a rien ». Les deux phrases sont différentes et une seule est vraie
//  quand une requête n'a pas répondu.
// ============================================================
import { entscheidungenFuer, regelVon, ENTSCHEIDUNG_REGELN } from "../entscheidungen.js";
import { ABSCHLUSS_BEDINGUNG, aufschubFuer, betrifftPerson, betrifftSchicht } from "../kompass.js";
import { fileGelesen } from "../../modules/koordination/sichten.js";
import { dimensionVonRegel } from "./dimensionen.js";
import { DROLE_LABEL } from "../roles.js";
import { clean } from "../format.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** Pourquoi une section n'a rien pu dire. Jamais `null` quand `gelesen` est
 *  faux : un silence sans motif se lit comme une absence de fait. */
export const DOSSIER_GRUND = Object.freeze({
  quelle_fehlt: "Diese Quelle wurde dem Schirm nicht mitgegeben.",
  ohne_profil: "Ohne Profil wird die Aufgabenliste nicht gelesen: sie trägt Rechte.",
  nicht_gefunden: "Zu dieser Kennung steht keine Aufgabe in der Liste.",
  // Wortlaut 454 : le fait a quitté la file, le dossier GARDÉ montre le
  // dernier état lu. On le dit, au lieu de laisser croire que c'est l'état
  // d'aujourd'hui.
  fakt_weg: "Der Fakt steht nicht mehr in der Liste. Gezeigt wird der zuletzt gelesene Stand.",
});

const teil = (gelesen, inhalt, grund = null) => ({ gelesen, grund: gelesen ? null : grund, ...inhalt });

// ------------------------------------------------------------
//  LA TÊTE — LA TÂCHE ELLE-MÊME, TELLE QUE LA FILE L'A ÉCRITE.
//
//  Rien n'est reformulé : `text` et `ursache` sont les phrases du catalogue
//  (nues et traduisibles, sans nombre ni nom dedans), `anzahl` et `objekte`
//  les complètent à côté. La dimension vient de `dimensionVonRegel`, qui dit
//  lui-même `bekannt: false` pour une règle qu'il ne connaît pas plutôt que
//  d'inventer un mot.
// ------------------------------------------------------------
function kopfVon(e) {
  const dim = dimensionVonRegel(e.regel);
  return {
    id: e.id, regel: e.regel, ic: e.ic, schwere: e.schwere, impakt: e.impakt,
    dimension: dim && dim.id ? dim.id : null,
    dimensionBekannt: !(dim && dim.bekannt === false),
    text: e.text, ursache: e.ursache,
    baustelle: e.baustelle || null, sid: e.sid || null, tag: e.tag || null,
    person: e.person || null, frist: e.frist || null,
    anzahl: Number.isFinite(e.anzahl) ? e.anzahl : null,
    objekte: Array.isArray(e.objekte) ? e.objekte : [],
    // Un fait « nicht gemessen » reste un dossier : c'est justement celui dont
    // il faut savoir que personne ne l'a mesuré.
    nichtGemessen: e.nichtGemessen === true,
  };
}

// ------------------------------------------------------------
//  L'ORIGINE — L'ÉVÉNEMENT QUI A PRODUIT LA TÂCHE.
//
//  Le catalogue nomme les SOURCES de chaque règle (`quellen`) et la couche
//  d'où elle vient (`herkunft`). La tâche, elle, porte sa preuve (`beleg` :
//  la couche, la source lue, et l'auteur et l'heure UNIQUEMENT si l'objet les
//  portaient). On recopie les deux. On n'invente ni auteur ni heure : « jamais
//  une date calculée à partir de rien » est la règle de la file, et elle vaut
//  ici.
// ------------------------------------------------------------
function ursprungVon(e) {
  const r = regelVon(e.regel);
  const beleg = (e && e.beleg) || {};
  return teil(true, {
    herkunft: r ? txt(r.herkunft) || null : null,
    quellen: r && Array.isArray(r.quellen) ? [...r.quellen] : [],
    gelesen_quelle: txt(beleg.quelle) || null,
    zustaendig: (r && txt(r.besitzer)) || null,   // le métier chez qui la chose se règle : « Quelle: Fuhrpark, … »
    schicht: txt(beleg.schicht) || null,
    autor: txt(beleg.autor) || null,
    zeit: txt(beleg.zeit) || null,
    // Ce que la source a nommé comme touché : `null` quand elle ne le nomme
    // pas. Une liste vide dirait « rien n'est touché », ce qui est autre chose.
    betroffen: e.betroffen || null,
    stand: e.stand || null,
    grundText: txt(e.grund) || null,
  });
}

// ------------------------------------------------------------
//  LES CONSÉQUENCES — LES AUTRES TÂCHES DU MÊME OBJET.
//
//  « Ses conséquences module par module » (§8.1). Le rapprochement se fait par
//  les JUGES DE LA MAISON, `betrifftSchicht` et `betrifftPerson`, et non par
//  une comparaison écrite ici : le premier sait qu'une `sid` prime sur le
//  couple chantier+jour et qu'un fait sans jour concerne quand même la
//  vacation ; le second sait qu'un fait qui ne nomme personne et porte la
//  vacation est « sur sa voie ». Deux comparaisons faites à la main auraient
//  deux réponses.
//
//  GROUPÉES PAR DIMENSION, parce que c'est ainsi que le §8 relie les sept :
//  « c'est par le dossier que la Vorschau devient une Kette, que la Kette
//  nourrit le Kompass ».
// ------------------------------------------------------------
function folgenVon(e, alle) {
  const jeDimension = new Map();
  for (const x of alle) {
    if (!x || x.id === e.id) continue;        // on n'est pas sa propre suite
    if (x.nichtGemessen) continue;            // un inconnu n'est pas une conséquence
    const gleicheSchicht = (e.sid || e.baustelle)
      && betrifftSchicht(x, { sid: e.sid, baustelle: e.baustelle, tag: e.tag });
    const gleichePerson = !!e.person && !!x.person && betrifftPerson(x, e.person);
    const gleicheBaustelle = !!e.baustelle && !!x.baustelle
      && txt(x.baustelle).toLowerCase() === txt(e.baustelle).toLowerCase();
    if (!gleicheSchicht && !gleichePerson && !gleicheBaustelle) continue;
    const dim = dimensionVonRegel(x.regel);
    const k = (dim && dim.id) || "kompass";
    if (!jeDimension.has(k)) jeDimension.set(k, []);
    jeDimension.get(k).push({
      id: x.id, regel: x.regel, ic: x.ic, schwere: x.schwere,
      text: x.text, objekte: Array.isArray(x.objekte) ? x.objekte : [],
      anzahl: Number.isFinite(x.anzahl) ? x.anzahl : null,
      person: x.person || null, baustelle: x.baustelle || null,
      // De quoi y aller : la vue de la règle et son ancre, telles que la file
      // les a posées pour ce profil.
      ziel: { view: txt(x.ziel) || null, anker: txt(x.anker) || null },
    });
  }
  return teil(true, {
    gruppen: [...jeDimension.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([dimension, eintraege]) => ({ dimension, eintraege })),
    anzahl: [...jeDimension.values()].reduce((s, l) => s + l.length, 0),
  });
}

// ------------------------------------------------------------
//  LA CHAÎNE — CE QUE `dossierStand` A RENDU, RECOPIÉ.
//
//  L'hôte lit la chaîne (c'est une porte asynchrone, et ce fichier reste pur)
//  et passe son résultat. On en garde l'état de chaque étape, la condition de
//  clôture observée et le compteur. On ne rejuge aucune étape : `beobachtet`
//  est le verdict de la chaîne sur ses propres conditions, et le refaire ici
//  donnerait deux états pour une même étape.
// ------------------------------------------------------------
function ketteVon(ketten) {
  if (ketten === undefined || ketten === null) {
    return teil(false, { schritte: [], abschluss: null, zaehler: null }, "quelle_fehlt");
  }
  // Une porte qui REFUSE rend son refus, pas un dossier (règle de la maison :
  // « une porte rend son acte »). On le dit plutôt que de le lire comme vide.
  if (ketten.refus) {
    return teil(false, { schritte: [], abschluss: null, zaehler: null, refus: ketten.refus }, "quelle_fehlt");
  }
  const k = ketten.kette || null;
  const schritte = (k && Array.isArray(k.schritte) ? k.schritte : []).map((s) => ({
    code: txt(s && s.code), stand: txt(s && s.stand) || "offen",
    zugewiesen: txt(s && s.zugewiesen) || null,
    bedingungCode: txt(s && s.bedingungCode) || null,
    erfuellt: s && s.bedingungCode && ketten.beobachtet
      ? ketten.beobachtet[s.bedingungCode] === true : null,
  }));
  return teil(true, {
    code: k ? txt(k.kette) : null,
    stand: k ? txt(k.stand) || null : null,
    schritte,
    abschluss: ketten.abschluss || null,
    zaehler: ketten.zaehler || null,
    sichtbarkeit: ketten.sichtbarkeit || null,
  });
}

// ------------------------------------------------------------
//  LES PARTICIPANTS — LES PROFILS, NOMMÉS PAR LA MATRICE.
//
//  `besitzer` de la règle, plus les profils porteurs des étapes assignées de
//  la chaîne. `DROLE_LABEL` donne le mot ; un profil inconnu garde son code
//  plutôt que de disparaître, parce qu'un participant qu'on ne sait pas nommer
//  reste un participant.
// ------------------------------------------------------------
function beteiligteVon(e, kette) {
  const codes = new Set();
  if (txt(e.besitzer)) codes.add(txt(e.besitzer));
  for (const s of (kette && kette.schritte) || []) if (s.zugewiesen) codes.add(s.zugewiesen);
  return teil(true, {
    profile: [...codes].sort().map((code) => ({
      code, label: DROLE_LABEL[code] || code, bekannt: !!DROLE_LABEL[code],
    })),
  });
}

// ------------------------------------------------------------
//  LA CLÔTURE — LA CONDITION, ET SI LE FAIT A DISPARU.
//
//  « Le dossier se ferme sur un FAIT. Jamais sur un clic » (§8.3).
//  `ABSCHLUSS_BEDINGUNG` porte la phrase de chaque règle ; `OHNE_ABSCHLUSS`
//  dit celles qui n'en ont pas encore, et c'est un manque qui se montre plutôt
//  qu'un silence. « Le fait a disparu » se lit d'une seule façon : la tâche
//  n'est plus dans la file. C'est à l'hôte de rappeler le dossier d'une tâche
//  fermée ; ici, une tâche introuvable est un dossier CLOS, pas une erreur.
// ------------------------------------------------------------
function abschlussVon(e, nochInDerListe) {
  const bedingung = ABSCHLUSS_BEDINGUNG[txt(e.regel)] || null;
  return teil(true, {
    bedingung,
    // `false` quand la règle n'a pas encore de condition écrite : on ne
    // fabrique pas de phrase à sa place.
    bedingungBekannt: !!bedingung,
    faktNochDa: nochInDerListe,
    geschlossen: !nochInDerListe,
  });
}

// ------------------------------------------------------------
//  LE VERLAUF — LES ÉCRITURES QUI VISENT CE DOSSIER.
//
//  Une entrée du journal « vise » le dossier quand sa `ref` porte l'identifiant
//  de la tâche. La comparaison est large à dessein : `ref` est tantôt une
//  chaîne, tantôt un objet, selon le module qui écrit. Ce qu'on ne sait pas
//  rapprocher n'entre pas, et le dossier ne prétend pas montrer tout le
//  journal.
// ------------------------------------------------------------
//  BUGS-947/S082-3 — UN IDENTIFIANT PLUS LONG N'EST PAS CELUI-LÀ. La
//  comparaison se faisait par `includes` : `ref` = « ln_fehlt:31 » visait le
//  dossier « ln_fehlt:3 », et le Verlauf de CE dossier montrait les écritures
//  d'un AUTRE fait — des gestes que personne n'avait posés là. Le rapprochement
//  reste large sur la FORME de `ref` (chaîne ou objet, selon le module qui
//  écrit), mais la valeur doit désormais être l'identifiant ENTIER. Une `ref`
//  composée (« a|b », « a, b ») est découpée sur ses séparateurs — jamais sur
//  « : », que l'identifiant porte lui-même.
const REF_TRENNER = /[|,;\s]+/;
const refStueckTrifft = (v, id) => {
  const s = txt(v);
  if (!s) return false;
  if (s === id) return true;
  return s.split(REF_TRENNER).some((t) => t === id);
};
const refTrifft = (ref, id) => {
  if (!ref || !id) return false;
  if (typeof ref === "string") return refStueckTrifft(ref, id);
  if (typeof ref === "object") return Object.values(ref).some((v) => refStueckTrifft(v, id));
  return false;
};

function verlaufVon(verlauf, id) {
  if (!Array.isArray(verlauf)) {
    return teil(false, { eintraege: [] }, "quelle_fehlt");
  }
  const eintraege = verlauf
    .filter((v) => v && refTrifft(v.ref, id))
    .map((v) => ({
      id: txt(v.id) || null, ts: txt(v.ts) || null, aktion: txt(v.aktion) || null,
      akteur: txt(v.akteur) || null, rolle: txt(v.rolle) || null,
      grund: txt(v.grund) || null, domaene: txt(v.domaene) || null,
    }))
    // Le journal est rendu le plus récent d'abord ; le dossier se lit DANS
    // L'ORDRE, du premier geste au dernier.
    .sort((a, b) => txt(a.ts).localeCompare(txt(b.ts)));
  return teil(true, { eintraege });
}

// ------------------------------------------------------------
//  LA PORTE.
// ------------------------------------------------------------
/** Le dossier d'une tâche de la file, rassemblé.
 *
 *  @param entscheidungId l'identifiant de la tâche (`e.id`).
 *  @param welt     le monde MESURÉ ; sans lui, rien n'est lisible.
 *  @param profil   le profil dont on emprunte les droits. EXIGÉ : la file
 *                  porte des droits, et rien ne la bornerait ici.
 *  @param ketten   le résultat de `kettenRepository.dossierStand`, lu par
 *                  l'hôte (porte asynchrone ; ce fichier reste pur).
 *  @param verlauf  les entrées du journal, ou `null` si non lu.
 *  @param aufschuebe les reports et refus, ou `null` si non lus.
 */
export function dossierFuer(entscheidungId, {
  welt = null, profil = null, ketten = null, verlauf = null,
  aufschuebe = null, jetzt = null, akte = null,
} = {}) {
  const id = txt(entscheidungId);
  // Wortlaut 454 : un dossier GARDÉ (`akte`, le registre des dossiers) se
  // montre même quand la file n'a pas été lue ou que le fait l'a quittée :
  // c'est son dernier état lu, et la page le dit section par section.
  const gehalten = akte && akte.fakt && txt(akte.fakt.id) ? akte.fakt : null;
  if (!fileGelesen(welt) && !gehalten) return { gelesen: false, grund: "quelle_fehlt", id };
  if (!txt(profil) && !gehalten) return { gelesen: false, grund: "ohne_profil", id };

  const alle = fileGelesen(welt) && txt(profil) ? entscheidungenFuer(profil, welt) : [];
  const live = alle.find((x) => x && txt(x.id) === id) || null;
  const e = live || gehalten;

  // LA TÂCHE N'EST PLUS DANS LA FILE et aucun dossier n a été gardé. Ce n'est
  // PAS une erreur : on le dit, et l'hôte renvoie à la liste des dossiers.
  if (!e) return { gelesen: false, grund: "nicht_gefunden", id, geschlossen: true };

  const kette = ketteVon(ketten);
  return {
    gelesen: true, grund: null, id,
    // `ausAkte` : la page montre le dernier état GARDÉ, pas la file du jour.
    ausAkte: !live,
    kopf: kopfVon(e),
    ursprung: ursprungVon(e),
    folgen: alle.length || live ? folgenVon(e, alle) : teil(false, { gruppen: [], anzahl: 0 }, "fakt_weg"),
    kette,
    beteiligte: beteiligteVon(e, kette),
    abschluss: abschlussVon(e, !!live),
    verlauf: verlaufVon(verlauf, id),
    aufschub: Array.isArray(aufschuebe)
      ? teil(true, { ...aufschubFuer(e, aufschuebe, txt(jetzt) || null) })
      : teil(false, { vertagt: null, ablehnungen: [] }, "quelle_fehlt"),
  };
}

/** Combien de sections ont vraiment parlé — pour que l'écran puisse le dire
 *  sans recompter lui-même. */
export function dossierStandLesen(d) {
  const teile = d && d.gelesen
    ? [d.ursprung, d.folgen, d.kette, d.beteiligte, d.abschluss, d.verlauf, d.aufschub]
    : [];
  const gelesen = teile.filter((t) => t && t.gelesen).length;
  return { gesamt: teile.length, gelesen, ungelesen: teile.length - gelesen };
}

/** Les règles qui portent une condition de clôture, et celles qui n'en ont
 *  pas encore. Un manque qui se compte est un manque qu'on peut combler ;
 *  un manque qui se tait reste. */
export function abschlussLuecken() {
  return ENTSCHEIDUNG_REGELN
    .filter((r) => !ABSCHLUSS_BEDINGUNG[r.regel])
    .map((r) => r.regel)
    .sort();
}
