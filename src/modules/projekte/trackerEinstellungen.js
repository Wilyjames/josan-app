// ============================================================
//  T51 · W6 (12.11.2026) — LE « NACHTRAG-TRACKER » : PARAMETER ET LV.
//  (Fichier séparé à la fusion avec W2 calcul : tracker.js est le CALCUL de ba-14, intact ; ici les Parameter W6.)
//  Construit d'après docs/NACHTRAG-TRACKER-SPEC.md (§2.1, §2.2, §6) et
//  docs/T51-TABLEUR-VERS-APP.md (§W6, écarts E5, E12, E13, E15).
//
//  Tout est derrière read_from["projekte:nachtrag_tracker"] = "an".
//  AUS (absent ou autre valeur) : rien de ce fichier ne change un calcul
//  ni un écran existant. Les appelants posent `trackerAn` dans leur contexte.
//
//  Stockage : des champs FACULTATIFS sur les clés existantes, aucune migration.
//   · projekt.tracker = { alarm, warn, mwst, ziel, beginn, ende, toleranzEur }
//     (vide = défaut : 25 / 40 / 19 / 50 %, dates = projekt.zeitraum, 1 €) ;
//   · los.kurz, los.budgetNetto (vide = LV netto), los.ntManuellNetto, los.farbe ;
//   · position.mengeNTManuell : la Menge NT saisie DANS L'APP (E5). La colonne
//     « Menge - NT » de l'import (position.mengeNT) reste à part, telle quelle.
//  Logique PURE (aucun accès au stockage) ; seul `trackerAn` lit l'interrupteur.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean, zahlAusDe } from "../../lib/format.js";

export const TRACKER_SCHALTER = "projekte:nachtrag_tracker";
export const trackerAn = () => schalterAn(TRACKER_SCHALTER);

/** Les valeurs-types du tableur (SPEC §6.1). Alarm = l'actuel LV_REST_SCHWELLE. */
export const TRACKER_STANDARD = Object.freeze({ alarm: 0.25, warn: 0.40, mwst: 0.19, ziel: 0.50, toleranzEur: 1 });

/** Les quatre teintes du tableur (SPEC §2.1 M18:M21) ; un Los sans choix prend celle de son rang. */
export const TRACKER_FARBEN = Object.freeze({ blau: "#0157A2", petrol: "#2B7A78", ocker: "#8A6D1D", violett: "#6B4C9A" });
const FARB_FOLGE = Object.keys(TRACKER_FARBEN);
export const losFarbe = (los, rang = 0) => TRACKER_FARBEN[los && los.farbe] || TRACKER_FARBEN[FARB_FOLGE[((rang % 4) + 4) % 4]];

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const num = (x) => (Number.isFinite(+x) ? +x : 0);
const gesetzt = (x) => x != null && x !== "" && Number.isFinite(+x);
const nrKey = (x) => clean(x).replace(/\.+$/, "");

/** Les paramètres effectifs du projet (SPEC §6.1 ; E15 : dates du projet par défaut). */
export function trackerParameter(projekt) {
  const p = projekt || {}, t = p.tracker || {}, z = p.zeitraum || {}, v = p.vertrag || {};
  const wahl = (k) => (gesetzt(t[k]) ? +t[k] : TRACKER_STANDARD[k]);
  return {
    alarm: gesetzt(t.alarm) ? +t.alarm : gesetzt(p.lvSchwelle) ? +p.lvSchwelle : TRACKER_STANDARD.alarm,
    warn: wahl("warn"), mwst: wahl("mwst"), ziel: wahl("ziel"), toleranzEur: wahl("toleranzEur"),
    beginn: clean(t.beginn) || clean(z.von) || null, beginnAusProjekt: !clean(t.beginn) && !!clean(z.von),
    ende: clean(t.ende) || clean(z.bis) || null, endeAusProjekt: !clean(t.ende) && !!clean(z.bis),
    auftraggeber: clean(v.auftraggeber), vergabeNr: clean(v.vergabeNr), massnahme: clean(v.massnahme),
  };
}

/** Le seuil d'alarme du suivi LV : AN → celui du Tracker ; AUS → la règle d'aujourd'hui (lvSchwelle). */
export function lvSchwelleVon(projekt, ctx = {}) {
  if (ctx && ctx.trackerAn && projekt && projekt.tracker && gesetzt(projekt.tracker.alarm)) return +projekt.tracker.alarm;
  return projekt && projekt.lvSchwelle != null ? projekt.lvSchwelle : ctx && ctx.schwelle;
}

/** « 25 % », « 30 % », « 27,5 % ». */
export const prozentText = (x) => `${String(Math.round(num(x) * 1000) / 10).replace(".", ",")} %`;

