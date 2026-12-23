// Z5 · 23.12.2026 — le menu dit « Verwaltung & System 4 » (Kunden sans LNW-Typ) ; Stammdaten s'ouvrait sans dire où.
// Même règle que la pastille du menu (App.jsx, kundenOffen) : les noms distincts dont la décision n'est pas réglée ou sans Typ.
import { kundeEntscheidung, kundenStammVon } from "../../lib/kunden.js";
export function kundenOhneTyp(sd) {
  if (!sd) return [];
  const namen = [...new Set([...(sd.kunden || []), ...(kundenStammVon(sd) || []).map((k) => k && k.name)]
    .map((n) => String(n == null ? "" : n).trim()).filter(Boolean))];
  return namen.filter((n) => { const e = kundeEntscheidung(sd, n), k = e.geregelt ? e.kunde : null; return !k || !k.lnwTyp; });
}
