// ============================================================
//  Z1 · F5b (13.12.2026) — FUHRPARK · Eingänge (fzpostfach), Fahrten (fzfahrten), Kosten (fzkosten) à l'écran.
//  Clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé, rien lu. Règles : fuhrparkGeldZwilling.js.
//  Lectures : `fp` (useFuhrpark, déjà lu par l'écran), le plan (`data`), et pour les Fahrten seulement la liste du
//  Leitstand (useLeitstand — la MÊME requête que l'écran « Fahrten je Fahrzeug », partagée en cache).
// ============================================================
import { useMemo } from "react";
import { heuteIso, isoDay, dayDate } from "../../../lib/dates.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { useLeitstand } from "../../kraftstoff/hooks.js"; import { FUELREQ_KEY } from "../../kraftstoff/repository.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
import { planFahrten, fzKostenBefund, fzFahrtenBefund, fzPostfachBefund } from "./fuhrparkGeldZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export const FUHRPARK_GELD_VIEWS = Object.freeze(["fzpostfach", "fzfahrten", "fzkosten"]);

const planAus = (data) => {
  if (!data || !Array.isArray(data.weeks)) return null;
  try {
    return allEinsaetze(data).map((e) => { const d = dayDate(e.monday, e.tag); return { id: e.id, name: e.name, maId: e.maId || "", datum: d ? isoDay(d) : "", baustelle: e.baustelle, auto: !!e.auto, zaehlt: !(e.wirk && e.wirk.zaehlt === false) }; });
  } catch { return null; }
};

function usePlan(fp, data, mitarbeiter) {
  return useMemo(() => {
    const einsaetze = planAus(data);
    if (!einsaetze || !fp) return null;
    return planFahrten({ fahrzeuge: fp.fahrzeuge || [], mitarbeiter: mitarbeiter || [], einsaetze, zuordnungen: fp.zuordnungen || [] });
  }, [fp, data, mitarbeiter]);
}

/** Appelé par FuhrparkZwillingPanel, clé déjà testée (allumée). */
export default function FuhrparkGeldPanel({ view, fp, data, mitarbeiter, heute = undefined }) {
  if (view === "fzkosten") return <Kosten fp={fp} data={data} mitarbeiter={mitarbeiter} heute={heute} />;
  if (view === "fzpostfach") return <Postfach fp={fp} data={data} mitarbeiter={mitarbeiter} heute={heute} />;
  if (view === "fzfahrten") return <Fahrten fp={fp} data={data} mitarbeiter={mitarbeiter} heute={heute} />;
  return null;
}

function Kosten({ fp, data, mitarbeiter, heute }) {
  const plan = usePlan(fp, data, mitarbeiter), lt = useLeitstand({ enabled: true }), weg = !!useLeseFehler(FUELREQ_KEY) && !(lt.anfragen || []).length;
  const daten = useMemo(() => (plan && fp && Array.isArray(fp.kfzKosten)
    ? { fahrzeuge: fp.fahrzeuge || [], kfzKosten: fp.kfzKosten, ereignisse: fp.ereignisse || [], anfragen: lt.gelesen && !weg ? lt.anfragen : null, kraftstoffWeg: weg, plan, heute: heute || heuteIso() } : null), [plan, fp, lt, heute, weg]);
  return <ZwillingBefund an rechne={fzKostenBefund} daten={daten} ueber="Zwilling · Kosten je Fahrzeug" anker="zwilling.fz-kosten" bereit={!!daten} />;
}

function Postfach({ fp, data, mitarbeiter, heute }) {
  const plan = usePlan(fp, data, mitarbeiter);
  const daten = useMemo(() => (plan && fp && Array.isArray(fp.dokumente)
    ? { fahrzeuge: fp.fahrzeuge || [], dokumente: fp.dokumente, kfzKosten: fp.kfzKosten || [], ereignisse: fp.ereignisse || [], plan, heute: heute || heuteIso() } : null), [plan, fp, heute]);
  return <ZwillingBefund an rechne={fzPostfachBefund} daten={daten} ueber="Zwilling · Fahrzeugpostfach" anker="zwilling.fz-postfach" bereit={!!daten} />;
}

function Fahrten({ fp, data, mitarbeiter, heute }) {
  const plan = usePlan(fp, data, mitarbeiter);
  const lt = useLeitstand({ enabled: true });
  const daten = useMemo(() => (plan && fp && lt && !lt.laedt && Array.isArray(lt.anfragen)
    ? { fahrzeuge: fp.fahrzeuge || [], plan, anfragen: lt.anfragen, heute: heute || heuteIso() } : null), [plan, fp, lt, heute]);
  return <ZwillingBefund an rechne={fzFahrtenBefund} daten={daten} ueber="Zwilling · Fahrten gegen den Plan" anker="zwilling.fz-fahrten" bereit={!!daten} />;
}
