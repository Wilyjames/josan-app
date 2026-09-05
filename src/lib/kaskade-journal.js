// ============================================================
//  05.09.2026 · S33, bord (2) — « PANNE RÉSEAU EN PLEINE CASCADE : AU RETOUR,
//  LA CASCADE EST SOIT ENTIÈRE SOIT NULLE, JAMAIS À MOITIÉ ».
//
//  CE QUI EXISTAIT. Les grandes cascades de la maison — le retrait d'un homme
//  (`verwaltung/repository.js#mitarbeiterEntfernt`), la suppression d'un
//  chantier (`lib/baustelleCascade.js#baustelleSidecarsLoeschen`) — sont des
//  suites de BRANCHES best-effort et SÉQUENTIELLES : chacune écrit dans son
//  magasin, chacune enveloppée d'un `try/catch` pour qu'un module injoignable
//  ne fasse pas échouer le geste entier. C'est la bonne doctrine pour l'homme
//  qui clique. Ce n'en est pas une pour la DONNÉE : une coupure entre la
//  deuxième et la troisième branche laisse trois branches faites, deux non
//  faites, et PERSONNE ne le sait — ni l'écran, ni le disque, ni le prochain
//  démarrage. Le geste est perdu au milieu, et rien ne le rejouera jamais.
//
//  CE QUE CE FICHIER POSE, et rien de plus : un JOURNAL D'INTENTIONS.
//   ① AVANT la première branche, l'intention s'écrit : QUOI (l'art), QUI
//     (l'acteur et son droit), SUR QUOI (les cibles), et QUELLES BRANCHES.
//   ② Chaque branche marque SON achèvement, une par une.
//   ③ Une branche qui tombe RETIRE sa marque d'achèvement — un demi-succès
//     d'une tentative précédente ne doit pas passer pour un succès.
//   ④ Quand toutes les branches sont là, l'intention SE FERME.
//   ⑤ Au démarrage suivant, ou au retour du réseau, une reprise rejoue les
//     branches non achevées, UNE SEULE FOIS — l'idempotence tient à
//     l'IDENTIFIANT DE CASCADE, qui est DÉTERMINISTE (art + cibles) : deux
//     tentatives du même geste écrivent dans la MÊME entrée, jamais deux.
//
//  POURQUOI LE JOURNAL LUI-MÊME EST BEST-EFFORT, et pourquoi c'est SÛR : une
//  marque d'achèvement qui n'a pas pu s'écrire laisse la branche « non
//  achevée ». La reprise la rejouera donc — une fois de trop, jamais une fois
//  de moins. Le journal ne peut se tromper QUE du côté du travail refait, et
//  les branches d'une cascade sont écrites pour être rejouables. Un journal
//  qui ferait échouer une suppression parce qu'il n'a pas pu noter serait la
//  faute inverse, et bien pire.
//
//  CE QUE CE FICHIER NE FAIT PAS. Il ne rejoue rien tout seul : il ne connaît
//  aucune cascade. `kaskadenWiederaufnahme(art, laeufer)` reçoit le rejoueur
//  du module concerné — la règle de chaque cascade reste chez elle.
// ============================================================
import { sGet, sSet, sSeriell } from "./storage.js";
import { clean, slug } from "./format.js";

export const KASKADE_JOURNAL_KEY = "state:kaskade_journal";

/** Combien d'intentions FERMÉES le journal garde derrière lui. Le journal est
 *  la liste de ce qui reste À FAIRE ; les fermées ne sont là que pour se
 *  relire après coup, et un journal qui grossit sans fin est un magasin qui
 *  finit par ne plus s'écrire. */
export const KASKADE_JOURNAL_ARCHIV = 20;

/** L'identifiant d'une cascade est DÉTERMINISTE : le même geste sur les mêmes
 *  cibles rend le même identifiant, à la reprise comme au premier essai.
 *  C'est toute l'idempotence — deux tentatives ne peuvent pas fabriquer deux
 *  intentions, donc la reprise ne peut pas rejouer deux fois.
 *
 *  La cible passe par `slug()` — la normalisation de la maison (minuscules,
 *  diacritiques retirés). C'est la MÊME règle, appliquée deux fois, qui rend
 *  le même résultat : un nom brut (« Köln Hbf ») et sa forme déjà normalisée
 *  par la cascade (« koln hbf ») donnent tous deux `koln-hbf`. Sans cela, un
 *  seul geste ouvrirait DEUX intentions et la reprise en oublierait une. */
