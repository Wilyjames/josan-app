// ============================================================
//  K2 · 01.10.2026 — LE MOTEUR DE COUVERTURE DU DATENCENTER.
//  (Concept Datencenter, clause 267, version 3, §8 ; mission K2.)
//
//  LA QUESTION QU'IL RÉPOND, et c'est celle du concept mot pour mot : « pour
//  cet objet, cette activité et cette période, quelle exigence est satisfaite,
//  par quelle preuve, et pourquoi ? »
//
//  ============================================================
//  HUIT RÉSULTATS, PARCE QUE CINQ MENTAIENT PAR OMISSION.
//  `vollstaendigkeit` (modules/dateien/qualitaet.js) juge déjà une Baustelle
//  en cinq états : vorhanden, fehlt, abgelaufen, abgelehnt, pruefung. Ils
//  restent, et ce moteur en ajoute TROIS, parce qu'un manque doit se
//  distinguer d'un inconnu :
//
//   · `teilweise`      une partie seulement du besoin est couverte, et ce qui
//                      manque est NOMMÉ (les jours, les personnes, les zones) ;
//   · `konflikt`       deux preuves s'opposent pour la même exigence et le
//                      même objet (acceptée ici, refusée là) : on ne conclut
//                      pas, on montre les deux ;
//   · `nicht_bewertet` une source, une règle ou une donnée nécessaire est
//                      indisponible.
//
//  LA RÈGLE QUI NE CÈDE JAMAIS : l'inconnu ne devient ni « couvert » ni
//  « manquant », et une absence d'accès ne prouve pas une absence de pièce.
//  Une source illisible rend `nicht_bewertet` EN LA NOMMANT, jamais `fehlt` —
//  c'est la même règle que `stand().fehlendeQuellen` du lecteur, portée
//  jusqu'au jugement.
//
//  ============================================================
//  AUCUNE OBLIGATION N'EST INVENTÉE ICI (concept §8, et règle de la maison :
//  « rien n'est inventé »). Le catalogue se LIT de ce que la maison a déjà :
//  les types `pflicht` et `voraussetzungFuerFunktionen` de la Verwaltung, le
//  régime `dokumentRegel` (`auch_fehlend` ou `nur_abgelaufen`), les seuils de
//  péremption. Ce fichier ne décide pas qu'une pièce est due : il lit qui l'a
//  décidé, et il garde SA source, SON autorité et SA version avec le résultat,
//  pour qu'une décision passée se relise avec la règle qui valait alors (§9).
//
//  ET UNE PREUVE NON CONFIRMÉE NE PROUVE RIEN. Un Zeiger proposé par l'app et
//  pas encore confirmé par un humain ne compte dans aucune couverture : c'est
//  `zeigerBeweisend` (register.js) qui tranche, et ce fichier ne refiltre pas
//  lui-même. Une couverture qui deviendrait verte grâce à une proposition
//  serait le pire faux vert que K2 puisse produire.
//
//  Logique pure : aucune I/O, aucune horloge, aucun React. Le jour de
//  référence (`stichtag`) vient de l'appelant.
// ============================================================
import { zeigerBeweisend } from "./register.js";

/** Les huit résultats. Les cinq premiers sont ceux de `vollstaendigkeit`,
 *  repris tels quels pour qu'un écran n'ait pas deux vocabulaires. */
export const DECKUNG = Object.freeze({
  GEDECKT: "gedeckt",
  TEILWEISE: "teilweise",
  FEHLT: "fehlt",
  ABGELAUFEN: "abgelaufen",
  PRUEFUNG: "pruefung",
  ABGELEHNT: "abgelehnt",
  KONFLIKT: "konflikt",
  NICHT_BEWERTET: "nicht_bewertet",
});

export const DECKUNG_ALLE = Object.freeze(Object.values(DECKUNG));

/** Ce que chaque résultat DIT, en allemand, pour l'écran. Aucun n'est une
 *  phrase de confort : chacun nomme ce qu'il affirme et ce qu'il n'affirme
 *  pas. */
export const DECKUNG_SATZ = Object.freeze({
  gedeckt: "Die anwendbare Regel ist durch angenommene Nachweise gedeckt.",
  teilweise: "Nur zum Teil gedeckt: was fehlt, ist benannt.",
  fehlt: "Die Anforderung ist bekannt, und in den gelesenen Quellen liegt kein zulässiger Nachweis.",
  abgelaufen: "Die Gültigkeit deckt den verlangten Zeitraum nicht.",
  pruefung: "Ein Nachweis liegt vor, seine Prüfung fehlt.",
  abgelehnt: "Der Nachweis wurde für diesen Zweck abgelehnt, mit Grund.",
  konflikt: "Unvereinbare Quellen oder Fassungen: hier wird nichts geschlossen.",
  nicht_bewertet: "Nicht bewertet: eine Quelle, eine Regel oder eine Angabe fehlt.",
});

