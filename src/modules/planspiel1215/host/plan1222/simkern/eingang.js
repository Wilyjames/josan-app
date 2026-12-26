// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — L'ENTRÉE : l'état DÉJÀ chargé par l'app, rien d'autre (aucune lecture réseau, aucune écriture).
//  `eingangAusApp()` prend appStand() et l'heure de Berlin. Ce que l'app n'a pas lu reste null : le moteur le dit « nicht gelesen ».
// ============================================================
import { standWirksam } from "../../../../../lib/verfuegbarkeit/wirksam1226.js";   // « Wer ist da? » : jede Rechnung geht hier durch, auch mit einem frisch gelesenen Stand
import { appStand } from "../../../../v2/anschluss/appStand.js";
import { berlinTeile, schichtSegment, ueberlappt } from "../../../../v2/kern/zeit.js";
import { liste, txt, gleich, weltLesen, montagDes } from "./lesen.js";

/** Les Fahrgemeinschaften de l'app ({ id, datum, baustelle, fahrzeugId, fahrer:{maId}, mitfahrer:[{maId}] }) → les groupes du calcul. null = non lues. */
export function gruppenAusFahrten(fahrten, stand, { heute }) {
  if (!Array.isArray(fahrten)) return null;
  const w = stand && Array.isArray(stand.weeks) ? weltLesen(stand, [montagDes(heute)]) : null;
  if (!w || !w.gelesen) return null;
  return fahrten.filter((f) => f && f.id && /^\d{4}-\d{2}-\d{2}/.test(txt(f.datum)) && txt(f.fahrer && f.fahrer.maId)).map((f) => {
    const tag = txt(f.datum).slice(0, 10), eng = w.welt.engagements.filter((e) => gleich(e.baustelle, f.baustelle) && berlinTeile(e.segment.von).tag === tag);
    const segment = eng.length ? { von: Math.min(...eng.map((e) => e.segment.von)), bis: Math.max(...eng.map((e) => e.segment.bis)) } : schichtSegment(tag, "00:00", "24:00");
    // l'app tient deux registres : les Fahrgemeinschaften (on y change le conducteur) et les trajets simples (on y monte et descend)
    const gemeinschaftId = txt(f.fgId) || (/^fg:/.test(String(f.id)) ? String(f.id).slice(3) : f.fahrer && f.fahrerId === undefined ? String(f.id) : "") || null;
    return { id: String(f.id), gemeinschaftId, plaetze: Number.isFinite(Number(f.plaetze)) && f.plaetze != null && f.plaetze !== "" ? Number(f.plaetze) : null, fahrzeugId: txt(f.fahrzeugId) && f.fahrzeugId !== "privat" ? String(f.fahrzeugId) : null, fahrerId: String(f.fahrer.maId), mitfahrerIds: liste(f.mitfahrer).map((m) => txt(m && m.maId)).filter(Boolean),
      segment: { von: segment.von, bis: segment.bis }, engagementIds: eng.filter((e) => ueberlappt(e.segment, segment)).map((e) => e.engagementId) };
  });
}

/** L'état des Leistungsnachweise de l'app (state:ln, « semaine|bloc|jour » → { st }) → la forme du calcul. null = non lu. */
export function lnAusApp(lnState) {
  if (!lnState || typeof lnState !== "object" || Array.isArray(lnState)) return null;
  return Object.entries(lnState).filter(([k, x]) => /^[^|]+\|\d+\|\d+$/.test(k) && x && txt(x.st)).map(([k, x]) => ({ id: k, baustelle: null, schichtIds: [k], stand: txt(x.st) }));
}

/**
 * L'EINGANG de cette minute. `stand` : à la place de appStand() (bancs, ou un état lu par l'écran).
 * wege, fahrten, huellen, ln, katalog (le catalogue des Abläufe), preise (optimum/preise.js, seulement avec le droit aux montants) : ce que l'écran a lu en plus ; absents = non lus.
 */
export function eingangAusApp({ stand = undefined, jetzt = Date.now(), wege = null, fahrten = null, huellen = null, ln = null, katalog = null, preise = null } = {}) {
  const s = standWirksam(stand === undefined ? appStand() : stand), minute = Math.floor(jetzt / 60000), heute = berlinTeile(minute).tag;
  return { stand: s || null, heute, jetzt: minute, wege, gruppen: gruppenAusFahrten(fahrten, s, { heute }), huellen, ln, katalog, ...(preise ? { preise } : {}) };
}
