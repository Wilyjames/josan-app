// ============================================================
//  W7 · LA CLASSIFICATION DE TOUS LES MITARBEITER PAR FONCTION — PURE.
//
//  LE WORTLAUT (clause 259, le propriétaire, 30.09.2026), à la question « la liste
//  déroulante de la cellule doit-elle ne proposer que les noms qualifiés
//  pour la fonction de la ligne, les autres visibles mais marqués ? » :
//  « oui mais les noms ne sont pas encore classé..il va falloir une liste
//  de tout les mitarbeiter classée avec leur fonction..c est pas encore le
//  cas ».
//  Et la clause 372, plus ancienne : « les nom des mitarbeiter qui sont
//  proposer doivent etre ceux qui match avec la fonction voulu..par exemple
//  dans la planification ».
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUI A ÉTÉ MESURÉ SUR LA TÊTE AVANT D'ÉCRIRE CE FICHIER.
//
//  ① LA FONCTION D'UN HOMME VIT DANS DEUX MAGASINS, ET L'UN COUVRE
//    L'AUTRE. `sd.mitarbeiter[].funktionen` (le blob `app:stammdaten`) est
//    la FICHE ; `state:verwaltung.maFunktionen[maId]` est la Zuordnung de
//    la Verwaltung. `funktionenVon` (verwaltung/logic.js l.436) lit la
//    SECONDE d'abord et la fiche ensuite. Une classification qui ne
//    regarderait que la fiche annoncerait « nicht eingeordnet » pour des
//    hommes que la Verwaltung a déjà classés — c'est exactement le faux
//    vert à l'envers. On lit donc les deux, dans l'ordre que la maison
//    applique déjà, et on DIT laquelle a parlé (`quelleBestaetigt`).
//  ② LE CHAMP EST SOUVENT VIDE. C'est le « c est pas encore le cas » de
//    le propriétaire : rien ne le remplit aujourd'hui sauf une saisie à la main
//    (VerwaltungBereich.jsx l.725, un champ de texte « 150 SA, 100 SI »).
//  ③ TROIS SOURCES SAVENT DÉJÀ, ET AUCUNE N'ÉTAIT LUE POUR CELA :
//     · le SCHEIN (`state:qualis` + `FUNKTION_SCHEIN`) dit qu'un homme
//       PEUT tenir la fonction, papier en règle, avec une date ;
//     · les SCHICHTEN PASSÉES du plan disent qu'il l'a TENUE, et combien
//       de fois ;
//     · la DISPO (les Schichten à venir, posées par l'import) dit que
//       quelqu'un a l'intention de l'y mettre.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE FICHIER EST, ET CE QU'IL N'EST PAS.
//
//  IL EST PUR : ni React, ni magasin, ni réseau. Il reçoit ce qu'on a lu
//  et rend ce qu'on peut en dire. Aucune écriture : `bestaetigt` ne change
//  que par la porte `funktionenBestaetigen`
//  (modules/verwaltung/funktionenRepository.js).
//
//  UNE PROPOSITION N'EST JAMAIS UNE CONFIRMATION. Chaque proposition porte
//  sa SOURCE et sa PREUVE, en toutes lettres, et rien ne s'écrit sans un
//  geste humain. C'est la règle de la maison sur l'inconnu montré comme un
//  fait : « ein Unbekanntes als Tatsache zeigen » est le défaut n°449.
//
//  ET IL NE DEVINE RIEN. Sans Schein, sans Schicht et sans Dispo, la ligne
//  dit « nicht eingeordnet » et ne propose rien. `null` n'est pas `[]` :
//  un magasin qu'on n'a pas lu (`qualis == null`) ne rend pas « aucun
//  titre », il rend « inconnu », et la ligne le dit (`quellenGelesen`).
//
//  Garde : src/lib/__tests__/w7-funktionsliste-kern.test.js
// ============================================================
import { clean, slug } from "./format.js";
import { isoDay, dayDate, berlinDatum, revDate } from "./dates.js";
import { normFunktion, funktionsCode, FUNKTIONEN } from "./funktionen.js";
// Le titre exigé par une fonction, et le verdict du papier, ne se recopient
// PAS ici : `FUNKTION_SCHEIN` et `qualifikationFuer` sont l'autorité de la
// maison (planungsAssistent.js l.104 et l.124), lues par l'assistant de
// planification depuis le 11.08. Une seconde table de titres divergerait au
// premier Schein renommé — et c'est le défaut que ce fichier-là raconte en
// tête (« clée par CODE, pas par libellé »).
import { FUNKTION_SCHEIN, qualifikationFuer } from "./planungsAssistent.js";
import { weekEinsaetze } from "./woche.js";
import { austritte } from "./stammdaten.js";
// LA PRIORITÉ DES DEUX MAGASINS N'EST PAS RECOPIÉE ICI. `funktionenVon`
// (verwaltung/logic.js l.436) est l'autorité depuis toujours : la Zuordnung
// de la Verwaltung d'abord, la fiche ensuite. Deux lectures divergeraient, et
// celle qui perdrait serait toujours celle qu'on n'a pas relue.
import { funktionenVon } from "../modules/verwaltung/logic.js";

