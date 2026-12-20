// ============================================================
//  MESURE · ligne 20 (Q1 § 2, 13.12.2026) — L'OBSERVATEUR DE L'ENVELOPPE LV dans la chaîne du Zwilling.
//  Clé zwilling:messung_alles_1213 (l'appelant décide ; AUS : rien n'est calculé, l'écran d'hier).
//
//  Jusqu'ici la chaîne ne voyait l'enveloppe LV qu'au maillon 7, depuis les Abrufe des LN (mesure, ligne 32), et la
//  prévision LV du Vorausblick ne partait que des Abrufe payés (tracker). Ici, l'enveloppe est ESTIMÉE dès le plan
//  confirmé, projet par projet (projets avec positions en heures seulement) :
//   · abgerufen      — les heures du LV déjà appelées (Abrufe des LN jusqu'à aujourd'hui) : MESURÉ ;
//   · vergangen      — dans la fenêtre de la chaîne (comme le maillon 7, ligne 32) : les heures confirmées et échues du
//                      plan, moins les Abrufe de la fenêtre = pas encore appelées (avant la fenêtre : réputées appelées).
//                      Ce qu'il en arrivera vient de l'observateur de HF3 (q6/beobachter.js, maillon 5 « LN eingegangen ») :
//                      LN reçu = compté, en route = × la quote mesurée, en retard (au-delà du temps mort) = manquant.
//                      Sans quote mesurée (LN non lus, temps mort inconnu) : le plan seul, dit comme tel ;
//   · geplant        — les Schichten confirmées à venir du plan lu : comptées telles quelles (plan confirmé) ;
//   · unbestaetigt   — les Schichten à venir pas encore confirmées : montrées, jamais comptées.
//  Schätzung = abgerufen + vergangen erwartet + geplant ; Spanne [abgerufen + vergangen reçu + geplant ; + vergangen]
//  (« erwartet » et « reçu » diminués des Abrufe de la fenêtre, jamais sous 0).
//  Une estimation n'est jamais une mesure : `geschaetzt: true`, elle n'entre ni dans ketteRechnen, ni dans Lücke/Engpass.
//  Quantités seules (heures) : ni prix, ni montant, rien de la paie. Pur : ni React, ni réseau.
// ============================================================
import { weekEinsaetzeLage as weekEinsaetze } from "../../../lib/weekEinsaetzeLage.js";   // fix:v2_lage_schnell3_1220 (AUS : weekEinsaetze de woche.js)
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { gehoertZuProjekt } from "../../projekte/logic.js";
import { planSchichten } from "../conceptReste/plan.js";
import { totzeitMessen } from "../conceptReste/totzeit.js";
import { beobachterSchaetzen } from "../q6/beobachter.js";
import { aktiveProjekte, bilanzStunden } from "../leitstand/lvAbrufe.js";
import { tt } from "../../../i18n.js";

export const LV_BEOBACHTER_QUELLE = "Wochenplan (bestätigte Schichten) · LV-Abrufe der LN · Beobachter (Totzeit)";

const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();
const num = (v) => { const n = typeof v === "number" ? v : Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10));
const istStunde = (p) => p && /^h$|^std/i.test(txt(p.einheit));
const summe = (l) => R1(l.reduce((s, x) => s + (Number(x.stunden) || 0), 0));

/** L'enveloppe LV en heures d'un projet (LV + NT des positions en heures), le dernier jour d'Abruf ≤ heute ; null sans position en heures. */
export function lvHuelle(projekt, heute) {
  let lv = 0, gefunden = false, letzter = null;
  for (const los of (projekt && Array.isArray(projekt.lose) ? projekt.lose : [])) {
    const pos = (los && Array.isArray(los.positionen) ? los.positionen : []).filter(istStunde);
    if (!pos.length) continue;
    gefunden = true;
    lv += pos.reduce((s, p) => s + num(p.mengeLV) + num(p.mengeNT), 0);
    const nrs = new Set(pos.map((p) => txt(p.nr).replace(/\.+$/, "")));
    for (const a of los.abrufe || []) {
      const d = txt(a && a.datum).slice(0, 10);
      if (!isoOk(d) || d > heute) continue;
      if (Object.entries((a && a.mengen) || {}).some(([nr, m]) => nrs.has(txt(nr).replace(/\.+$/, "")) && num(m) > 0)) letzter = !letzter || d > letzter ? d : letzter;
    }
  }
  return gefunden ? { lvH: R1(lv), letzterAbruf: letzter } : null;
}

