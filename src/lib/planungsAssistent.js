// ============================================================
//  ASSISTANT DE PLANIFICATION — sorti de App.jsx pour devenir testable.
//
//  Wortlaut 18.07 : « Vorschlag des candidats disponibles, classés meilleur
//  candidat = disponible/veut travailler + BONNE NOTE + MOINS CHER + charge
//  équilibrée ». Le moteur existait, mais enfermé dans un composant : aucun
//  test ne pouvait dire si le n°1 proposé était vraiment le bon. C'est
//  pourtant le seul endroit de l'app où la machine CONSEILLE un humain sur
//  le choix d'une personne — l'endroit où une erreur coûte le plus cher.
//
//  Rien de la logique n'a changé : les poids, l'ordre et les exclusions sont
//  ceux d'App.jsx, repris tels quels. Seules les dépendances (Stammdaten,
//  notes, charge, disponibilités) sont passées en argument au lieu d'être
//  capturées par la fermeture du composant.
// ============================================================
import { slug } from "./format.js";
import { isoDay, dayDate } from "./dates.js";
import { maByName, rateFor } from "./lohn.js";
import { weekEinsaetze, isAbsent } from "./woche.js";
import { naehe, NAEHE_BONUS } from "./geo.js";

// ------------------------------------------------------------
//  Avertissements (JAMAIS bloquants) : certificats expirés + ArbZG
// ------------------------------------------------------------
export function expiredCerts(qualis, name, dd) {
  if (!qualis || !name || !dd) return [];
  const id = slug(name), today = isoDay(dd);
  return qualis.filter((q) => q.maId === id && q.ablauf && String(q.ablauf) < today)
    .map((q) => q.name || "Zertifikat");
}

/** Carte `nom|jour` → avertissements ArbZG (>10 h le même jour, <11 h de repos). */
export function arbzgMap(week) {
  const out = {}; if (!week) return out;
  const E = weekEinsaetze(week).filter((e) => e.name && e.von && e.bis);
  const byName = {}; E.forEach((e) => { (byName[e.name] = byName[e.name] || []).push(e); });
  Object.values(byName).forEach((list) => {
    const nm = list[0].name; const perDay = {};
    list.forEach((e) => { perDay[e.tag] = (perDay[e.tag] || 0) + (e.net || 0); });
    Object.entries(perDay).forEach(([d, mins]) => {
      if (mins > 600) { const k = nm + "|" + d; out[k] = out[k] || []; if (!out[k].includes(">10h")) out[k].push(">10h"); }
    });
    const seg = list.map((e) => {
      const [vh, vm] = (e.von || "0:0").split(":").map(Number);
      const [bh, bm] = (e.bis || "0:0").split(":").map(Number);
      let s = e.tag * 1440 + vh * 60 + vm, en = e.tag * 1440 + bh * 60 + bm;
      if (en <= s) en += 1440; return { tag: e.tag, s, en };
    }).sort((a, b) => a.s - b.s);
    for (let i = 1; i < seg.length; i++) {
      const gap = seg[i].s - seg[i - 1].en;
      if (gap >= 0 && gap < 660) {
        const k = nm + "|" + seg[i].tag; out[k] = out[k] || [];
        if (!out[k].includes("<11h Ruhe")) out[k].push("<11h Ruhe");
      }
    }
  });
  return out;
}

// ------------------------------------------------------------
//  Le score
// ------------------------------------------------------------
/** Poids du classement — nommés pour qu'un test parle d'eux, et pour qu'on
 *  voie d'un coup d'œil ce que l'app tient pour important. */
export const GEWICHT = {
  willArbeiten: 100,   // s'est déclaré disponible (« plus ») : il VEUT ce jour
  note: 8,             // par point de Leistungsnote (0-5)
  satz: -0.6,          // par euro de taux horaire : moins cher = mieux
  monatsLast: -0.02,   // par minute déjà travaillée dans le mois
  zertifikatExpiriert: -30,  // par certificat expiré ce jour-là
  arbzgWarnung: -20,   // par avertissement ArbZG le jour visé
  wochenLastMax: -25,  // plafond de la pénalité de charge hebdomadaire
  wochenLast: -0.3,    // par minute déjà planifiée cette semaine
};

/** Le score d'un candidat pour un jour donné. Plus grand = meilleur.
 *  `ctx` : { sd, noten, monatsMinuten, wochenMinuten, qualis, arbzg, verfuegbar }
 *   · `verfuegbar(name)` rend "plus" | "nein" | "" (déclaration du MA)
 *   · `monatsMinuten` / `wochenMinuten` : maps nom → minutes déjà comptées */
export function kandidatScore(name, ctx = {}, { datum = null, tag = null, funktion = null, adresse = null } = {}) {
  const { sd = {}, noten = {}, monatsMinuten = {}, wochenMinuten = {},
    qualis = [], arbzg = {}, verfuegbar = () => "" } = ctx;
  const m = maByName(sd, name);
  const note = m ? +(noten[m.id] || 0) : 0;
  const satz = m ? rateFor(sd, m.id, funktion) : 0;
  const wl = monatsMinuten[name] || 0;
  const nh = adresse ? (NAEHE_BONUS[naehe(startVon(sd, name), adresse).stufe] || 0) : 0;
  const exp = datum ? expiredCerts(qualis, name, datum).length : 0;
  const az = tag != null ? ((arbzg[name + "|" + tag] || []).length) : 0;
  const wh = wochenMinuten[name] || 0;
  return (verfuegbar(name) === "plus" ? GEWICHT.willArbeiten : 0)
    + nh
    + note * GEWICHT.note
    + satz * GEWICHT.satz
    + wl * GEWICHT.monatsLast
    + exp * GEWICHT.zertifikatExpiriert
    + az * GEWICHT.arbzgWarnung
    + Math.max(GEWICHT.wochenLastMax, wh * GEWICHT.wochenLast);
}

const startVon = (sd, n) => { const m = maByName(sd, n); return (m && m.start) || ""; };

/** Les candidats LIBRES ce jour-là, du meilleur au moins bon.
 *  Trois exclusions dures, jamais négociables : déjà planifié ce jour ·
 *  absent (congé / maladie) · s'est déclaré indisponible (« nein »). Tout le
 *  reste n'est qu'un classement — un avertissement ne retire personne. */
export function freieKandidaten(week, tag, ctx = {}, { funktion = null, adresse = null } = {}) {
  const { sd = {}, namen = null, abwesenheiten = null, verfuegbar = () => "" } = ctx;
  const E = weekEinsaetze(week);
  const busy = new Set(E.filter((x) => x.tag === tag).map((x) => x.name));
  const datum = week && week.monday ? dayDate(week.monday, tag) : null;
  const alle = namen || (sd.mitarbeiter || []).map((m) => m.name);
  return alle
    .filter((n) => !busy.has(n)
      && !(abwesenheiten && datum && isAbsent(abwesenheiten, n, datum))
      && verfuegbar(n) !== "nein")
    .sort((a, b) => kandidatScore(b, ctx, { datum, tag, funktion, adresse })
      - kandidatScore(a, ctx, { datum, tag, funktion, adresse }));
}
