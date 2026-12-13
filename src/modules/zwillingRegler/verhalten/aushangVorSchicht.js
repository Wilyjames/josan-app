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
//  Unterweisungen du Team-Chat : NON mesurées. Leurs lectures ne sont lisibles que par la personne elle-même (RPC
//  limitées à auth.uid(), noms rendus seulement au Verwalter ou à l'auteur) : le bureau n'en a aucune lecture. On le
//  dit (UNTERWEISUNG_NICHT_GEMESSEN) au lieu de se taire comme si tout était lu.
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

/**
 * @param o.anschlaege  le store state:anschlaege tel que lu ({ items } ou liste) ; non lu (undefined/null) → null
 * @param o.lesungen    le store state:anschlag_lesungen ; non lu → null
 * @param o.mitarbeiter [{ id, name, funktion }] (Stammdaten) — la clé de lecture est l'id
 * @param o.data        { weeks } le Plan ; absent → null
 * @param o.istSakra    (m) → bool, pour la Zielgruppe « sakra »
 * @returns null (rien de lu) | [{ name, tag, baustelle, rot }] (vide : personne avec un Aushang ouvert et une Schicht)
 */
export function aushangVorSchicht({ anschlaege, lesungen, mitarbeiter = [], data, istSakra = () => false, jetzt = new Date() } = {}) {
  if (anschlaege == null || lesungen == null) return null;
  if (!data || !Array.isArray(data.weeks)) return null;
  const personen = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.name);
  let offen;
  try { offen = offeneLesebestaetigungen(anschlaege, lesungen, personen, { istSakra, jetzt }); } catch { return null; }
  const bis = jetzt.getTime() + HORIZONT_TAGE * TAG_MS;
  const aus = [];
  for (const o of offen || []) {
    let s;
    try {
      s = (nextShifts(data, o.name, jetzt) || []).filter((x) => x && x.start instanceof Date && x.start.getTime() >= jetzt.getTime() && x.start.getTime() <= bis)
        .sort((x, y) => x.start - y.start)[0] || null;
    } catch { s = null; }
    if (!s) continue;
    aus.push({ name: String(o.name), tag: tagText(s.start), baustelle: String(s.baustelle || "").split(" · ")[0],
      rot: s.start.getTime() - jetzt.getTime() < TAG_MS, _t: s.start.getTime() });
  }
  return aus.sort((x, y) => Number(y.rot) - Number(x.rot) || x._t - y._t).map(({ _t, ...r }) => r);   // eslint-disable-line no-unused-vars
}

/** La phrase, ou null (liste vide ou non lue). */
export function aushangVorSchichtText(liste) {
  if (!Array.isArray(liste) || !liste.length) return null;
  const teile = liste.slice(0, 3).map((x) => `${x.name} ${x.tag}${x.baustelle ? ` (${x.baustelle})` : ""}`);
  const mehr = liste.length > 3 ? ` +${liste.length - 3}` : "";
  return `⚠ Vor der Schicht noch offen: ${teile.join(" · ")}${mehr}`;
}
