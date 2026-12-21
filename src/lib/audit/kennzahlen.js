// ============================================================
//  S5 · 01.10.2026 — LA BOUCLE FERMÉE ET LA MESURE DE L'UTILITÉ.
//  (Concept « entreprise vivante » v1 §12 ; concept concret FR v1 §7, la
//  boucle fermée. Wortlaut 274 : versions 1 seules.)
//
//  CE QUE LE CONCEPT DEMANDE, et il le dit deux fois : « Le point de départ,
//  la population et la période de chaque mesure sont conservés. Une
//  proposition acceptée suivie d'un bon résultat ne démontre pas à elle seule
//  qu'elle a évité le problème. Toute estimation causale exige une méthode
//  distincte et annoncée. »
//
//  CE FICHIER NE DÉMONTRE DONC RIEN. Il compte, il date, il dit sur quoi il a
//  compté, et il s'arrête là. Trois interdits qu'il s'impose :
//   ① AUCUNE CAUSALITÉ. Les propositions acceptées et les résultats observés
//     après action sont rendus CÔTE À CÔTE, jamais multipliés l'un par
//     l'autre, jamais présentés comme un taux de réussite. Le champ
//     `kausalitaet` de chaque mesure vaut toujours « nicht_bewertet », et il
//     est là pour qu'on ne puisse pas l'oublier.
//   ② AUCUNE MOYENNE SUR UNE POPULATION VIDE. Une moyenne de zéro cas n'est
//     pas zéro : elle est `null`, et la population le dit.
//   ③ AUCUN INCONNU COMPTÉ COMME UN ZÉRO. Un dossier dont la date manque
//     n'entre pas dans la moyenne ; il entre dans `ohneDatum`, qui se lit à
//     côté. La règle de la maison : une valeur inconnue ne devient pas zéro.
//
//  LES DÉLAIS SE COMPTENT EN JOURS, jamais en millisecondes. Deux
//  horodatages dans la même milliseconde donnent zéro jour, ce qui est la
//  vérité ; les lire comme « simultanés » et en tirer un ordre serait le
//  défaut que l'agent L3 a mesuré le 01.10 sur les décisions du Postfach.
//  Quand l'ordre compte, c'est le journal qui tranche, pas l'horloge.
//
//  RIEN N'EST LU ICI. Le fichier est pur : il reçoit des listes et rend un
//  objet. L'hôte lit les magasins.
// ============================================================

import { berlinTageDiff, berlinTag } from "../dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : null);

/** Les jours entiers entre deux instants, ou `null` si l'un des deux manque
 *  ou n'est pas lisible. Jamais zéro par défaut.
 *
 *  S039-3 (BUGS-947) — LA SOUSTRACTION NE COMPTAIT PAS DES JOURS.
 *  `(b - a) / 86400000` compte des tranches de vingt-quatre heures, et
 *  `Math.round` transforme un écart d'heures en journée entière. Mesuré sous
 *  TZ=Europe/Berlin : `tageZwischen("2026-10-01", "2026-10-01T23:00")` rendait
 *  **1** — un jour nu vaut minuit UTC, donc 02:00 à Berlin, et 21 heures
 *  d'écart arrondissaient à un jour. Les délais du concept (« combien de jours
 *  entre le constat et l'acceptation ») étaient donc faux d'une journée dès
 *  qu'une date nue et un horodatage se croisaient — ce qui est le cas normal :
 *  `festgestelltAm` est un jour, `akzeptiertAm` un instant.
 *  On compte donc des JOURS DE CALENDRIER À BERLIN, par la porte de la maison
 *  (`berlinTageDiff`, lib/dates.js), qui nomme le fuseau explicitement et
 *  absorbe les nuits de 23 et 25 heures. */
export function tageZwischen(von, bis) {
  const a = txt(von);
  const b = txt(bis);
  if (!a || !b) return null;
  if (!Number.isFinite(Date.parse(a)) || !Number.isFinite(Date.parse(b))) return null;
  return berlinTageDiff(a, b);
}

