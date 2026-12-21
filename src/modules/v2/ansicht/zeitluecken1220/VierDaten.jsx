// ============================================================
//  V2 · ANSICHT · zeitluecken1220/VierDaten.jsx (n°105, lot 16, compte 3, 20.12.2026) — la carte « Vier Daten je Fakt » (§13.2) :
//  Wirkung, Meldung, Eingang bei Josan, Letzte Prüfung, en heure de Berlin ; absente → « nicht hinterlegt ». Monté dans l'écran
//  Zeit par dazu.js (clé concept:v2_vier_daten_basis_1220 ET concept:v2_echte_daten_1217). Calcul UNE fois, au montage.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { vierDatenLesen, NICHT_HINTERLEGT } from "./vierDaten.js";

const SPALTEN_WORT = Object.freeze({ wirkung_am: "Wirkung", gemeldet_am: "Meldung", erste_am: "Eingang bei Josan", letzte_am: "Letzte Prüfung" });

/** Pure pour les tests : le modèle arrive par props. */
export function VierDatenAnsicht({ m }) {
  const titel = "Vier Daten je Fakt";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-vier-daten="" data-gelesen={m && m.gelesen ? "ja" : "nein"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        <p className="v2e-satz" data-v2-vier-daten-text="">{tt(m ? m.text : "Fakten: nicht gelesen")}</p>
        {m && m.spaltenFehlen.length ? <p className="v2e-leise" data-v2-vier-daten-fehlt="">{tt(`${m.spaltenFehlen.map((s) => SPALTEN_WORT[s]).join(", ")}: in der Datenbank ${NICHT_HINTERLEGT}`)}</p> : null}
        {m ? m.zeilen.map((z, i) => (
          <div key={i} className="v2e-stapel" data-v2-vier-daten-zeile="" data-voll={z.vollstaendig ? "ja" : "nein"}>
            <p className="v2e-satz">{tt(z.art)} · {tt(z.quelle)}</p>
            {z.daten.map((d) => <p key={d.art} className="v2e-leise" data-v2-vier-daten-art={d.art}>{tt(d.text)}</p>)}
          </div>
        )) : null}
        {m && m.weitere ? <p className="v2e-leise" data-v2-vier-daten-weitere="">{tt(`${m.weitere} weitere Fakten nicht angezeigt`)}</p> : null}
        {m && m.verborgen ? <p className="v2e-leise" data-v2-vier-daten-verborgen="">{tt(`${m.verborgen} geschützte Fakten (Lohn, Abwesenheit) nicht angezeigt`)}</p> : null}
        <p className="v2e-leise">{tt("Eine späte Korrektur ändert das Ergebnis, nicht was damals bekannt war.")}</p>
      </div>
    </section>
  );
}

export function VierDatenHost() {
  const [m] = useState(() => { try { return vierDatenLesen(); } catch { return null; } });   // une fois, au montage
  return <VierDatenAnsicht m={m} />;
}
