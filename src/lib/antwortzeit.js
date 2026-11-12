// ============================================================
//  LE TEMPS DE RÉPONSE DE LA MAISON — l'âge d'une demande ouverte.
//
//  POURQUOI CE FICHIER EXISTE. 22.10.2026, §0 bis l.280 (21 h 05, heure
//  réelle), le propriétaire répond à la question (1) d'O6 sur le droit du QM :
//  « nn il ne decident rien mais il dois lire pour pouvoir voir ce qui n a
//  pas ete vite repondu et pointer cela pour que ca soit rapidemnt fait ».
//  Le QM ne décide rien ; sa lecture a un but, et ce but a besoin d'un
//  chiffre : COMBIEN DE TEMPS cette demande attend-elle une réponse ?
//
//  CE QUE CE FICHIER N'EST PAS, ET POURQUOI IL EXISTE QUAND MÊME. La maison
//  a déjà `MAHN_STUFEN` (kraftstoff/logic.js:720), une échelle de relance à
//  3/7/14 jours. Elle ne fait PAS ce travail : elle RELANCE LE MITARBEITER
//  parce qu'il manque un Beleg. Ici on mesure LE TEMPS DE RÉPONSE DE LA
//  MAISON. Deux faits, deux débiteurs — et c'est la seule raison pour
//  laquelle une seconde table de seuils est légitime et non une doublure.
//  On en réemploie la FORME (une table nommée, exportée, dans la logique et
//  non dans l'écran : « une règle de relance est une règle métier — elle
//  doit être lisible et testable sans monter d'écran »).
//
//  « OUVERT » N'EST PAS REDÉFINI ICI. L'autorité est `antragOffen`
//  (antraege/logic.js:113) et sa liste `ANTRAG_ERLEDIGT` : la maison NOMME
//  ce qui est clos, tout le reste attend quelqu'un (doctrine n°69 — « ainsi
//  un état ajouté demain est OUVERT par défaut : il se voit, au lieu de
//  disparaître »). Kraftstoff n'avait pas cette autorité : elle est créée
//  ici, UNE SEULE FOIS, sur le même modèle — on nomme ce qui est CLOS.
//
//  OUVERT DIT « QUELQU'UN DOIT AGIR », PAS « QUI ». C'est la distinction qui
//  fait tout le lot. Une demande en `rueckfrage` attend LE MITARBEITER ;
//  une en `kollege` attend UN COLLÈGUE. Elles sont ouvertes — leur âge se
//  voit — mais les marquer « la maison tarde » reprocherait à la maison le
//  retard d'un autre. `wartetAuf` nomme donc le débiteur, et le marquage ne
//  tombe que sur « haus ».
//
//  LE SAMEDI COMPTE. « 48 h ouvrées » a besoin d'un Werktag, et la maison en
//  porte DEUX : `arbzg.js:448` compte tout jour SAUF LE DIMANCHE (le Werktag
//  légal allemand), tandis que `aenderungUebertragen.js:299` exclut samedi
//  ET dimanche. On n'en écrit pas une troisième : on réemploie l'autorité
//  d'`arbzg`, le module du temps de travail de la maison. L'écart est nommé
//  dans fix/QM-NACHFASSEN-AGE-DES-FILES.md §3, pour être arbitré.
//
//  EN JOURS, JAMAIS EN MILLISECONDES (leçon S49, dates.js:562) : au
//  changement d'heure d'octobre une semaine « en dure 169, et le "lundi"
//  proposé retombait le DIMANCHE 23 h ». On avance donc de jour en jour.
//
//  LE SEGMENT, ET NON LA SOUSTRACTION. On ne retire pas deux instants l'un
//  de l'autre pour en tirer des heures : on découpe l'intervalle en JOURS DE
//  BERLIN et on additionne la part de chaque Werktag. C'est ce découpage qui
//  rend le 25.10 inoffensif — le dimanche de 25 h est sauté ENTIER, donc sa
//  durée anormale n'entre jamais dans le compte. Mesuré par le banc : lundi
//  19.10 08 h → lundi 26.10 08 h = 144 h ouvrées, pas 145.
// ============================================================
import { BERLIN_TZ } from "./dates.js";
import { antragOffen } from "../modules/antraege/logic.js";

/** Le seuil, en heures OUVRÉES — LE SEUL RÉGLAGE NOMMÉ. le propriétaire peut le
 *  changer : il n'existe qu'ici, et rien ne le recopie. */
