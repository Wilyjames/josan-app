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

export default function FinanzenWirtschaft({ data, fin, fuelwk, rechnreg, ist, befund = null }) {
  const st = useStatistik();
  const ks = useLeitstand();
  const anker = useMemo(() => new Date(), []);
  const rentab = useRentabilitaet({ data, fin, fuelwk, rechnreg, ist, st, ksAnfragen: ks.anfragen, periode: "jahr", anker, sortBy: "gewinn", befund, ablegen: false });
  return <GeldZwillingPanel an view="rentab" rentab={st.laedt ? null : rentab} periode="jahr" anker={anker} />;
}
