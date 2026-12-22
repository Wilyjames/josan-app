// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — L'ENTRÉE : l'état DÉJÀ chargé par l'app, rien d'autre (aucune lecture réseau, aucune écriture).
//  `eingangAusApp()` prend appStand() et l'heure de Berlin. Ce que l'app n'a pas lu reste null : le moteur le dit « nicht gelesen ».
// ============================================================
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
    return { id: String(f.id), fahrzeugId: txt(f.fahrzeugId) && f.fahrzeugId !== "privat" ? String(f.fahrzeugId) : null, fahrerId: String(f.fahrer.maId), mitfahrerIds: liste(f.mitfahrer).map((m) => txt(m && m.maId)).filter(Boolean),
      segment: { von: segment.von, bis: segment.bis }, engagementIds: eng.filter((e) => ueberlappt(e.segment, segment)).map((e) => e.engagementId) };
  });
}

/**
 * L'EINGANG de cette minute. `stand` : à la place de appStand() (bancs, ou un état lu par l'écran).
 * wege, fahrten, huellen, ln, katalog (le catalogue des Abläufe), vertrag (vertragsRang1222.js#vertragLesen : Art et priorité par projet) : ce que l'écran a lu en plus ; absents = non lus.
 */
export function eingangAusApp({ stand = undefined, jetzt = Date.now(), wege = null, fahrten = null, huellen = null, ln = null, katalog = null, vertrag = null } = {}) {
  const s = stand === undefined ? appStand() : stand, minute = Math.floor(jetzt / 60000), heute = berlinTeile(minute).tag;
  return { stand: s || null, heute, jetzt: minute, wege, gruppen: gruppenAusFahrten(fahrten, s, { heute }), huellen, ln, katalog, vertrag };
}
