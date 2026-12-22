// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — de l'état DÉJÀ LU par l'app vers les entrées de P2 (PUR : rien n'est lu ici, tout est passé).
//  Une source absente rend null : auffaelligkeiten() dit alors « nicht gelesen », jamais « rien d'anormal ».
// ============================================================
import { anfrageZeitpunkt } from "../../../../kraftstoff/logic.js";
import { tagVon, schichtSegment, istIsoTag, istSegment, plusTage } from "../../../../v2/kern/zeit.js";
import { liste, txt } from "./weltStoerung.js";

/** Les Schichten du plan, avec les personnes inscrites ; et les jours que ce plan couvre. `welt` : l'entrée de gesamtPruefen. */
export function schichtenAusWelt(welt, { von = null, bis = null } = {}) {
  if (!welt || !Array.isArray(welt.engagements)) return { schichten: null, fenster: null };
  const je = new Map();
  for (const z of liste(welt.personal && welt.personal.zuteilungen)) if (z) je.set(z.engagementId, [...(je.get(z.engagementId) || []), z.ressourceId]);
  const schichten = welt.engagements.filter((e) => e && istSegment(e.segment)).map((e) => ({ id: e.engagementId, segment: e.segment, baustelle: e.baustelle || "", personIds: [...new Set(je.get(e.engagementId) || [])] }));
  const tage = schichten.map((s) => tagVon(s.segment.von)).sort();
  const fenster = istIsoTag(von) && istIsoTag(bis) ? { von, bis } : tage.length ? { von: tage[0], bis: tage[tage.length - 1] } : null;
  return { schichten, fenster };
}

const TOT = new Set(["abgelehnt"])   // kraftstoff/logic.js#KRAFTSTOFF_STATUS;
/**
 * Les Tankbelege des Anfragen (state:fuelreq.anfragen). La date est celle lue sur le ticket ; elle ne compte que si elle est
 * vraisemblable (au plus 45 jours avant le dépôt, jamais après) : une date mal lue par l'OCR ne fait pas un signal.
 */
export function belegeAusAnfragen(anfragen) {
  if (!Array.isArray(anfragen)) return null;
  return anfragen.filter((a) => a && a.id && !a.geloescht && a.beleg && a.beleg.status !== "fehlt" && !TOT.has(txt(a.status))).map((a) => {
    const b = a.beleg, ab = txt(b.createdAt || a.createdAt).slice(0, 10);
    const daten = [...new Set(liste(b.ocrTickets).map((t) => txt(t && t.datum)).filter(istIsoTag))].filter((t) => !istIsoTag(ab) || (t <= plusTage(ab, 1) && t >= plusTage(ab, -45))).sort();
    const s = a.besonderheit ? "" : txt(anfrageZeitpunkt({ ...a, createdAt: null })).slice(0, 10);
    return { id: a.id, personId: txt(a.maId) || null, fahrzeugId: txt(a.fahrzeugId) || null, tag: daten.length === 1 ? daten[0] : null, tagQuelle: daten.length === 1 ? "Datum auf dem Beleg" : istIsoTag(s) ? "Tag der Schicht in der Anfrage" : null,
      schichtTag: istIsoTag(s) ? s : null, begruendet: !!(a.besonderheit || txt(a.besonderheitGrund) || (a.startAbweichung && (a.startAbweichung.grund || a.startAbweichung.art)) || liste(a.umwege).length) };
  });
}

/** Les affectations de véhicules (state:fuhrpark.zuordnungen), en jours. */
export function zuordnungenAusFuhrpark(fuhrpark) {
  if (!fuhrpark || !Array.isArray(fuhrpark.zuordnungen)) return null;
  return fuhrpark.zuordnungen.filter((z) => z && z.fahrzeugId && txt(z.von)).map((z) => ({ fahrzeugId: txt(z.fahrzeugId), personId: txt(z.mitarbeiterId) || null, von: txt(z.von).slice(0, 10), bis: txt(z.bis).slice(0, 10) || null }));
}

const UHR = /^(\d{1,2}):(\d{2})/;
const uhr = (v) => { const m = UHR.exec(txt(v)); return m && +m[1] < 24 && +m[2] < 60 ? `${m[1].padStart(2, "0")}:${m[2]}` : null; };
function strecke(tag, x) {
  const v = x && uhr(x.von), b = x && uhr(x.bis);
  if (!istIsoTag(tag) || !v || !b || v === b) return null;
  try { return schichtSegment(tag, v, b); } catch { return null; }
}
/** Les Ist-Zeiten des Zeitbefunde (module zeitbefund, adapter.js) ; la Schicht porte l'id des engagements de la V2 (« tag|Kasten|jour »). Validées ou refusées par le bureau : `entschieden`. */
export function istAusZeitbefunden(zeitbefunde) {
  if (!Array.isArray(zeitbefunde)) return null;
  return zeitbefunde.filter((z) => z && z.id && z.ist && (z.ist.von || z.ist.bis)).map((z) => {
    const plan = strecke(z.tag, z.plan); let ist = strecke(z.tag, z.ist);
    // une fin de nuit notée au même jour civil : la lecture la plus proche du plan
    if (plan && ist) for (const n of [-1440, 1440]) { const v = { von: ist.von + n, bis: ist.bis + n }; if (Math.abs(v.von - plan.von) < Math.abs(ist.von - plan.von)) ist = v; }
    return { id: z.id, schichtId: z.ort && txt(z.ort.weekTag) && z.ort.bi != null && z.ort.d != null ? `${txt(z.ort.weekTag)}|${z.ort.bi}|${z.ort.d}` : txt(z.sid) || null, personId: (z.person && txt(z.person.maId)) || null, tag: z.tag || null, plan, ist, entschieden: ["ok", "abgelehnt"].includes(txt(z.ist.abgleich || z.ist.st)) || liste(z.korrekturen).length > 0 };
  });
}

/** Tout ce que l'app a déjà lu, d'un coup. */
export const datenAusApp = ({ welt = null, von = null, bis = null, fuelreq = null, fuhrpark = null, zeitbefunde = null, verbrauch = null, reihen = [], jetzt = null } = {}) => ({
  jetzt, ...schichtenAusWelt(welt, { von, bis }), belege: belegeAusAnfragen(fuelreq && fuelreq.anfragen), zuordnungen: zuordnungenAusFuhrpark(fuhrpark), ist: istAusZeitbefunden(zeitbefunde), verbrauch, reihen });
