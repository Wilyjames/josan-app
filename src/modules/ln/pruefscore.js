// ============================================================
//  LN-PRÜFSCORE — Konzept Optimierung 08.08 §8.1, logique PURE.
//
//  « Traiter les écarts, pas tout relire. » Le système compare le LN au
//  planning, à la Durchführung et à l'Abschluss, et n'affiche QUE les
//  différences. Puis il priorise : ce qui bloque le plus d'argent
//  d'abord. Enfin il repère le Mehrerlöspotenzial — les heures faites
//  qui ne sont dans aucun LN.
//
//  Règle de prudence : un contrôle qu'on ne PEUT pas faire (la donnée de
//  comparaison manque) ne compte pas comme réussi. Un LN que personne n'a
//  pu comparer est « ungeprüft », jamais « sauber ».
// ============================================================
import { clean, euro } from "../../lib/format.js";
// 16.10.2026 · BUGS-947 JOSAN-V2-R03 — le jour de Berlin d'un instant, par la
// porte de la maison (dates.js) : jamais `String(new Date()).slice(0,10)`.
import { berlinTag } from "../../lib/dates.js";

const norm = (s) => clean(s).toLowerCase();
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const tag = (d) => String(d || "").slice(0, 10);

/**
 * §8.1 — les DIFFÉRENCES d'un LN contre ce que l'app sait.
 *  ln    : { id, zeitraumVon, zeitraumBis, baustelle, anr, personen: [names],
 *            stunden?, funktionen?, unterschrift?, dateiId? }
 *  ist   : { baustelle, anr, personen: [names], stunden?, funktionen?,
 *            dokumentPflicht? }
 *  Rend { unterschiede, score (0–100), stufe, geprueft, vergleichbar }.
 */
// ------------------------------------------------------------
//  AUDIT G09 — TOUS LES DÉFAUTS NE COÛTENT PAS LE MÊME PRIX.
//
//  Le score comptait les contrôles à l'unité : huit contrôles, un raté,
//  87,5 % — quel que soit le raté. Une signature manquante et un LN qui
//  facture 40 h pour 24,75 h faites sortaient tous deux à « 88 % · Kleine
//  Abweichung », même pastille orange sur la même carte. Le §8.1 demande
//  à ce score de dire OÙ REGARDER D'ABORD : à réponse identique, il ne
//  dit plus rien. Et le niveau « kritisch » exigeait cinq ratés sur huit,
//  c'est-à-dire un LN qui n'existe pas.
//
//  Chaque contrôle porte donc ce qu'il coûte. Ce qui part chez le client
//  — la Baustelle, l'A-Nummer, les heures — pèse cinq ; l'équipe et les
//  fonctions facturées pèsent trois ; la forme (période, signature,
//  document) pèse un. Un LN parfait fait toujours 100 %.
// ------------------------------------------------------------
export const PRUEF_GEWICHT = {
  baustelle: 5, anr: 5, stunden: 5,   // ce qui fait la facture
  team: 3, funktionen: 3,             // ce qui fait le montant
  zeitraum: 1, unterschrift: 1, dokument: 1, // la forme
};