/** Les trois sources d'une proposition, et RIEN d'autre. */
export const QUELLEN = Object.freeze(["schein", "schicht", "dispo"]);

/** Le rang d'une source. Le papier passe devant le fait accompli, qui passe
 *  devant l'intention : un Schein valable AUTORISE, une Schicht passée
 *  CONSTATE, une Schicht à venir n'est encore qu'un projet de la Dispo. */
export const QUELLE_RANG = Object.freeze({ schein: 3, schicht: 2, dispo: 1 });

/** La force d'une proposition : la source domine, le nombre départage.
 *  Écrite ici et nulle part ailleurs, pour qu'un banc puisse la nommer. */
export const staerkeVon = (quelle, anzahl = 0) =>
  (QUELLE_RANG[quelle] || 0) * 1000 + Math.min(Math.max(Number(anzahl) || 0, 0), 999);

/** Les codes officiels connus, en écriture officielle (« 100 SI »). */
const ALLE_FUNKTIONEN = () => FUNKTIONEN.slice();

/** La liste effective des fonctions d'un homme, dans l'ORDRE DE LA MAISON :
 *  la Zuordnung de la Verwaltung d'abord, la fiche ensuite. Rend aussi QUI a
 *  parlé — sans quoi l'écran ne saurait pas dire où corriger.
 *
 *  `null` n'est pas `[]` : une Zuordnung ABSENTE laisse parler la fiche ;
 *  une Zuordnung VIDE est une décision de la Verwaltung, et elle tient. */
export function bestaetigteFunktionen(ma, maFunktionen) {
  const id = clean(ma && ma.id);
  const karte = maFunktionen && typeof maFunktionen === "object" ? maFunktionen : null;
  // LA VALEUR vient de `funktionenVon` — une seule autorité. Seule la
  // PROVENANCE se décide ici, et l'écran en a besoin : taire laquelle des
  // deux a parlé enverrait corriger au mauvais endroit.
  const codes = normCodes(funktionenVon(ma, karte));
  const ausKarte = karte && id && Object.prototype.hasOwnProperty.call(karte, id)
    ? karte[id] : undefined;
  if (Array.isArray(ausKarte)) return { codes, quelle: "verwaltung" };
  if (Array.isArray(ma && ma.funktionen)) return { codes, quelle: "fiche" };
  return { codes, quelle: null };
}

/** Des écritures quelconques vers des codes officiels, dédoublonnés et triés.
 *  Une écriture qui ne désigne AUCUNE fonction codée tombe : « pas de
 *  fonction sans code » (Wortlaut 04.08), et la garder ferait remonter au
 *  Lohn un mot qui ne paie rien. */
export function normCodes(liste) {
  const raus = [];
  const gesehen = new Set();
  for (const x of Array.isArray(liste) ? liste : []) {
    const n = normFunktion(x);
    if (!n || gesehen.has(n)) continue;
    gesehen.add(n);
    raus.push(n);
  }
  return raus.sort(vergleicheCodes);
}

