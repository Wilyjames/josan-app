// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — ZIELE à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règle : zieleZwilling.js. Aucune lecture : les Ziele et les Aufgaben arrivent de l'écran (`ko` de useKoordination).
// ============================================================
import { useMemo, useState } from "react";
import { modulVerhaltenAn } from "./schalter.js";
import { zieleIstBefund } from "./zieleZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export default function ZieleZwillingPanel({ ko, an = undefined, jetzt = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [offen] = useState(() => Date.now());   // l'instant de l'ouverture : le rendu reste pur
  const daten = useMemo(() => (ein && ko ? { ziele: ko.ziele, todos: ko.todos, gelesen: ko.gelesen !== false, jetzt: new Date(jetzt ?? offen) } : null), [ein, ko && ko.ziele, ko && ko.todos, ko && ko.gelesen, jetzt, offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!daten) return null;
  return <ZwillingBefund an rechne={zieleIstBefund} daten={daten} ueber="Zwilling · Ziele mit Ist" anker="zwilling.ziele" />;
}
