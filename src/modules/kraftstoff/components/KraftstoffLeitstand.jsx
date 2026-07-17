// ============================================================
//  KraftstoffLeitstand — écran du GESTIONNAIRE Kraftstoff (P3
//  étape 3, PLAN-V2 §4.3 profil Kraftstoff) : trois volets —
//  ① Anfragen (Freigabe vorschlag→freigegeben, notiz/grund Pflicht)
//  ② Transaktionen & Belege (relance, Prüfung OCR, saldi, chat)
//  ③ Bericht (Baustellen vs Besonderheiten, Tag/Woche/Monat/Jahr).
//  S'affiche EN PLUS du tableau Kraftstoff v1 (state:fuelwk intact).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { useLeitstand, useFahrzeuge } from "../hooks.js";
import LeitstandAnfragen from "./LeitstandAnfragen.jsx";
import LeitstandBelege from "./LeitstandBelege.jsx";
import LeitstandBericht from "./LeitstandBericht.jsx";

export default function KraftstoffLeitstand({ wer, toast }) {
  const lt = useLeitstand({ bearbeiter: wer || "Kraftstoff" });
  const { fahrzeuge } = useFahrzeuge();
  const [seg, setSeg] = useState("anfragen");

  const offen = lt.anfragen.filter((a) => a.status === "eingereicht").length;
  const zuPruefen = lt.anfragen.filter((a) => a.beleg && a.beleg.status === "eingereicht").length;
  const fehlt = lt.anfragen.filter((a) => a.beleg && a.beleg.status === "fehlt").length;

  return (
    <div className="kf-lt">
      <div className="seg2 wide no-print" role="tablist">
        <button className={seg === "anfragen" ? "on" : ""} role="tab" aria-selected={seg === "anfragen"}
          onClick={() => setSeg("anfragen")}>⛽ {tt("Anfragen")}{offen > 0 && <i className="seg-badge">{offen}</i>}</button>
        <button className={seg === "belege" ? "on" : ""} role="tab" aria-selected={seg === "belege"}
          onClick={() => setSeg("belege")}>🧾 {tt("Belege & Konten")}{(zuPruefen + fehlt) > 0 && <i className="seg-badge">{zuPruefen + fehlt}</i>}</button>
        <button className={seg === "bericht" ? "on" : ""} role="tab" aria-selected={seg === "bericht"}
          onClick={() => setSeg("bericht")}>Σ {tt("Bericht")}</button>
      </div>
      {seg === "anfragen" && <LeitstandAnfragen lt={lt} fahrzeuge={fahrzeuge} toast={toast} />}
      {seg === "belege" && <LeitstandBelege lt={lt} wer={wer} toast={toast} />}
      {seg === "bericht" && <LeitstandBericht lt={lt} />}
    </div>
  );
}