/** Le régime que la maison applique aux pièces manquantes. Il se LIT
 *  (`dokumentRegel`), il ne se décide pas ici. `nur_abgelaufen` est le réglage
 *  de production d'aujourd'hui : une pièce ABSENTE n'y bloque pas, seule une
 *  pièce périmée bloque. */
export const REGIME = Object.freeze({ AUCH_FEHLEND: "auch_fehlend", NUR_ABGELAUFEN: "nur_abgelaufen" });

const txt = (v) => String(v == null ? "" : v).trim();
const tag = (v) => {
  const s = txt(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // UN JOUR RESTE UN JOUR (règle n°252, et le piège mesuré dans
  // `vollstaendigkeit` : un `toISOString()` rendait la veille, donc
  // « vorhanden » pour un plan de sécurité périmé).
  return s.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};
const liste = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : null);

// ------------------------------------------------------------
//  L'EXIGENCE, VERSIONNÉE
// ------------------------------------------------------------

/**
 *  Une exigence du catalogue. Elle porte sa SOURCE, son AUTORITÉ et sa
 *  VERSION de règle, parce qu'une décision passée doit se relire avec la règle
 *  qui valait alors et qu'une modification du catalogue ne réécrit aucune
 *  décision (§9).
 *
 *  `blockierend` dit si l'exigence ferme une porte. Il ne s'invente pas : il
 *  vient du régime et du type, et une exigence dont personne n'a dit qu'elle
 *  bloque ne bloque pas.
 */
export function normAnforderung(a) {
  if (!a || typeof a !== "object") return null;
  const code = txt(a.code);
  if (!code) return null;
  const regime = txt(a.regime);
  return {
    code,
    bezeichnung: txt(a.bezeichnung) || null,
    // D'où vient l'obligation : le type de document de la Verwaltung, une
    // règle de la maison, un contrat. Inconnue reste inconnue.
    quelle: txt(a.quelle) || null,
    autoritaet: txt(a.autoritaet) || null,
    regelVersion: txt(a.regelVersion) || null,
    gilt: a.gilt && typeof a.gilt === "object"
      ? { von: tag(a.gilt.von), bis: tag(a.gilt.bis) } : { von: null, bis: null },
    // Pour qui : `[]` veut dire « pour tout le monde » (un `pflicht`), une
    // liste nomme les fonctions concernées. `null` veut dire qu'on ne sait pas.
    funktionen: liste(a.funktionen) ? liste(a.funktionen).map(txt).filter(Boolean) : null,
    typ: txt(a.typ) || null,
    regime: Object.values(REGIME).includes(regime) ? regime : REGIME.NUR_ABGELAUFEN,
    blockierend: a.blockierend === true,
  };
}

/**
 *  LE CATALOGUE, LU DE CE QUE LA MAISON A DÉJÀ. `typen` sont les
 *  `dokumentTypen` de la Verwaltung, tels quels ; `regime` est le
 *  `dokumentRegel` du moment. Rien n'est ajouté : un type qui n'est ni
 *  `pflicht` ni exigé pour une fonction N'EST PAS une exigence, et il ne sort
 *  pas d'ici.
 */
export function anforderungenAusTypen(typen, { regime = REGIME.NUR_ABGELAUFEN, regelVersion = null, autoritaet = "Verwaltung" } = {}) {
  const aus = [];
  for (const t of liste(typen) || []) {
    const fuer = liste(t.voraussetzungFuerFunktionen);
    const pflicht = t.pflicht === true;
    if (!pflicht && !(fuer && fuer.length)) continue;
    aus.push(normAnforderung({
      code: txt(t.id) || txt(t.name),
      bezeichnung: txt(t.name) || null,
      quelle: "dokumentTypen",
      autoritaet,
      regelVersion,
      typ: txt(t.id) || txt(t.name),
      // Un `pflicht` ne nomme aucune fonction : il les ferme toutes.
      funktionen: pflicht ? [] : fuer.map(txt).filter(Boolean),
      regime,
      // Le blocage suit le régime : une pièce périmée ferme toujours, une
      // pièce absente seulement sous `auch_fehlend` (c'est la règle que la
      // maison applique déjà à la planification).
      blockierend: true,
    }));
  }
  return aus;
}

// ------------------------------------------------------------
//  LE JUGEMENT
// ------------------------------------------------------------

