// ============================================================
//  V2 · ÉCRANS · fristen/fristenBild.js (C2-FRISTEN-FRAGIL, 19.12.2026) — « Fristen und Fragilität » (concept 8.3, 8.4).
//  Pour chaque décision ouverte du plan choisi (P0, P1, P2 du ch. 09, état de référence FICTIF kriseWelt.js) :
//   · « Entscheidung bis » — le dernier instant utile pour DÉCIDER (resilienz/letzterMoment.js `entscheidungBis`) ;
//   · « Losgehen »         — le DÉPART PHYSIQUE (début de la préparation, `spaetesterStart`), et l'Abfahrt ;
//   · la marge (8.3 « Marge de temps » = dernier instant utile − heure courante).
//  Les deux heures sont TOUJOURS deux champs distincts ; quand elles tombent à la même minute, l'écran le dit.
//  Puis le point le plus fragile du plan (8.3 « Point unique de rupture ») : resilienz/fragilitaet.js `einzelpunkte` sur
//  le même plan (retrait successif de chaque ressource affectée, repli indépendant cherché).
//  RIEN N'EST RECALCULÉ ICI : letzterMoment, einzelpunkte, besteZuteilung, varianteRechnen sont les moteurs existants.
//  Ce fichier traduit seulement l'état fictif (format szenario) dans le format du lot résilience, sans rien ajouter.
//  Valeurs par défaut (sources) : préparation 30 min + trajet 75 min, renfort expirant à 18:00 → concept 8.4 (exemple
//  chiffré) ; heure courante Mo 14.12. 16:00 → en-tête de l'écran Krise (même copie). Les lits sont une CAPACITÉ (le calcul
//  direct ne les déclare jamais « nicht möglich ») : ils n'entrent pas dans le point de rupture, l'écran le dit.
//  PUR : aucune lecture, aucune écriture, aucune horloge.
// ============================================================
import { berlinMinuten, stundenText } from "../../kern/index.js";
import { letzterMoment, uhrText } from "../../resilienz/letzterMoment.js";
import { besteZuteilung } from "../../resilienz/ersatz.js";
import { einzelpunkte } from "../../resilienz/fragilitaet.js";
import { mitOptionen } from "../../szenario/krise.js";
import { kriseWelt, OPTIONEN, PLAENE } from "../kriseWelt.js";
import { varianteRechnen } from "../vergleich.js";

const liste = (x) => (Array.isArray(x) ? x : []);

/** L'heure courante de la copie (en-tête de l'écran Krise : « Mo 14.12., 16:00 »). */
export const JETZT = berlinMinuten("2026-12-14", "16:00");
/** Début de service de la nuit du ch. 09 (Mo 14.12., 22:00) ; la nuit au lit de C commence le 15.12. à 22:00. */
const DIENST = berlinMinuten("2026-12-14", "22:00");
const NACHT_C = berlinMinuten("2026-12-15", "22:00");

/** Concept 8.4 : 30 min de préparation puis 75 min de trajet ; le renfort expire à 18:00. */
const VORBEREITUNG = { name: "Vorbereitung", art: "vorbereitung", dauerMin: 30 };
const FAHRT = { name: "Fahrt", art: "fahrt", dauerMin: 75 };
const VERSTAERKUNG_FRIST = berlinMinuten("2026-12-14", "18:00");

/** Les décisions ouvertes, une par option qui attend une confirmation. Source de chaque valeur dans `quelle`. */
export const ENTSCHEIDUNGEN = Object.freeze({
  "E-A": { titel: "Verstärkung E-A zusagen", beginn: DIENST, stufen: [VORBEREITUNG, FAHRT], fristen: [{ name: "Angebot E-A", bis: VERSTAERKUNG_FRIST }], quelle: "Konzept 8.4 (Beispiel)" },
  "E-B": { titel: "Verstärkung E-B zusagen", beginn: DIENST, stufen: [VORBEREITUNG, FAHRT], fristen: [{ name: "Angebot E-B", bis: VERSTAERKUNG_FRIST }], quelle: "Konzept 8.4 (Beispiel)" },
  "V-L": { titel: "Mietwagen V-L bestätigen", beginn: DIENST, stufen: [VORBEREITUNG, FAHRT], fristen: [], quelle: "Konzept 8.4 (Vorbereitung + Fahrt)" },
  "Bett-C": { titel: "Bett C buchen (Nacht 15./16.12.)", beginn: NACHT_C, stufen: [FAHRT], fristen: [], quelle: "Konzept 8.4 (Fahrt)" },
});

/** Une ligne de décision : les deux heures en deux champs, jamais fusionnés. */
export function entscheidungZeile(id, jetzt = JETZT) {
  const d = ENTSCHEIDUNGEN[id];
  if (!d) return null;
  const lm = letzterMoment({ beginn: d.beginn, stufen: d.stufen, fristen: d.fristen, jetzt });
  const gleich = lm.entscheidungBis === lm.spaetesterStart;
  return {
    id, titel: d.titel, quelle: d.quelle, zustand: lm.zustand,
    entscheidungBis: { minute: lm.entscheidungBis, text: uhrText(lm.entscheidungBis), grund: lm.bindend.art === "frist" ? `${lm.bindend.name} läuft ab` : "danach reicht die Vorlaufzeit nicht mehr" },
    losgehen: { minute: lm.spaetesterStart, text: uhrText(lm.spaetesterStart), abfahrt: lm.abfahrt != null ? uhrText(lm.abfahrt) : null },
    gleicheMinute: gleich,
    gleichSatz: gleich ? "Gleiche Uhrzeit, zwei verschiedene Dinge: bis dahin entscheiden UND losgehen (keine Freigabe dazwischen erfasst)." : null,
    marge: lm.margeMin == null ? "nicht gemessen" : lm.margeMin < 0 ? `seit ${stundenText(-lm.margeMin)} abgelaufen` : `noch ${stundenText(lm.margeMin)}`,
    margeMin: lm.margeMin, schritte: lm.schritte.map((s) => ({ name: s.namen.join(" + "), start: s.startText, dauer: `${s.dauerMin} Min.` })),
  };
}