/** Les semaines lues (passées + à venir), une fois chacune. */
function wochenEinmal(...listen) {
  const m = new Map();
  for (const l of listen) for (const w of Array.isArray(l) ? l : []) if (w && Array.isArray(w.blocks)) { const k = txt(w.tag) || txt(w.monday); if (!m.has(k)) m.set(k, w); }
  return [...m.values()];
}

/**
 * Le cœur, sur des Schichten déjà lues (planSchichten) et rattachées : `projektVon(s)` rend le projet d'une Schicht ou null.
 * @param gelesen  { ln, durch } — magasins lus
 * @returns null (aucun projet à positions en heures) | { geschaetzt: true, quelle, planVon, planBis, beobachter: { quote, totzeitH, methode },
 *          projekte: [{ id, titel, lvH, abgerufenH, letzterAbruf, vergangenH, vergangenErwartetH, vergangenMethode,
 *          geplantH, unbestaetigtH, schaetzungH, spanne, restH, ton }] }
 */
export function lvBeobachtenSchichten(projekte, schichten, projektVon, { von = null, heute = null, jetzt = null, gelesen = { ln: false, durch: false } } = {}) {
  const h = String(heute || "").slice(0, 10);
  if (!isoOk(h) || !Array.isArray(schichten)) return null;
  const proj = aktiveProjekte(projekte).map((p) => ({ p, lv: lvHuelle(p, h) })).filter((x) => x.lv && x.lv.lvH > 0);
  if (!proj.length) return null;
  const t = jetzt instanceof Date ? jetzt : new Date(Date.parse(jetzt || "") || Date.parse(`${h}T23:59:59Z`));
  // l'observateur de HF3 sur toutes les Schichten lues : le temps mort et la quote du maillon 5 (une seule mesure)
  const totzeit = totzeitMessen(schichten, { jetzt: t, gelesen });
  const g5 = beobachterSchaetzen(schichten, { jetzt: t, gelesen, totzeit }).zeilen[1];
  const gQuote = g5 && g5.methode === "totzeit" ? g5.quote : null;
  const isos = schichten.map((s) => s.iso).filter(isoOk).sort();
  const ab = isoOk(von) ? String(von).slice(0, 10) : isos[0] || h;   // la fenêtre de la chaîne : avant, réputé appelé
  const zeilen = [];
  for (const { p, lv } of proj) {
    const eigene = schichten.filter((s) => projektVon(s) === p && s.geplant && Number(s.stunden) > 0 && isoOk(s.iso) && s.iso >= ab);
    const endeMs = (s) => Date.parse(s.ende || "");
    const istVorbei = (s) => Number.isFinite(endeMs(s)) && endeMs(s) <= t.getTime();
    const vergangen = eigene.filter((s) => s.bestaetigt && istVorbei(s));
    const geplant = eigene.filter((s) => s.bestaetigt && !istVorbei(s));
    const unbest = eigene.filter((s) => !s.bestaetigt && !istVorbei(s));
    const abgerufenH = bilanzStunden(p, "0000-01-01", h) || 0;
    const imFenster = bilanzStunden(p, ab, h) || 0;   // les Abrufe de la fenêtre couvrent d'abord ses heures (maillon 7)
    const pH = summe(vergangen), kH = summe(geplant);
    let erw = pH, lo = pH, methode = vergangen.length ? "plan" : "leer";
    if (vergangen.length && gelesen.ln) {
      const z = beobachterSchaetzen(vergangen, { jetzt: t, gelesen, totzeit }).zeilen[1];
      const gem = R1((z.gemessenH || 0) + (z.belegtH || 0));
      lo = gem;
      if (z.methode === "totzeit") { erw = z.schaetzungH; methode = "totzeit"; }
      else if (z.methode === "vollstaendig") { erw = z.schaetzungH != null ? z.schaetzungH : gem; methode = "vollstaendig"; }
      else if (z.methode === "keine" && z.grund === "zu_wenig_verlauf" && gQuote != null) {   // trop peu de Schichten du projet : la quote de toute la chaîne
        erw = R1(gem + (z.unterwegsH || 0) * gQuote); methode = "totzeit_kette";
      }
    }
    const vH = R1(Math.max(0, pH - imFenster));
    erw = R1(Math.max(0, erw - imFenster)); lo = R1(Math.max(0, lo - imFenster));
    if (!vH) methode = "leer";
    const schaetzungH = R1(abgerufenH + erw + kH);
    const restH = R1(lv.lvH - schaetzungH);
    zeilen.push({ id: p.id != null ? String(p.id) : txt(p.titel), titel: txt(p.titel) || txt(p.pnr) || "—", lvH: lv.lvH, abgerufenH: R1(abgerufenH),
      letzterAbruf: lv.letzterAbruf, vergangenH: vH, vergangenErwartetH: R1(erw), vergangenMethode: methode, geplantH: kH, unbestaetigtH: summe(unbest),
      schaetzungH, spanne: [R1(abgerufenH + lo + kH), R1(abgerufenH + vH + kH)], restH,
      ton: restH < 0 ? "ueber" : restH < lv.lvH * 0.1 ? "knapp" : "ok", geschaetzt: true });
  }
  zeilen.sort((a, b) => (a.restH / a.lvH) - (b.restH / b.lvH) || a.titel.localeCompare(b.titel));
  return { geschaetzt: true, quelle: LV_BEOBACHTER_QUELLE, planVon: ab, planBis: isos[isos.length - 1] || null,
    beobachter: { quote: gQuote, totzeitH: g5 && g5.totzeitH != null ? g5.totzeitH : null, methode: g5 ? g5.methode : "quelle_fehlt" }, projekte: zeilen };
}

