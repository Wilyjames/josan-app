// ============================================================
//  M3 · 12.12.2026 — LE LN-POSTFACH, REFAIT (design + trois corrections de lecture).
//  Propriétaire (deux captures du Postfach « Eingang ») : « what is this LN screen? what is this CSS? »
//  INTERRUPTEUR : read_from["ln:postfach_design_1212"] = "an" ; absent, autre valeur ou carte illisible :
//  AUS, l'écran d'hier à l'octet (DOM et CSS) — chaque branche ci-dessous rend alors la réponse d'hier.
//
//  CE QUE LA CLÉ FAIT, SOUS AN :
//   ① le design (lnPostfachDesign1212.css, racine `ln-p1212`), qui reprend la langue de ln:design_1211 ;
//   ② (a) une Baustelle de PROJET (Büro, sans A-Nummer : Projekt-Nr du plan `days[].pnr`, champ `lnProjekt`
//     du LN, ou la lettre de son numéro F/K/L/M-AAAA-NNNN) se regroupe sur les semaines par ce repère ; la
//     phrase « Name oder A-Nummer fehlt » ne tombe plus sur elle ;
//   ③ (b) un LN né dans l'app, encore « Entwurf » / « zu ergänzen », sans signature, sans papier rendu et sans
//     Einreichung n'est PAS « eingegangen » : il se range sous « Vorbereitet · zu ergänzen » (hors des listes
//     à prüfen ; aucune donnée réécrite, le zustand stocké reste le sien) ;
//   ④ (c) le numéro de LN (F/K/L/M-2026-…) est lu sur le dossier et montré en tête de ligne ;
//   ⑤ les LN de PROJETS Büro vivent dans leur onglet « Projekte » — voir lnProjektPostfach.js.
//
//  CE FICHIER EST PUR (ni React, ni I/O) ; il ne lit que l'interrupteur.
//  Fiche : docs/schalter/ln-postfach-design-1212.md · Banc : src/modules/ln/__tests__/ln-postfach-design-1212.test.jsx
//  PAIE : rien ici ne lit un taux, un montant ou la Zeiterfassung.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const LN_POSTFACH_DESIGN_1212 = "ln:postfach_design_1212";
export function lnPostfachDesign1212An() { try { return schalterAn(LN_POSTFACH_DESIGN_1212) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v).trim());
const NUMMER_RE = /^([A-Z])-(\d{4})-(\d{3,})$/;

/** Le numéro de LN d'un dossier (« K-2026-0001 ») : le champ `lnNummer` lu par anreichern, sinon un `nummer`
 *  de cette forme. `null` sinon — une autre « Nummer » (une Akte) n'est pas un numéro de LN. */
export function lnNummerVon(d) {
  if (!d || typeof d !== "object") return null;
  for (const v of [d.lnNummer, d.nummer]) { const s = txt(v); if (NUMMER_RE.test(s)) return s; }
  return null;
}

/** La Projekt-Nr du Kasten d'un dossier, lue dans le plan (`days[].pnr` du Kasten `<semaine>|<bi>`). */
export function pnrAusPlan(weeks, kastenKey) {
  const k = txt(kastenKey);
  const i = k.lastIndexOf("|");
  if (!Array.isArray(weeks) || i < 1) return null;
  const tag = k.slice(0, i), bi = Number(k.slice(i + 1));
  if (!Number.isInteger(bi)) return null;
  const w = weeks.find((x) => x && txt(x.tag) === tag);
  const b = w && Array.isArray(w.blocks) ? w.blocks[bi] : null;
  if (!b || !Array.isArray(b.days)) return null;
  for (const D of b.days) { const p = txt(D && D.pnr); if (p) return p; }
  return null;
}

/** Sous AN : pose sur chaque dossier ce que l'écran doit montrer et regrouper — `pnr` (plan), `lnNummer` et
 *  `lnProjekt` (le document). Rien n'est écrit ailleurs ; AUS : rien n'est touché. */
export function dossiersAnreichern(dossiers, { weeks = null, dokumente = null, an = lnPostfachDesign1212An() } = {}) {
  if (!an || !Array.isArray(dossiers)) return dossiers;
  const dok = new Map();
  for (const x of Array.isArray(dokumente) ? dokumente : []) if (x && x.id) dok.set(String(x.id), x);
  for (const d of dossiers) {
    if (!d || typeof d !== "object") continue;
    const roh = d.dokumentId ? dok.get(String(d.dokumentId)) : null;
    const pnr = pnrAusPlan(weeks, d.baustelleKey);
    if (pnr) d.pnr = pnr;
    if (roh && txt(roh.lnNummer)) d.lnNummer = txt(roh.lnNummer);
    if (roh && txt(roh.lnProjekt)) d.lnProjekt = txt(roh.lnProjekt);
  }
  return dossiers;
}

/** (a) Le repère de PROJET d'un dossier sans A-Nummer : Projekt-Nr, sinon projet du LN, sinon la lettre du
 *  numéro de LN (une lettre = un projet Büro). `null` s'il n'y en a aucun. */
export function projektRepere(d) {
  if (!d || typeof d !== "object") return null;
  if (txt(d.pnr)) return "pnr:" + txt(d.pnr).toLowerCase();
  if (txt(d.lnProjekt)) return "projekt:" + txt(d.lnProjekt).toLowerCase();
  const n = NUMMER_RE.exec(lnNummerVon(d) || "");
  return n ? "ln:" + n[1].toLowerCase() : null;
}

// ------------------------------------------------------------
//  (b) VORBEREITET · ZU ERGÄNZEN.
// ------------------------------------------------------------
export const ZUSTAND_VORBEREITET = "vorbereitet";
export const ZUSTAND_VORBEREITET_META = Object.freeze({
  label: "Vorbereitet · zu ergänzen", farbe: "grau", ic: "✎", offen: false,
  satz: "In der App vorbereitet, noch nicht ausgefüllt und nicht unterschrieben — es ist nichts eingegangen, es gibt nichts zu prüfen.",
});
const VORBEREITET_ZUSTAENDE = ["Entwurf", "zu ergänzen"];
/** Un LN né dans l'app, pas encore rempli ni signé, et que personne n'a remis. */
export function istVorbereitet(d) {
  if (!d || typeof d !== "object" || d.herkunft !== "dokument") return false;
  if (!VORBEREITET_ZUSTAENDE.includes(txt(d.zustand))) return false;
  if (d.eingang) return false;
  const n = d.nachweise || {};
  if (Array.isArray(n.unterschriften) && n.unterschriften.length) return false;
  if (n.papier || (n.rueckgabe && txt(n.rueckgabe.dateiId))) return false;
  if (d.rueckmeldung) return false;
  if (d.kontrolle && txt(d.kontrolle.stand) && txt(d.kontrolle.stand) !== "offen") return false;
  return true;
}