export function kaskadeId(art, ziele = []) {
  const teile = [...new Set((Array.isArray(ziele) ? ziele : [ziele])
    .map(slug).filter(Boolean))].sort();
  return `${clean(art) || "kaskade"}:${teile.join("+") || "alles"}`;
}

const journalListe = async () => {
  const roh = await sGet(KASKADE_JOURNAL_KEY, []);
  return Array.isArray(roh) ? roh : [];
};

/** Une écriture du journal, sérialisée sur SA clef — deux branches qui
 *  marquent leur achèvement en même temps ne s'effacent pas l'une l'autre.
 *  `wandeln(alt)` rend `[liste, resultat]` ; rendre `null` en liste n'écrit
 *  rien. */
async function journalSchreiben(wandeln) {
  return sSeriell(KASKADE_JOURNAL_KEY, async () => {
    const alt = await journalListe();
    const [neu, ergebnis] = wandeln(alt);
    if (neu) await sSet(KASKADE_JOURNAL_KEY, neu);
    return ergebnis;
  });
}

/** Range la liste : les ouvertes d'abord (elles sont le sujet), puis les
 *  KASKADE_JOURNAL_ARCHIV dernières fermées. */
const beschneiden = (liste) => {
  const offen = liste.filter((e) => e && e.offen);
  const zu = liste.filter((e) => e && !e.offen);
  return [...offen, ...zu.slice(-KASKADE_JOURNAL_ARCHIV)];
};

/** ① L'INTENTION, écrite AVANT la première branche.
 *  Une intention ouverte portant le même identifiant n'est jamais doublée :
 *  la seconde tentative REJOINT la première (`versuche` +1) et garde ses
 *  marques d'achèvement — les branches déjà faites le restent tant qu'aucune
 *  ne se déclare tombée. */
export async function absichtSchreiben({ id = null, art = null, wer = null, drole = null,
  grund = null, ziele = [], zweige = [], details = null } = {}) {
  const kid = clean(id) || kaskadeId(art, ziele);
  const zw = [...new Set((Array.isArray(zweige) ? zweige : []).map(clean).filter(Boolean))];
  const zl = [...new Set((Array.isArray(ziele) ? ziele : [ziele]).map(clean).filter(Boolean))];
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    const eintrag = vorhanden
      ? { ...vorhanden,
        zweige: [...new Set([...(vorhanden.zweige || []), ...zw])],
        ziele: [...new Set([...(vorhanden.ziele || []), ...zl])],
        wer: wer ?? vorhanden.wer, drole: drole ?? vorhanden.drole,
        grund: grund ?? vorhanden.grund,
        versuche: (vorhanden.versuche || 1) + 1, letzterVersuchAm: jetzt }
      : { id: kid, art: clean(art) || null, wer: wer ?? null, drole: drole ?? null,
        grund: grund ?? null, ziele: zl, zweige: zw, erledigt: {}, fehler: {},
        offen: true, versuche: 1, begonnenAm: jetzt, letzterVersuchAm: jetzt,
        details: details ?? null };
    return [beschneiden([...alt.filter((e) => !(e && e.id === kid && e.offen)), eintrag]), eintrag];
  });
}

/** ② Une branche est là. */
export async function zweigErledigt(id, zweig, ergebnis = null) {
  const kid = clean(id), z = clean(zweig);
  if (!kid || !z) return null;
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    const fehler = { ...(vorhanden.fehler || {}) }; delete fehler[z];
    const eintrag = { ...vorhanden,
      zweige: vorhanden.zweige && vorhanden.zweige.includes(z)
        ? vorhanden.zweige : [...(vorhanden.zweige || []), z],
      erledigt: { ...(vorhanden.erledigt || {}), [z]: { am: jetzt, ergebnis } },
      fehler };
    return [alt.map((e) => (e === vorhanden ? eintrag : e)), eintrag];
  });
}

/** ③ Une branche est tombée. Elle PERD sa marque d'achèvement — sinon un
 *  succès d'une tentative précédente couvrirait l'échec de celle-ci, et la
 *  reprise passerait devant sans rien faire. */
export async function zweigGescheitert(id, zweig, fehler = null) {
  const kid = clean(id), z = clean(zweig);
  if (!kid || !z) return null;
  const jetzt = new Date().toISOString();
  const grund = clean(fehler && fehler.message ? fehler.message : fehler) || "unbekannt";
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    const erledigt = { ...(vorhanden.erledigt || {}) }; delete erledigt[z];
    const eintrag = { ...vorhanden,
      zweige: vorhanden.zweige && vorhanden.zweige.includes(z)
        ? vorhanden.zweige : [...(vorhanden.zweige || []), z],
      erledigt,
      fehler: { ...(vorhanden.fehler || {}), [z]: { am: jetzt, grund } } };
    return [alt.map((e) => (e === vorhanden ? eintrag : e)), eintrag];
  });
}