/**
 * La chaîne : le plan lu (fenêtre + semaines à venir), ses Schichten rattachées aux projets par la règle du module Projekte.
 * @param q  { ln, durch } — state:ln, state:durchfuehrung (null : non lu, jamais « rien »)
 */
export function lvBeobachten(projekte, weeks, { zukunft = null, von = null, heute = null, jetzt = null, q = {} } = {}) {
  if (!Array.isArray(weeks)) return null;
  const proj = aktiveProjekte(projekte);
  if (!proj.length) return null;
  const alle = wochenEinmal(weeks, zukunft);
  const lnState = q && q.ln && typeof q.ln === "object" ? q.ln : null;
  const durchState = q && q.durch && typeof q.durch === "object" ? q.durch : null;
  const schichten = planSchichten(alle, { lnState, durchState });
  const zuProjekt = new Map();
  for (const w of alle) for (const e of weekEinsaetze(w)) {
    if (!e || istKeinName(e.name)) continue;
    const p = proj.find((x) => { try { return gehoertZuProjekt(x, e); } catch { return false; } });
    if (p) zuProjekt.set(`${e.weekTag}|${e.id}`, p);
  }
  return lvBeobachtenSchichten(proj, schichten, (s) => zuProjekt.get(`${s.weekTag}|${s.id}`) || null,
    { von, heute, jetzt, gelesen: { ln: !!lnState, durch: !!durchState } });
}

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const stdText = (x) => (x == null ? "—" : `${NF.format(x)} Std.`);
const dmK = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
/** MESURE · ligne 20 — le texte d'une ligne de l'observateur LV (partagé par la vue premium et la vue d'hier). */
export function lvZeileText(z, fmt = stdText) {
  const teile = [`${tt("abgerufen (gemessen)")} ${fmt(z.abgerufenH)}${z.letzterAbruf ? ` ${tt("bis")} ${dmK(z.letzterAbruf)}` : ""}`];
  if (z.vergangenH > 0) {
    const art = z.vergangenMethode === "totzeit" || z.vergangenMethode === "totzeit_kette" ? `${tt("davon erwartet")} ${fmt(z.vergangenErwartetH)} (${tt("Beobachter")})`
      : z.vergangenMethode === "vollstaendig" ? `${tt("davon mit Leistungsnachweis")} ${fmt(z.vergangenErwartetH)}`
        : tt("ohne Totzeit-Messung voll aus dem Plan");
    teile.push(`${tt("gelaufen, noch nicht abgerufen")} ${fmt(z.vergangenH)} · ${art}`);
  }
  if (z.geplantH > 0) teile.push(`${tt("bestätigt geplant")} ${fmt(z.geplantH)}`);
  if (z.unbestaetigtH > 0) teile.push(`${fmt(z.unbestaetigtH)} ${tt("noch nicht bestätigt (nicht gezählt)")}`);
  if (z.spanne[1] > z.spanne[0]) teile.push(`${tt("Spanne")} ${NF.format(z.spanne[0])}–${fmt(z.spanne[1])}`);
  teile.push(z.restH < 0 ? `${tt("voraussichtlich überschritten um")} ${fmt(-z.restH)}` : `${tt("Rest")} ≈ ${fmt(z.restH)}`);
  return teile.join(" · ");
}

