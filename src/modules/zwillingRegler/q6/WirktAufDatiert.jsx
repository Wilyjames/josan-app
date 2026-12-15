// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 (clé hotfix:wirkung_datum_1215) — les mots de « wirkt auf » quand les séries sont
//  jointes par date (q6/wirkungDatum.js) : un LIEN statistique sur n semaines communes, jamais un effet. Ce que fait une
//  Stellschraube se vérifie à part (vorher/nachher) : le texte le dit, sans rien affirmer.
// ============================================================
import { tt } from "../../../i18n.js";
import { GLIEDER } from "../stundenKette.js";
import { MIN_WOCHEN } from "./wirkung.js";

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
const name = (nr) => tt(GLIEDER[nr - 1] ? GLIEDER[nr - 1].label : String(nr));
const wochen = (n) => `${n} ${tt(n === 1 ? "gemeinsame Woche" : "gemeinsame Wochen")}`;
const eigene = (n) => `${n} ${tt(n === 1 ? "Woche Verlauf" : "Wochen Verlauf")}`;
const KEIN_BEWEIS = "Ein Zusammenhang, keine Wirkung: ob die Stellschraube wirkt, zeigt nur der Vergleich vorher/nachher.";

/** La même chose en une phrase (le « grund » du héros de GliederPremium). */
export function wirkungSatzDatiert(w) {
  if (w.gemessen) {
    const mit = w.wirkt.slice(1);
    return `${tt("Hängt zusammen mit (gemessen)")}: ${mit.length ? mit.map((x) => `${name(x.nr)} (${wochen(x.n)})`).join(", ") : tt("kein Glied danach läuft messbar mit")}`;
  }
  return `${tt("Verknüpft laut Modell (angenommen, nicht gemessen)")}: ${w.wirkt.map((x) => name(x.nr)).join(" → ")} · ${tt(w.grund === "flach" ? "der Verlauf ist zu gleichmäßig" : "zu wenig Verlauf")}`;
}

/** `w` : le résultat de wirkungDatiert (datiert: true). */
export function WirktAufDatiert({ w }) {
  if (w.gemessen) {
    const mit = w.wirkt.slice(1);
    const zuWenig = (w.zuWenig || []).map((x) => `${name(x.nr)} (${wochen(x.n)})`);
    return (
      <small data-wirkung="gemessen" data-datiert="">
        {tt("Hängt zusammen mit (gemessen)")}: {mit.length
          ? mit.map((x) => `${name(x.nr)} (${tt("Gleichlauf")} ${NF.format(x.r)} · ${wochen(x.n)})`).join(", ")
          : tt("kein Glied danach läuft messbar mit")}
        {zuWenig.length ? ` · ${tt("zu wenig Verlauf")}: ${zuWenig.join(", ")}` : ""}
        {` · ${tt(KEIN_BEWEIS)}`}
      </small>
    );
  }
  return (
    <small data-wirkung="angenommen" data-datiert="">
      {tt("Verknüpft laut Modell (angenommen, nicht gemessen)")}: {w.wirkt.map((x) => name(x.nr)).join(" → ")} · {w.grund === "flach"
        ? tt("der Verlauf ist zu gleichmäßig, um einen Zusammenhang zu messen")
        : `${tt("zu wenig Verlauf")} (${w.nArt === "eigene" ? eigene(w.n || 0) : wochen(w.n || 0)}, ${tt("nötig")}: ${MIN_WOCHEN} ${tt("gemeinsame Wochen")})`}
    </small>
  );
}
