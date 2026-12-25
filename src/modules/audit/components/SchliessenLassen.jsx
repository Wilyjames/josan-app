// 25.12.2026 · JUMEAU-2 — « Dossier schließen » für ein Profil, das nicht schließen darf (das Recht bleibt, wie es ist). Clé zwilling:loest_alles_1224 ; aus : der graue Knopf wie gestern.
//  Fehlt noch ein Schritt : kein toter Knopf. Ist alles geprüft : ein Druck gibt den Fall der Geschäftsführung, mit « Rückgängig » (GetanBand.jsx).
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { nkFehlendeSchritte } from "../../../lib/audit/nichtkonformitaeten.js";
import { loestAllesAn } from "../../zwillingFolgen/schalter.js";

export default function SchliessenLassen({ n, darf, children, gehen = null }) {
  const [gefragt, setGefragt] = useState(false);
  if (darf || !loestAllesAn()) return children;
  if (!(n.wirksamkeit && n.wirksamkeit.wirksam === true) || nkFehlendeSchritte(n).some((s) => s !== "abschluss")) return null;
  const los = async () => {
    setGefragt(true);
    try {
      const r = await (gehen || (await import("../../zwillingFolgen/haus1225.js")).wegGehen)([{ ursache: "abweichung", loesung: "weiter-leitung-abweichung", dinge: [{ id: `abweichung:${n.id}`, name: `${n.titel || "Abweichung"}, alles geprüft` }] }]);
      if (!r || !r.erg || !r.erg.length) setGefragt(false);
    } catch (e) { console.warn("[qm] Geschäftsführung nicht gefragt", e); setGefragt(false); }
  };
  return <button type="button" className="nk-btn nk-btn-stark" data-anker="nk.geste.schliessen-lassen" disabled={gefragt} title={gefragt ? tt("Die Geschäftsführung ist gefragt.") : ""} onClick={los}>{tt("Geschäftsführung schließen lassen")}</button>;
}