/** E13 : le libellé du seuil. AN → lu du paramètre ; AUS → le texte d'aujourd'hui, mot pour mot. */
export const schwelleText = (schwelle, an) => (an && gesetzt(schwelle) ? prozentText(schwelle) : "25 %");

/** LV netto d'un Los = Σ Preis × Menge LV, hors NT (SPEC §2.1 H18). */
export const lvNetto = (los) => R2(((los && los.positionen) || []).reduce((s, p) => s + num(p.preis) * num(p.mengeLV), 0));

/** Σ des montants accordés au Los par le registre (SPEC §2.1 L18 ; Genehmigt ≙ genehmigt et abgerechnet de l'app).
 *  Prix = celui de la position DANS ce Los ; Menge = mengeGenehmigt si posée (W3), sinon la Menge du Nachtrag. */
export function ntRegisterNetto(los, nachtraege = []) {
  if (!los) return 0;
  const preis = new Map(((los.positionen) || []).map((p) => [nrKey(p.nr), num(p.preis)]));
  let s = 0;
  (Array.isArray(nachtraege) ? nachtraege : []).forEach((n) => {
    if (!n || n.ref !== `lv:${los.id}` || !["genehmigt", "abgerechnet"].includes(n.status)) return;
    (Array.isArray(n.positionen) ? n.positionen : []).forEach((q) => {
      const m = gesetzt(q && q.mengeGenehmigt) ? +q.mengeGenehmigt : num(q && q.menge);
      s += (preis.get(nrKey(q && q.nr)) || 0) * m;
    });
  });
  return R2(s);
}

/** Le budget d'un Los (SPEC §2.1 H…L ; E12). */
export function losBudget(los, nachtraege = [], param = TRACKER_STANDARD) {
  const lv = lvNetto(los);
  const mwst = gesetzt(param && param.mwst) ? +param.mwst : TRACKER_STANDARD.mwst;
  const ueberschrieben = gesetzt(los && los.budgetNetto);
  const budgetNetto = ueberschrieben ? R2(los.budgetNetto) : lv;
  const ntManuellNetto = gesetzt(los && los.ntManuellNetto) ? R2(los.ntManuellNetto) : 0;
  const ntRegister = ntRegisterNetto(los, nachtraege);
  // E12 : le tableur laisse seul l'utilisateur avec deux saisies manuelles indépendantes
  // (la Menge NT dans le LV, le montant dans Parameter K). L'app les compare et le dit.
  const ntManuellMengenWert = R2(((los && los.positionen) || []).reduce((s, p) => s + num(p.preis) * num(p.mengeNTManuell), 0));
  return {
    lvNetto: lv, lvBrutto: R2(lv * (1 + mwst)), budgetNetto, budgetUeberschrieben: ueberschrieben,
    ntManuellNetto, ntRegisterNetto: ntRegister, gesamtNetto: R2(budgetNetto + ntManuellNetto + ntRegister),
    ntManuellMengenWert, ntManuellAbweichung: R2(ntManuellMengenWert - ntManuellNetto) !== 0,
  };
}

/** Validation des paramètres saisis (en fractions 0…1). null = bon, sinon le refus. */
export function parameterFehler(t = {}) {
  const f = (k) => (gesetzt(t[k]) ? +t[k] : null);
  for (const [k, wort] of [["alarm", "Alarm-Schwelle"], ["warn", "Warn-Schwelle"], ["mwst", "MwSt.-Satz"], ["ziel", "NT-Vorschlag: Ziel-Rest"]]) {
    const v = f(k); if (v != null && (v < 0 || v > 1)) return `${wort}: zwischen 0 und 100 %`;
  }
  const a = f("alarm") ?? TRACKER_STANDARD.alarm, w = f("warn") ?? TRACKER_STANDARD.warn;
  if (a > w) return "Die Alarm-Schwelle darf nicht über der Warn-Schwelle liegen";
  if (clean(t.beginn) && clean(t.ende) && clean(t.ende) < clean(t.beginn)) return "Projektende liegt vor Projektbeginn";
  if (gesetzt(t.toleranzEur) && +t.toleranzEur < 0) return "Toleranz darf nicht negativ sein";
  return null;
}

/** Une saisie d'écran (« 25 », « 27,5 », « 25 % ») → fraction 0,25 ; vide → null (= défaut). */
export function prozentAusEingabe(roh) {
  const t = clean(roh).replace(/%$/, "").trim();
  if (!t) return null;
  const z = zahlAusDe(t);
  return z == null ? NaN : Math.round(z * 1000) / 100000;
}
/** Une saisie d'écran en euros ou en quantité ; vide → null ; illisible → NaN. */
export function zahlAusEingabe(roh) { const t = clean(roh); if (!t) return null; const z = zahlAusDe(t); return z == null ? NaN : z; }

