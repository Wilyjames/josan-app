// A4 · 23.12.2026 — deux lectures sur les Tankbelege, pures.
import { berlinTag } from "../../lib/dates.js";
import { belegFehlt, belegFehltSeit, datumDe } from "./logic.js";

/** ressourcen:info_1223 : la même règle que la bande rouge (belegFehlt), avec le montant et le jour. */
export const fehlendeBelege = (anfragen) => (anfragen || []).filter((a) => belegFehlt(a)).map((a) => {
  const t = belegFehltSeit(a), e = a.transaktion && a.transaktion.betrag != null ? a.transaktion.betrag : a.betragFreigegeben;
  return { name: a.name || a.maName || "Person", seit: t ? berlinTag(t) : "", eur: e == null ? null : +e };
});

/** Un chiffre dit sur quelle période il est compté : premier et dernier Tankbeleg. */
export function zeitraumText(strecken) {
  const t = (strecken || []).flatMap((x) => [x.datumVon, x.datum]).filter((d) => d && !isNaN(new Date(d))).sort((a, b) => new Date(a) - new Date(b));
  return t.length ? ` · ${datumDe(berlinTag(new Date(t[0])))} – ${datumDe(berlinTag(new Date(t[t.length - 1])))}` : "";
}
