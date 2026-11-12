// ============================================================
//  LOT M · 02.10.2026 — LE RETOUR « HILFREICH » ET L'INDICATEUR
//  (concept v4 §8.5 : « part des questions comprises et part des réponses
//   jugées hilfreich, par profil » ; clause 340).
//
//  CE QUE CE FICHIER EST. Une ligne par réponse JUGÉE, sur l'appareil, et le
//  calcul qui en sort. Rien ne part sur le réseau : même classe que
//  l'historique et les favoris (`gedaechtnis.js`), stockage INJECTÉ, fonctions
//  pures, jouables sans navigateur.
//
//  CE QUE L'INDICATEUR EST, ET CE QU'IL N'EST PAS. Il compte CET APPAREIL, et
//  il le dit : `quelle: "geraet"`. La fenêtre 1 porte à le propriétaire la question
//  d'un indicateur de MAISON, qui exigerait une clef de magasin, une classe de
//  données et un droit de lecture. Tant que cette décision n'est pas prise, un
//  chiffre présenté comme celui de la maison serait faux, et un chiffre faux
//  est pire qu'un chiffre absent.
//
//  UN TAUX SANS ÉCHANTILLON N'EST PAS ZÉRO. Sans une seule réponse jugée, la
//  part des « hilfreich » vaut `null` et non 0 : zéro voudrait dire que rien
//  n'a aidé, alors que personne n'a encore répondu. Même règle pour la part
//  des questions comprises. Trois états partout : `null` = non lu ou non
//  mesuré, `[]` = lu et vide, liste = lu.
//
//  UNE PERSONNE PEUT CHANGER D'AVIS. Un second jugement sur la MÊME réponse
//  remplace le premier, il ne s'ajoute pas : deux lignes pour une réponse
//  compteraient deux fois une seule opinion.
// ============================================================

/** La clef sur l'appareil, tranchée par la fenêtre 1 le 02.10.2026. */
export const RUECKMELDUNG_KEY = "josan:assistent:rueckmeldung";
/** Le plafond. Plus haut que le Verlauf (50) : un indicateur se nourrit du
 *  nombre, et une ligne de jugement pèse quelques dizaines d'octets. */
export const RUECKMELDUNG_MAX = 200;

/** Les deux jugements, et rien entre les deux : « peut-être » ne se mesure
 *  pas, et une échelle à cinq crans demande une décision de le propriétaire. */
export const URTEIL = Object.freeze({ HILFREICH: "hilfreich", NICHT: "nicht_hilfreich" });
export const URTEILE = Object.freeze([URTEIL.HILFREICH, URTEIL.NICHT]);

export const RUECKMELDUNG_REFUS = Object.freeze({
  ohne_frage: { code: "ohne_frage", text: "Ohne Frage: es gibt nichts zu beurteilen." },
  unbekanntes_urteil: { code: "unbekanntes_urteil", text: "Unbekanntes Urteil: es wird nichts eingetragen." },
  ungelesen: { code: "ungelesen", text: "Die Rückmeldungen wurden nicht gelesen: es wird nichts überschrieben." },
});

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();

/** L'identité d'une réponse jugée : sa question, telle qu'elle a été posée.
 *  Deux fois la même question donne la même clef — c'est voulu : la personne
 *  juge LA RÉPONSE à cette question, et son dernier avis vaut. */
export const rueckmeldungSchluessel = (frage) => txt(frage).toLowerCase();

// ------------------------------------------------------------
//  L'APPAREIL
// ------------------------------------------------------------
function listeLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  let roh;
  try { roh = speicher.getItem(RUECKMELDUNG_KEY); } catch { return null; }
  if (roh == null || roh === "") return [];
  try {
    const v = JSON.parse(roh);
    return Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : null;
  } catch { return null; }
}

function listeSchreiben(speicher, liste) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { speicher.setItem(RUECKMELDUNG_KEY, JSON.stringify(liste)); return true; } catch { return false; }
}

/** Les jugements, le plus récent d'abord ; `null` si le stockage se tait. */
export const rueckmeldungenLesen = (speicher) => listeLesen(speicher);

/**
 *  UN JUGEMENT, tel que l'écran le pose sous une réponse.
 *
 *  @param p `{ frage, urteil, profil, familie, sprache, erkannt, zeit }`
 *           `erkannt` dit si l'assistant avait COMPRIS la question : c'est la
 *           seconde moitié de l'indicateur du §8.5, et elle ne se devine pas
 *           après coup — l'écran la tient au moment du jugement.
 *  @returns l'entrée, ou `{ refus }`.
 */
export function rueckmeldungNeu({ frage, urteil, profil = null, familie = null,
  sprache = null, erkannt = null, zeit = null } = {}) {
  const f = txt(frage);
  if (!f) return { refus: RUECKMELDUNG_REFUS.ohne_frage };
  const u = txt(urteil);
  if (!URTEILE.includes(u)) return { refus: RUECKMELDUNG_REFUS.unbekanntes_urteil };
  return {
    schluessel: rueckmeldungSchluessel(f),
    frage: f,
    urteil: u,
    profil: txt(profil) || null,
    familie: txt(familie) || null,
    sprache: txt(sprache) || null,
    // `null` quand l'écran ne l'a pas dit : un inconnu ne devient pas un
    // « non compris », qui est un fait tout différent.
    erkannt: erkannt === true ? true : (erkannt === false ? false : null),
    zeit: zeit || new Date().toISOString(),
  };
}