export function lnPruefscore(ln, ist = {}) {
  const L = ln || {}, I = ist || {};
  const unterschiede = [];
  let geprueft = 0, bestanden = 0, vergleiche = 0;
  let gewichtGesamt = 0, gewichtOk = 0;

  // moeglich === false → le contrôle est écarté, ni réussi ni raté.
  const pruef = (moeglich, ok, feld, text, vergleich = false) => {
    if (!moeglich) return;
    const g = PRUEF_GEWICHT[feld] || 1;
    geprueft += 1;
    gewichtGesamt += g;
    if (vergleich) vergleiche += 1;
    if (ok) { bestanden += 1; gewichtOk += g; }
    else unterschiede.push({ feld, text, gewicht: g });
  };

  // ce que le LN doit porter lui-même
  pruef(true, !!tag(L.zeitraumVon), "zeitraum",
    "Zeitraum fehlt auf dem Leistungsnachweis");
  pruef(true, !!L.unterschrift, "unterschrift", "keine Unterschrift hinterlegt");
  pruef(!!I.dokumentPflicht, !!L.dateiId, "dokument", "kein Dokument hinterlegt");

  // ce qui se compare au planning / à la Durchführung
  pruef(!!clean(I.baustelle), norm(L.baustelle) === norm(I.baustelle), "baustelle",
    `Baustelle: LN „${clean(L.baustelle) || "—"}“ ≠ Plan „${clean(I.baustelle)}“`, true);
  pruef(!!clean(I.anr), norm(L.anr) === norm(I.anr), "anr",
    `A-Nummer: LN „${clean(L.anr) || "—"}“ ≠ Plan „${clean(I.anr)}“`, true);

  // l'équipe : qui manque, qui est en trop
  const lnP = new Set((L.personen || []).map(norm).filter(Boolean));
  const istP = new Set((I.personen || []).map(norm).filter(Boolean));
  const fehlen = [...istP].filter((p) => !lnP.has(p));
  const zuviel = [...lnP].filter((p) => !istP.has(p));
  pruef(istP.size > 0 && lnP.size > 0, !fehlen.length && !zuviel.length, "team",   // R35 L4 : un LN dont l'équipe n'est pas lue ne « manque » personne
    [fehlen.length ? `${fehlen.length} im Einsatz, nicht im LN` : "",
      zuviel.length ? `${zuviel.length} im LN, nicht im Einsatz` : ""].filter(Boolean).join(" · "),
    true);

  // les fonctions facturées (SIPO, ATWS, BÜP …)
  const lnF = new Set((L.funktionen || []).map(norm).filter(Boolean));
  const istF = new Set((I.funktionen || []).map(norm).filter(Boolean));
  const fFehlen = [...istF].filter((f) => !lnF.has(f));
  const fZuviel = [...lnF].filter((f) => !istF.has(f));
  pruef(istF.size > 0, !fFehlen.length && !fZuviel.length, "funktionen",
    [fFehlen.length ? `${fFehlen.length} Funktion(en) eingesetzt, nicht im LN` : "",
      fZuviel.length ? `${fZuviel.length} Funktion(en) im LN, nicht eingesetzt` : ""]
      .filter(Boolean).join(" · "), true);

  // les heures
  const lnH = +L.stunden || 0, istH = +I.stunden || 0;
  pruef(lnH > 0 && istH > 0, Math.abs(lnH - istH) <= Math.max(1, istH * 0.05), "stunden",
    `Stunden: LN ${R2(lnH)} h ≠ erfasst ${R2(istH)} h`, true);

  const score = gewichtGesamt ? Math.round((gewichtOk / gewichtGesamt) * 100) : 0;
  const stufe = vergleiche === 0 ? "ungeprueft"
    : score === 100 ? "sauber" : score >= 80 ? "kleine_abweichung"
      : score >= 50 ? "pruefen" : "kritisch";
  // Les différences les plus chères en tête : la liste se lit de haut en bas.
  unterschiede.sort((a, b) => b.gewicht - a.gewicht);
  return { lnId: L.id, score, stufe, unterschiede, geprueft, bestanden,
    vergleichbar: vergleiche > 0 };
}

export const LN_STUFE_WORT = {
  sauber: "Sauber", kleine_abweichung: "Kleine Abweichung",
  pruefen: "Prüfen", kritisch: "Kritisch", ungeprueft: "Ungeprüft",
};

/**
 * §8.1 — LA PRIORISATION : « LN bloquant une grosse Rechnung, périodes
 * anciennes, 2e refus, recettes élevées, Schichten réussies sans LN,
 * partiellement facturé ».
 *  faelle : [{ lnId, baustelle, betragOffen?, erloes?, zeitraumBis?,
 *              abgelehntZaehler?, schichtenOhneLn?, teilFakturiert? }]
 */
export function lnPriorisieren(faelle = [], { heute = new Date() } = {}) {
  // 16.10.2026 · BUGS-947 JOSAN-V2-R03 — L'ÂGE D'UN LN NE SE COMPTAIT JAMAIS.
  // Le défaut par défaut est `new Date()`, et il passait par `tag()`, qui est
  // `String(d).slice(0,10)` : pour une Date cela rend « Thu Oct 15 », donc
  // `new Date(h + "T12:00:00")` est Invalid et l'écart en jours vaut NaN.
  // `NaN > 60` est faux : les points « Tage alt » (+15/+30) ne s'appliquaient
  // JAMAIS en production, et la priorisation du §8.1 oubliait l'ancienneté.
  // `berlinTag` lit une Date comme une chaîne, et le jour est celui de la
  // maison (Europe/Berlin), pas celui d'UTC.
  const h = berlinTag(heute) || tag(heute);
  return (faelle || []).filter(Boolean).map((f) => {
    const gruende = [];
    let punkte = 0;
    const betrag = +f.betragOffen || 0;
    if (betrag > 0) { punkte += Math.min(50, betrag / 200); gruende.push(`${euro(R2(betrag))} blockiert`); }
    if (+f.erloes > 0) { punkte += Math.min(20, +f.erloes / 1000); gruende.push(`${euro(R2(f.erloes))} Erlös`); }
    if (tag(f.zeitraumBis)) {
      const tage = Math.round((new Date(h + "T12:00:00") - new Date(tag(f.zeitraumBis) + "T12:00:00")) / 86400000);
      if (tage > 60) { punkte += 30; gruende.push(`${tage} Tage alt`); }
      else if (tage > 30) { punkte += 15; gruende.push(`${tage} Tage alt`); }
    }
    if (+f.abgelehntZaehler >= 2) { punkte += 25; gruende.push(`${f.abgelehntZaehler}× abgelehnt`); }
    if (+f.schichtenOhneLn > 0) {
      punkte += Math.min(30, +f.schichtenOhneLn * 5);
      gruende.push(`${f.schichtenOhneLn} erfolgreiche Schicht(en) ohne LN`);
    }
    if (f.teilFakturiert) { punkte += 20; gruende.push("nur teilweise fakturiert"); }
    return { ...f, punkte: R2(punkte), gruende,
      text: `${clean(f.baustelle) || "—"}: ${gruende.join(" · ") || "nichts Auffälliges"}` };
  }).sort((a, b) => b.punkte - a.punkte);
}