/** Le résultat, toujours de la même forme. `belege` sont les preuves
 *  retenues, `fehlend` ce qui manque et qui est NOMMÉ, `erklaerung` la phrase
 *  du résultat. */
const ergebnis = (code, extra = {}) => Object.freeze({
  ergebnis: code,
  erklaerung: DECKUNG_SATZ[code],
  belege: [],
  fehlend: [],
  ...extra,
});

/** Une entrée du lecteur prouve-t-elle CETTE exigence pour CET objet ?
 *  Trois conditions, et chacune est une règle écrite : le type correspond ;
 *  un Zeiger OUVERT ET CONFIRMÉ la relie à l'objet ; la pièce n'est pas à la
 *  corbeille. Une proposition non confirmée ne passe pas. */
function belegtDiese(e, anforderung, ziel) {
  if (!e || e.geloescht) return false;
  const typ = txt(anforderung.typ);
  if (typ && txt(e.typ) !== typ && txt(e.kategorie) !== typ) return false;
  const zeiger = Array.isArray(e.zeiger) ? e.zeiger : null;
  // `null` veut dire « les Zeiger n'ont pas été lus » : on ne conclut pas que
  // la pièce ne vise personne.
  if (zeiger == null) return false;
  if (!ziel) return zeiger.some(zeigerBeweisend);
  return zeiger.some((z) => zeigerBeweisend(z)
    && z.ziel && txt(z.ziel.art) === txt(ziel.art) && txt(z.ziel.id) === txt(ziel.id));
}

/** La validité d'une pièce au jour demandé. Rend `true`, `false`, ou `null`
 *  quand la pièce ne dit pas sa validité : un inconnu ne se juge pas. */
function gueltigAm(e, stichtag) {
  const bis = e.gueltig ? tag(e.gueltig.bis) : null;
  const von = e.gueltig ? tag(e.gueltig.von) : null;
  const t = tag(stichtag);
  if (!t) return null;
  if (!bis && !von) return null;
  if (von && von > t) return false;
  if (bis && bis < t) return false;
  return true;
}

/**
 *  LE JUGEMENT D'UNE EXIGENCE, pour un objet et un jour.
 *
 *    deckeAnforderung(anforderung, eintraege, { ziel, stichtag, funktionen, stand })
 *
 *  `stand` est celui du lecteur (`dokumentLeser.stand()`) : SI UNE SOURCE A
 *  MANQUÉ, le résultat est `nicht_bewertet` et la source est nommée. C'est la
 *  première question posée, avant toute autre, parce qu'un jugement rendu sur
 *  une lecture partielle est un faux vert ou un faux rouge, jamais une mesure.
 */
