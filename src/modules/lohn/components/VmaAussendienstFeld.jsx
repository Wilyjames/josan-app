// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑦ — DER VMA-SATZ AUSSENDIENST, EINSTELLBAR (Lohn › Konditionen › Absenzen & Lohn).
//  Proprietaire (QCM, 09.11.2026) : « VMA Außendienst : 8 € (pas 25), et RÉGLABLE DANS L'APP ». Schreibt
//  `sd.vmaAussendienstEur` (leer = Standard VMA_AUSSENDIENST_EUR) ; gilt für Tage ab dem 01.12.2026 mit Code 999,
//  oder Büro-Tag, als Außendienst markiert (Knopf im Nachweis). Neben den AZK-Schaltern montiert — eigene Datei : LohnBereich.jsx wird zitiert.
// ============================================================
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { tt } from "../../../i18n.js"; import { geprueftSchreiben } from "../stammdatenRueckleser.js";
import { VMA_AUSSENDIENST_EUR, vmaAussendienstEur, vmaAussendienstEurSetzen } from "../../../lib/lnOptimierung.js";

const de = (n) => String(n).replace(".", ",");
export default function VmaAussendienstFeld({ sd, setStammdaten, journal = null, toast = null }) {
  const satz = vmaAussendienstEur(sd);
  const roh = sd && sd.vmaAussendienstEur != null && sd.vmaAussendienstEur !== "" ? de(sd.vmaAussendienstEur) : "";
  return (
    <div data-testid="lohn-vma-aussendienst-block" style={{ marginTop: 12 }}>
      <b>{tt("VMA Außendienst (Code 999)")}</b>
      <div className="st-form" style={{ marginTop: 8 }}>
        <label>{tt("Satz je Außendienst-Tag (€)")}
          <GeduldigesFeld className="inp" inputMode="decimal" data-testid="lohn-vma-aussendienst-eur"
            value={roh} placeholder={de(VMA_AUSSENDIENST_EUR)}
            pruefen={(v) => (vmaAussendienstEurSetzen(sd, v) ? "" : "Bitte einen Betrag zwischen 0 und 100 € eingeben")}
            onCommit={(v) => {
              const neu = vmaAussendienstEurSetzen(sd, v); if (!neu) return;
              const vorher = satz; geprueftSchreiben(setStammdaten(neu), (f) => vmaAussendienstEur(f) === vmaAussendienstEur(neu), { toast, was: tt("VMA Außendienst"),   // L21 (M1.ba-03b)
              ok: () => { if (journal) journal("vma_aussendienst_geaendert", { regel: "VMA Außendienst" }, de(vorher), de(vmaAussendienstEur(neu))); } });
            }} />
        </label>
      </div>
      <div className="hint" style={{ marginTop: 4 }}>
        {tt("Gilt ab 01.12.2026 für Tage mit Code 999 und Büro-Tage, die als Außendienst markiert sind (Knopf « Außendienst » in der Tageszeile des Nachweises) — statt des Baustellen-VMA, nie doppelt. Leer = Standard")} {de(VMA_AUSSENDIENST_EUR)} €. {tt("Aktuell")}: <b data-testid="lohn-vma-aussendienst-aktuell">{de(satz)} €</b>
      </div>
    </div>
  );
}
