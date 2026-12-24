// ============================================================
//  DAS LEITWERK IM VORAUS (Z1, 24.12.2026) — dieselben Lesungen wie seine Übersicht (TagesberichteTeam.jsx, TeamCockpit.jsx, OffenePunkte.jsx, digzwBefund.js),
//  durch dieselben Hooks in denselben Speicher (react-query). Zeichnet nichts. Beim Öffnen stehen die Zahlen da, und die Seite liest selbst neu.
// ============================================================
import { createElement, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { queryClient } from "../../../data/queryClient.js";
import { heuteIso, berlinTagPlus } from "../../../lib/dates.js";
import { TB_SCHLUESSEL, useTeam, useStamm, usePunkteOffen } from "../../tagesbericht/hooks.js";
import { useCockpitBefund } from "../../tagesbericht/digzwBefund.js";
import { tagesberichtDesignAn, tagesberichtDialogAn } from "../../tagesbericht/schalter.js";
import { HALTBAR_MS } from "./gemerkt.js";

const ja = (f) => { try { return f() === true; } catch { return false; } };
/** Der Monat der Übersicht und, unter „design“, die Matrix ab dem 1. Januar. */
export function zeitraum(heute, design) {
  const von = heute.slice(0, 7) + "-01", bis = berlinTagPlus(berlinTagPlus(von, 31).slice(0, 7) + "-01", -1);
  return { von, bis, jahr: design ? heute.slice(0, 4) + "-01-01" : von };
}
function Lesen({ heute, gefragt }) {
  const design = ja(tagesberichtDesignAn), z = zeitraum(heute, design), tag = design ? heute : null;
  useTeam(z.von, z.bis); useTeam(z.jahr, z.bis); useTeam(tag, tag); useStamm(); usePunkteOffen({ an: ja(tagesberichtDialogAn) }); useCockpitBefund(heute);
  useEffect(() => { gefragt(); }, [gefragt]);   // zuletzt: die Hooks darüber haben ihre Fragen da schon gestellt
  return null;
}
/** Liest einmal und räumt sich weg, sobald alles beantwortet ist (oder nach maxMs). */
export async function leitwerkLesen({ heute = heuteIso(), client = queryClient, maxMs = 30000, schrittMs = 100 } = {}) {
  client.setQueryDefaults(TB_SCHLUESSEL, { gcTime: HALTBAR_MS });
  const w = createRoot(document.createElement("div")), ende = Date.now() + maxMs; let da = false; const gefragt = () => { da = true; }; w.render(createElement(Lesen, { heute, gefragt }));
  // zuerst: hat React überhaupt schon gefragt? Ein Eintrag im Speicher genügt nicht, er entsteht schon beim Zeichnen, vor der Frage. Dann: ist alles beantwortet?
  try { do { await new Promise((ok) => setTimeout(ok, schrittMs)); } while ((!da || client.isFetching({ queryKey: TB_SCHLUESSEL }) > 0) && Date.now() < ende); } finally { w.unmount(); }
  return true;
}