/** Le tri des codes : par NUMÉRO, jamais par texte — « 100 SI » avant
 *  « 325 BÜP », et non l'inverse comme le ferait une comparaison de chaînes
 *  dès que la maison créera un « 90 ». */
export function vergleicheCodes(a, b) {
  const ca = Number(funktionsCode(a)) || 0, cb = Number(funktionsCode(b)) || 0;
  if (ca !== cb) return ca - cb;
  return String(a) < String(b) ? -1 : (String(a) > String(b) ? 1 : 0);
}

/** Le jour d'un Einsatz, en ISO. `null` quand la semaine n'a pas de lundi
 *  lisible : une date inventée ferait passer une Schicht du passé pour un
 *  projet de la Dispo, ou l'inverse. */
function tagVon(week, einsatz) {
  const d = dayDate(week && week.monday, einsatz && einsatz.tag);
  return d ? isoDay(d) : null;
}

/** Les deux fonctions que porte un Einsatz. La seconde compte AUTANT que la
 *  première pour dire « il l'a déjà tenue » : c'est la Zweitfunktion, un
 *  homme et deux fonctions dans la même Schicht (paires « SA/BE »). */
function funktionenDesEinsatzes(e) {
  const raus = [];
  for (const f of [e && e.funktion, e && e.zweitfunktion]) {
    const n = normFunktion(f);
    if (n && !raus.includes(n)) raus.push(n);
  }
  return raus;
}

/** La clef d'un homme dans les comptes du plan. L'IDENTIFIANT D'ABORD,
 *  le nom ensuite (doctrine U0.1, défaut n°155) : un Einsatz ne porte que
 *  le NOM (`weekEinsaetze` : `name = abgerechnet || gemeldet`), donc on
 *  rapproche par nom plié — mais on n'écrit jamais l'identifiant d'après. */
const faltName = (x) => clean(x).replace(/\s+/g, " ").toLowerCase();

/** Ce que les semaines disent de chacun, fonction par fonction.
 *  Rend `Map<nomPlié, Map<code, { vergangen, geplant, letzter, naechster }>>`.
 *
 *  `heute` sépare le CONSTAT du PROJET, et c'est toute la différence entre
 *  « schicht » et « dispo » : une Schicht du passé a EU LIEU, une Schicht à
 *  venir n'est que ce que la Dispo a posé (l'import écrit la fonction de
 *  chaque ligne, dispoImport.js l.738). Le jour même compte comme passé :
 *  l'homme est sur la voie. */
export function schichtenZaehlen(wochen, heuteIso) {
  const raus = new Map();
  for (const w of Array.isArray(wochen) ? wochen : []) {
    if (!w) continue;
    for (const e of weekEinsaetze(w)) {
      const name = faltName(e && e.name);
      if (!name) continue;
      const tag = tagVon(w, e);
      if (!tag) continue;
      const vergangen = !heuteIso || tag <= heuteIso;
      for (const code of funktionenDesEinsatzes(e)) {
        if (!raus.has(name)) raus.set(name, new Map());
        const proMa = raus.get(name);
        const z = proMa.get(code)
          || { vergangen: 0, geplant: 0, letzter: null, naechster: null };
        if (vergangen) {
          z.vergangen += 1;
          if (!z.letzter || tag > z.letzter) z.letzter = tag;
        } else {
          z.geplant += 1;
          if (!z.naechster || tag < z.naechster) z.naechster = tag;
        }
        proMa.set(code, z);
      }
    }
  }
  return raus;
}

/** La date du Schein qui autorise cette fonction — la plus lointaine parmi
 *  les titres qui collent. `null` quand le titre n'a pas de date de fin :
 *  « unbefristet » n'est pas « inconnu », et l'écran les dit autrement. */