export const ANTWORT_FRIST_WERKSTUNDEN = 48;

/** Les étages du retard de réponse. Même forme que `MAHN_STUFEN`, et pour la
 *  même raison : l'étage (et non le compte qui change chaque matin) entre
 *  dans l'identité d'une cloche — leçon n°453. */
export const ANTWORT_STUFEN = [
  { werkstunden: ANTWORT_FRIST_WERKSTUNDEN, prioritaet: "wichtig",
    titel: "Seit 48 Werkstunden ohne Antwort" },
  { werkstunden: ANTWORT_FRIST_WERKSTUNDEN * 2, prioritaet: "kritisch",
    titel: "Seit 96 Werkstunden ohne Antwort" },
];

/** Ce qui est CLOS pour une Tankanfrage — on nomme la fin, jamais l'ouvert,
 *  exactement comme `ANTRAG_ERLEDIGT` : ainsi un statut ajouté demain est
 *  OUVERT par défaut, et il se voit au lieu de disparaître (n°69).
 *  `KRAFTSTOFF_STATUS` (kraftstoff/logic.js:232) n'avait pas cette autorité. */
export const TANKANFRAGE_ERLEDIGT = [
  "angenommen",      // la maison a dit oui
  "abgelehnt",       // la maison a dit non
  "ausgezahlt",      // l'argent est sorti
  "beleg_erhalten",  // le Beleg est là : la balle n'est plus dans ce camp
  "abgeschlossen",   // la fin
];

/** Une Tankanfrage attend-elle encore une réponse de la maison ? */
export const tankanfrageOffen = (status) =>
  !TANKANFRAGE_ERLEDIGT.includes(String(status || ""));

/** L'instant lisible, ou null. */
const instant = (x) => {
  if (x instanceof Date) return isNaN(x) ? null : x;
  const t = String(x || "").trim();
  if (!t) return null;
  // Un JOUR nu se lit à midi UTC : midi est au cœur du jour de Berlin quel
  // que soit le décalage, donc aucun jour nu ne bascule sur son voisin.
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(t) ? t + "T12:00:00Z" : t);
  return isNaN(d) ? null : d;
};

/** Le jour de BERLIN d'un instant, en `AAAA-MM-JJ`. Le fuseau est celui que
 *  la maison NOMME (`BERLIN_TZ`) — un seul juge du temps. */
const berlinTag = (d) => d.toLocaleDateString("en-CA", { timeZone: BERLIN_TZ });

/** Le décalage de Berlin, en heures, pour un jour donné (+1 ou +2). Lu, et
 *  non supposé : on demande l'heure de Berlin à midi UTC et on compare. */
const berlinVersatz = (tag) => {
  const midiUtc = new Date(tag + "T12:00:00Z");
  const h = +midiUtc.toLocaleString("en-GB", { timeZone: BERLIN_TZ, hour: "2-digit", hour12: false });
  return h - 12;
};

/** MINUIT DE BERLIN pour un jour donné, en instant.
 *
 *  POURQUOI CE N'EST PAS « midi moins le décalage ». Le 25.10.2026, Berlin
 *  change d'heure DANS la journée : minuit y est en +02, midi en +01. Prendre
 *  le décalage de midi plaçait minuit une heure trop tard, et cette heure
 *  volée tombait dans le SAMEDI — un Werktag. Mesuré par le banc, aux deux
 *  clauses qui traversent le 25.10 : 25 h au lieu de 24, 145 au lieu de 144.
 *  C'est exactement la leçon S49, qui mord ici sous une autre forme.
 *
 *  On ne CALCULE donc pas le décalage : on ESSAIE les deux, et on garde celui
 *  dont l'instant se relit « ce jour-là, 00:00 » dans le fuseau nommé. */
const tagesStart = (tag) => {
  for (const v of [2, 1]) {
    const t = Date.parse(tag + "T00:00:00Z") - v * 3600000;
    const d = new Date(t);
    if (berlinTag(d) !== tag) continue;
    const h = d.toLocaleString("en-GB",
      { timeZone: BERLIN_TZ, hour: "2-digit", minute: "2-digit", hour12: false });
    if (h === "00:00") return t;
  }
  // Repli : jamais atteint pour Berlin, mais un fuseau sans minuit (saut de
  // date) ne doit pas faire boucler l'appelant.
  return Date.parse(tag + "T12:00:00Z") - (berlinVersatz(tag) + 12) * 3600000;
};

