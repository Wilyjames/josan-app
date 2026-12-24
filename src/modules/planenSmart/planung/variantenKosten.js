// A1 SMART (V5 §7.4.8, 24.12.2026) — « coût de la semaine » d'une variante : ce que les Schichten PROPOSÉES coûtent en plus, d'après le plan.
// Le même moteur que le bandeau « Lohn ≈ » (lib/lohnWocheSchaetzung.js) : l'estimation de la semaine AVEC la variante moins celle SANS elle.
// Qui le voit : le droit déjà en place pour ce bandeau (`sonder.plan_lohnschaetzung`), rien de neuf. Un Stundensatz qui manque se dit, il ne vaut jamais 0.
import { wochenLohnSchaetzung } from "../../../lib/lohnWocheSchaetzung.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { maByName, rateFor } from "../../../lib/lohn.js";
import { dayDate } from "../../../lib/dates.js";
import { clean, namensSchluessel } from "../../../lib/format.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";

export const siehtVariantenKosten = (drole = (verlaufAkteur() || {}).drole) => rechtOderStandard("sonder.plan_lohnschaetzung", drole || "", ["master", "chefin"]);

/** La semaine avec la variante posée : une copie, le plan ne bouge pas. */
export function wocheMit(week, vorschlag) {
  const w = { ...week, blocks: ((week && week.blocks) || []).map((b) => (b ? { ...b, pers: (b.pers || []).map((p) => (p ? { ...p, perDay: [...(p.perDay || [])] } : p)) } : b)) };
  for (const z of (vorschlag && vorschlag.zeilen) || []) {
    const b = z && z.vorschlag ? w.blocks[z.bi] : null;
    if (!b) continue;
    const zelle = b.pers[z.pi] && b.pers[z.pi].perDay ? b.pers[z.pi] : null;
    if (zelle) zelle.perDay[z.d] = { ...(zelle.perDay[z.d] || {}), funktion: clean((zelle.perDay[z.d] || {}).funktion) || z.funktion, gemeldet: z.vorschlag, abgerechnet: "", maId: "" };
    else b.pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (d === z.d ? { funktion: z.funktion, gemeldet: z.vorschlag, abgerechnet: "", maId: "" } : {})) });   // poste du Soll sans ligne dans le plan
  }
  return w;
}

/** → { euro, ohneSatz: [noms], ohneUhr } ; `null` : rien à chiffrer (pas de plan, pas de brouillon, Löhne pas lus). `euro` null : aucun des proposés n'a de Satz lisible. */
export function variantenKosten({ week = null, vorschlag = null, stammdaten = null } = {}) {
  if (!week || !week.monday || !vorschlag || !Array.isArray(vorschlag.zeilen) || !stammdaten || !stammdaten.loehne) return null;
  const z = vorschlag.zeilen.filter((x) => x && x.vorschlag);
  const datum = (x) => dayDate(week.monday, x.tag), ohne = new Map(); let mit = 0;
  for (const x of z) {
    const m = maByName(stammdaten, x.vorschlag);
    if (m && rateFor(stammdaten, m.id, x.funktion, dayDate(week.monday, x.d)) > 0) mit += 1; else ohne.set(namensSchluessel(x.vorschlag), x.vorschlag);
  }
  const lohn = (w) => wochenLohnSchaetzung(stammdaten, weekEinsaetze(w), datum, () => undefined);
  const euro = !z.length ? 0 : mit ? lohn(wocheMit(week, vorschlag)) - lohn(week) : null;
  return { euro: euro == null || !Number.isFinite(euro) ? null : Math.round(euro * 100) / 100, ohneSatz: [...ohne.values()] };
}
