// ============================================================
//  Z1 · F5b (13.12.2026) — DIAGNOSE à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règles : diagnoseZwilling.js. Aucune lecture : les contrôles, le journal, le canal et le serveur arrivent de l'écran.
// ============================================================
import { useMemo, useState } from "react";
import { modulVerhaltenAn } from "./schalter.js";
import { diagnoseBefund } from "./diagnoseZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export default function DiagnoseZwillingPanel({ pruefung, fehler, sync, serverSpeicher, an = undefined, jetzt = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [offen] = useState(() => Date.now());   // l'instant de l'ouverture : le rendu reste pur
  const daten = useMemo(() => (ein ? { pruefung, fehler, sync, serverSpeicher, jetzt: jetzt ?? offen } : null), [ein, pruefung, fehler, sync && sync.kanalStatus, serverSpeicher && serverSpeicher.status, jetzt, offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!daten) return null;
  return <ZwillingBefund an rechne={diagnoseBefund} daten={daten} ueber="Zwilling · Gesundheit" anker="zwilling.diagnose" />;
}