/** Les branches qu'il reste à faire, dans l'ordre déclaré. */
export function offeneZweige(eintrag) {
  const zw = (eintrag && eintrag.zweige) || [];
  const fertig = (eintrag && eintrag.erledigt) || {};
  return zw.filter((z) => !fertig[z]);
}

/** Toutes les branches déclarées sont-elles là ? Une intention SANS branche
 *  déclarée n'est jamais « entière » : on ne ferme pas ce qu'on n'a pas su
 *  décrire. */
export function alleZweigeDa(eintrag) {
  const zw = (eintrag && eintrag.zweige) || [];
  return zw.length > 0 && offeneZweige(eintrag).length === 0;
}

/** ④ L'intention se ferme — et seulement si toutes ses branches sont là.
 *  `erzwingen` n'existe pas : une cascade partielle qu'on fermerait de force
 *  serait exactement le mensonge que ce fichier répare. */
export async function absichtSchliessen(id) {
  const kid = clean(id);
  if (!kid) return null;
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    if (!alleZweigeDa(vorhanden)) return [null, { ...vorhanden, geschlossen: false }];
    const eintrag = { ...vorhanden, offen: false, beendetAm: jetzt };
    return [beschneiden(alt.map((e) => (e === vorhanden ? eintrag : e))), { ...eintrag, geschlossen: true }];
  });
}

/** Ce qui reste à faire. `art` filtre par famille de cascade. */
export async function offeneKaskaden(art = null) {
  const a = clean(art);
  return (await journalListe()).filter((e) => e && e.offen && (!a || e.art === a));
}

/** L'entrée d'un identifiant — ouverte ou fermée (lecture, pour les bancs et
 *  les écrans de diagnostic). */
export async function kaskadeLesen(id) {
  const kid = clean(id);
  return (await journalListe()).find((e) => e && e.id === kid) || null;
}

// ------------------------------------------------------------
//  ⑤ LA REPRISE.
//
//  Une reprise EN VOL est partagée, jamais doublée : deux appels simultanés
//  (l'écran qui remonte et le retour du réseau, dans la même seconde)
//  attendent la MÊME promesse. Séquentiellement, la garde est ailleurs et
//  elle est plus forte : la première reprise FERME l'intention, la seconde ne
//  trouve donc plus rien d'ouvert — « double reprise sans aucun effet double »
//  ne tient pas à un verrou, il tient au journal lui-même.
//
//  La carte est locale à l'onglet, et c'est assumé : elle n'est là que pour
//  la course d'une même page. Deux onglets qui reprendraient ensemble ne
//  peuvent produire que du travail refait — jamais du travail perdu — parce
//  que les branches d'une cascade sont rejouables.
// ------------------------------------------------------------
const inFlug = new Map();

/** Rejoue les cascades restées ouvertes.
 *  `laeufer(eintrag, offeneZweige)` porte la règle du module ; il DOIT
 *  refermer l'intention (par ses propres marques de branches) — ce fichier ne
 *  ferme jamais à sa place, pour qu'un rejoueur à moitié réussi laisse
 *  l'intention ouverte au tour suivant. */
export async function kaskadenWiederaufnahme(art = null, laeufer = null) {
  if (typeof laeufer !== "function") return [];
  const offen = await offeneKaskaden(art);
  const raus = [];
  for (const eintrag of offen) {
    if (inFlug.has(eintrag.id)) { raus.push(await inFlug.get(eintrag.id)); continue; }
    const lauf = (async () => {
      try {
        const ergebnis = await laeufer(eintrag, offeneZweige(eintrag));
        const nachher = await kaskadeLesen(eintrag.id);
        return { id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
          wiederaufgenommen: true, ergebnis,
          offen: !!(nachher && nachher.offen), fehler: null };
      } catch (e) {
        return { id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
          wiederaufgenommen: true, ergebnis: null, offen: true,
          fehler: clean(e && e.message) || "unbekannt" };
      }
    })();
    inFlug.set(eintrag.id, lauf);
    try { raus.push(await lauf); } finally { inFlug.delete(eintrag.id); }
  }
  return raus;
}