export function deckeAnforderung(anforderung, eintraege, { ziel = null, stichtag = null, funktionen = null, stand = null } = {}) {
  const a = normAnforderung(anforderung);
  if (!a) return ergebnis(DECKUNG.NICHT_BEWERTET, { fehlend: [{ art: "anforderung", text: "Anforderung unlesbar" }] });

  // ① UNE LECTURE PARTIELLE NE SE JUGE PAS.
  const fehlendeQuellen = stand && Array.isArray(stand.fehlendeQuellen) ? stand.fehlendeQuellen : null;
  if (fehlendeQuellen == null) {
    return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a,
      fehlend: [{ art: "quellen", text: "Nicht bekannt, ob alle Quellen gelesen wurden" }] });
  }
  if (fehlendeQuellen.length) {
    return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a,
      fehlend: fehlendeQuellen.map((q) => ({ art: "quelle", quelle: q, text: "Quelle nicht lesbar" })) });
  }

  // ② L'EXIGENCE S'APPLIQUE-T-ELLE À CET HOMME ? Une exigence qui ne vise
  //    personne ici n'est ni couverte ni manquante : elle ne s'applique pas,
  //    et le dire est plus juste que de la compter verte.
  if (a.funktionen && a.funktionen.length && funktionen != null) {
    const hat = new Set((liste(funktionen) || []).map((f) => txt(f).toUpperCase()));
    const trifft = a.funktionen.some((f) => hat.has(txt(f).toUpperCase()));
    if (!trifft) return ergebnis(DECKUNG.GEDECKT, { anforderung: a, nichtAnwendbar: true,
      erklaerung: "Diese Anforderung gilt für diese Funktionen nicht." });
  }

  // ③ L'exigence est-elle en vigueur au jour demandé ?
  const t = tag(stichtag);
  if (!t) return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a,
    fehlend: [{ art: "stichtag", text: "Kein Stichtag: ohne Tag wird nichts beurteilt" }] });
  if ((a.gilt.von && a.gilt.von > t) || (a.gilt.bis && a.gilt.bis < t)) {
    return ergebnis(DECKUNG.GEDECKT, { anforderung: a, nichtAnwendbar: true,
      erklaerung: "Diese Anforderung galt an diesem Tag nicht." });
  }

  // ④ Les pièces qui prétendent la couvrir.
  const kandidaten = (liste(eintraege) || []).filter((e) => belegtDiese(e, a, ziel));
  if (!kandidaten.length) {
    // LE RÉGIME DÉCIDE, ET IL SE LIT. Sous `nur_abgelaufen`, une pièce absente
    // n'est pas un blocage : c'est le réglage de production d'aujourd'hui, et
    // l'inventer strict ici ferait mentir l'écran sur ce que la maison exige.
    return ergebnis(DECKUNG.FEHLT, { anforderung: a,
      blockierend: a.blockierend && a.regime === REGIME.AUCH_FEHLEND,
      fehlend: [{ art: "beleg", typ: a.typ, text: "Kein zulässiger Nachweis in den gelesenen Quellen" }] });
  }

  // ⑤ Un refus explicite et une acceptation sur la même exigence : conflit.
  //    On ne choisit pas le plus récent — on montre les deux.
  const abgelehnt = kandidaten.filter((e) => e.zustand && txt(e.zustand.bearbeitung) === "abgelehnt");
  const uneinheitlich = kandidaten.filter((e) => e.zustand && txt(e.zustand.bearbeitung) === "uneinheitlich");
  if (uneinheitlich.length || (abgelehnt.length && abgelehnt.length < kandidaten.length)) {
    return ergebnis(DECKUNG.KONFLIKT, { anforderung: a,
      belege: kandidaten.map((e) => e.wurzel),
      fehlend: [{ art: "konflikt", text: "Dasselbe Dokument trägt unvereinbare Stände" }] });
  }
  if (abgelehnt.length === kandidaten.length) {
    return ergebnis(DECKUNG.ABGELEHNT, { anforderung: a, belege: kandidaten.map((e) => e.wurzel) });
  }

  // ⑥ La validité au jour demandé. `null` = la pièce ne dit pas sa validité :
  //    elle ne devient pas valable pour autant, elle reste à vérifier.
  const gueltige = [], abgelaufene = [], ungewisse = [];
  for (const e of kandidaten) {
    const g = gueltigAm(e, t);
    if (g === true) gueltige.push(e);
    else if (g === false) abgelaufene.push(e);
    else ungewisse.push(e);
  }
  if (gueltige.length) {
    return ergebnis(DECKUNG.GEDECKT, { anforderung: a, belege: gueltige.map((e) => e.wurzel),
      blockierend: false });
  }
  if (abgelaufene.length && !ungewisse.length) {
    return ergebnis(DECKUNG.ABGELAUFEN, { anforderung: a, belege: abgelaufene.map((e) => e.wurzel),
      blockierend: a.blockierend,
      fehlend: [{ art: "gueltigkeit", text: "Gültigkeit deckt den Stichtag nicht", bis: abgelaufene
        .map((e) => (e.gueltig ? tag(e.gueltig.bis) : null)).filter(Boolean).sort().pop() || null }] });
  }
  // Une pièce est là, sa validité ou sa vérification manque : « à vérifier »,
  // et surtout pas « couvert ».
  return ergebnis(DECKUNG.PRUEFUNG, { anforderung: a,
    belege: [...ungewisse, ...abgelaufene].map((e) => e.wurzel),
    fehlend: [{ art: "pruefung", text: "Nachweis vorhanden, Gültigkeit oder Prüfung fehlt" }] });
}

/**
 *  LA COUVERTURE D'UN OBJET : chaque exigence jugée, puis une synthèse.
 *
 *  LA SYNTHÈSE NE CACHE JAMAIS UNE EXIGENCE BLOQUANTE DERRIÈRE DES ÉLÉMENTS
 *  SECONDAIRES SATISFAITS (§8). Un pourcentage dit son périmètre ; il ne
 *  remplace pas le verdict. Et un seul `nicht_bewertet` suffit à empêcher un
 *  « tout est couvert » : on ne conclut pas sur ce qu'on n'a pas lu.
 */
