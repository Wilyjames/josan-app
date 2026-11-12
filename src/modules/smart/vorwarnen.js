// ============================================================
//  JOSAN JA7 · VORWARNEN — veilles, anomalies, Kennzahlen et écarts ArbZG
//  deviennent des phrases de la bande et de la Lage, chez le profil qui doit
//  agir, avec « Woher? » (docs/PLAN-SMART-1112.md §5 JA7).
//
//  CE QUE FAIT CE MODULE. Il ne lit aucun monde : l'hôte lui passe ce que les
//  fonctions de la maison ont déjà mesuré (`quellen`), il en fait des phrases à
//  la forme de la bande (`fremderSatz`, lib/smart/beifahrer.js) et il les range
//  par profil (`VORWARN_ZIEL`). Chaque phrase porte sa source dans `ursache`
//  (« Woher? … »), lue par le bouton « Warum? » de la phrase.
//
//  Les sources (toutes facultatives ; une source absente ne fait aucune phrase,
//  et ne se dit pas « rien à signaler ») :
//   · reihen     [{ mass, punkte, darf }]        → anomalien()  (lib/assistent/anomalien.js)
//   · wachen     résultat de wachenPruefen()      → les veilles eingetreten
//   · kennzahlen { quellen, zeitraum, ziel }      → auditKennzahlen() (lib/audit/kennzahlen.js)
//   · arbzg      [{ name, tag, pruefung }]        → pruefung = arbzgPruefung()
//
//  AUS (`josan.vorwarnen` absent ou ≠ « ein ») : `vorwarnenFuer` rend null,
//  `bandMitVorwarnen` rend la bande TELLE QUELLE (même référence) — l'app est
//  au bit près celle d'avant.
// ============================================================
import { josanSchalterAn, JOSAN_SCHALTER } from "../assistent/josanSchalter.js";
import { anomalien } from "../../lib/assistent/anomalien.js";
import { auditKennzahlen } from "../../lib/audit/kennzahlen.js";
import { ARBZG_URTEIL } from "../../lib/arbzg.js";
import { fremderSatz, BEIFAHRER_MAX } from "../../lib/smart/beifahrer.js";
import { ansichtenVon, istProfil } from "../../lib/roles.js";
import { stundenJePerson } from "../../lib/planung/wochenLots.js";
import { dayDate, isoDay } from "../../lib/dates.js";

const txt = (v) => (v === null || v === undefined ? "" : String(v).trim());

/** Les profils que JA7 peut faire parler (plan §5 : GF, QM, TL, EL, Lohn, Verwaltung, Statistiker). */
export const VORWARN_PROFILE = Object.freeze(["chefin", "qm", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "statistiker"]);

/** Qui doit agir, et sur quel écran, pour chaque famille de fait. */
export const VORWARN_ZIEL = Object.freeze({
  "anomalie:stunden": [["teamleiter", "monat"], ["einsatzleiter", "monat"]],
  "anomalie:abweichungen": [["qm", "abweichungen"]],
  "anomalie:*": [["statistiker", "monat"]],
  "kennzahl:rueckstaende": [["verwaltung", "dokumente"]],
  "kennzahl:wirksamkeit": [["qm", "qmcockpit"]],
  "kennzahl:vorlauf": [["chefin", "gfcockpit"]],
  "arbzg": [["einsatzleiter", "plan"], ["lohn", "lohnmonat"]],
  "wache": [["chefin", null]],
});

export const VORWARN_TEXT = Object.freeze({
  TITEL: "Vorwarnungen",
  WOHER: "Woher?",
});

/** Les risiques reconnus APRÈS leur échéance (jour contre jour, AAAA-MM-JJ). */
function zuSpaet(quellen) {
  const ri = quellen && Array.isArray(quellen.risiken) ? quellen.risiken : [];
  return ri.filter((r) => r && /^\d{4}-\d{2}-\d{2}/.test(txt(r.erkanntAm)) && /^\d{4}-\d{2}-\d{2}/.test(txt(r.faellig))
    && txt(r.erkanntAm).slice(0, 10) > txt(r.faellig).slice(0, 10)).length;
}

function ziele(familie) {
  return VORWARN_ZIEL[familie] || [];
}

