// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — « Sicherheitsrisiko » : le panneau de la Geschäftsführung (modèle : UnfallAlarm).
//  Composant EXTERNE : teste les clés (autopilot:verwaltung_1214 + zwilling:autopilot_1214) et le profil destinataire,
//  rend null sinon ; INTERNE : lit la file unique déjà tenue par l'app (aucune lecture neuve, une relecture au montage).
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { zustandAbonnieren, zustandVersion, zustandStand, zustandAn } from "../../zwillingZustand/zustand.js";
import { zustandNeuLesen } from "../../zwillingZustand/laden.js";
import ZwillingBefund from "../../zwillingRegler/verhalten/ZwillingBefund.jsx";
import { autopilotVerwAn } from "./schalter.js";
import { sicherheitBefund, SICHERHEIT_EMPFAENGER } from "./sicherheit.js";

function SicherheitInnen({ heute }) {
  const v = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  useEffect(() => { if (zustandAn()) zustandNeuLesen(); }, []);
  const stand = zustandStand();
  const daten = useMemo(() => (stand && Array.isArray(stand.fakten) ? { fakten: stand.fakten, heute } : null), [stand, v, heute]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <ZwillingBefund an rechne={sicherheitBefund} daten={daten} ueber="Zwilling · Sicherheitsrisiko" anker="zwilling.sicherheit" bereit={!!daten} />;
}

export function SicherheitsAlarm({ drole = "", an = undefined, heute = undefined }) {
  const ein = an === undefined ? autopilotVerwAn() : !!an;
  if (!ein || !SICHERHEIT_EMPFAENGER.includes(String(drole || ""))) return null;
  return <SicherheitInnen heute={heute || heuteIso()} />;
}