export function deckungFuerObjekt(anforderungen, eintraege, { ziel = null, stichtag = null, funktionen = null, stand = null } = {}) {
  const liste1 = (liste(anforderungen) || []).map(normAnforderung).filter(Boolean);
  const ergebnisse = liste1.map((a) => deckeAnforderung(a, eintraege, { ziel, stichtag, funktionen, stand }));
  const zaehle = (code) => ergebnisse.filter((r) => r.ergebnis === code && !r.nichtAnwendbar).length;
  const anwendbar = ergebnisse.filter((r) => !r.nichtAnwendbar);
  const blockierendOffen = anwendbar.filter((r) => r.blockierend === true);
  const nichtBewertet = zaehle(DECKUNG.NICHT_BEWERTET);
  const gedeckt = anwendbar.filter((r) => r.ergebnis === DECKUNG.GEDECKT).length;

  let gesamt;
  if (!anwendbar.length) gesamt = DECKUNG.NICHT_BEWERTET;
  else if (nichtBewertet) gesamt = DECKUNG.NICHT_BEWERTET;
  else if (zaehle(DECKUNG.KONFLIKT)) gesamt = DECKUNG.KONFLIKT;
  else if (blockierendOffen.length) gesamt = blockierendOffen[0].ergebnis;
  else if (gedeckt === anwendbar.length) gesamt = DECKUNG.GEDECKT;
  // « PARTIELLEMENT COUVERT » VEUT DIRE QU UNE PARTIE L EST. Quand RIEN ne
  // l est, le dire « partiel » adoucit un zéro : le banc l a trouvé sur le
  // régime de production, où aucune exigence ne bloque et où deux exigences
  // manquantes se rendaient « teilweise ». Sans couverture aucune, le résultat
  // est celui des exigences elles-mêmes quand elles s accordent, et « fehlt »
  // quand elles divergent — jamais un mot plus doux que les faits.
  else if (gedeckt === 0) {
    const arten = [...new Set(anwendbar.map((r) => r.ergebnis))];
    gesamt = arten.length === 1 ? arten[0] : DECKUNG.FEHLT;
  } else gesamt = DECKUNG.TEILWEISE;

  return {
    ziel: ziel ? { art: txt(ziel.art), id: txt(ziel.id) } : null,
    stichtag: tag(stichtag),
    ergebnis: gesamt,
    erklaerung: DECKUNG_SATZ[gesamt],
    // Le périmètre du compte, dit avec le compte : un nombre sans son
    // périmètre est une opinion.
    anteil: { gedeckt, anwendbar: anwendbar.length, gesamt: ergebnisse.length },
    blockierend: blockierendOffen.map((r) => r.anforderung && r.anforderung.code).filter(Boolean),
    nichtBewertet,
    ergebnisse,
  };
}

// ------------------------------------------------------------
//  LE PONT : DE CE QUE LA MAISON A LU, À LA COUVERTURE.
// ------------------------------------------------------------

/**
 *  LA COUVERTURE D'UN OBJET, à partir de ce que l'appelant a DÉJÀ lu.
 *
 *    deckungAusLesung({ eintraege, stand, typen, regime, regelVersion,
 *                       ziel, stichtag, funktionen })
 *
 *  `eintraege` et `stand` viennent de `dokumentLeser` (`leseDatencenter`), et
 *  `typen` des `dokumentTypen` de la Verwaltung. C'est tout : cette fonction
 *  ne lit RIEN elle-même, pour rester pure et mesurable sans monde.
 *
 *  LE RÉGIME NE SE RÉINVENTE PAS ICI. La maison a déjà son résolveur,
 *  `dokumentRegel(einstellungen)` dans `modules/verwaltung/logic.js`, avec son
 *  défaut `nur_abgelaufen` et ses deux valeurs. L'appelant le lit là-bas et le
 *  passe ; écrire un second défaut ici, c'est fabriquer deux vérités qui
 *  divergeront le jour où Wilfrid changera la sienne.
 *
 *  ET LE CATALOGUE N'INVENTE TOUJOURS RIEN : un type qui n'est ni `pflicht`
 *  ni exigé pour une fonction n'est pas une exigence et ne sort pas d'ici.
 */
export function deckungAusLesung({ eintraege = [], stand = null, typen = [], regime = REGIME.NUR_ABGELAUFEN,
  regelVersion = null, autoritaet = "Verwaltung", ziel = null, stichtag = null, funktionen = null } = {}) {
  const anforderungen = anforderungenAusTypen(typen, { regime, regelVersion, autoritaet });
  const d = deckungFuerObjekt(anforderungen, eintraege, { ziel, stichtag, funktionen, stand });
  // Le catalogue employé voyage avec le résultat : une décision passée doit
  // pouvoir se relire avec la règle qui valait alors (§9).
  return { ...d, katalog: { anzahl: anforderungen.length, regime, regelVersion, autoritaet } };
}
