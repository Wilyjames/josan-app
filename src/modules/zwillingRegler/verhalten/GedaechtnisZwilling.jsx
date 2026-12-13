// ============================================================
//  Z1 · F5b (13.12.2026) — VERLAUF et SPEICHER à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien
//  calculé). Règles : gedaechtnisZwilling.js. Aucune lecture : les entrées et lnState arrivent de l'écran.
//  Verlauf : « nachspielen » pose le texte de l'objet dans la recherche de l'écran (setQ) — un filtre, aucune écriture.
// ============================================================
import { useMemo } from "react";
import { modulVerhaltenAn } from "./schalter.js";
import { verlaufBefund, speicherBefund } from "./gedaechtnisZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export function VerlaufZwillingPanel({ eintraege, nachspielen = null, an = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && Array.isArray(eintraege) ? { eintraege, nachspielen } : null), [ein, eintraege, nachspielen]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={verlaufBefund} daten={daten} ueber="Zwilling · Gedächtnis" anker="zwilling.verlauf" />;
}

export function SpeicherZwillingPanel({ lnState, an = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && lnState && typeof lnState === "object" ? { lnState } : null), [ein, lnState]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={speicherBefund} daten={daten} ueber="Zwilling · Belege vor der Freigabe" anker="zwilling.speicher" />;
}
