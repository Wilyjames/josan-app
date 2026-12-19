// ============================================================
//  Z1 · Q6 ligne 209 (13.12.2026) — « wirkt auf » d'une Stellschraube : mesuré sur le Verlauf (avec la force du lien), ou
//  « angenommen » (la liste écrite, dite comme telle, avec la raison). Clé zwilling:q6_konzept_1213 (l'appelant décide).
// ============================================================
import { tt } from "../../../i18n.js";
import { GLIEDER } from "../stundenKette.js"; import { wirkungDatumAn } from "./wirkungDatum.js"; import { q6KorrelationAn } from "./q6Korrelation.js"; import { WirktAufDatiert } from "./WirktAufDatiert.jsx";

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

/** Q6 l.209 : « wirkt auf », mesuré (avec la force du lien) ou « angenommen » (la liste écrite, dit comme telle). */
export function WirktAuf({ w }) {
  const n = (x) => tt(GLIEDER[x.nr - 1] ? GLIEDER[x.nr - 1].label : String(x.nr));
  if (wirkungDatumAn() || q6KorrelationAn()) return <WirktAufDatiert w={w} />; return w.gemessen
    ? <small data-wirkung="gemessen">{tt("wirkt auf (gemessen)")} {w.wirkt.map((x) => (x.r != null ? `${n(x)} (${tt("Gleichlauf")} ${NF.format(x.r)})` : n(x))).join(" → ")}{w.wirkt.length === 1 ? ` · ${tt("kein Glied danach läuft messbar mit")}` : ""}</small>
    : <small data-wirkung="angenommen">{tt("wirkt auf (angenommen)")} {w.wirkt.map(n).join(" → ")} · {tt(w.grund === "flach" ? "der Verlauf ist zu gleichmäßig, um es zu messen" : "noch keine 4 Wochen Verlauf zum Messen")}</small>;
}

