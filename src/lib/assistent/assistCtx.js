// ============================================================
//  K3/fn-assistent — LE CONTEXTE DE PLANIFICATION, UNE SEULE FOIS.
//
//  `assistCtx` vivait dans PlanEdit (App.jsx) : le Wochenplan l'assemblait avec
//  ses heures du mois, ses heures de la semaine, l'ArbZG, la semaine d'avant,
//  les disponibilités déclarées, les formations et la porte. Le grand écran de
//  l'assistant n'en avait qu'une copie réduite (heures vides) : « Was wäre wenn
//  Malik Beispiel … » proposait quelqu'un qui avait déjà 59 heures cette
//  semaine-là.
//
//  Deux fonctions, un seul assemblage :
//   · `assistentCtx(eingaben, dd)`   — assemble l'objet que le Faktenraum, le
//     brouillon et les simulations lisent. PlanEdit l'appelle avec ce qu'il a
//     déjà calculé.
//   · `assistentCtxFuer(quellen)`    — pour l'écran « assistent » : calcule
//     depuis `data.weeks` ce que PlanEdit tient dans son état (semaine du
//     jour, heures du mois, de la semaine, ArbZG) PAR LES MÊMES fonctions,
//     puis passe par `assistentCtx`. Rend `null` — jamais un contexte
//     fabriqué — quand une source n'est pas lue : la simulation dit alors
//     « nicht gemessen » (Planungskontext nicht gelesen).
//
//  LECTURE SEULE : rien n'est écrit, aucun dépôt n'est appelé ; les sources
//  arrivent déjà lues, comme valeurs.
// ============================================================
import { allEinsaetze, weekAuslastung, buildAbsences } from "../woche.js";
import { gemerkt, wochenFuerMonate } from "../planSelektoren.js";
import { wochenMonate } from "../bugs947/monatsgarde.js";
import { monthKey, dayDate, isoDay } from "../dates.js";
import { namensSchluessel } from "../format.js";
import { qualisMitDokumenten } from "../planungsAssistent.js"; import { arbzgMapGeregelt } from "../../modules/assistent/arbzgRegelung.js";   // HOTFIX 13.11 : Arbeitszeitregelung AUS → pas de carte ArbZG
import { baustellenPersonal } from "../einsatzbereich.js";
import { maByName } from "../lohn.js";
import { vorwocheVon } from "../wochenplanZeilen.js";
import { schulungsSperren } from "../../modules/verwaltung/logic.js";
import { planungsKontext, zuverlaessigkeitsDimension } from "../../modules/einsatzsteuerung/logic.js";
import { funktionsCode } from "../funktionen.js";

/** Les heures NETTES du mois de la semaine, par nom (clé `namensSchluessel`) :
 *  la même boucle que PlanEdit (`monthH`), mémorisée par version de `data`. */
export function monatsMinutenVon(data, week) {
  return gemerkt(data, "monthH|" + week.monday, () => {
    const monthH = {};
    allEinsaetze({ ...data, weeks: wochenFuerMonate(data.weeks, wochenMonate(week.monday)) }).forEach((x) => {
      if (!x.wirk.zaehlt) return;
      const dd = dayDate(x.monday, x.tag);
      if (dd && week.monday && wochenMonate(week.monday).includes(monthKey(dd))) {
        const k = namensSchluessel(x.name);
        monthH[k] = (monthH[k] || 0) + x.net;
      }
    });
    return monthH;
  });
}

/** La disponibilité déclarée d'une personne un jour : "" = aucune déclaration. */
export const verfAmTagVon = (stammdaten, verf) => (n, dd) => {
  const m = maByName(stammdaten, n);
  return dd && m ? (((verf || {})[m.id] || {})[isoDay(dd)] || "") : "";
};

// ------------------------------------------------------------
//  V1 · 07.11.2026 (audit C.aud-vorschl, Wortlaut 157) — « LE VORSCHLAG … DES
//  PERSONNES QUI ONT UNE BONNE NOTE DANS LA FONCTION ».
//
//  Ce qui manquait : aucun appelant ne fournissait `ctx.zuverlaessigkeit`, donc
//  `kandidatScore` posait `notenPunkte = 0` pour tous — la Leistungsnote ne
//  pesait jamais. La dimension se construit ici, UNE fois par contexte, sur le
//  groupe que l'assistant compare (`namen`), à partir des événements de la note
//  (notation.bewertungEreignisse) — jamais de l'ancienne étoile, sortie du score
//  par D1/U2.4.
//  · `zuverlaessigkeit` : tous les événements de chacun ;
//  · `zuverlaessigkeitFuer(funktion)` : pour une fonction, un événement qui
//    NOMME une fonction ne compte que pour elle ; un événement sans fonction
//    compte partout (on ne devine pas). Mémorisée par code de fonction.
//  La règle de couverture (U2.3) reste celle de `zuverlaessigkeitsDimension` :
//  sous la moitié du groupe avec des événements, la dimension est éteinte.
// ------------------------------------------------------------
const ereignisMa = (x) => (x && (x.maId || x.mitarbeiterId)) || null;
const ereignisFn = (x) => (x && (x.funktion || x.fn)) || "";

/** La dimension de la note sous la forme que lisent le score et la Begründung :
 *  `werte` = { maId: note 0–100 } pour qui a des événements, `median` pour les autres. */
