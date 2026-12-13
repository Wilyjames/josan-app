// ============================================================
//  Z1 · lot F2B (13.12.2026) — LES OBJECTIFS DU CH. 11 QUI RESTAIENT SANS SOURCE, MESURÉS DANS L'APP
//  (clé zwilling:leitstand_voll_1213, comme ziele.js). Pur : le chargeur (laden.js) lit, ces fonctions comptent.
//  Chaque mesure rend { faelle:[{ id, text, seit?, tag?, stunden? }] } ou null (source non lue → « nicht gemessen »,
//  jamais « erreicht »). Aucun nom de personne dans un fait (les ids sont des cases du plan, des ids d'objets) ; aucun
//  montant (les montants des sources sont retirés avant de compter) ; aucune paie ; aucune donnée de santé :
//   · l'AU (Lohn) reste non lue ;
//   · les Arbeitsunfälle (registre des blessures) ne sont pas lus : l'objectif Fuhrpark « Schaden » ne compte que les
//     Schäden / Pannen des véhicules et le dit (« Arbeitsunfälle: Gesundheitsdaten, nicht gelesen »).
//
//   diagnose        client_fehler_uebersicht (le compteur de refus de la Diagnose) : une même erreur (cible + code) sur
//                   deux jours ou plus = « wiederholt »
//   schalter_fiche  read_from (les clés allumées) contre docs/schalter (fichenIndex.json, généré par
//                   scripts/zwilling-fichen-index.mjs) : une clé allumée sans fiche, ou sans retour
//   ausser_lv       les heures du plan d'une fonction sans position au LV (sollLvGruppen : art « ohne ») d'un projet du
//                   Nachtrag-Modell, sans Nachtrag ouvert pour le projet
//   schaden         state:fuhrpark.ereignisse : Panne / Schaden / Unfall non « erledigt »
//   uk_anpassung    ukBedarf (la colonne 🏠 du plan) : une personne planifiée qui a encore besoin d'un lit
//   uk_leer         verschwendung (module Unterkunft) : une maison qui coûte sans personne dedans
//   wirtschaft      une Baustelle active du plan sans projet : sa Wirtschaftlichkeit ne peut pas être à jour
//   miete           mieteHinweise : Mietmaterial en retard de retour, ou chantier fini sans retour
//   fahrt_person    une personne planifiée (7 jours) sans Fahrgemeinschaft confirmée et sans « mit Auto »
// ============================================================
import { sollLvGruppen } from "../../projekte/sollLvGruppen1212.js";
import { gehoertZuProjekt } from "../../projekte/logic.js";
import { funktionsCode } from "../../../lib/funktionen.js";
import { ukBedarf, BEDARF_OFFEN } from "../../unterkunft/ukBedarf.js";
import { verschwendung } from "../../unterkunft/logic.js";
import { mieteHinweise, mieteEndeVon } from "../../material/miete.js";
import { kwVon } from "../../gemeinsam/modulNavigation.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (s) => txt(s).toLowerCase().replace(/\s+/g, " ");
const isoTag = (s) => { const t = txt(s).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null; };
const R1 = (x) => Math.round(x * 10) / 10;
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const aktiv = (p) => p && !p.geloescht && !p.archiviert;

/** L'objectif → la source (clé de `quellen`). */
export const QUELLE_ZIELE_F2B = Object.freeze({
  "master:diagnose": "diagnose",
  "master:schalter_fiche": "schalter_fiche",
  "projektmanager:ausser_lv": "ausser_lv",
  "fuhrpark:schaden": "schaden",
  "unterkunft:anpassung": "uk_anpassung",
  "unterkunft:leer": "uk_leer",
  "statistiker:wirtschaft": "wirtschaft",
  "material:miete": "miete",
  "fahrgemeinschaft:fahrt_person": "fahrt_person",
});

/** Ce qu'une mesure ne voit pas, dit à côté du résultat. */
export const QUELLE_VORBEHALT = Object.freeze({
  "fuhrpark:schaden": "Arbeitsunfälle zählen nicht mit: Gesundheitsdaten liest der Zwilling nicht.",
  "unterkunft:anpassung": "Gemessen an der 🏠-Spalte des Plans: wer geplant ist und noch ein Bett braucht.",
  "statistiker:wirtschaft": "Gemessen: aktive Baustellen ohne Projekt — ohne Projekt keine Wirtschaftlichkeit.",
});

