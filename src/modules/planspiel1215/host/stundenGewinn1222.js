// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P10 (22.12.2026) — DEUX PROBLÈMES SUR UNE SCHICHT : ce que la solution de l'un rend vraiment (concept V2,
//  6.7 et R45). Clé planspiel:stunden_gewinn_1222 (AUS : jamais chargé). AUCUN moteur neuf :
//   · la semaine, ses droits : wennEinsModell1222.js `basisLesen` ; les places et ce qui manque déjà : SIM-KERN `rechnen` ;
//   · les heures qui se recouvrent, la relève possible ou non : v2/dossier/segmente.js (`exposition`, `gewinn`), à la minute.
//  PUR : rien n'est écrit, le plan n'est jamais modifié.
// ============================================================
import { exposition, gewinn } from "../../v2/dossier/segmente.js";
import { berlinTeile, stundenText } from "../../v2/kern/zeit.js";
import { uhrText } from "./wennEinsModell1222.js";
import { rechnen } from "./plan1222/simkern/index.js";

export const STUNDE = 60;
export const PROBLEME = Object.freeze([
  Object.freeze({ id: "unterkunft", name: "Unterkunft" }), Object.freeze({ id: "material", name: "Material" }), Object.freeze({ id: "fahrzeug", name: "Fahrzeug" }),
]);
export const problemName = (id) => (PROBLEME.find((p) => p.id === id) || { name: "" }).name;
export const uhr = (minute) => berlinTeile(minute).uhr;

/** Les Schichten à venir de la semaine lue : { id, name, wann, segment, plaetze, schonOffen }. `schonOffen` : minutes qui manquent déjà aujourd'hui. */
export function gewinnSchichten(b) {
  if (!b || !b.gelesen) return { grund: (b && b.verweigert) || "Wochenplan: nicht gelesen.", schichten: [] };
  let r; try { r = rechnen({ stand: b.stand, heute: b.heute, jetzt: b.ab }, [], { bis: b.bis }); } catch { r = null; }
  if (!r || !r.gelesen) return { grund: (r && r.grund) || "Wochenplan: nicht gelesen.", schichten: [] };
  const w = new Map(r.woche.map((x) => [x.schichtId, x])), schichten = [];
  for (const x of b.gezeigt) {
    const y = w.get(x.engagementId), dauer = x.segment.bis - x.segment.von;
    if (!y || !(y.minuten > 0) || dauer < 2 * STUNDE) continue;
    schichten.push({ id: x.engagementId, name: String(x.baustelle || "").trim(), wann: `${uhrText(x.segment.von).replace(/ Uhr$/, "")}–${uhr(x.segment.bis)} Uhr`, segment: { von: x.segment.von, bis: x.segment.bis }, plaetze: Math.round(y.minuten / dauer), schonOffen: y.minutenOffen });
  }
  schichten.sort((a, c) => a.segment.von - c.segment.von);
  return { grund: schichten.length ? null : "In dieser Woche liegt ab jetzt keine Schicht mehr.", schichten };
}

/** Le départ : la première moitié et les trois derniers quarts, en heures pleines (22–2 et 0–6 pour une nuit de 22 à 6). */
export function startLuecken(s) {
  const { von, bis } = s.segment, h = (t) => Math.max(1, Math.round(((bis - von) * t) / STUNDE)) * STUNDE;
  return [{ id: "a", problem: "unterkunft", von, bis: Math.min(bis, von + h(0.5)) }, { id: "b", problem: "material", von: Math.min(bis - STUNDE, von + h(0.25)), bis }];
}

/** Déplace le début ou la fin d'une heure ; reste dans la Schicht et garde au moins une heure. null : ce pas n'existe pas. */
export function schieben(s, l, ende, richtung) {
  const { von, bis } = s.segment;
  const v = ende === "von" ? Math.max(von, l.von + richtung * STUNDE) : l.von, z = ende === "bis" ? Math.min(bis, l.bis + richtung * STUNDE) : l.bis;
  return z - v < STUNDE || (v === l.von && z === l.bis) ? null : { ...l, von: v, bis: z };
}

/**
 * → { bedroht, gesamt, stuecke: [{ segment, luecken: [id] }], einzeln: [{ id, titel, gewinn }], beide, satz } (minutes de toutes les places)
 * `teilbar` : la relève en pleine Schicht est possible ; sinon l'équipe travaille toute la Schicht ou pas du tout.
 */
export function zweiLuecken(s, luecken, teilbar) {
  const posten = Array.from({ length: s.plaetze }, (_, i) => ({ id: `${s.id}|${i}`, engagementId: s.id, team: s.id, segment: s.segment, teilbar }));
  const signale = luecken.map((l) => ({ id: l.id, ursache: l.id, dienst: l.problem, team: s.id, segment: { von: l.von, bis: l.bis } }));
  const e = exposition(posten, signale), g = (ohne) => gewinn(posten, signale, { ohneSignale: ohne }).gewinn;
  const einzeln = luecken.map((l) => ({ id: l.id, titel: `Nur ${problemName(l.problem)} (${uhr(l.von)}–${uhr(l.bis)} Uhr) gelöst`, gewinn: g([l.id]) }));
  const beide = g(luecken.map((l) => l.id)), best = Math.max(...einzeln.map((x) => x.gewinn));
  const satz = teilbar
    ? best ? `Eine Lösung allein bringt höchstens ${stundenText(best)} zurück, denn wo beides fehlt, bleibt es zu.` : "Eine Lösung allein bringt keine Stunde zurück: Überall, wo das eine fehlt, fehlt auch das andere."
    : best ? `Eine Lösung allein bringt ${stundenText(best)} zurück.` : "Eine Lösung allein bringt keine Stunde zurück. Das Team kann erst los, wenn beides gelöst ist.";
  const erst = e.jePosten[posten[0].id];
  return { bedroht: e.direktMinuten, blockiert: teilbar ? e.direktMinuten : s.plaetze * (s.segment.bis - s.segment.von), gesamt: s.plaetze * (s.segment.bis - s.segment.von), stuecke: erst.stuecke.map((x) => ({ segment: x.segment, luecken: x.ursachen })), einzeln, beide, satz };
}