/** Les deux bornes d'un jour de Berlin, et le jour suivant. */
const tagesSpanne = (tag) => {
  const suiv = new Date(Date.parse(tag + "T12:00:00Z") + 86400000);
  const tagSuiv = berlinTag(suiv);
  return [tagesStart(tag), tagesStart(tagSuiv), tagSuiv];
};

/** Un jour est-il un Werktag ? AUTORITÉ RÉEMPLOYÉE : `arbzg.js:448` compte
 *  tout jour SAUF LE DIMANCHE (le samedi est un Werktag — c'est le Werktag
 *  légal allemand). La maison porte une SECONDE lecture
 *  (`aenderungUebertragen.js:299`, qui exclut aussi le samedi) : on n'en
 *  écrit pas une troisième, et l'écart est nommé dans le fix §3. */
export function istWerktag(x) {
  const d = instant(x);
  if (!d) return false;
  return d.toLocaleDateString("en-US", { timeZone: BERLIN_TZ, weekday: "short" }) !== "Sun";
}

/** Les heures OUVRÉES entre deux instants — par SEGMENTS de jours de Berlin.
 *  Rend 0 quand rien ne s'est écoulé (et jamais un âge négatif), null quand
 *  un des deux instants n'est pas lisible. */
export function werkStundenZwischen(von, bis) {
  const a = instant(von), b = instant(bis);
  if (!a || !b) return null;
  if (b.getTime() <= a.getTime()) return 0;
  let total = 0;
  let tag = berlinTag(a);
  for (let garde = 0; garde < 4000; garde += 1) {
    const [start, ende, tagSuiv] = tagesSpanne(tag);
    if (start >= b.getTime()) break;
    if (istWerktag(tag)) {
      const d1 = Math.max(a.getTime(), start);
      const d2 = Math.min(b.getTime(), ende);
      if (d2 > d1) total += (d2 - d1) / 3600000;
    }
    if (ende >= b.getTime()) break;
    tag = tagSuiv;
  }
  return Math.round(total * 1000) / 1000;
}

/** L'étage atteint par un âge, ou null — le PLUS HAUT franchi. */
export function antwortStufe(werkstunden) {
  if (werkstunden == null) return null;
  let gefunden = null;
  for (const s of ANTWORT_STUFEN) if (werkstunden >= s.werkstunden) gefunden = s;
  return gefunden;
}

/** QUI ATTEND-ON ? « Ouvert » dit que quelqu'un doit agir, jamais qui.
 *  C'est ici que se joue le lot : marquer « la maison tarde » sur une demande
 *  qui attend le Mitarbeiter lui reprocherait le retard d'un autre. */
export function wartetAuf(art, status) {
  const s = String(status || "");
  if (String(art) === "tankanfrage") return "haus";
  if (s === "rueckfrage") return "mitarbeiter";
  if (s === "kollege") return "kollege";
  return "haus";
}

/** L'ÉTAT DE RÉPONSE d'une demande, à un instant.
 *
 *  `offen`       — l'autorité de la maison, jamais une seconde liste.
 *  `werkstunden` — l'âge, compté DEPUIS LE DERNIER REGARD (`nachgefasstAm`
 *                  sinon `ts`) : sans cela une demande pointée hier
 *                  resonnerait demain à l'identique, et on aurait construit
 *                  une cloche qu'on apprend à ne plus lire (Unterkunft,
 *                  logic.js:316-319).
 *  `wartetAuf`   — « haus » | « mitarbeiter » | « kollege ».
 *  `ueberfaellig`— seulement quand c'est la MAISON qu'on attend.
 *  `stufe`       — l'étage franchi, qui seul entre dans l'identité d'une
 *                  cloche (n°453) ; null tant que rien n'est franchi. */
export function antwortLage(eintrag, { jetzt } = {}) {
  const e = eintrag || {};
  const art = String(e.art || "antrag");
  const status = e.status;
  const offen = art === "tankanfrage" ? tankanfrageOffen(status) : antragOffen(status);
  const basis = e.nachgefasstAm || e.ts;
  const werkstunden = offen ? werkStundenZwischen(basis, jetzt) : null;
  const wer = wartetAuf(art, status);
  const stufe = offen && wer === "haus" ? antwortStufe(werkstunden) : null;
  return {
    offen,
    werkstunden,
    wartetAuf: wer,
    ueberfaellig: !!stufe,
    stufe,
  };
}