function scheinBeleg(qualis, ma, code) {
  const noetig = FUNKTION_SCHEIN[String(funktionsCode(code))] || [];
  // LE MÊME APPARIEMENT QUE LE VERDICT, À LA LETTRE. `qualifikationFuer`
  // rapproche par IDENTIFIANT d'abord et par `slug(nom)` ensuite (défaut
  // n°155 : cinq fiches sur soixante-neuf ont un identifiant aléatoire). Un
  // appariement plus étroit ICI rendrait « ja » sans preuve à montrer, et la
  // proposition disparaîtrait en silence — le pire des deux.
  const id = clean(ma && ma.id);
  const nameId = slug(clean(ma && ma.name));
  const meine = (Array.isArray(qualis) ? qualis : [])
    .filter((q) => q && ((id && q.maId === id) || (nameId && q.maId === nameId)));
  const passt = meine.filter((q) => noetig.some((n) => String(q.name || "").toUpperCase().includes(n)));
  if (!passt.length) return null;
  // LE TITRE SANS DATE DE FIN EST CELUI QU'ON NOMME — pas le premier venu.
  // 30.09.2026 : la version d'avant testait `some()` puis nommait `passt[0]`.
  // Deux titres valables dont SEUL LE SECOND est sans date rendaient
  // « Schein „<le premier>“ ohne Ablaufdatum » : la phrase niait la date que
  // ce titre-là porte. Une preuve qui nomme la mauvaise pièce est pire que
  // pas de preuve — c'est elle qu'on ira vérifier au classeur.
  const unbefristet = passt.find((q) => !clean(q.ablauf));
  if (unbefristet) return { name: clean(unbefristet.name), ablauf: null };
  let spaet = passt[0];
  for (const q of passt) if (String(q.ablauf) > String(spaet.ablauf)) spaet = q;
  return { name: clean(spaet.name), ablauf: clean(spaet.ablauf) };
}

/** La phrase de preuve d'un Schein, en allemand (la langue des clés de
 *  `tt()`). Elle NOMME le titre et sa date : « Schein gültig » tout court
 *  ne se vérifie pas. */
export function scheinSatz(beleg) {
  if (!beleg) return "";
  return beleg.ablauf
    ? `Schein „${beleg.name}“ gültig bis ${berlinDatum(beleg.ablauf) || beleg.ablauf}`
    : `Schein „${beleg.name}“ ohne Ablaufdatum`;
}

/** La phrase de preuve d'un compte de Schichten. Le nombre ET la date : un
 *  compte sans date ne distingue pas quatorze Schichten de 2024 de
 *  quatorze de la semaine passée. */
export function schichtSatz(anzahl, letzterTag) {
  const t = letzterTag ? `, zuletzt am ${berlinDatum(letzterTag) || letzterTag}` : "";
  return `${anzahl} ${anzahl === 1 ? "Schicht" : "Schichten"} in dieser Funktion${t}`;
}

/** La phrase de preuve d'une Schicht à venir, posée par la Dispo. */
export function dispoSatz(anzahl, naechsterTag) {
  const t = naechsterTag ? `, nächste am ${berlinDatum(naechsterTag) || naechsterTag}` : "";
  return `${anzahl} ${anzahl === 1 ? "geplante Schicht" : "geplante Schichten"} laut Dispo${t}`;
}

/** Les propositions pour UN homme, toutes sources confondues, une entrée par
 *  CODE. Les codes déjà confirmés n'y figurent pas : proposer ce qui est
 *  déjà acquis ferait un bouton qui ne change rien. */