/** Une mesure, telle que le concept l'exige : jamais un nombre nu. */
function mass({ schluessel, bezeichnung, einheit, werte = [], ohneDatum = 0, population, zeitraum, hinweis = null, schlechtestesEnde = "max" }) {   // JA7 12.11.2026 : « min » quand le pire cas est le plus PETIT (vorlauf)
  const n = werte.length;
  const sortiert = werte.slice().sort((x, y) => x - y);
  return {
    schluessel, bezeichnung, einheit,
    // Le point de départ : à partir de quoi chaque valeur a été comptée.
    startpunkt: hinweis,
    // La population : sur combien de cas, et combien ont été écartés faute de
    // date. Les deux se lisent ensemble ou pas du tout.
    population: { gemessen: n, gesamt: population, ohneDatum },
    zeitraum: zeitraum ? { von: zeitraum.von || null, bis: zeitraum.bis || null } : null,
    // Une moyenne de zéro cas est `null`, pas zéro.
    mittel: n ? Math.round((werte.reduce((s, v) => s + v, 0) / n) * 10) / 10 : null,
    // S039-4 (BUGS-947) : `sortiert[Math.floor((n - 1) / 2)]` rend la valeur
    //  du BAS du milieu, jamais la médiane d'un nombre PAIR de cas : pour
    //  [1, 10] il rendait 1 au lieu de 5,5. Un délai médian minoré de la moitié
    //  est précisément le chiffre qu'un auditeur vient vérifier.
    median: n ? (n % 2 ? sortiert[(n - 1) / 2]
      : Math.round(((sortiert[n / 2 - 1] + sortiert[n / 2]) / 2) * 10) / 10) : null,
    schlechtester: n ? (schlechtestesEnde === "min" ? sortiert[0] : sortiert[n - 1]) : null,
    // Le concept l'exige, et le champ est là pour qu'on ne l'oublie pas.
    kausalitaet: "nicht_bewertet",
  };
}

/** Un simple comptage, avec sa population et sa période. */
function zaehlung({ schluessel, bezeichnung, anzahl, population, zeitraum, hinweis = null, aufteilung = null }) {
  return {
    schluessel, bezeichnung, einheit: "anzahl", startpunkt: hinweis,
    anzahl, aufteilung,
    population: { gemessen: anzahl, gesamt: population, ohneDatum: 0 },
    zeitraum: zeitraum ? { von: zeitraum.von || null, bis: zeitraum.bis || null } : null,
    kausalitaet: "nicht_bewertet",
  };
}

/** La mesure qu'on n'a PAS pu prendre, parce que la source n'a pas été lue.
 *  Elle garde sa place dans la liste : une mesure absente qui disparaît se
 *  lit comme une mesure à zéro. */
function nichtGemessen(schluessel, bezeichnung, quelle) {
  return {
    schluessel, bezeichnung, einheit: null, startpunkt: null,
    population: { gemessen: null, gesamt: null, ohneDatum: null },
    zeitraum: null, mittel: null, median: null, schlechtester: null,
    nichtGemessen: true, fehlendeQuelle: quelle,
    kausalitaet: "nicht_bewertet",
  };
}

/**
 *  LES SEPT INDICATEURS DU §12.
 *
 *  @param quellen chaque clé `null` quand la source n'a pas été lue :
 *    lnDeckung        [{ sid, festgestelltAm, akzeptiertAm }]
 *    rueckstaende     [{ art: "rueckgabe"|"pflicht"|"kontrolle", faellig, erledigtAm }]
 *    risiken          [{ id, erkanntAm, faellig }]
 *    paketLaeufe      [{ id, begonnenAm, fertigAm }]
 *    vorschlaege      [{ id, stand: "angenommen"|"geaendert"|"vertagt"|"abgelehnt", grund }]
 *    ergebnisse       [{ id, vorschlagId, beobachtetAm, ergebnis: "besser"|"gleich"|"schlechter"|"unbekannt" }]
 *    nichtkonformitaeten [{ id, erfasstAm, wirksamkeitGeprueftAm, wirksam }]
 *  @param zeitraum `{ von, bis }`, conservé dans chaque mesure.
 *  @param jetzt    l'instant de référence, passé par l'appelant.
 */
export const KENNZAHLEN_ART = "josan-audit-kennzahlen";
export const KENNZAHLEN_MODELL_VERSION = 1;