/** L'état fictif (format szenario) dans le format du lot résilience (sans les lits : une capacité, pas une preuve). */
export function resilienzWelt(welt) {
  const ALLES = [{ von: -1e12, bis: 1e12 }];
  const bedarfe = liste(welt.engagements).map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: { ...e.segment },
    posten: [...liste(e.posten).map((p) => ({ ...p })), ...(e.fahrzeug ? [{ funktion: "fahrzeug", anzahl: 1, pflicht: true }] : [])] }));
  const personen = liste(welt.personal && welt.personal.ressourcen).map((r) => {
    const x = r.eigenschaften || {};
    return { typ: "person", id: r.id, verfuegbar: liste(r.verfuegbar).length ? r.verfuegbar : ALLES,
      eigenschaften: { funktionen: Object.keys(x.funktionen || {}), ...(Array.isArray(x.baustellen) ? { zulaessig: [...x.baustellen] } : {}),
        ...(x.fiktiv ? { extern: true, bestaetigt: false } : {}) } };
  });
  const fahrzeuge = liste(welt.fahrzeug && welt.fahrzeug.fahrzeuge).map((f) => {
    const x = f.eigenschaften || {};
    const kaputt = x.status === "werkstatt" || x.status === "stillgelegt";
    return { typ: "fahrzeug", id: f.id, verfuegbar: kaputt ? [] : liste(f.verfuegbar),
      eigenschaften: { ...(Array.isArray(x.zulaessigFuer) ? { zulaessig: [...x.zulaessigFuer] } : {}), ...(x.extern ? { extern: true, bestaetigt: false } : {}) } };
  });
  return { bedarfe, ressourcen: [...personen, ...fahrzeuge], quellen: { plan: "gelesen", fuhrpark: "gelesen" } };
}

/** Le point le plus fragile du plan : la ressource dont le retrait seul fait tomber le plus d'engagements, sans repli. */
export function schwachstelle(planId) {
  const p = PLAENE[planId];
  const opts = OPTIONEN.filter((o) => p.optionen.includes(o.id));
  const W = resilienzWelt(mitOptionen(kriseWelt(), opts, { nur: p.engagements }));
  const geschuetzt = ["A", "B"].filter((e) => p.engagements.includes(e));
  const plan = besteZuteilung(W, { engagements: p.engagements, geschuetzt });
  const ep = einzelpunkte(W, plan, { geschuetzt });
  const top = ep.zeilen[0] && ep.zeilen[0].einzelpunkt ? ep.zeilen[0] : null;
  // Std. de service = postes de PERSONNES × durée (6.3) ; `einzelpunkte().minuten` compte aussi le véhicule comme un poste
  // (fragilitaet.js `engagementMinuten` n'exclut que le lit) : moteur aktiviert, non modifié, écart signalé (PRÊT).
  const dienst = (ids) => stundenText(liste(W.bedarfe).filter((b) => ids.includes(b.engagementId))
    .reduce((s, b) => s + liste(b.posten).filter((x) => x.funktion !== "fahrzeug").reduce((n, x) => n + (x.anzahl || 0), 0) * (b.segment.bis - b.segment.von), 0));
  return {
    gedeckt: plan.gedeckt, einzelpunkte: ep.einzelpunkte, mehrfach: ep.mehrfach,
    top: top ? { ressourceId: top.ressourceId, faellt: top.faellt, stunden: dienst(top.faellt),
      satz: `Fällt ${top.ressourceId} aus, ist ${top.faellt.join(", ")} ohne unabhängigen Ersatz (${dienst(top.faellt)} Dienst).` } : null,
    keinPunkt: top ? null : "Kein einzelner Bruchpunkt: jeder Ausfall hat einen unabhängigen Ersatz.",
    zeilen: ep.zeilen.map((z) => ({ ressourceId: z.ressourceId, faellt: z.faellt, einzelpunkt: z.einzelpunkt, stunden: dienst(z.faellt) })),
    hinweis: "Betten zählen hier nicht: ein fehlendes Bett ist „zu bestätigen“ mit Suchauftrag, kein Ausfall.",
  };
}

/** L'écran entier pour un plan : décisions ouvertes (triées par Entscheidung bis) et point le plus fragile. */
export function fristenBild(planId = "P1", { jetzt = JETZT } = {}) {
  const p = PLAENE[planId];
  if (!p) throw new TypeError(`Plan unbekannt: ${planId}`);
  const v = varianteRechnen(planId);
  const zeilen = p.optionen.map((id) => entscheidungZeile(id, jetzt)).filter(Boolean)
    .sort((a, b) => a.entscheidungBis.minute - b.entscheidungBis.minute || (a.id < b.id ? -1 : 1));
  return { planId, name: p.name, zustand: v.zustand, stand: uhrText(jetzt), zeilen, schwach: schwachstelle(planId),
    erste: zeilen[0] ? { id: zeilen[0].id, text: zeilen[0].entscheidungBis.text } : null, kopie: true, schreibt: false };
}
