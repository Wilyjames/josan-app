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
// K2 · 01.10.2026 (suite) : LA COMPARAISON DES FONCTIONS EST CELLE DE LA
// MAISON. Ce fichier comparait « SIPO » et « 100 SI » en majuscules nues :
// le catalogue les tient pour la MÊME fonction, `maPlanbar` aussi, et le
// moteur les tenait pour deux. Une exigence posée sur « 100 SI » se disait
// alors « ne s'applique pas » à un homme inscrit « SIPO » : un faux vert, et
// le banc `k2-ein-richter-nicht-drei` l'a mesuré. La clef vient donc de
// `funktionsSchluessel`, la seule de la maison, jamais d'une seconde.
import { funktionsSchluessel } from "../../modules/verwaltung/logic.js"; import { mitStandardFunktion } from "../funktionen.js"; import { istPflichtAusnahmeTyp, PFLICHT_AUSNAHME } from "../../modules/verwaltung/pflichtAusnahme.js";   // Hotfix Sperre 10.11.2026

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
    // K2 : la catégorie du centre où vit la preuve attendue, pour savoir si le
    // lecteur a le DROIT de la voir (une absence d accès ne prouve rien).
    kategorie: txt(a.kategorie) || null,
    regime: Object.values(REGIME).includes(regime) ? regime : REGIME.NUR_ABGELAUFEN, ...(liste(a.ausser) && a.ausser.length ? { ausser: a.ausser.map(txt).filter(Boolean) } : {}),   // Hotfix Sperre 10.11.2026 : les fonctions qu'un Pflicht (Bahnarzt, Psycho) NE ferme PAS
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
      kategorie: "ma_dokument",
      // Un `pflicht` ne nomme aucune fonction : il les ferme toutes — sauf Bahnarzt / Psycho, qui ne ferment pas Helfer, BAE, SAS (10.11.2026, pflichtAusnahme.js).
      funktionen: pflicht ? [] : fuer.map(txt).filter(Boolean), ...(istPflichtAusnahmeTyp(t) ? { ausser: [...PFLICHT_AUSNAHME.funktionen] } : {}),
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
 *  quand la pièce ne dit pas sa validité : un inconnu ne se juge pas.
 *
 *  K2 · UNE PIÈCE SANS ÉCHÉANCE N'EST PAS UNE PIÈCE À L'ÉCHÉANCE INCONNUE.
 *  La maison a tranché (Q28, `maPlanbar` : `!d.ablaufAm || …`) : un document
 *  du dossier sans `ablaufAm` (un Arbeitsvertrag) VAUT. Le lecteur le dit par
 *  `gueltig.unbefristet: true`, posé SEULEMENT là où la source a ce champ et
 *  le laisse vide ; une source qui n'a pas de notion de validité garde
 *  `null`, et reste « à vérifier ». Confondre les deux, c'était refuser la
 *  couverture que la porte de planification accorde. */
function gueltigAm(e, stichtag) {
  const bis = e.gueltig ? tag(e.gueltig.bis) : null;
  const von = e.gueltig ? tag(e.gueltig.von) : null;
  const t = tag(stichtag);
  if (!t) return null;
  if (!bis && !von) return e.gueltig && e.gueltig.unbefristet === true ? true : null;
  if (von && von > t) return false;
  if (bis && bis < t) return false;
  return true;
}

// ------------------------------------------------------------
//  K2 · 01.10.2026 (suite) : L'ACCEPTATION APPARTIENT À SON AUTORITÉ.
//
//  CE QUI MENTAIT. La phrase de `gedeckt` dit « durch ANGENOMMENE Nachweise
//  gedeckt », et le moteur ne regardait jamais qui avait accepté quoi : une
//  pièce valable mais jamais contrôlée par la Verwaltung se disait couverte,
//  alors que `maPlanbar` (Bloc 9 : « non contrôlé / ambigu / invalide
//  BLOQUENT ») bloque l'homme. Deux juges, deux verdicts sur le même papier :
//  le défaut que la Vorschau nomme d'avance (« un troisième juge aurait
//  divergé des deux premiers au premier correctif »).
//
//  LA RÈGLE, ÉCRITE UNE FOIS. Le concept §4 : « déposer un fichier, confirmer
//  un rattachement et accepter une pièce comme preuve sont trois gestes
//  distincts ». Une entrée porte donc `pruefung: { stand, autoritaet }`, posé
//  par le lecteur à partir de la fonction de l'autorité elle-même
//  (`dokumentPruefung` pour la Verwaltung) : ce fichier LIT la décision, il
//  ne la refait pas. Quatre réponses, jamais deux :
//    · `angenommen`  l'autorité de l'exigence a contrôlé, « geprueft » ;
//    · `abgelehnt`   elle a déclaré la pièce invalide ;
//    · `offen`       elle n'a pas encore tranché (« unklar », « ungeprueft ») ;
//    · `unbekannt`   personne ne dit qui a contrôlé, ou une AUTRE autorité l'a
//                    fait, ou l'exigence n'a pas d'autorité nommée (§15 ⑤ :
//                    c'est une décision de le propriétaire, pas une case par défaut).
//  Seule la première ouvre la couverture. Les trois autres laissent « à
//  vérifier » ou « refusé », jamais « couvert ».
// ------------------------------------------------------------
export const ANNAHME = Object.freeze({
  ANGENOMMEN: "angenommen", ABGELEHNT: "abgelehnt", OFFEN: "offen", UNBEKANNT: "unbekannt",
});