export function auditKennzahlen({ ziel = null, zeitraum = null, quellen = null, jetzt = null } = {}) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const lesen = (k) => (Object.prototype.hasOwnProperty.call(q, k) ? liste(q[k]) : null);
  const jetztIso = jetzt || new Date().toISOString();
  const messungen = [];

  // ① DÉLAI ENTRE PRESTATION CONSTATÉE ET LN ACCEPTÉ.
  const ln = lesen("lnDeckung");
  if (!ln) messungen.push(nichtGemessen("ln_annahme", "Tage von der festgestellten Leistung bis zum akzeptierten LN", "lnDeckung"));
  else {
    const werte = [];
    let ohneDatum = 0;
    for (const d of ln) {
      if (!d || !d.akzeptiertAm) continue;             // pas encore accepté : ce n'est pas un délai de zéro
      const t = tageZwischen(d.festgestelltAm, d.akzeptiertAm);
      if (t === null) { ohneDatum += 1; continue; }
      werte.push(t);
    }
    messungen.push(mass({
      schluessel: "ln_annahme", bezeichnung: "Tage von der festgestellten Leistung bis zum akzeptierten LN",
      einheit: "tage", werte, ohneDatum, population: ln.length, zeitraum,
      hinweis: "Startpunkt: die festgestellte Leistung. Nur bereits akzeptierte LN zählen; offene sind kein Nullwert.",
    }));
  }

  // ② RETOURS, OBLIGATIONS ET CONTRÔLES EN RETARD.
  const rs = lesen("rueckstaende");
  if (!rs) messungen.push(nichtGemessen("rueckstaende", "Rückgaben, Pflichten und Kontrollen in Verzug", "rueckstaende"));
  else {
    const heute = berlinTag(c3oxUtc(jetztIso));   // M3 c3ox (29.11) : le JOUR DE BERLIN de `jetzt` ; illisible : "", rien n'est compté en Verzug (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
    const spaet = rs.filter((r) => r && !r.erledigtAm && txt(r.faellig) && txt(r.faellig) < heute);
    const aufteilung = {};
    for (const r of spaet) aufteilung[txt(r.art) || "unbekannt"] = (aufteilung[txt(r.art) || "unbekannt"] || 0) + 1;
    messungen.push(zaehlung({
      schluessel: "rueckstaende", bezeichnung: "Rückgaben, Pflichten und Kontrollen in Verzug",
      anzahl: spaet.length, population: rs.length, zeitraum,
      aufteilung,
      hinweis: `Stichtag: ${heute}. Ohne Fälligkeitsdatum zählt nichts als Verzug.`,
    }));
  }

  // ③ DÉLAI UTILE ENTRE DÉTECTION D'UN RISQUE ET ÉCHÉANCE.
  const ri = lesen("risiken");
  if (!ri) messungen.push(nichtGemessen("vorlauf", "Nutzbare Tage zwischen Erkennen eines Risikos und seiner Frist", "risiken"));
  else {
    const werte = [];
    let ohneDatum = 0;
    for (const r of ri) {
      const t = tageZwischen(r && r.erkanntAm, r && r.faellig);
      if (t === null) { ohneDatum += 1; continue; }
      werte.push(t);
    }
    messungen.push(mass({
      schluessel: "vorlauf", schlechtestesEnde: "min", bezeichnung: "Nutzbare Tage zwischen Erkennen eines Risikos und seiner Frist",
      einheit: "tage", werte, ohneDatum, population: ri.length, zeitraum,
      hinweis: "Startpunkt: der Tag, an dem das Risiko erkannt wurde. Ein negativer Wert heißt: zu spät erkannt.",
    }));
  }

  // ④ TEMPS NÉCESSAIRE POUR PRÉPARER UN NACHWEIS-PAKET.
  const pl = lesen("paketLaeufe");
  if (!pl) messungen.push(nichtGemessen("paket_dauer", "Tage für die Vorbereitung eines Nachweis-Pakets", "paketLaeufe"));
  else {
    const werte = [];
    let ohneDatum = 0;
    for (const p of pl) {
      const t = tageZwischen(p && p.begonnenAm, p && p.fertigAm);
      if (t === null) { ohneDatum += 1; continue; }
      werte.push(t);
    }
    messungen.push(mass({
      schluessel: "paket_dauer", bezeichnung: "Tage für die Vorbereitung eines Nachweis-Pakets",
      einheit: "tage", werte, ohneDatum, population: pl.length, zeitraum,
      hinweis: "Startpunkt: der Beginn der Vorbereitung. Ein abgebrochener Lauf hat kein Ende und zählt nicht als Null.",
    }));
  }

  // ⑤ PROPOSITIONS ACCEPTÉES, CORRIGÉES, REPORTÉES OU REFUSÉES, AVEC MOTIFS.
  const vs = lesen("vorschlaege");
  if (!vs) messungen.push(nichtGemessen("vorschlaege", "Vorschläge: angenommen, geändert, vertagt, abgelehnt", "vorschlaege"));
  else {
    const staende = { angenommen: 0, geaendert: 0, vertagt: 0, abgelehnt: 0, unbekannt: 0 };
    const gruende = [];
    for (const v of vs) {
      const s = txt(v && v.stand);
      if (Object.prototype.hasOwnProperty.call(staende, s)) staende[s] += 1;
      else staende.unbekannt += 1;
      if (txt(v && v.grund)) gruende.push({ id: txt(v.id), stand: s || "unbekannt", grund: txt(v.grund) });
    }
    messungen.push({
      ...zaehlung({
        schluessel: "vorschlaege", bezeichnung: "Vorschläge: angenommen, geändert, vertagt, abgelehnt",
        anzahl: vs.length, population: vs.length, zeitraum, aufteilung: staende,
        hinweis: "Die Gründe werden mitgeführt, nicht zusammengefasst: ein Grund in Zahlen ist kein Grund mehr.",
      }),
      gruende,
    });
  }

  // ⑥ RÉSULTATS EFFECTIVEMENT OBSERVÉS APRÈS LES ACTIONS.
  //    Rendus CÔTE À CÔTE des propositions, jamais croisés avec elles.
  const er = lesen("ergebnisse");
  if (!er) messungen.push(nichtGemessen("ergebnisse", "Nach den Maßnahmen tatsächlich beobachtete Ergebnisse", "ergebnisse"));
  else {
    const stand = { besser: 0, gleich: 0, schlechter: 0, unbekannt: 0 };
    for (const e of er) {
      const s = txt(e && e.ergebnis);
      if (Object.prototype.hasOwnProperty.call(stand, s)) stand[s] += 1;
      else stand.unbekannt += 1;
    }
    messungen.push({
      ...zaehlung({
        schluessel: "ergebnisse", bezeichnung: "Nach den Maßnahmen tatsächlich beobachtete Ergebnisse",
        anzahl: er.length, population: er.length, zeitraum, aufteilung: stand,
        hinweis: "Beobachtet, nicht zugerechnet: ein gutes Ergebnis nach einem angenommenen Vorschlag beweist nicht, dass der Vorschlag es bewirkt hat.",
      }),
    });
  }

  // ⑦ L'EFFICACITÉ DES MESURES : le délai de la saisie à la vérification, et
  //    le nombre de vérifications qui ont conclu NON. Ce dernier chiffre est
  //    le plus utile de tous, et c'est celui qu'un tableau de bord oublie.
  const nk = lesen("nichtkonformitaeten");
  if (!nk) messungen.push(nichtGemessen("wirksamkeit", "Tage von der Erfassung bis zur geprüften Wirksamkeit", "nichtkonformitaeten"));
  else {
    const werte = [];
    let ohneDatum = 0;
    let nichtWirksam = 0;
    for (const n of nk) {
      if (!n) continue;
      if (n.wirksam === false) nichtWirksam += 1;
      if (!n.wirksamkeitGeprueftAm) continue;
      const t = tageZwischen(n.erfasstAm, n.wirksamkeitGeprueftAm);
      if (t === null) { ohneDatum += 1; continue; }
      werte.push(t);
    }
    messungen.push({
      ...mass({
        schluessel: "wirksamkeit", bezeichnung: "Tage von der Erfassung bis zur geprüften Wirksamkeit",
        einheit: "tage", werte, ohneDatum, population: nk.length, zeitraum,
        hinweis: "Startpunkt: die Erfassung der Nichtkonformität. Eine gemeldete Korrektur ohne Prüfung zählt nicht.",
      }),
      nichtWirksam,
    });
  }

  return {
    art: KENNZAHLEN_ART,
    modellVersion: KENNZAHLEN_MODELL_VERSION,
    ziel: ziel ? { art: txt(ziel.art), id: txt(ziel.id), bezeichnung: txt(ziel.bezeichnung) || null } : null,
    zeitraum: zeitraum ? { von: zeitraum.von || null, bis: zeitraum.bis || null } : null,
    erstelltAm: jetztIso,
    messungen,
    // Ce que ces chiffres ne disent pas. Il voyage AVEC eux : séparé, il
    // serait perdu dès la première capture d'écran.
    aussage: {
      belegt: [
        "Wie viele Fälle in diesem Zeitraum gemessen werden konnten und wie viele mangels Datum nicht.",
        "Die gemessenen Abstände selbst, mit ihrem Startpunkt.",
      ],
      nichtBelegt: [
        "Dass eine angenommene Maßnahme ein Problem verhindert hat.",
        "Dass ein besseres Ergebnis auf einen Vorschlag zurückgeht: jede kausale Aussage verlangt eine eigene, angekündigte Methode.",
        "Irgendetwas über Fälle, die in keiner gelesenen Quelle stehen.",
      ],
    },
  };
}

// M3 c3ox (29.11) : un instant SANS fuseau se lit en UTC (on ajoute « Z »), comme `instantTag` (kraftstoff/belegStellvertretend.js) ; un jour seul, une Date et un illisible passent tels quels.
function c3oxUtc(x) { if (x instanceof Date) return x; const s = String(x == null ? "" : x).trim(); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s) ? s + "Z" : s; }
