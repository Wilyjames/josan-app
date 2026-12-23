// ============================================================
//  Z1 · F5b (13.12.2026) — GELD à l'écran : Controlling (statzuord, statkosten, rentab, defizit) et Personalakte ·
//  Kosten (kosten). Clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé, rien lu.
//  Règles : geldZwilling.js. Le panneau ne lit RIEN de neuf : il reçoit ce que l'écran hôte a déjà calculé
//  (la file de Zuordnung, les lignes de la Rentabilität, les positions de la Verwaltung, le plan).
// ============================================================
import { useMemo } from "react";
import { heuteIso, isoDay, dayDate } from "../../../lib/dates.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { periodenFenster } from "../../statistik/logic.js";
import { modulVerhaltenAn } from "./schalter.js";
import { zuordnungBefund, kostenBefund, wirtschaftBefund, defizitBefund, postenAusHerkunft, postenAusVerwaltung, mitSummeOhneTag, PROGNOSE_TAGE } from "./geldZwilling.js";
import { jahreslohnAn } from "./jahreslohn1223.js";   // fix:controlling_jahreslohn_1223 (AUS : les chiffres d'hier)
import ZwillingBefund from "./ZwillingBefund.jsx";

const STATISTIK = Object.freeze({
  statzuord: { rechne: zuordnungBefund, ueber: "Zwilling · Kosten-Zuordnung", anker: "zwilling.geld-zuordnung" },
  statkosten: { rechne: kostenBefund, ueber: "Zwilling · Kosten je Baustelle", anker: "zwilling.geld-kosten" },
  rentab: { rechne: wirtschaftBefund, ueber: "Zwilling · Wirtschaftlichkeit", anker: "zwilling.geld-wirtschaft" },
  defizit: { rechne: defizitBefund, ueber: "Zwilling · Defizite", anker: "zwilling.geld-defizit" },
});
export const GELD_STATISTIK_VIEWS = Object.freeze(Object.keys(STATISTIK));

const tagMinus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
/** Les Einsätze du plan sous la forme de la règle — le `geld.all` de l'écran, ou le plan brut. */
const ausGeld = (all) => (all || []).map((e) => ({ baustelle: e.baustelle, datum: e.date instanceof Date ? isoDay(e.date) : String(e.date || "").slice(0, 10), zaehlt: !(e.wirk && e.wirk.zaehlt === false) }));
const ausPlan = (weeks) => { try { return allEinsaetze({ weeks: weeks || [] }).map((e) => { const d = dayDate(e.monday, e.tag); return { baustelle: e.baustelle, datum: d ? isoDay(d) : "", zaehlt: !(e.wirk && e.wirk.zaehlt === false) }; }); } catch { return []; } };

/** Controlling : le panneau de la vue (statzuord, statkosten, rentab, defizit). `rentab` = le résultat de useRentabilitaet. */
export default function GeldZwillingPanel({ view, an = undefined, ...rest }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein || !STATISTIK[view]) return null;
  return <StatistikInnen view={view} {...rest} />;
}

function StatistikInnen({ view, rentab = null, zuordnung = null, periode = "jahr", anker = null, heute = undefined }) {
  const v = STATISTIK[view];
  const daten = useMemo(() => {
    const h = heute || heuteIso();
    if (view === "statzuord") return Array.isArray(zuordnung) ? { liste: zuordnung, heute: h } : null;
    const res = rentab && rentab.res;
    if (!res || !Array.isArray(res.zeilen)) return null;
    if (view === "defizit") return { zeilen: res.zeilen };
    const f = periodenFenster(periode, anker || new Date()) || { von: tagMinus(h, 365), bis: h };
    const einsaetze = ausGeld(rentab.geld && rentab.geld.all);
    if (view === "rentab") return { zeilen: jahreslohnAn() ? res.zeilen.map(mitSummeOhneTag) : res.zeilen, einsaetze, heute: h, von: f.von, bis: f.bis, ohneLohn: !!(rentab.lohnDatenFehlen && !rentab.ausAgregat) };
    return { posten: postenAusHerkunft(res.zeilen), einsaetze, heute: h, von: f.von, quelle: "direkt zugeordnete Kostenpositionen, ohne Lohn und Umlage" };
  }, [view, rentab, zuordnung, periode, anker, heute]);
  return <ZwillingBefund an rechne={v.rechne} daten={daten} ueber={v.ueber} anker={v.anker} bereit={!!daten} />;
}

/** Personalakte · Kosten : les positions de la Verwaltung qui nomment une Baustelle, contre le plan (`weeks`). */
export function VerwaltungKostenZwilling({ vw, weeks = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein) return null;
  return <VerwaltungInnen vw={vw} weeks={weeks} heute={heute} />;
}

function VerwaltungInnen({ vw, weeks, heute }) {
  const daten = useMemo(() => {
    if (!vw || !Array.isArray(vw.kostenPositionen) || !Array.isArray(weeks)) return null;
    const h = heute || heuteIso();
    return { posten: postenAusVerwaltung(vw.kostenPositionen), einsaetze: ausPlan(weeks), heute: h, von: tagMinus(h, 90), quelle: "Kostenpositionen der Personalakte mit Baustelle, letzte 90 Tage" };
  }, [vw, weeks, heute]);
  return <ZwillingBefund an rechne={kostenBefund} daten={daten} ueber="Zwilling · Kosten je Baustelle" anker="zwilling.geld-verwaltung-kosten" bereit={!!daten} />;
}
export { PROGNOSE_TAGE };
