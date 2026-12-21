// ============================================================
//  Z1 · F5b (13.12.2026) — TABLEAU C, LIGNE 104 (concept 6.T6) : « ein Aushang (oder eine Unterweisung) nicht gelesen
//  → rote Bedingung im Büro VOR der Schicht », pour l'Einsatzleitung (profil principal Dispo), dans la Bestätigung.
//  Clé zwilling:modul_verhalten_1213 (AUS : l'écran n'appelle rien d'ici, ne lit rien).
//
//  Pur. AUCUNE RÈGLE NEUVE pour « pas lu » : `offeneLesebestaetigungen` (anschlaege/logic.js) dit qui doit encore
//  signer un Aushang en vigueur qui le vise (texte d'aujourd'hui) — on l'APPELLE. La Schicht vient du Plan
//  (`nextShifts`, la même lecture que l'app du MA), horizon 14 jours ; « rot » quand elle commence dans moins de 24 h.
//  Même forme que la Checkliste de J2 (e6ef92003e) : [{ name, tag, baustelle, rot }], rouges d'abord, et la phrase
//  « ⚠ Vor der Schicht noch offen: … ».
//
//  Unterweisungen du Team-Chat : MESURÉES depuis 20261213730800 (team_unterweisung_offen_buero, droit schreiben.plan) —
//  le serveur rend seulement [{ mitarbeiter_id, offen }] (ni texte, ni groupe). La même règle de Schicht (14 jours,
//  rot < 24 h), le genre nommé (« Aushang », « Unterweisung »). Lecture refusée, en panne ou absente (démo : null) :
//  on le dit (UNTERWEISUNG_NICHT_GEMESSEN) au lieu de se taire comme si tout était lu.
// ============================================================
import { nextShifts } from "../../../lib/woche.js";
import { offeneLesebestaetigungen } from "../../anschlaege/logic.js";

const HORIZONT_TAGE = 14;
const TAG_MS = 24 * 3600 * 1000;
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const p2 = (n) => String(n).padStart(2, "0");
const tagText = (d) => `${WT[d.getDay()]} ${p2(d.getDate())}.${p2(d.getMonth() + 1)}.`;

/** Les profils destinataires (profil principal `drole`) — les mêmes que pour l'Ersatz (AlarmZwilling.jsx). */
export const AUSHANG_EMPFAENGER = Object.freeze(["einsatzleiter"]);
export const UNTERWEISUNG_NICHT_GEMESSEN = "Unterweisungen im Team-Chat: nicht gemessen — keine Lesung für das Büro";

export const ART_AUSHANG = "Aushang";
export const ART_UNTERWEISUNG = "Unterweisung";

/** Les comptes du serveur → Map(mitarbeiterId → offen > 0) ; non lus / illisibles → null. */
export function unterweisungOffenJeMa(zeilen) {
  if (!Array.isArray(zeilen)) return null;
  const m = new Map();
  for (const z of zeilen) {
    const id = z && typeof z.mitarbeiter_id === "string" ? z.mitarbeiter_id.trim() : "";
    const n = Number(z && z.offen);
    if (id && Number.isFinite(n) && n > 0) m.set(id, (m.get(id) || 0) + n);
  }
  return m;
}

function naechsteSchicht(data, name, jetzt, bis) {
  try {
    return (nextShifts(data, name, jetzt) || []).filter((x) => x && x.start instanceof Date && x.start.getTime() >= jetzt.getTime() && x.start.getTime() <= bis)
      .sort((x, y) => x.start - y.start)[0] || null;
  } catch { return null; }
}

/**
 * @param o.anschlaege  le store state:anschlaege tel que lu ({ items } ou liste) ; non lu (undefined/null) → null
 * @param o.lesungen    le store state:anschlag_lesungen ; non lu → null
 * @param o.mitarbeiter [{ id, name, funktion }] (Stammdaten) — la clé de lecture est l'id
 * @param o.data        { weeks } le Plan ; absent → null
 * @param o.istSakra    (m) → bool, pour la Zielgruppe « sakra »
 * @param o.unterweisungen [{ mitarbeiter_id, offen }] (team_unterweisung_offen_buero) ; null/undefined → aucune
 *                      Unterweisung comptée (non mesurée : l'écran le dit)
 * @returns null (rien de lu) | [{ name, tag, baustelle, rot, art }] (vide : personne avec un Aushang ou une
 *          Unterweisung ouverte et une Schicht) ; art = « Aushang », « Unterweisung » ou « Aushang + Unterweisung »
 */
export function aushangVorSchicht({ anschlaege, lesungen, mitarbeiter = [], data, istSakra = () => false, unterweisungen = null, jetzt = new Date() } = {}) {
  if (anschlaege == null || lesungen == null) return null;
  if (!data || !Array.isArray(data.weeks)) return null;
  const personen = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.name);
  let offen;
  try { offen = offeneLesebestaetigungen(anschlaege, lesungen, personen, { istSakra, jetzt }); } catch { return null; }
  const uw = unterweisungOffenJeMa(unterweisungen);
  const bis = jetzt.getTime() + HORIZONT_TAGE * TAG_MS;
  // une personne = une entrée ; ses genres ouverts s'additionnent (l'ordre : Aushang, puis Unterweisung)
  const je = new Map();
  const merken = (name, art) => {
    const k = String(name);
    if (!je.has(k)) je.set(k, new Set());
    je.get(k).add(art);
  };
  for (const o of offen || []) merken(o.name, ART_AUSHANG);
  if (uw) for (const p of personen) if (uw.has(String(p.id))) merken(p.name, ART_UNTERWEISUNG);
  const aus = [];
  for (const [name, arten] of je) {
    const s = naechsteSchicht(data, name, jetzt, bis);
    if (!s) continue;
    aus.push({ name, tag: tagText(s.start), baustelle: String(s.baustelle || "").split(" · ")[0],
      rot: s.start.getTime() - jetzt.getTime() < TAG_MS, art: [ART_AUSHANG, ART_UNTERWEISUNG].filter((a) => arten.has(a)).join(" + "), _t: s.start.getTime() });
  }
  return aus.sort((x, y) => Number(y.rot) - Number(x.rot) || x._t - y._t).map(({ _t, ...r }) => r);   // eslint-disable-line no-unused-vars
}

/** La phrase, ou null (liste vide ou non lue). Chaque personne porte le genre ouvert (« Aushang », « Unterweisung »). */
export function aushangVorSchichtText(liste) {
  if (!Array.isArray(liste) || !liste.length) return null;
  const teile = liste.slice(0, 3).map((x) => `${x.name} ${x.tag}${x.baustelle ? ` (${x.baustelle})` : ""}${x.art ? `: ${x.art}` : ""}`);
  const mehr = liste.length > 3 ? ` +${liste.length - 3}` : "";
  return `⚠ Vor der Schicht noch offen: ${teile.join(" · ")}${mehr}`;
}