export const QUELLEN_F2B = Object.freeze({
  /** rows : [{ tag, ziel, sqlstate, n }] (client_fehler_uebersicht). */
  diagnose(rows) {
    if (!Array.isArray(rows)) return null;
    const je = new Map();
    for (const r of rows) {
      const tag = isoTag(r && r.tag); if (!tag) continue;
      const k = `${txt(r.ziel) || "sonstige"}|${txt(r.sqlstate) || "?"}`;
      const e = je.get(k) || { tage: new Set(), n: 0, ziel: txt(r.ziel) || "sonstige", code: txt(r.sqlstate) };
      e.tage.add(tag); e.n += Number(r.n) || 0; je.set(k, e);
    }
    return { faelle: [...je.entries()].filter(([, e]) => e.tage.size >= 2).sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([k, e]) => ({ id: `diagnose:${k}`, text: `Wiederholter Fehler: ${e.ziel}${e.code ? ` (${e.code})` : ""} an ${e.tage.size} Tagen`, seit: [...e.tage].sort()[0] })) };
  },
  /** d : { readFrom: {clé: valeur}, index: { keys: {clé: rückweg} } }. */
  schalter_fiche(d) {
    if (!d || !d.readFrom || typeof d.readFrom !== "object" || !d.index || !d.index.keys) return null;
    const keys = d.index.keys;
    const an = Object.entries(d.readFrom).filter(([, v]) => v === "an" || v === "ein").map(([k]) => k).sort();
    return { faelle: an.filter((k) => keys[k] !== true).map((k) => ({ id: `schalter:${k}`, text: keys[k] === false ? `Schalter ${k}: Fiche ohne Rückweg` : `Schalter ${k}: keine Fiche` })) };
  },
  /** d : { projekte, nachtraege } ; ctx.einsaetze : les Einsätze mesurés (ketteVoll). */
  ausser_lv(d, { einsaetze = [] } = {}) {
    if (!d || !Array.isArray(d.projekte)) return null;
    const lvProjekte = d.projekte.filter(aktiv).map((p) => { let lv; try { lv = sollLvGruppen(p); } catch { lv = null; } return { p, lv }; }).filter((x) => x.lv);
    if (!lvProjekte.length) return null;
    const offen = new Set((Array.isArray(d.nachtraege) ? d.nachtraege : []).filter((n) => n && ["erfasst", "pruefung", "eingereicht", "genehmigt"].includes(txt(n.status))).map((n) => txt(n.projektId)));
    const faelle = [];
    for (const { p, lv } of lvProjekte) {
      if (offen.has(txt(p.id))) continue;
      const je = new Map();
      for (const x of einsaetze || []) {
        if (!x || x.geplant === false || !x.e) continue;
        let gehoert; try { gehoert = gehoertZuProjekt(p, x.e); } catch { gehoert = false; }
        if (!gehoert) continue;
        const code = funktionsCode(x.e.funktion);
        if (!code) continue;
        const f = lv.funktionen[code];
        if (f && f.art !== "ohne") continue;
        const e = je.get(code) || { h: 0, seit: x.iso };
        e.h += Number(x.stunden) || 0; if (x.iso && x.iso < e.seit) e.seit = x.iso; je.set(code, e);
      }
      for (const [code, e] of [...je.entries()].sort()) if (e.h > 0) faelle.push({ id: `ausserlv:${txt(p.id)}:${code}`, text: `Funktion ${code} außerhalb des LV (${txt(p.titel) || "Projekt"})`, tag: e.seit, stunden: R1(e.h) });
    }
    return { faelle };
  },
  /** fuhrpark : state:fuhrpark (seuls typ, statut et date des Ereignisse sont lus). */
  schaden(fuhrpark) {
    if (!fuhrpark || typeof fuhrpark !== "object" || !Array.isArray(fuhrpark.ereignisse)) return null;
    return { faelle: fuhrpark.ereignisse.filter((e) => e && txt(e.typ) === "panne" && !e.geloescht && !["erledigt", "abgelehnt"].includes(txt(e.panneStatus)))
      .map((e) => ({ id: `schaden:${txt(e.id)}`, text: `${({ schaden: "Schaden", unfall: "Unfall" })[txt(e.schadenArt)] || "Panne"} offen`, seit: txt(e.meldungAm || e.datum || e.createdAt) })) };
  },
  /** d : { weeks, unterkuenfte }, ctx.heute. */
  uk_anpassung(d, { heute } = {}) {
    if (!d || !Array.isArray(d.weeks) || !Array.isArray(d.unterkuenfte) || !isoTag(heute)) return null;
    const faelle = [];
    for (const mo of [montag(heute), plus(montag(heute), 7)]) {
      let r; try { r = ukBedarf({ kw: kwVon(mo), weeks: d.weeks, unterkuenfte: d.unterkuenfte }); } catch { r = null; }
      if (!r) return null;
      r.personen.filter((p) => BEDARF_OFFEN.includes(p.status) && p.bis >= heute).forEach((p, i) => {
        faelle.push({ id: `uk-bedarf:${r.schluessel}:${norm(p.baustelle)}:${i}`, text: `Unterkunft offen · ${txt(p.baustelle) || "Baustelle"}`, tag: p.von });
      });
    }
    return { faelle };
  },
  /** d : { unterkuenfte, zuordnungen, vertraege }, ctx.heute (le montant n'est jamais rendu). */
  uk_leer(d, { heute } = {}) {
    if (!d || !Array.isArray(d.unterkuenfte) || !isoTag(heute)) return null;
    let funde;
    try { funde = verschwendung(d.unterkuenfte, { datum: new Date(`${heute}T12:00:00Z`), zuordnungen: Array.isArray(d.zuordnungen) ? d.zuordnungen : null, vertraege: Array.isArray(d.vertraege) ? d.vertraege : null }); } catch { funde = null; }
    if (!Array.isArray(funde)) return null;
    return { faelle: funde.filter((f) => f && f.typ === "leer").map((f) => ({ id: `uk-leer:${txt(f.unterkunftId)}`, text: `${txt(f.name) || "Unterkunft"}: bezahlt, aber leer` })) };
  },
  /** d : { projekte }, ctx.einsaetze, ctx.heute : Baustellen actives (cette semaine) sans projet. */
  wirtschaft(d, { einsaetze = [], heute } = {}) {
    if (!d || !Array.isArray(d.projekte) || !isoTag(heute)) return null;
    const mo = montag(heute), so = plus(mo, 6);
    const proj = d.projekte.filter(aktiv);
    const ohne = new Map();
    for (const x of einsaetze || []) {
      if (!x || !x.e || !x.iso || x.iso < mo || x.iso > so || !txt(x.baustelle) || x.baustelle === "—") continue;
      const hat = proj.some((p) => { try { return gehoertZuProjekt(p, x.e); } catch { return false; } });
      if (!hat && !ohne.has(norm(x.baustelle))) ohne.set(norm(x.baustelle), { b: txt(x.baustelle), tag: x.iso });
    }
    return { faelle: [...ohne.entries()].sort().map(([k, v]) => ({ id: `wirtschaft:${k}`, text: `${v.b}: ohne Projekt — Wirtschaftlichkeit nicht berechenbar`, tag: v.tag })) };
  },
  /** d : { miete, weeks }, ctx.heute. */
  miete(d, { heute } = {}) {
    if (!d || !Array.isArray(d.miete) || !isoTag(heute)) return null;
    let ende = () => "";
    try { if (Array.isArray(d.weeks)) ende = mieteEndeVon(d.weeks); } catch { ende = () => ""; }
    const faelle = [];
    for (const m of d.miete) {
      if (!m) continue;
      let h;
      try { h = mieteHinweise(m, heute, ende(m.baustelle)); } catch { h = []; }
      const w = h.find((x) => x.art === "ueberfaellig" || x.art === "baustelle_beendet");
      if (w) faelle.push({ id: `miete:${txt(m.id)}`, text: w.art === "ueberfaellig" ? "Mietmaterial: Rückgabe überfällig" : "Mietmaterial: Baustelle beendet, nicht zurückgegeben", tag: isoTag(m.rueckgabeGeplant) || w.ende || null });
    }
    return { faelle };
  },
  /** d : { fahrgemeinschaften }, ctx.einsaetze, ctx.heute : les 7 prochains jours. */
  fahrt_person(d, { einsaetze = [], heute } = {}) {
    if (!d || !Array.isArray(d.fahrgemeinschaften) || !isoTag(heute)) return null;
    const bis = plus(heute, 6);
    const bestaetigt = new Set();
    for (const f of d.fahrgemeinschaften) {
      if (!f || f.status !== "Bestätigt" || !isoTag(f.datum)) continue;
      for (const n of [f.fahrer && f.fahrer.name, ...((f.mitfahrer || []).map((m) => m && m.name))]) if (txt(n)) bestaetigt.add(`${isoTag(f.datum)}|${norm(f.baustelle)}|${norm(n)}`);
    }
    const faelle = [];
    for (const x of einsaetze || []) {
      if (!x || !x.e || x.geplant === false || !x.iso || x.iso < heute || x.iso > bis) continue;
      if (x.e.auto === true) continue;   // « mit Auto » : il conduit lui-même
      if (bestaetigt.has(`${x.iso}|${norm(x.baustelle)}|${norm(x.e.name)}`)) continue;
      faelle.push({ id: `fahrt:${txt(x.e.id) || `${x.iso}:${norm(x.baustelle)}`}`, text: `Fahrt nicht bestätigt · ${txt(x.baustelle)}`, tag: x.iso, sid: x.sid || null });
    }
    return { faelle };
  },
});
