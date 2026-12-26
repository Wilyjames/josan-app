// ============================================================
//  26.12.2026 (A6) — UN NACHTRAG ATTEND CHEZ LE CLIENT, ET PERSONNE NE LE DIT.
//  Le délai existait (`NACHFASSEN_TAGE`, 14 jours, réglable par projet ou au Regler), mais il ne se lisait que dans le
//  tableau d'UN projet ouvert. Clé business:nachtrag_wartet_1226 (AUS par défaut) : règle de file « nachtrag_wartet ».
//  Le même délai, la même date (`beantragtAmVon`) et le même mot que ce tableau ; aucun montant. PUR : `heute` est passé.
// ============================================================
import { modellParameter } from "./nachtragModell.js";
import { beantragtAmVon } from "./trackerStatus.js";
import { q1Portee } from "../zwillingRegler/leitstand/fristenWirken.js";

export const NACHTRAG_WARTET_SCHALTER = "business:nachtrag_wartet_1226";
const txt = (x) => String(x ?? "").replace(/\s+/g, " ").trim(), TAG = 86400000;
const tagVon = (x) => { const t = txt(x).slice(0, 10), n = /^\d{4}-\d\d-\d\d$/.test(t) ? Date.parse(`${t}T00:00:00Z`) : NaN; return Number.isFinite(n) ? n : null; };
const lebt = (p) => p && p.id && !p.geloescht && !p.archiviert;

/** [{ id, name, frist, tage, grund, stand, projektId }], le plus ancien d'abord. Sans date d'envoi lisible : rien n'est inventé, il n'y est pas. */
export function nachtragWartetListe(projekte, nachtraege, heute) {
  const h = tagVon(heute); if (h === null || !Array.isArray(projekte) || !Array.isArray(nachtraege)) return [];
  const von = new Map(projekte.filter(lebt).map((p) => [p.id, p])), out = [];
  for (const n of nachtraege) {
    const p = n && n.id && !n.geloescht && n.status === "eingereicht" ? von.get(n.projektId) : null, seit = p ? tagVon(beantragtAmVon(n)) : null; if (seit === null) continue;
    const grenze = modellParameter({ nachfassenTage: (p.tracker || {}).nachfassenTage, fristPortee: q1Portee({ projekt: [p.id, p.titel] }) }).nachfassenTage, tage = Math.round((h - seit) / TAG); if (!(tage > grenze)) continue;
    out.push({ id: txt(n.id), name: [txt(p.titel || p.name || p.kunde), [txt(n.nr), txt(n.betreff)].filter(Boolean).join(" ")].filter(Boolean).join(" · "), baustelle: "",
      frist: new Date(seit + grenze * TAG).toISOString().slice(0, 10), tage, grund: `Seit ${tage} Tagen beim Kunden, noch keine Antwort`, stand: "offen", projektId: txt(p.id) });
  }
  return out.sort((a, b) => b.tage - a.tage || a.id.localeCompare(b.id));
}
