// ============================================================
//  CONCEPT MANQUE n°312 (14.12.2026) — la puce « ohne Unterkunft » de la ligne « Plan senden ».
//  Clé concept:plan_unterkunft_1214 : AUS → `null` AVANT tout hook (aucune lecture, aucun observer, rien dans le DOM).
//  AN → les deux lectures du module Unterkunft, sous ses clés de cache (UnterkunftBereich, UnterkunftWaechter) : aucune
//  requête de plus quand le module est ouvert. Un avertissement : la puce n'arrête rien, le bouton reste actif.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { unterkunftRepository, unterkunftRegelnRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { REGELN_STANDARD } from "../../unterkunft/logic.js";
import { baustellenPersonal } from "../../../lib/einsatzbereich.js";
import { planUnterkunftAn, ohneUnterkunft, ohneUnterkunftTitel } from "../planUnterkunft1214.js";

export default function PlanUnterkunftHinweis(props) {
  if (!planUnterkunftAn()) return null;
  return <PlanUnterkunftInnen {...props} />;
}

function PlanUnterkunftInnen({ data = null, week = null }) {
  const qU = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const qR = useQuery({ queryKey: ["unterkunft", "regeln"], queryFn: () => unterkunftRegelnRepository.lesen() });
  const stamm = (data && data.stammdaten) || null;
  const unterkuenfte = qU.isSuccess ? qU.data || [] : null;
  const regeln = qR.data || REGELN_STANDARD;
  const liste = useMemo(() => (unterkuenfte === null ? null : ohneUnterkunft({ week, unterkuenfte,
    mitarbeiter: baustellenPersonal((stamm && stamm.mitarbeiter) || []), baustellenAdr: (stamm && stamm.baustellenAdr) || {}, regeln })),
  [week, unterkuenfte, stamm, regeln]);
  if (qU.isError) return (
    <span className="wchip slate" data-testid="plan-senden-unterkunft" data-stand="fehler"
      title={tt("Die Unterkünfte konnten nicht gelesen werden — Senden ist trotzdem möglich.")}>? {tt("Unterkunft nicht geprüft")}</span>);
  if (!liste || !liste.length) return null;
  return (
    <span className="wchip amber" data-testid="plan-senden-unterkunft" data-stand="offen" role="note"
      title={ohneUnterkunftTitel(liste)}>⚠ {liste.length} {liste.length === 1 ? tt("Person weit weg eingeplant ohne Unterkunft") : tt("Personen weit weg eingeplant ohne Unterkunft")} — {tt("Senden ist trotzdem möglich")}</span>);
}