export function zuverlaessigkeitImKontext(stammdaten, namen, ereignisse, funktion = null) {
  const code = funktion ? funktionsCode(funktion) || String(funktion) : null;
  const alle = Array.isArray(ereignisse) ? ereignisse : [];
  const gesehen = new Set();
  const kandidaten = [];
  for (const n of namen || []) {
    const m = maByName(stammdaten, n);
    if (!m || !m.id || gesehen.has(m.id)) continue;
    gesehen.add(m.id);
    kandidaten.push({ maId: m.id, ereignisse: alle.filter((x) => ereignisMa(x) === m.id
      && (!code || !ereignisFn(x) || (funktionsCode(ereignisFn(x)) || ereignisFn(x)) === code)) });
  }
  const dim = zuverlaessigkeitsDimension(kandidaten);
  const werte = {};
  const bekannt = [];
  for (const [id, w] of dim.werte) if (w && !w.unbekannt && w.wert != null) { werte[id] = w.wert; bekannt.push(w.wert); }
  const s = [...bekannt].sort((a, b) => a - b);
  const median = s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null;
  return { ...dim, werte, median, funktion: code };
}

/**
 *  L'assemblage. `e` : { stammdaten, noten, monatsMinuten, wochenMinuten,
 *  qualis, arbzg, namen, abwesenheiten, vorwoche, verfAmTag, schulungen,
 *  tuerKontext, bewertungEreignisse }. `verfuegbar(n)` lit la disponibilité AU JOUR `dd`.
 */
export function assistentCtx(e, dd) {
  const ereignisse = Array.isArray(e.bewertungEreignisse) ? e.bewertungEreignisse : [];
  const proFunktion = new Map();
  return {
    zuverlaessigkeit: zuverlaessigkeitImKontext(e.stammdaten, e.namen, ereignisse),
    zuverlaessigkeitFuer: (funktion) => {
      const k = funktionsCode(funktion) || String(funktion || "");
      if (!proFunktion.has(k)) proFunktion.set(k, zuverlaessigkeitImKontext(e.stammdaten, e.namen, ereignisse, funktion));
      return proFunktion.get(k);
    },
    stammdaten: e.stammdaten, sd: e.stammdaten, noten: e.noten,
    monatsMinuten: e.monatsMinuten, wochenMinuten: e.wochenMinuten, qualis: e.qualis, arbzg: e.arbzg,
    namen: e.namen, abwesenheiten: e.abwesenheiten, vorwoche: e.vorwoche,
    verfuegbar: (n) => e.verfAmTag(n, dd),
    schulungen: e.schulungen,
    tuerKontext: e.tuerKontext,
  };
}

const istListe = Array.isArray;

/** Toutes les sources du contexte sont-elles LUES ? Sinon `false` : un contexte
 *  construit sur une source absente ferait passer un inconnu pour un oui. */
function gelesen(q) {
  const vw = q && q.vw;
  return !!(q && q.data && istListe(q.data.weeks) && q.data.stammdaten && istListe(q.data.stammdaten.mitarbeiter)
    && istListe(q.antraege) && q.verf != null && istListe(q.qualis)
    && vw && !vw.laedt && istListe(vw.maDokumente) && istListe(vw.dokumentTypen) && istListe(vw.schulungen)
    && istListe(q.unterkuenfte)
    // M2 (relecture K3-t3) : la matrice des distances classe les candidats
    // (`naeheStufe`) ; non lue, aucun contexte — jamais un classement sans elle.
    && !!q.distanzMatrix && typeof q.distanzMatrix === "object");
}

/**
 *  Le `ctxFuer` de l'écran « assistent » : une fonction `(dd) => ctx`, ou
 *  `null` tant qu'une source n'est pas lue.
 *  @param q { data, antraege, verf, qualis, vw, unterkuenfte, distanzMatrix, bewertungEreignisse }
 */
export function assistentCtxFuer(q) {
  if (!gelesen(q)) return null;
  const { data, antraege, verf, qualis, vw } = q;
  const weeks = data.weeks;
  const stammdaten = data.stammdaten;
  const abs = buildAbsences(antraege);
  const qualisPlan = qualisMitDokumenten(qualis, vw.maDokumente, vw.dokumentTypen);
  const namen = baustellenPersonal(stammdaten.mitarbeiter).map((m) => m.name);
  const verfAmTag = verfAmTagVon(stammdaten, verf);
  const proWoche = new Map();
  const wocheVon = (dd) => {
    const t = dd ? isoDay(dd) : "";
    if (!t) return null;
    return weeks.find((w) => w && [0, 1, 2, 3, 4, 5, 6].some((d) => { const x = dayDate(w.monday, d); return x && isoDay(x) === t; })) || null;
  };
  return (dd) => {
    const week = wocheVon(dd);
    if (!week) return null;
    if (!proWoche.has(week)) {
      const arbzg = arbzgMapGeregelt(week);
      proWoche.set(week, {
        arbzg,
        monatsMinuten: monatsMinutenVon(data, week),
        wochenMinuten: weekAuslastung(week),
        vorwoche: vorwocheVon(weeks, week),
        tuerKontext: planungsKontext({
          stammdaten, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen,
          antraege, schulungen: vw.schulungen, verfuegbarkeit: verf, qualis, arbzg,
          unterkuenfte: q.unterkuenfte, distanzMatrix: q.distanzMatrix,
        }),
      });
    }
    const w = proWoche.get(week);
    return assistentCtx({
      stammdaten, noten: stammdaten.noten || {}, monatsMinuten: w.monatsMinuten, wochenMinuten: w.wochenMinuten,
      qualis: qualisPlan, arbzg: w.arbzg, namen, abwesenheiten: abs, vorwoche: w.vorwoche, verfAmTag,
      schulungen: schulungsSperren(vw.schulungen || []), tuerKontext: w.tuerKontext,
      bewertungEreignisse: q.bewertungEreignisse,   // V1 07.11 : la note de la fonction (absente = dimension éteinte, comme avant)
    }, dd);
  };
}
