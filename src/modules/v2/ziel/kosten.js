// ============================================================
//  V2 · ZIEL · kosten.js (T-B, 16.12.2026) — COÛTS CONNUS, MARGINAUX, MANDAT ET REPLI (concept 6.4, 9.3, 9.5, 9.6).
//  · Un montant n'existe que si la ressource porte `kosten.betrag` avec une `quelle` (table.colonne de l'app, ou
//    « Testdaten » pour l'exercice fictif). Sinon : « nicht gemessen ». Jamais un faux 0, jamais un montant inventé.
//  · Un total partiel est marqué partiel (`vollstaendig:false`) ; le coût marginal n'est calculé que si les deux
//    totaux sont complets.
//  · Chaque ressource n'est payée qu'une fois par variante, même si elle sert plusieurs slots.
//  PUR : un seul import, le formateur commun (n°91, fix:n91_euro_texte_1220).
// ============================================================
import { euroSatz } from "../../../lib/format.js";

export const NICHT_GEMESSEN = "nicht gemessen";

const r2 = (n) => Math.round(n * 100) / 100;

/** « 465 € », « 12,50 € », « nicht gemessen ». */
export function euroText(n) {
  if (n == null || !Number.isFinite(n)) return NICHT_GEMESSEN;
  const s = Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",");
  return euroSatz(n, s);
}

/** Le coût d'un ensemble de ressources utilisées. */
export function kostenVon(ids, ressourcenNachId) {
  const posten = [], fehlt = [];
  let bekannt = 0;
  for (const id of [...new Set(ids)].sort()) {
    const r = ressourcenNachId.get(id);
    const k = r && r.eigenschaften && r.eigenschaften.kosten;
    if (!k) continue;                                     // pas de coût supplémentaire modélisé (ressource interne)
    if (typeof k.betrag === "number" && Number.isFinite(k.betrag)) { bekannt += k.betrag; posten.push({ id, betrag: k.betrag, quelle: k.quelle || "unbekannt" }); }
    else fehlt.push({ id, quelle: k.quelle || null });
  }
  const vollstaendig = fehlt.length === 0;
  return Object.freeze({
    summe: vollstaendig ? r2(bekannt) : null,
    bekannt: r2(bekannt), vollstaendig, posten, fehlt,
    text: !posten.length && !fehlt.length ? "keine modellierten Mehrkosten"
      : vollstaendig ? euroText(r2(bekannt)) : `${euroText(r2(bekannt))} bekannt · ${fehlt.length} Betrag ${NICHT_GEMESSEN}`,
  });
}

/** Différence entre deux variantes sur le même périmètre ; null si l'un des totaux est partiel. */
export function mehrkosten(variante, referenz) {
  if (!variante || !referenz || variante.summe == null || referenz.summe == null) return { betrag: null, text: NICHT_GEMESSEN };
  const d = r2(variante.summe - referenz.summe);
  return { betrag: d, text: `${d >= 0 ? "+" : "−"}${euroText(Math.abs(d))}` };
}

/** Contrôle du mandat : plafond de coût approuvé. */
export function mandatPruefen(kosten, obergrenze) {
  if (obergrenze == null) return { geprueft: false, text: "Keine Kostengrenze vorgegeben." };
  if (kosten.summe == null) return { geprueft: false, text: `Kostengrenze ${euroText(obergrenze)}: Summe ${NICHT_GEMESSEN}, Freigabe prüfen.` };
  const ueber = r2(kosten.summe - obergrenze);
  return ueber > 0
    ? { geprueft: true, ueberschritten: true, um: ueber, text: `Mandat um ${euroText(ueber)} überschritten (Grenze ${euroText(obergrenze)}). Neue Freigabe nötig, bevor du weitermachst.` }
    : { geprueft: true, ueberschritten: false, um: 0, text: `Innerhalb der Grenze von ${euroText(obergrenze)}.` };
}

/**
 * Coût du repli et coût évitable à l'instant d'une nouvelle décision (9.6, R60).
 * @param o.weiter     total révisé de la variante poursuivie (nombre)
 * @param o.ursprung   total de la variante initialement décidée (nombre, optionnel)
 * @param o.referenz   total de la référence « engagements actuels » (nombre)
 * @param o.gebunden   [{ id, betrag, storno: "frei"|"voll"|"unbekannt" }] dépenses déjà engagées
 * @returns szenarien : une ligne par hypothèse d'annulation encore ouverte (frei / voll), ou la seule connue.
 */
export function rueckzug({ weiter, ursprung = null, referenz, gebunden = [] } = {}) {
  if (![weiter, referenz].every((n) => typeof n === "number")) return { szenarien: [], text: NICHT_GEMESSEN };
  const offen = gebunden.filter((g) => g.storno === "unbekannt");
  const fest = gebunden.filter((g) => g.storno === "voll").reduce((s, g) => s + (g.betrag || 0), 0);
  const varianten = offen.length ? [["frei", 0], ["voll", offen.reduce((s, g) => s + (g.betrag || 0), 0)]] : [[gebunden.some((g) => g.storno === "voll") ? "voll" : "frei", 0]];
  const szenarien = varianten.map(([art, extra]) => {
    const rz = r2(referenz + fest + extra);
    return {
      storno: art,
      rueckzug: rz,
      weiterKostetMehr: r2(weiter - rz),
      text: `Rückzug jetzt: ${euroText(rz)}. Weitermachen kostet ab jetzt ${euroText(r2(weiter - rz))} mehr.`,
    };
  });
  return {
    szenarien,
    gegenReferenz: r2(weiter - referenz),
    gegenUrsprung: ursprung == null ? null : r2(weiter - ursprung),
    stornoOffen: offen.map((g) => g.id),
    text: offen.length ? `Stornokosten ${NICHT_GEMESSEN}: ${offen.map((g) => g.id).join(", ")}. Beide Fälle werden gezeigt.` : "Stornobedingungen bekannt.",
  };
}
