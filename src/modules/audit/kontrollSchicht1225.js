// Z3 · 25.12.2026 — « Kontrolle vorbereiten » depuis la liste « Kontrollen nach Risiko » : la Schicht d'une Baustelle, comme la ville et Wily la choisissent : heute, sonst die nächste, sonst die letzte.
// Rien n'est écrit ici : l'écran « Kontrolle vorbereiten » garde le Bogen, le droit et l'écriture. Le plan n'est lu qu'au clic. Clé josan:zwilling_eins_1223.
import { berlinTag, berlinTagPlus, dayDate, isoDay } from "../../lib/dates.js";
import { tagNachweisbar } from "../../lib/tagMarken.js";
import { phaseCOeffnen } from "../../lib/phasec.js";
import { wocheNichtGelesen } from "../../lib/planUngelesen.js";
import { hatRecht } from "../../lib/rechte.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { kontrolleZiel } from "./abweichungVorlage.js";

const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
/** { kasten, tag, jetzt, iso } ou null. Un jour storniert ou sans personne n'est pas une Schicht à contrôler. */
export function kontrollSchicht(weeks, name, heute = berlinTag(new Date())) {
  const n = norm(name), tage = []; if (!n) return null;
  for (const w of Array.isArray(weeks) ? weeks : []) (w && w.blocks || []).forEach((b, bi) => {
    for (let d = 0; d < 7; d++) {
      if (!b || norm((b.titles || [])[d]) !== n || ((b.days || [])[d] || {}).status === "Storniert" || !tagNachweisbar(b, d)) continue;
      const dd = dayDate(w.monday, d); if (dd) tage.push({ kasten: `${w.tag}|${bi}`, tag: d, iso: isoDay(dd) });
    }
  });
  tage.sort((a, b) => a.iso.localeCompare(b.iso)); const t = tage.find((x) => x.iso >= heute) || tage.at(-1);
  return t ? { ...t, jetzt: t.iso === heute } : null;
}

/** Les semaines autour d'aujourd'hui, ou null quand le plan ne répond pas. */
export async function planNah(heute) {
  const [{ planungRepository, wochenLesen }, { montageZwischen, montagVon, tagFuerMontag }] = await Promise.all([import("../../data/repositories/planung.js"), import("../zwillingRegler/stundenKetteLaden.js")]);
  const idx = await planungRepository.listWeeks(); if (!Array.isArray(idx) || !idx.length) return null;
  const nah = new Set(montageZwischen(montagVon(berlinTagPlus(heute, -21)), berlinTagPlus(heute, 14)).map(tagFuerMontag)), treffer = idx.filter((t) => nah.has(t)); if (!treffer.length) return [];
  const da = await wochenLesen(treffer, { basis: false }); return treffer.some(wocheNichtGelesen) ? null : da.filter(Boolean);   // une semaine vide rend null aussi : seule une lecture tombée compte
}
export const darfKontrolle = (drole) => { try { return zwillingEinsAn() && !!drole && hatRecht("sonder.kontrolle_vorbereiten", drole) === true; } catch { return false; } };
/** Ouvre l'écran ; rend la phrase à montrer quand il ne s'ouvre pas, sinon "". */
export async function kontrolleOeffnen(name, { heute = berlinTag(new Date()), lesen = planNah } = {}) {
  let weeks = null; try { weeks = await lesen(heute); } catch { weeks = null; } if (!weeks) return "Der Plan ist nicht gelesen. Bitte noch einmal tippen.";
  const s = kontrollSchicht(weeks, name, heute); if (!s) return "Keine Schicht in den letzten drei und den nächsten zwei Wochen."; const r = phaseCOeffnen(kontrolleZiel(s) || {});
  return r && r.refus ? r.refus.text : "";
}