/**
 * §8.1 — LE MEHRERLÖSPOTENZIAL : ce qui a été fait et qu'aucun LN ne
 * couvre — Schichten réussies hors LN, et travail au-delà du plan. Le
 * montant est une ESTIMATION (taux horaire moyen fourni) : jamais une
 * recette acquise.
 *  schichten : [{ baustelle, datum, stunden, stundenPlan?, status }]
 *  lns       : [{ baustelle, zeitraumVon, zeitraumBis }]
 */
export function mehrerloesPotenzial(schichten = [], lns = [], { stundensatz = 0 } = {}) {
  const gedeckt = (s) => (lns || []).some((l) => l
    && norm(l.baustelle) === norm(s.baustelle)
    && tag(l.zeitraumVon) && tag(s.datum) >= tag(l.zeitraumVon)
    && (!tag(l.zeitraumBis) || tag(s.datum) <= tag(l.zeitraumBis)));

  const erfolgreich = (schichten || []).filter((s) => s
    && clean(s.status) === "Erfolgreich" && tag(s.datum));
  const je = new Map();
  const holen = (s) => {
    const k = norm(s.baustelle) || "—";
    if (!je.has(k)) je.set(k, { baustelle: clean(s.baustelle) || "—",
      anzahl: 0, stunden: 0, mehrleistungStunden: 0, gruende: [] });
    return je.get(k);
  };

  for (const s of erfolgreich) {
    if (!gedeckt(s)) {
      const g = holen(s);
      g.anzahl += 1;
      g.stunden = R2(g.stunden + (+s.stunden || 0));
    } else if (+s.stundenPlan > 0 && +s.stunden > +s.stundenPlan) {
      // couvert par un LN, mais on a travaillé plus que prévu
      const g = holen(s);
      g.mehrleistungStunden = R2(g.mehrleistungStunden + (+s.stunden - +s.stundenPlan));
    }
  }

  return [...je.values()].map((g) => {
    const stunden = R2(g.stunden + g.mehrleistungStunden);
    const gruende = [
      g.anzahl ? `${g.anzahl} erfolgreiche Schicht(en), ${g.stunden} h ohne LN` : "",
      g.mehrleistungStunden ? `${g.mehrleistungStunden} h über Plan gearbeitet` : "",
    ].filter(Boolean);
    return { ...g, stunden,
      betrag: stundensatz > 0 ? R2(stunden * stundensatz) : null,
      art: "geschaetzt", gruende,
      text: `${g.baustelle}: ${gruende.join(" · ")}`
        + (stundensatz > 0 ? ` — ca. ${euro(R2(stunden * stundensatz))} nicht fakturiert` : "") };
  }).sort((a, b) => (b.betrag || b.stunden) - (a.betrag || a.stunden));
}

// ============================================================
//  R3.3 — WAS DAS PANEL IN DAS MEHRERLÖSPOTENZIAL GIBT.
//  Gemessen am Schirm « WOMIT ANFANGEN » :
//   · `lnManagementListe` trägt KEIN Feld `stunden` — jedes Potenzial las
//     « 0 h » ; die Stunden kommen jetzt aus der Planzeit (`uhrzeit`) ;
//   · `|| e.zaehlt` ließ jede GEPLANTE, noch nicht gearbeitete Schicht als
//     erbracht zählen ; erbracht ist nur « Erfolgreich » ;
//   · nur ein « akzeptiertes » LN deckte : ein eingereichtes, gerade geprüftes
//     LN erschien als verlorener Erlös. Es deckt jetzt, mit seinem Zeitraum.
// ============================================================
export function stundenAusUhrzeit(uhrzeit) {
  const m = String(uhrzeit || "").match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return 0;
  const a = (+m[1]) * 60 + (+m[2]);
  let b = (+m[3]) * 60 + (+m[4]);
  if (b <= a) b += 24 * 60;
  return Math.round(((b - a) / 60) * 100) / 100;
}

const LN_DECKT = ["eingereicht", "akzeptiert", "unterschrieben"];

export function potenzialEingaben(alleWochen = [], isoTag = (d) => d) {
  const liste = Array.isArray(alleWochen) ? alleWochen : [];
  const schichten = liste
    .filter((e) => e && clean(e.statusLabel) === "Erfolgreich")
    .map((e) => ({ baustelle: e.title, status: "Erfolgreich",
      datum: e.dd ? isoTag(new Date(e.dd)) : "",
      stunden: +e.stunden || stundenAusUhrzeit(e.uhrzeit) }));
  const lns = liste.filter((e) => e && LN_DECKT.includes(e.lnStatus))
    .map((e) => {
      const zr = e.rec && e.rec.zeitraum;
      const tag = e.dd ? isoTag(new Date(e.dd)) : "";
      return { baustelle: e.title,
        zeitraumVon: (zr && zr.von) || tag, zeitraumBis: (zr && zr.bis) || tag };
    });
  return { schichten, lns };
}
