// ============================================================
//  V2 · ANSICHT · exposition/zweiProbleme1222.js (C2-KONZEPT-RESTE P10, 22.12.2026) — DEUX PROBLÈMES SUR UNE SCHICHT, à la minute (6.7, R45).
//  Le calcul est celui de dossier/segmente.js (`exposition`, `gewinn`), inchangé : une heure où deux choses manquent compte une fois ;
//  poste fractionnable → les minutes rendues, équipe indivisible → tout ou rien. Lu seulement par le Planspiel
//  (host/stundenGewinn1222.js, clé planspiel:stunden_gewinn_1222, chargé à la demande) : clé AUS, rien ne charge ce fichier. PUR.
// ============================================================
import { exposition, gewinn } from "../../dossier/segmente.js";

/** s = { id, segment, plaetze } ; luecken = [{ id, von, bis }] → minutes de toutes les places : { gesamt, bedroht, blockiert, stuecke, einzeln: { [id]: minutes }, beide } */
export function zweiProbleme(s, luecken, teilbar) {
  const posten = Array.from({ length: s.plaetze }, (_, i) => ({ id: `${s.id}|${i}`, engagementId: s.id, team: s.id, segment: s.segment, teilbar }));
  const signale = luecken.map((l) => ({ id: l.id, ursache: l.id, team: s.id, segment: { von: l.von, bis: l.bis } }));
  const e = exposition(posten, signale), gesamt = s.plaetze * (s.segment.bis - s.segment.von), g = (ohneSignale) => gewinn(posten, signale, { ohneSignale }).gewinn;
  return { gesamt, bedroht: e.direktMinuten, blockiert: teilbar || !e.direktMinuten ? e.direktMinuten : gesamt, stuecke: e.jePosten[posten[0].id].stuecke.map((x) => ({ segment: x.segment, luecken: x.ursachen })),
    einzeln: Object.fromEntries(luecken.map((l) => [l.id, g([l.id])])), beide: g(luecken.map((l) => l.id)) };
}