const gleicheStelle = (a, b) => !!txt(a) && txt(a).toLowerCase() === txt(b).toLowerCase();

export function annahmeVon(e, anforderung) {
  const p = e && e.pruefung && typeof e.pruefung === "object" ? e.pruefung : null;
  const stelle = anforderung ? txt(anforderung.autoritaet) : "";
  if (!p || !stelle || !gleicheStelle(p.autoritaet, stelle)) return ANNAHME.UNBEKANNT;
  const s = txt(p.stand);
  if (s === "geprueft") return ANNAHME.ANGENOMMEN;
  if (s === "ungueltig") return ANNAHME.ABGELEHNT;
  return ANNAHME.OFFEN;
}

/** La pièce est-elle REFUSÉE pour cet usage ? Par son autorité (invalide) ou
 *  par le traitement saisi au Datencenter (`abgelehnt`). */
const istAbgelehnt = (e, a) => annahmeVon(e, a) === ANNAHME.ABGELEHNT
  || (!!e.zustand && txt(e.zustand.bearbeitung) === "abgelehnt");

/**
 *  CE QUI ÉTAIT CONNU À UNE DATE (concept §9). Une pièce reçue tard peut
 *  justifier une période passée ; elle ne permet pas d'affirmer que la maison
 *  la possédait au moment d'une planification. Rend, pour une pièce et un
 *  instant `bekanntAm` :
 *    · `true`   reçue ET rattachée avant cet instant ;
 *    · `false`  reçue, ou rattachée, APRÈS cet instant ;
 *    · `null`   la date de réception n'est pas connue : on ne sait pas.
 *  Sans `bekanntAm`, la question n'est pas posée et la réponse est `true`.
 */
function bekanntZum(e, ziel, bekanntAm) {
  if (!bekanntAm) return true;
  const grenze = new Date(bekanntAm).getTime();
  if (Number.isNaN(grenze)) return null;
  const zeiger = (Array.isArray(e.zeiger) ? e.zeiger : []).filter((z) => zeigerBeweisend(z)
    && (!ziel || (z.ziel && txt(z.ziel.art) === txt(ziel.art) && txt(z.ziel.id) === txt(ziel.id))));
  // Un rattachement posé après l'instant n'était pas connu à l'instant, même
  // si la pièce, elle, l'était.
  if (zeiger.length && zeiger.every((z) => z.gesetztAm && new Date(z.gesetztAm).getTime() > grenze)) return false;
  if (!e.eingangAm) return null;
  const ein = new Date(e.eingangAm).getTime();
  if (Number.isNaN(ein)) return null;
  return ein <= grenze;
}

/**
 *  LE JUGEMENT D'UNE EXIGENCE, pour un objet et un jour.
 *
 *    deckeAnforderung(anforderung, eintraege, { ziel, stichtag, funktionen, stand, bekanntAm })
 *
 *  `stand` est celui du lecteur (`dokumentLeser.stand()`) : SI UNE SOURCE A
 *  MANQUÉ, le résultat est `nicht_bewertet` et la source est nommée. C'est la
 *  première question posée, avant toute autre, parce qu'un jugement rendu sur
 *  une lecture partielle est un faux vert ou un faux rouge, jamais une mesure.
 *
 *  `bekanntAm` (facultatif) pose la SECONDE question du §9 : « quelles preuves
 *  étaient connues et validées au moment de cette décision ? ». Une pièce
 *  reçue après n'y compte pas, et elle est NOMMÉE (`spaeterEingegangen`) ;
 *  une pièce dont la réception est inconnue rend le jugement « non évalué ».
 */