/** Pose le jugement en tête, en REMPLAÇANT celui de la même réponse. Rend la
 *  liste neuve, ou `null` : on n'écrase jamais ce qu'on n'a pas lu. */
export function rueckmeldungMerken(speicher, eintrag) {
  if (!eintrag || eintrag.refus) return null;
  const alt = rueckmeldungenLesen(speicher);
  if (alt === null) return null;
  //  BUGS-947/S038-6 — SUR UN APPAREIL PARTAGÉ, UN PROFIL EFFAÇAIT L'AUTRE.
  //  La clé d'une réponse est la question en minuscules — la même pour tout le
  //  monde. Le filtre retirait donc TOUTE entrée portant cette clé, quel que
  //  soit son profil : le « pas utile » de la Lohnbuchhaltung emportait le
  //  « utile » de la Koordination, et la mesure (`rueckmeldungKennzahl`, qui
  //  compte PAR PROFIL) perdait des avis. Un jugement remplace celui du MÊME
  //  profil sur la MÊME question, et rien d'autre.
  const selbes = (e) => txt(e.schluessel) === eintrag.schluessel
    && txt(e.profil) === txt(eintrag.profil);
  const neu = [eintrag, ...alt.filter((e) => e && !selbes(e))]
    .slice(0, RUECKMELDUNG_MAX);
  return listeSchreiben(speicher, neu) ? neu : null;
}

/** Le jugement déjà posé sur cette réponse, ou `null` : l'écran montre alors
 *  son bouton comme choisi, au lieu de demander deux fois.
 *
 *  S038-6 : la liste peut désormais porter DEUX jugements sur la même question,
 *  un par profil. Avec un profil donné, c'est le SIEN qu'on rend — sinon
 *  l'écran de la Lohnbuchhaltung montrerait le bouton choisi par la
 *  Koordination. Sans profil (un appel ancien), le plus récent, comme avant. */
export function urteilFuer(liste, frage, profil = undefined) {
  if (!Array.isArray(liste)) return null;
  const s = rueckmeldungSchluessel(frage);
  if (!s) return null;
  const meine = liste.filter((x) => x && txt(x.schluessel) === s);
  if (!meine.length) return null;
  if (profil === undefined) return txt(meine[0].urteil);
  const p = txt(profil);
  const e = meine.find((x) => txt(x.profil) === p);
  return e ? txt(e.urteil) : null;
}

/**
 *  L'INDICATEUR DU §8.5, et ce qu'il ne prétend pas être.
 *
 *  @returns `null` tant que la liste n'a pas été lue. Sinon :
 *    `{ quelle: "geraet", gesamt, hilfreich, nicht, anteilHilfreich,
 *       beurteilt, erkannt, nichtErkannt, anteilErkannt, jeProfil }`
 *    où les deux parts valent `null` SANS ÉCHANTILLON — jamais 0 %.
 */
export function rueckmeldungKennzahl(liste, { profil = null } = {}) {
  if (!Array.isArray(liste)) return null;
  const p = txt(profil);
  const mein = p ? liste.filter((e) => e && txt(e.profil) === p) : liste;
  const hilfreich = mein.filter((e) => txt(e.urteil) === URTEIL.HILFREICH).length;
  const nicht = mein.filter((e) => txt(e.urteil) === URTEIL.NICHT).length;
  const beurteilt = hilfreich + nicht;
  // LA PART DES QUESTIONS COMPRISES ne se calcule que sur les lignes qui le
  // DISENT : une ligne dont l'écran n'a pas noté la reconnaissance n'est ni un
  // succès ni un échec, elle est hors du compte, et le compte le dit.
  const mitErkannt = mein.filter((e) => e.erkannt === true || e.erkannt === false);
  const erkannt = mitErkannt.filter((e) => e.erkannt === true).length;
  const teil = (zaehler, nenner) => (nenner > 0 ? Math.round((zaehler / nenner) * 100) : null);
  const jeProfil = {};
  for (const e of liste) {
    const k = txt(e && e.profil);
    if (!k) continue;
    if (!jeProfil[k]) jeProfil[k] = { hilfreich: 0, nicht: 0, anteilHilfreich: null };
    if (txt(e.urteil) === URTEIL.HILFREICH) jeProfil[k].hilfreich += 1;
    else if (txt(e.urteil) === URTEIL.NICHT) jeProfil[k].nicht += 1;
  }
  for (const k of Object.keys(jeProfil)) {
    const z = jeProfil[k];
    z.anteilHilfreich = teil(z.hilfreich, z.hilfreich + z.nicht);
  }
  return {
    // CE CHIFFRE COMPTE CET APPAREIL, et il le dit lui-même : un indicateur de
    // maison exige une clef de magasin, une classe de données et un droit de
    // lecture, et cette décision appartient à le propriétaire.
    quelle: "geraet",
    gesamt: mein.length,
    hilfreich,
    nicht,
    beurteilt,
    anteilHilfreich: teil(hilfreich, beurteilt),
    erkannt,
    nichtErkannt: mitErkannt.length - erkannt,
    gemessenErkannt: mitErkannt.length,
    anteilErkannt: teil(erkannt, mitErkannt.length),
    jeProfil,
  };
}
