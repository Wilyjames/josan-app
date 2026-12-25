// ============================================================
//  Z1 · F5b M11 (13.12.2026) — « Kosten & Erlöse » (finanzen) : la Wirtschaftlichkeit je Baustelle, gemessen und
//  vorhergesagt — la règle `wirtschaftBefund` (geldZwilling.js) par le panneau de la Statistik (GeldZwilling.jsx),
//  rien recopié. Chargé à la demande (faul, AppZwilling.jsx) : la Statistik reste un écran paresseux, et ce
//  fichier n'est importé que clé allumée, pour un profil qui voit Gewinn et Marge.
//  Lectures : les hooks existants de la Statistik (useStatistik, useLeitstand, useRentabilitaet, `ablegen: false` :
//  aucun dépôt). Aucun montant de paie isolé : la colonne Lohn n'est ni lue seule ni montrée.
// ============================================================
import { useMemo } from "react";
import { useStatistik } from "../../statistik/hooks.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { useRentabilitaet } from "../../statistik/components/StatistikBereich.jsx";
import GeldZwillingPanel from "./GeldZwilling.jsx";
import ZvhPlatz from "./ZvhPlatz.jsx";

export default function FinanzenWirtschaft({ data, fin, fuelwk, rechnreg, ist, befund = null, drole = null, goto = null, zeit = null }) {
  const st = useStatistik();
  const ks = useLeitstand();
  // 25.12.2026 (Chef : « changer les dates pour voir les changements ») : la carte écrivait « im gewählten Zeitraum » et mesurait toujours l'année ; elle suit la semaine ou le mois choisi
  const periode = (zeit && zeit.periode) || "jahr", tag = (zeit && zeit.anker) || "", anker = useMemo(() => (tag ? new Date(`${tag}T12:00:00`) : new Date()), [tag]);
  const rentab = useRentabilitaet({ data, fin, fuelwk, rechnreg, ist, st, ksAnfragen: ks.anfragen, periode, anker, sortBy: "gewinn", befund, ablegen: false });
  // CSS-BUERO (23.12) : la carte arrive 1,5 s après l'écran et le poussait ; sa place est gardée pendant la lecture
  return <ZvhPlatz name="finanzen" hoehe={616}><GeldZwillingPanel an view="rentab" rentab={st.laedt ? null : rentab} periode={periode} anker={anker} drole={drole} goto={goto} weeks={data && data.weeks} alleKosten={st.alleKosten} /></ZvhPlatz>;
}