/** Un fait mesuré → une phrase par profil qui doit agir. */
function faktZuSaetzen(fakt, zielListe) {
  return zielListe.map(([profil, view]) => ({
    profil,
    satz: fremderSatz({
      id: "ja7:" + fakt.id,
      regel: "josan.vorwarnen." + fakt.familie,
      schwere: fakt.schwere,
      text: fakt.text,
      namen: fakt.namen || [],
      anzahl: fakt.anzahl,
      ursache: VORWARN_TEXT.WOHER + " " + fakt.woher,
      woher: fakt.woher,
      quelle: fakt.quelle,
      aktion: view && ansichtenVon(profil).includes(view) ? { view, anker: null } : null,
    }),
  }));
}

/** Les faits de toutes les sources, avec leurs destinataires. */
export function vorwarnFakten(quellen, { jetzt = null } = {}) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const aus = [];

  // ① ANOMALIES d'une série (écart > seuil en écarts médians).
  for (const r of Array.isArray(q.reihen) ? q.reihen : []) {
    const a = anomalien(r);
    if (!a.gemessen) continue;
    const mass = txt(a.mass) || "reihe";
    for (const x of a.ausreisser) {
      const familie = VORWARN_ZIEL["anomalie:" + mass] ? "anomalie:" + mass : "anomalie:*";
      aus.push({ ziele: ziele(familie), fakt: {
        id: "anomalie:" + mass + ":" + x.titel, familie: "anomalie", schwere: "gelb", quelle: "anomalien",
        text: "Ungewöhnlicher Wert in einer Reihe",
        namen: [x.titel],
        woher: `Reihe „${mass}“${x.quelle ? " (" + x.quelle + ")" : ""}: Wert ${x.wert}, Median ${a.median}, Abstand ${x.abstand} Streuungen (${x.richtung}).`,
      } });
    }
  }

  // ② VEILLES dont le fait est arrivé.
  const w = q.wachen;
  if (w && w.gelesen === true) {
    for (const e of Array.isArray(w.eingetreten) ? w.eingetreten : []) {
      const p = txt(e.profil);
      const zl = istProfil(p) && VORWARN_PROFILE.includes(p) ? [[p, null]] : ziele("wache");
      aus.push({ ziele: zl, fakt: {
        id: "wache:" + txt(e.id), familie: "wache", schwere: "gelb", quelle: "veille",
        text: "Eine Beobachtung ist eingetreten", namen: [txt(e.text)].filter(Boolean),
        woher: `Veille vom ${txt(e.am).slice(0, 10)} · gesehen: ${txt(e.gesehen) || "—"}.`,
      } });
    }
  }

  // ③ KENNZAHLEN d'audit (auditKennzahlen, pur).
  if (q.kennzahlen && typeof q.kennzahlen === "object") {
    const k = auditKennzahlen({ ...q.kennzahlen, jetzt: q.kennzahlen.jetzt || jetzt });
    for (const m of k.messungen) {
      if (!m || m.nichtGemessen) continue;
      const pop = m.population || {};
      if (m.schluessel === "rueckstaende" && m.anzahl > 0) {
        aus.push({ ziele: ziele("kennzahl:rueckstaende"), fakt: {
          id: "kennzahl:rueckstaende", familie: "kennzahl", schwere: "rot", quelle: "auditKennzahlen", anzahl: m.anzahl,
          text: "Rückgaben, Pflichten oder Kontrollen in Verzug",
          woher: `${m.bezeichnung}: ${m.anzahl} von ${pop.gesamt}. ${txt(m.startpunkt)}`,
        } });
      } else if (m.schluessel === "wirksamkeit" && m.nichtWirksam > 0) {
        aus.push({ ziele: ziele("kennzahl:wirksamkeit"), fakt: {
          id: "kennzahl:wirksamkeit", familie: "kennzahl", schwere: "gelb", quelle: "auditKennzahlen", anzahl: m.nichtWirksam,
          text: "Korrekturen als nicht wirksam geprüft",
          woher: `${m.bezeichnung}: ${m.nichtWirksam} nicht wirksam, ${pop.gemessen} gemessen.`,
        } });
      } else if (m.schluessel === "vorlauf" && zuSpaet(q.kennzahlen.quellen) > 0) {
        //  `schlechtester` de la lib est le PLUS GRAND délai (le meilleur ici) :
        //  le compte des risques vus après leur échéance se lit sur la même source
        //  (FAUTE envoyée à A.chef-lib, 12.11.2026).
        const n = zuSpaet(q.kennzahlen.quellen);
        aus.push({ ziele: ziele("kennzahl:vorlauf"), fakt: {
          id: "kennzahl:vorlauf", familie: "kennzahl", schwere: "rot", quelle: "auditKennzahlen", anzahl: n,
          text: "Ein Risiko wurde erst nach seiner Frist erkannt",
          woher: `${m.bezeichnung}: ${n} von ${pop.gemessen} gemessenen Risiken nach der Frist erkannt, Median ${m.median} Tage. ${txt(m.startpunkt)}`,
        } });
      }
    }
  }

  // ④ ÉCARTS ArbZG d'une journée (arbzgPruefung) : refus ou avertissement.
  for (const a of Array.isArray(q.arbzg) ? q.arbzg : []) {
    const p = a && a.pruefung;
    if (!p || !Array.isArray(p.befunde)) continue;
    const treffer = p.befunde.filter((b) => b && (b.urteil === ARBZG_URTEIL.verweigert || b.urteil === ARBZG_URTEIL.hinweis) && b.gemessen !== false);
    if (!treffer.length) continue;
    aus.push({ ziele: ziele("arbzg"), fakt: {
      id: "arbzg:" + txt(a.name) + ":" + txt(a.tag), familie: "arbzg",
      schwere: p.urteil === ARBZG_URTEIL.verweigert ? "rot" : "gelb", quelle: "arbzgPruefung",
      text: "Arbeitszeitgesetz: Abweichung an einem Tag",
      namen: [txt(a.name), txt(a.tag)].filter(Boolean),
      woher: `ArbZG-Prüfung des Tages: ${treffer.map((b) => b.regel + " — " + txt(b.text)).join(" · ")} (Urteil ${p.urteil}).`,
    } });
  }
  return aus;
}

