// ============================================================
//  24.12.2026 — les Schichten couvertes par une absence accordée, posées sur les semaines que lit la chaîne de l'heure.
//  La règle est celle de deckung.js, inchangée. Une lecture tombée ou refusée : rien n'est posé (les semaines telles quelles).
// ============================================================
import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { platzVon } from "../../lib/abwesendGedeckt1224.js";
import { abwesenheitsPruefer } from "./deckung.js";

/** { antraege, freigaben } : les deux lectures de useAbwesenheitsPruefer.js, sans crochet. null = pas lu. */
export async function abwesendeLesen(sGet) {
  const still = async (k) => { try { return await sGet(k, null); } catch { return null; } };
  const [antraege, v] = await Promise.all([still("state:antraege"), still("state:verwaltung")]);
  if (!Array.isArray(antraege)) return null;
  const f = v && typeof v === "object" && v.urlaubFreigaben && typeof v.urlaubFreigaben === "object" ? Object.values(v.urlaubFreigaben) : [];
  return { antraege, freigaben: Object.fromEntries(f.filter((x) => x && x.antragId).map((x) => [x.antragId, x])) };
}

const tag10 = (x) => String(x == null ? "" : x).trim().slice(0, 10);
/** Les seuls Anträge qui touchent la semaine : les autres semaines ne sont pas dépliées. */
const inDerWoche = (antraege, monday) => {
  const a = dayDate(monday, 0), b = dayDate(monday, 6); if (!a || !b) return [];
  const von = isoDay(a), bis = isoDay(b);
  return antraege.filter((x) => x && tag10(x.von) && tag10(x.von) <= bis && tag10(x.bis || x.von) >= von);
};

/** Les semaines, chacune en copie avec ses places couvertes (`abwesendGedeckt`). Aucune place : la même semaine. */
export function wochenMitAbwesenden(weeks, gelesen) {
  if (!Array.isArray(weeks) || !gelesen || !Array.isArray(gelesen.antraege) || !gelesen.antraege.length) return weeks;
  return weeks.map((w) => {
    if (!w || !Array.isArray(w.blocks)) return w;
    let g = null;
    try {
      const antraege = inDerWoche(gelesen.antraege, w.monday); if (!antraege.length) return w;
      const abwesend = abwesenheitsPruefer({ antraege, freigaben: gelesen.freigaben, monday: w.monday });
      for (const e of weekEinsaetzeGemerkt(w)) if (abwesend(e)) (g ||= {})[platzVon(e)] = true;
    } catch { return w; }
    return g ? { ...w, abwesendGedeckt: g } : w;
  });
}