export function deckeAnforderung(anforderung, eintraege, { ziel = null, stichtag = null, funktionen = null, stand = null, bekanntAm = null, zugriff = null } = {}) {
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
  // `null` N'EST PAS `[]`. Des entrées jamais passées ne disent pas « aucune
  // pièce » : elles disent qu'on n'a rien regardé.
  if (!Array.isArray(eintraege)) {
    return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a,
      fehlend: [{ art: "eintraege", text: "Dokumente nicht gelesen" }] });
  }
  // UNE ABSENCE D'ACCÈS NE PROUVE PAS UNE ABSENCE DE PIÈCE (§8). `zugriff`
  // porte les catégories que le lecteur a le droit de voir
  // (`kategorienFuer(drole)`) ; quand la preuve attendue vit dans une autre,
  // ses entrées ont été filtrées AVANT d'arriver ici, et « fehlt » serait un
  // mensonge commis au nom des droits. `null` : la question n'est pas posée.
  if (zugriff && Array.isArray(zugriff.kategorien) && a.kategorie && !zugriff.kategorien.includes(a.kategorie)) {
    return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a,
      fehlend: [{ art: "zugriff", kategorie: a.kategorie, text: "Keine Leseberechtigung für diese Nachweise: nicht bewertet" }] });
  }

  // ② L'EXIGENCE S'APPLIQUE-T-ELLE À CET HOMME ? Une exigence qui ne vise
  //    personne ici n'est ni couverte ni manquante : elle ne s'applique pas,
  //    et le dire est plus juste que de la compter verte. Les fonctions se
  //    comparent par la clef de la maison (« SIPO » et « 100 SI » sont une).
  if (a.funktionen && a.funktionen.length && funktionen != null) {
    const hat = new Set(funktionsSchluessel(liste(funktionen) || []));   // LOT I (11.11.2026) : un homme sans fonction ne doit AUCUNE exigence à fonctions
    const trifft = funktionsSchluessel(a.funktionen).some((f) => hat.has(f));
    if (!trifft) return ergebnis(DECKUNG.GEDECKT, { anforderung: a, nichtAnwendbar: true,
      erklaerung: "Diese Anforderung gilt für diese Funktionen nicht." });
  } else if (a.ausser && a.ausser.length && funktionen != null) { const hat = funktionsSchluessel(mitStandardFunktion(liste(funktionen) || [])); if (hat.length && hat.every((f) => a.ausser.includes(f))) return ergebnis(DECKUNG.GEDECKT, { anforderung: a, nichtAnwendbar: true, erklaerung: "Diese Anforderung gilt für diese Funktionen nicht." }); }   // Hotfix Sperre 10.11.2026 : même règle que istVoraussetzung — toutes les fonctions exemptées, le Pflicht ne s'applique pas ; LOT I (11.11.2026) : une liste VIDE se lit Helfer ICI SEULEMENT, pour l'exemption (mitStandardFunktion)

  // ③ L'exigence est-elle en vigueur au jour demandé ?
  const t = tag(stichtag);
  if (!t) return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a,
    fehlend: [{ art: "stichtag", text: "Kein Stichtag: ohne Tag wird nichts beurteilt" }] });
  if ((a.gilt.von && a.gilt.von > t) || (a.gilt.bis && a.gilt.bis < t)) {
    return ergebnis(DECKUNG.GEDECKT, { anforderung: a, nichtAnwendbar: true,
      erklaerung: "Diese Anforderung galt an diesem Tag nicht." });
  }

  // ④ Les pièces qui prétendent la couvrir, puis celles qui étaient CONNUES
  //    à l'instant demandé (§9). La pièce reçue tard est nommée, jamais tue.
  const alle = eintraege.filter((e) => belegtDiese(e, a, ziel));
  const spaeter = [], eingangUnbekannt = [];
  const kandidaten = alle.filter((e) => {
    const b = bekanntZum(e, ziel, bekanntAm);
    if (b === false) { spaeter.push(e.wurzel); return false; }
    if (b === null) { eingangUnbekannt.push(e.wurzel); return false; }
    return true;
  });
  const zumStichtag = bekanntAm ? { bekanntAm, spaeterEingegangen: spaeter, eingangUnbekannt } : null;
  if (!kandidaten.length) {
    if (eingangUnbekannt.length) {
      return ergebnis(DECKUNG.NICHT_BEWERTET, { anforderung: a, zumStichtag,
        fehlend: [{ art: "eingang", text: "Eingangsdatum unbekannt: ob der Nachweis damals vorlag, ist nicht bekannt" }] });
    }
    // LE RÉGIME DÉCIDE, ET IL SE LIT. Sous `nur_abgelaufen`, une pièce absente
    // n'est pas un blocage : c'est le réglage de production d'aujourd'hui, et
    // l'inventer strict ici ferait mentir l'écran sur ce que la maison exige.
    return ergebnis(DECKUNG.FEHLT, { anforderung: a, zumStichtag,
      blockierend: a.blockierend && a.regime === REGIME.AUCH_FEHLEND,
      fehlend: [spaeter.length
        ? { art: "beleg", typ: a.typ, text: "Der Nachweis ging erst später ein: er lag zum Stichtag nicht vor" }
        : { art: "beleg", typ: a.typ, text: "Kein zulässiger Nachweis in den gelesenen Quellen" }] });
  }

  // ⑤ LE CONFLIT EST CELUI D'UN MÊME DOCUMENT QUI SE CONTREDIT (une réunion
  //    de copies qui ne s'accordent pas, `uneinheitlich`, ou une même racine
  //    acceptée ici et refusée là). DEUX pièces différentes du même type ne
  //    se contredisent pas : une pièce refusée n'empêche pas la suivante de
  //    couvrir, c'est la règle de `maPlanbar` (« l'historique n'a pas à
  //    punir »), et une seconde règle ici aurait bloqué un homme que la porte
  //    de planification laisse passer.
  const jeWurzel = new Map();
  for (const e of kandidaten) {
    if (!jeWurzel.has(e.wurzel)) jeWurzel.set(e.wurzel, new Set());
    jeWurzel.get(e.wurzel).add(istAbgelehnt(e, a) ? "nein" : "ja");
  }
  const widerspruch = [...jeWurzel.entries()].filter(([, s]) => s.size > 1).map(([w]) => w);
  const uneinheitlich = kandidaten.filter((e) => e.zustand && txt(e.zustand.bearbeitung) === "uneinheitlich");
  if (uneinheitlich.length || widerspruch.length) {
    return ergebnis(DECKUNG.KONFLIKT, { anforderung: a, zumStichtag,
      blockierend: a.blockierend,
      belege: [...new Set(kandidaten.map((e) => e.wurzel))],
      fehlend: [{ art: "konflikt", text: "Dasselbe Dokument trägt unvereinbare Stände" }] });
  }

  // ⑥ LA PIÈCE QUI COMPTE : valable au jour ET acceptée par l'autorité de
  //    l'exigence ET non refusée. Une seule suffit (le jugement est PAR TYPE).
  const offen = kandidaten.filter((e) => !istAbgelehnt(e, a));
  const g = new Map(offen.map((e) => [e, gueltigAm(e, t)]));
  const zaehlen = offen.filter((e) => g.get(e) === true && annahmeVon(e, a) === ANNAHME.ANGENOMMEN);
  if (zaehlen.length) {
    return ergebnis(DECKUNG.GEDECKT, { anforderung: a, zumStichtag,
      belege: zaehlen.map((e) => e.wurzel), blockierend: false });
  }
  if (!offen.length) {
    return ergebnis(DECKUNG.ABGELEHNT, { anforderung: a, zumStichtag, blockierend: a.blockierend,
      belege: kandidaten.map((e) => e.wurzel),
      fehlend: [{ art: "annahme", autoritaet: a.autoritaet, text: "Von der zuständigen Stelle als ungültig abgelehnt" }] });
  }
  // Valable, mais pas acceptée : la vérification manque, et c'est elle qui
  // bloque (Bloc 9), pas la date.
  const gueltigOhneAnnahme = offen.filter((e) => g.get(e) === true);
  if (gueltigOhneAnnahme.length) {
    const unbekannt = gueltigOhneAnnahme.every((e) => annahmeVon(e, a) === ANNAHME.UNBEKANNT);
    return ergebnis(DECKUNG.PRUEFUNG, { anforderung: a, zumStichtag, blockierend: a.blockierend,
      belege: gueltigOhneAnnahme.map((e) => e.wurzel),
      fehlend: [{ art: "annahme", autoritaet: a.autoritaet,
        stand: unbekannt ? ANNAHME.UNBEKANNT : ANNAHME.OFFEN,
        text: unbekannt
          ? "Nachweis gültig, aber niemand nennt, wer ihn angenommen hat"
          : "Nachweis gültig, die Prüfung durch die zuständige Stelle steht aus" }] });
  }
  const abgelaufene = offen.filter((e) => g.get(e) === false);
  const ungewisse = offen.filter((e) => g.get(e) == null);
  if (abgelaufene.length && !ungewisse.length) {
    return ergebnis(DECKUNG.ABGELAUFEN, { anforderung: a, zumStichtag, belege: abgelaufene.map((e) => e.wurzel),
      blockierend: a.blockierend,
      fehlend: [{ art: "gueltigkeit", text: "Gültigkeit deckt den Stichtag nicht", bis: abgelaufene
        .map((e) => (e.gueltig ? tag(e.gueltig.bis) : null)).filter(Boolean).sort().pop() || null }] });
  }
  // Une pièce est là, sa validité manque : « à vérifier », et surtout pas
  // « couvert ».
  return ergebnis(DECKUNG.PRUEFUNG, { anforderung: a, zumStichtag, blockierend: a.blockierend,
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
export function deckungFuerObjekt(anforderungen, eintraege, { ziel = null, stichtag = null, funktionen = null, stand = null, bekanntAm = null, zugriff = null } = {}) {
  const liste1 = (liste(anforderungen) || []).map(normAnforderung).filter(Boolean);
  const ergebnisse = liste1.map((a) => deckeAnforderung(a, eintraege, { ziel, stichtag, funktionen, stand, bekanntAm, zugriff }));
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
    bekanntAm: bekanntAm || null,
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
 *  divergeront le jour où le propriétaire changera la sienne.
 *
 *  ET LE CATALOGUE N'INVENTE TOUJOURS RIEN : un type qui n'est ni `pflicht`
 *  ni exigé pour une fonction n'est pas une exigence et ne sort pas d'ici.
 */
export function deckungAusLesung({ eintraege = null, stand = null, typen = [], regime = REGIME.NUR_ABGELAUFEN,
  regelVersion = null, autoritaet = "Verwaltung", ziel = null, stichtag = null, funktionen = null, bekanntAm = null, zugriff = null } = {}) {
  const anforderungen = anforderungenAusTypen(typen, { regime, regelVersion, autoritaet });
  const d = deckungFuerObjekt(anforderungen, eintraege, { ziel, stichtag, funktionen, stand, bekanntAm, zugriff });
  // Le catalogue employé voyage avec le résultat : une décision passée doit
  // pouvoir se relire avec la règle qui valait alors (§9).
  return { ...d, katalog: { anzahl: anforderungen.length, regime, regelVersion, autoritaet } };
}

// ------------------------------------------------------------
//  LE CHAMP `deckung` DU CONTRAT DE LECTURE (§6), enfin rempli.
// ------------------------------------------------------------

/**
 *  Pose sur chaque entrée ce qu'elle PROUVE, d'après des résultats déjà
 *  calculés (`deckungFuerObjekt`, `deckungAusLesung`, `schichtDeckung`).
 *  Une entrée que rien n'a citée garde `deckung: null`, « rien n'a été
 *  évalué à son sujet », jamais « elle ne prouve rien ». Une entrée citée
 *  reçoit `{ anforderungen: [{ code, regelVersion, ziel, ergebnis }] }`.
 *  Pure : rend une NOUVELLE liste, ne touche pas aux entrées reçues.
 */
export function mitDeckung(eintraege, deckungen) {
  if (!Array.isArray(eintraege)) return eintraege;
  const jeWurzel = new Map();
  for (const d of Array.isArray(deckungen) ? deckungen : []) {
    if (!d || !Array.isArray(d.ergebnisse)) continue;
    for (const r of d.ergebnisse) {
      for (const w of Array.isArray(r.belege) ? r.belege : []) {
        if (!jeWurzel.has(w)) jeWurzel.set(w, []);
        jeWurzel.get(w).push({
          code: r.anforderung ? r.anforderung.code : null,
          regelVersion: r.anforderung ? r.anforderung.regelVersion : null,
          ziel: d.ziel || null, stichtag: d.stichtag || null, ergebnis: r.ergebnis,
        });
      }
    }
  }
  return eintraege.map((e) => (e && jeWurzel.has(e.wurzel)
    ? { ...e, deckung: { anforderungen: jeWurzel.get(e.wurzel) } } : e));
}