/** Les phrases JA7 d'UN profil, ou null quand l'interrupteur est AUS. */
export function vorwarnenFuer(profil, quellen, opt = {}) {
  if (!josanSchalterAn(JOSAN_SCHALTER.VORWARNEN)) return null;
  const p = txt(profil);
  const saetze = [];
  const gesehen = new Set();
  for (const { ziele: zl, fakt } of vorwarnFakten(quellen, opt)) {
    for (const { profil: wer, satz } of faktZuSaetzen(fakt, zl)) {
      if (wer !== p || gesehen.has(satz.id)) continue;
      gesehen.add(satz.id);
      saetze.push(satz);
    }
  }
  return { gelesen: true, saetze };
}

/** La bande d'un écran, avec les phrases JA7 de cet écran. AUS : même référence. */
export function bandMitVorwarnen(beifahrer, profil, view, quellen, opt = {}) {
  const v = vorwarnenFuer(profil, quellen, opt);
  if (!v || !beifahrer || !beifahrer.gelesen) return beifahrer;
  const hier = v.saetze.filter((s) => s.aktion && s.aktion.view === txt(view));
  if (!hier.length) return beifahrer;
  const ids = new Set(beifahrer.saetze.map((s) => s.id));
  const alle = [...beifahrer.saetze, ...hier.filter((s) => !ids.has(s.id))];
  const saetze = alle.slice(0, BEIFAHRER_MAX);
  return { ...beifahrer, grund: null, saetze, weitere: (beifahrer.weitere || 0) + alle.length - saetze.length };
}

/**
 *  LA SÉRIE DES HEURES PAR SEMAINE, lue comme `anomalieFrage`
 *  (lib/assistent/fachfragen.js) : une valeur par semaine chargée, un point
 *  illisible NOMMÉ non lu, jamais ramené à zéro. C'est la source `reihen` que
 *  la coque passe à la Lage (PATCH App.jsx, docs/patches/josan-ja7/).
 */
export function vorwarnReihen(weeks) {
  if (!Array.isArray(weeks)) return [];
  const quelle = "planung/wochenLots.stundenJePerson";
  const punkte = weeks.map((w) => {
    const von = isoDay(dayDate(w && w.monday, 0)), bis = isoDay(dayDate(w && w.monday, 6));
    const titel = `${von} – ${bis}`;
    const je = stundenJePerson(w);
    if (!je || !(je.minuten instanceof Map)) return { titel, gemessen: false, wert: null, grund: "plan_ungelesen", quelle };
    if (je.ungemessen > 0) return { titel, gemessen: false, wert: null, grund: "stunden_unvollstaendig", quelle };
    let m = 0; for (const v of je.minuten.values()) m += Number(v) || 0;
    return { titel, gemessen: true, wert: m, quelle };
  });
  return [{ mass: "stunden", darf: true, punkte }];
}