function vorschlaegeFuer({ ma, bestaetigt, qualis, zaehler, heuteIso }) {
  const schon = new Set(bestaetigt);
  const proCode = new Map();
  // `beleg` EST la phrase allemande (clé de `tt()` nulle part : elle porte un
  // nombre et une date). `belegDaten` porte les MÊMES faits en pièces
  // détachées, pour que l'écran compose la phrase dans les cinq langues au
  // lieu de traduire une chaîne qui n'existe qu'une fois. Les deux viennent
  // du même calcul : aucune ne peut mentir sans l'autre.
  const legen = (code, quelle, beleg, anzahl, belegDaten) => {
    if (!code || schon.has(code)) return;
    const neu = { code, quelle, beleg, belegDaten: belegDaten || null, staerke: staerkeVon(quelle, anzahl) };
    const alt = proCode.get(code);
    if (!alt) { proCode.set(code, { ...neu, weitereBelege: [] }); return; }
    // LE PLUS FORT PARLE, LES AUTRES RESTENT VISIBLES. Deux preuves pour un
    // même code ne font pas deux boutons (le second ne changerait rien), mais
    // la preuve la plus faible ne se jette pas : c'est elle qui explique
    // pourquoi le système insiste.
    if (neu.staerke > alt.staerke) {
      proCode.set(code, { ...neu,
        weitereBelege: [...alt.weitereBelege, { quelle: alt.quelle, beleg: alt.beleg, belegDaten: alt.belegDaten }] });
    } else {
      alt.weitereBelege.push({ quelle: neu.quelle, beleg: neu.beleg, belegDaten: neu.belegDaten });
    }
  };

  // ① LE PAPIER. `qualis == null` = magasin non lu : on ne dit pas « aucun
  //    titre », on ne propose simplement rien de cette source.
  if (Array.isArray(qualis)) {
    for (const code of ALLE_FUNKTIONEN()) {
      const urteil = qualifikationFuer(qualis, clean(ma && ma.name), code,
        heuteIso ? revDate(heuteIso) : null, clean(ma && ma.id));
      // « abgelaufen » N'EST PAS UNE PROPOSITION. Un titre périmé prouve
      // qu'un homme A ÉTÉ formé, jamais qu'il peut monter demain : le
      // confirmer sur cette base ouvrirait la planification à quelqu'un que
      // `maPlanbar` referme aussitôt. « unbekannt » non plus : c'est le mot
      // de la maison pour une fonction SANS exigence répertoriée.
      if (urteil !== "ja") continue;
      const beleg = scheinBeleg(qualis, ma, code);
      if (!beleg) continue;
      legen(code, "schein", scheinSatz(beleg), 1,
        { scheinName: beleg.name, ablauf: beleg.ablauf });
    }
  }

  // ② ET ③ LE PLAN. Le passé constate, l'avenir est le projet de la Dispo.
  const proMa = zaehler.get(faltName(ma && ma.name));
  if (proMa) {
    for (const [code, z] of proMa) {
      if (z.vergangen > 0)
        legen(code, "schicht", schichtSatz(z.vergangen, z.letzter), z.vergangen,
          { anzahl: z.vergangen, tag: z.letzter });
      if (z.geplant > 0)
        legen(code, "dispo", dispoSatz(z.geplant, z.naechster), z.geplant,
          { anzahl: z.geplant, tag: z.naechster });
    }
  }

  return [...proCode.values()].sort((a, b) => (b.staerke - a.staerke) || vergleicheCodes(a.code, b.code));
}

/** LA LISTE ENTIÈRE, classée. C'est la réponse à la clause 259.
 *
 *  Entrées :
 *    sd            les Stammdaten (fiches + registre des départs) ;
 *    wochen        les semaines du plan déjà lues (tableau d'objets week) ;
 *    qualis        `state:qualis` — `null` quand on ne l'a PAS lu ;
 *    heute         le jour de référence (Date ou ISO) ;
 *    maFunktionen  `state:verwaltung.maFunktionen` — `null` quand non lu.
 *
 *  Sortie : `{ heute, zeilen, ausgetretene, zahl, funktionen, quellenGelesen }`.
 *  `zeilen` ne contient QUE les hommes en poste ; les sortis vivent à part
 *  et portent `ausgetreten: true` (leur fiche n'existe plus — `bestaetigt`
 *  serait une invention, et on ne compte pas leur silence dans le total). */
