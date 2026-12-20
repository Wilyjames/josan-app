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
// REPRISE 15.12 (correction 4, R47) : une série constante sur les semaines communes n'est pas mesurée — elle est nommée.
const flachText = (w) => (w && Array.isArray(w.flach) && w.flach.length
  ? `${tt("nicht auswertbar, Verlauf gleichbleibend")}: ${w.flach.map((x) => `${name(x.nr)} (${wochen(x.n)})`).join(", ")}` : "");
// K-Q6 1219 (fix:v2_q6_korrelation_1219) : un lien NÉGATIF sur les semaines alignées est dit, jamais proposé. Seul un résultat
// q6-v2 porte `gegenlaeufig` : clé AUS, ce texte est vide et l'écran ne change pas.
const gegenText = (w) => (w && Array.isArray(w.gegenlaeufig) && w.gegenlaeufig.length
  ? `${tt("gegenläufig, kein Vorschlag")}: ${w.gegenlaeufig.map((x) => `${name(x.nr)} (r = ${NF.format(x.r)} · ${x.n} ${tt("von")} ${x.gesamt} ${tt("Wochen gemeinsam")})`).join(", ")} · ${tt("kleine Stichprobe")}` : "");

/** La même chose en une phrase (le « grund » du héros de GliederPremium). */
export function wirkungSatzDatiert(w) {
  if (w.gemessen) {
    const mit = w.wirkt.slice(1);
    return `${tt("Hängt zusammen mit (gemessen)")}: ${mit.length ? mit.map((x) => `${name(x.nr)} (${wochen(x.n)})`).join(", ") : tt("kein Glied danach läuft messbar mit")}${flachText(w) ? ` · ${flachText(w)}` : ""}${gegenText(w) ? ` · ${gegenText(w)}` : ""}`;
  }
  return `${tt("Verknüpft laut Modell (angenommen, nicht gemessen)")}: ${w.wirkt.map((x) => name(x.nr)).join(" → ")} · ${flachText(w) || tt(w.grund === "flach" ? "der Verlauf ist zu gleichmäßig" : "zu wenig Verlauf")}`;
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
        {flachText(w) ? ` · ${flachText(w)}` : ""}
        {gegenText(w) ? ` · ${gegenText(w)}` : null}
        {` · ${tt(KEIN_BEWEIS)}`}
      </small>
    );
  }
  return (
    <small data-wirkung="angenommen" data-datiert="">
      {tt("Verknüpft laut Modell (angenommen, nicht gemessen)")}: {w.wirkt.map((x) => name(x.nr)).join(" → ")} · {w.grund === "flach"
        ? (flachText(w) || tt("der Verlauf ist zu gleichmäßig, um einen Zusammenhang zu messen"))
        : `${tt("zu wenig Verlauf")} (${w.nArt === "eigene" ? eigene(w.n || 0) : wochen(w.n || 0)}, ${tt("nötig")}: ${MIN_WOCHEN} ${tt("gemeinsame Wochen")})`}
    </small>
  );
}

// ------------------------------------------------------------
//  Les taux de transmission (lernen.js#querwirkung, modellVoll.js#querWirkung) : des RAPPORTS HISTORIQUES, joints par
//  date — « bisher gingen +1 … hier mit +x … dort einher (n Wochen) », jamais un effet promis.
// ------------------------------------------------------------
export const QUER_WORTE = Object.freeze({
  f2bTitel: "Bisher zusammen mit den Gliedern danach",
  f2bAria: "Bisheriger Zusammenhang",
  premiumKopf: "Was auf dieses Glied eingestellt ist — und womit es bisher zusammenhing",
  premiumTitel: "Bisheriger Zusammenhang mit der Kette",
  premiumFuss: "aus den letzten 4 gemessenen Wochen — ein Zusammenhang, keine Zusage",
});
const NF2 = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** ReglerF2b : une ligne « +1 Std. hier » ↔ le maillon `j`, avec le taux `t` et ses `n` semaines communes. */
export function querStdSatz(j, t, n) {
  const n0 = Number.isFinite(Number(n)) ? Number(n) : 0;
  return `${tt("Bisher gingen +1 Std. hier mit")} +${NF2.format(t)} ${tt("Std. bei")} „${name(Number(j))}“ ${tt("einher")} (${wochen(n0)})`;
}

/** GliederPremium : la phrase des points, `signiert` étant le format signé de l'écran. */
export function querPktSatz(quer, signiert) {
  return `${tt("Bisher gingen +1 Pkt. hier mit")} ${(quer || []).map((q) => `${signiert(q.pkt, tt("Pkt."))} ${tt("auf")} „${tt(q.label)}“ (${wochen(Number(q.n) || 0)})`).join(" · ")} ${tt("einher")}`;
}