const LOS_FELDER = ["kurz", "bestellNr", "budgetNetto", "ntManuellNetto", "farbe"];
/** Le patch des Parameter pour `projekteRepository.aendern` (une fonction du projet relu sous la file). */
export function parameterPatch({ tracker = {}, vertrag = {}, lose = {} } = {}) {
  return (p) => {
    const t = { ...(p.tracker || {}) };
    for (const k of ["alarm", "warn", "mwst", "ziel", "toleranzEur", "beginn", "ende"]) {
      if (!(k in tracker)) continue;
      const v = tracker[k];
      if (v == null || v === "") delete t[k]; else t[k] = v;
    }
    const v = { ...(p.vertrag || {}) };
    for (const k of ["auftraggeber", "vergabeNr", "massnahme"]) if (k in vertrag) v[k] = clean(vertrag[k]);
    const neueLose = (p.lose || []).map((l) => {
      const e = lose[l.id]; if (!e) return l;
      const n = { ...l };
      for (const k of LOS_FELDER) {
        if (!(k in e)) continue;
        const w = e[k];
        if (w == null || w === "") delete n[k]; else n[k] = typeof w === "string" ? clean(w) : w;
      }
      return n;
    });
    return { tracker: t, vertrag: v, lose: neueLose };
  };
}

const LV_FELDER = { preis: "preis", mengeLV: "mengeLV", mengeNTManuell: "mengeNTManuell" };
/** Le patch d'une cellule du LV (Preis, Menge LV, Menge NT manuelle) d'un Los. */
export function lvZellePatch(losId, nr, feld, wert) {
  if (!LV_FELDER[feld]) throw new Error("Unbekanntes Feld");
  if (wert != null && (!Number.isFinite(+wert) || +wert < 0)) throw new Error("Nur Zahlen ≥ 0");
  return (p) => ({ lose: (p.lose || []).map((l) => (l.id !== losId ? l : { ...l, positionen: (l.positionen || []).map((q) => {
    if (nrKey(q.nr) !== nrKey(nr)) return q;
    const n = { ...q };
    if (wert == null) { if (feld === "mengeNTManuell") delete n[feld]; else n[feld] = 0; } else n[feld] = +wert;
    return n;
  }) })) });
}

/** Ré-import (AN) : l'en-tête du contrat saisi à l'écran n'est écrasé que par une valeur NON VIDE du fichier.
 *  AUS : la règle d'aujourd'hui (le fichier écrase tout). */
export function vertragZusammenfuehren(alt = {}, neu = {}, an = false) {
  if (!an) return { ...(alt || {}), ...(neu || {}) };
  const out = { ...(alt || {}) };
  for (const [k, v] of Object.entries(neu || {})) if (clean(v)) out[k] = v;
  return out;
}

/** Les saisies d'écran → { tracker, vertrag, lose } en nombres, ou { fehler }. (écran TrackerParameter ; exporté pour le banc). */
export function eingabenLesen(f) {
  const tracker = {};
  for (const k of ["alarm", "warn", "mwst", "ziel"]) {
    const v = prozentAusEingabe(f[k]);
    if (Number.isNaN(v)) return { fehler: `${k}: keine Zahl` };
    tracker[k] = v;
  }
  const tol = zahlAusEingabe(f.toleranzEur); if (Number.isNaN(tol)) return { fehler: "Toleranz: keine Zahl" };
  tracker.toleranzEur = tol; tracker.beginn = clean(f.beginn) || null; tracker.ende = clean(f.ende) || null;
  const fehler = parameterFehler(tracker); if (fehler) return { fehler };
  const lose = {};
  for (const [id, l] of Object.entries(f.lose || {})) {
    const b = zahlAusEingabe(l.budgetNetto), k = zahlAusEingabe(l.ntManuellNetto);
    if (Number.isNaN(b) || Number.isNaN(k)) return { fehler: "Budget / NT manuell: keine Zahl" };
    if ((b != null && b < 0) || (k != null && k < 0)) return { fehler: "Budget / NT manuell: nicht negativ" };
    if (clean(l.farbe) && !TRACKER_FARBEN[clean(l.farbe)]) return { fehler: "Unbekannte Farbe" };
    lose[id] = { kurz: clean(l.kurz), bestellNr: clean(l.bestellNr), budgetNetto: b, ntManuellNetto: k, farbe: clean(l.farbe) };
  }
  return { tracker, vertrag: { auftraggeber: f.auftraggeber, vergabeNr: f.vergabeNr, massnahme: f.massnahme }, lose };
}