export function funktionslisteBauen({ sd, wochen, qualis, heute, maFunktionen } = {}) {
  const heuteIso = heute ? (isoDay(revDate(heute)) || clean(heute)) : "";
  const alle = ((sd && sd.mitarbeiter) || []).filter((m) => m && clean(m.name));
  const zaehler = schichtenZaehlen(wochen, heuteIso);

  const zeilen = alle.map((ma) => {
    const { codes, quelle } = bestaetigteFunktionen(ma, maFunktionen);
    const vorgeschlagen = vorschlaegeFuer({ ma, bestaetigt: codes, qualis, zaehler, heuteIso });
    return {
      maId: clean(ma.id),
      name: clean(ma.name),
      ausgetreten: false,
      bestaetigt: codes,
      quelleBestaetigt: quelle,
      vorgeschlagen,
      nichtEingeordnet: codes.length === 0,
      // CELUI DONT PERSONNE NE SAIT RIEN. Ni fiche, ni Schein, ni Schicht,
      // ni Dispo : la ligne le dit tel quel, et c'est le seul cas où l'écran
      // n'a RIEN à proposer. Le distinguer de « pas encore confirmé, mais le
      // système sait » est ce qui rend la liste utilisable.
      ohneHinweis: codes.length === 0 && vorgeschlagen.length === 0,
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "de"));

  // LES SORTIS, À PART ET MARQUÉS. Leur fiche a disparu (`mitarbeiterEntfernen`
  // la retire et inscrit le départ au registre) : on ne leur invente pas de
  // `bestaetigt`, on montre seulement ce que le plan garde d'eux.
  const lebende = new Set(alle.map((m) => clean(m.id)));
  const ausgetretene = Object.entries(austritte(sd))
    .filter(([id, e]) => e && clean(e.name) && !lebende.has(clean(id)))
    .map(([id, e]) => {
      const ma = { id: clean(id), name: clean(e.name) };
      const vorgeschlagen = vorschlaegeFuer({ ma, bestaetigt: [], qualis, zaehler, heuteIso });
      return {
        maId: ma.id, name: ma.name, ausgetreten: true,
        austrittAm: clean(e.datum) || null,
        bestaetigt: [], quelleBestaetigt: null,
        vorgeschlagen,
        nichtEingeordnet: true,
        ohneHinweis: vorgeschlagen.length === 0,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "de"));

  const benutzt = new Set();
  for (const z of zeilen) {
    for (const c of z.bestaetigt) benutzt.add(c);
    for (const v of z.vorgeschlagen) benutzt.add(v.code);
  }

  return {
    heute: heuteIso || null,
    zeilen,
    ausgetretene,
    zahl: {
      gesamt: zeilen.length,
      nichtEingeordnet: zeilen.filter((z) => z.nichtEingeordnet).length,
      ohneHinweis: zeilen.filter((z) => z.ohneHinweis).length,
      mitVorschlag: zeilen.filter((z) => z.vorgeschlagen.length > 0).length,
      ausgetreten: ausgetretene.length,
    },
    // Les fonctions que CETTE maison emploie vraiment, pour le filtre de
    // l'écran : la liste officielle entière ferait treize choix dont dix
    // vides. L'ordre est celui des codes, pas celui de l'alphabet.
    funktionen: [...benutzt].sort(vergleicheCodes),
    // CE QU'ON A LU, DIT. Un magasin non lu ne vaut pas « rien dedans » :
    // sans cette ligne, un écran promettrait « aucun Schein » à qui n'a
    // simplement pas encore chargé `state:qualis` (défaut n°450).
    quellenGelesen: {
      schein: Array.isArray(qualis),
      plan: Array.isArray(wochen) && wochen.length > 0,
      zuordnung: !!(maFunktionen && typeof maFunktionen === "object"),
    },
    // SUR QUELLE PÉRIODE ON A COMPTÉ. « 14 Schichten in dieser Funktion » se
    // lit comme un TOTAL, et ce n'en est pas un : l'app ne tient en mémoire
    // qu'une fenêtre de semaines (`wochenFenster`, −240 j / +420 j). Sans
    // cette borne écrite, le compte deviendrait un fait sur toute la
    // carrière d'un homme — « ein Unbekanntes als Tatsache zeigen », n°449,
    // sous sa forme la plus discrète : un nombre juste, lu plus largement
    // qu'il ne vaut. `null` quand aucune semaine n'a été lue.
    zeitraum: planZeitraum(wochen),
  };
}

/** Les bornes du plan LU — du lundi de la première semaine au dimanche de la
 *  dernière. `null` quand rien n'a été lu, et rien n'est deviné : une
 *  semaine sans lundi lisible ne borne rien (elle ne compte pas non plus). */
export function planZeitraum(wochen) {
  let von = null, bis = null;
  for (const w of Array.isArray(wochen) ? wochen : []) {
    const a = dayDate(w && w.monday, 0), b = dayDate(w && w.monday, 6);
    if (!a || !b) continue;
    const ai = isoDay(a), bi = isoDay(b);
    if (!von || ai < von) von = ai;
    if (!bis || bi > bis) bis = bi;
  }
  return von && bis ? { von, bis } : null;
}

/** Le nom de chaque source, en allemand (clé de `tt()`). Trois mots, et pas
 *  un de plus : c'est ce que l'œil lit AVANT la preuve. */
export const QUELLE_LABEL = Object.freeze({
  schein: "Schein",
  schicht: "Geleistete Schichten",
  dispo: "Laut Dispo",
});

/** LA PREUVE, RECOMPOSÉE DANS LA LANGUE DU LECTEUR.
 *
 *  `beleg` est la phrase ALLEMANDE, et c'est elle qui part au Verlauf :
 *  une trace se relit dans la langue de la maison. Mais une phrase qui
 *  porte un nombre et une date ne peut pas être une clé de traduction —
 *  « 14 Schichten … zuletzt am 12.09.2026 » n'entrera jamais dans
 *  `i18n.auto.js`. On recompose donc les MÊMES faits (`belegDaten`) à
 *  partir de morceaux traduisibles.
 *
 *  `tt` arrive en ARGUMENT : ce fichier reste pur, le banc joue la
 *  composition avec une fausse traduction et prouve qu'aucun morceau
 *  n'échappe à `tt()` — c'est la mesure de K-1676, appliquée ici.
 *  Sans `belegDaten` (un appelant plus ancien), la phrase allemande passe
 *  telle quelle : mieux vaut l'allemand que le vide. */
export function belegSatzMit(v, tt = (x) => x) {
  const d = v && v.belegDaten;
  if (!d) return clean(v && v.beleg);
  if (v.quelle === "schein") {
    const wie = d.scheinName ? ` „${d.scheinName}“` : "";
    return d.ablauf
      ? `${tt("Schein")}${wie} — ${tt("gültig bis")} ${berlinDatum(d.ablauf) || d.ablauf}`
      : `${tt("Schein")}${wie} — ${tt("ohne Ablaufdatum")}`;
  }
  const wann = d.tag
    ? ` — ${tt(v.quelle === "dispo" ? "nächste am" : "zuletzt am")} ${berlinDatum(d.tag) || d.tag}` : "";
  const wort = v.quelle === "dispo"
    ? tt(d.anzahl === 1 ? "geplante Schicht laut Dispo" : "geplante Schichten laut Dispo")
    : tt(d.anzahl === 1 ? "Schicht in dieser Funktion" : "Schichten in dieser Funktion");
  return `${d.anzahl} ${wort}${wann}`;
}

/** Une ligne, filtrée et triée comme l'écran le demande. Pure aussi : le
 *  composant ne refait aucun classement de son côté (deux tris pour une
 *  liste donneraient deux ordres, et la flèche choisirait autre chose que
 *  ce que l'œil voit). */
export function zeilenFiltern(zeilen, { suche = "", funktion = "", nichtEingeordnetZuerst = true } = {}) {
  const s = clean(suche).toLowerCase();
  const f = normFunktion(funktion);
  const raus = (Array.isArray(zeilen) ? zeilen : []).filter((z) => {
    if (!z) return false;
    if (s && !z.name.toLowerCase().includes(s)) return false;
    if (!f) return true;
    return z.bestaetigt.includes(f) || z.vorgeschlagen.some((v) => v.code === f);
  });
  if (!nichtEingeordnetZuerst) return raus;
  return raus.slice().sort((a, b) => {
    if (a.nichtEingeordnet !== b.nichtEingeordnet) return a.nichtEingeordnet ? -1 : 1;
    return a.name.localeCompare(b.name, "de");
  });
}
