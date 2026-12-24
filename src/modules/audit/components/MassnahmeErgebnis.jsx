// ============================================================
//  N6 · 24.12.2026 (Z3) — DAS ERGEBNIS EINER MASSNAHME, an ihrer Zeile im Register der Abweichungen : besser, unverändert oder schlechter,
//  der Tag, der Nachweis. Geschrieben wird durch `ergebnisFesthalten` (lib/audit/nichtkonformitaeten.js) ; die Audit-Kennzahlen lesen es.
//  Rahmen, Feld und Geste kommen vom Register : dieselben Knöpfe, dasselbe Recht wie « Erledigt melden ».
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTagPlus, heuteIso } from "../../../lib/dates.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { NK_ERGEBNIS_WORT, nkErgebnis } from "../../../lib/audit/nichtkonformitaeten.js";

/** Was an der Zeile steht, und der Knopf. `geste` : null, wenn das Dossier geschlossen ist. */
export function MassnahmeErgebnis({ m, datum, geste }) {
  const e = nkErgebnis(m);
  return (
    <>
      {e
        ? <span className="nk-m-e" data-anker="nk.massnahme.ergebnis" data-ergebnis={e.wert}>
          <b>{tt("Ergebnis")}: {tt(NK_ERGEBNIS_WORT[e.wert])}</b> · {datum(e.beobachtetAm)} · {e.nachweis}
        </span>
        : null}
      {geste ? geste(e ? "Ergebnis ändern" : "Ergebnis eintragen", tt("Festhalten, was nach dieser Maßnahme zu sehen ist.")) : null}
    </>
  );
}

export function ErgebnisPanel({ n, massnahmeId, busy, onAbbrechen, onPorte, Rahmen, Feld }) {
  const m = ((n && n.massnahmen) || []).find((x) => x && x.id === massnahmeId) || {}, alt = nkErgebnis(m) || {};
  const [wert, setWert] = useState(alt.wert || ""), [tag, setTag] = useState(alt.beobachtetAm || heuteIso()), [nachweis, setNachweis] = useState(alt.nachweis || "");
  if (!Rahmen || !Feld) return null;   // der Rahmen kommt vom Register
  return (
    <Rahmen anker="nk.panel.massnahme-ergebnis" titel="Ergebnis der Maßnahme" senden="Ergebnis speichern"
      busy={busy} onAbbrechen={onAbbrechen} kannSenden={!!wert && !!tag && !!nachweis.trim()}
      grund="Ergebnis, Tag oder Nachweis fehlt."
      onSenden={() => onPorte("ergebnisFesthalten", { id: n.id, massnahmeId, ergebnis: wert, beobachtetAm: tag, nachweis })}>
      <p className="nk-panel-hinweis">{m.text}</p>
      <Feld label="Was ist seitdem zu sehen?" anker="nk.panel.ergebnis-wert">
        <JosanWahl className="nk-inp" value={wert} onChange={(e) => setWert(e.target.value)}>
          <option value="">{tt("Bitte wählen")}</option>
          {Object.entries(NK_ERGEBNIS_WORT).map(([k, w]) => <option key={k} value={k}>{tt(w)}</option>)}
        </JosanWahl>
      </Feld>
      <Feld label="Gesehen am" anker="nk.panel.ergebnis-tag">
        <DatumFeld className="nk-inp" value={tag} onChange={(e) => setTag(e.target.value)} />
      </Feld>
      <Feld label="Nachweis" anker="nk.panel.ergebnis-nachweis">
        <input className="nk-inp" type="text" value={nachweis} placeholder={tt("z. B. Kontrolle, Foto oder Protokoll")}
          onChange={(e) => setNachweis(e.target.value)} />
      </Feld>
    </Rahmen>
  );
}

/** Eine offene Maßnahme bekommt mehr Zeit ; vorgeschlagen sind 7 Tage. */
export function FristPanel({ n, massnahmeId, busy, onAbbrechen, onPorte, Rahmen, Feld }) {
  const m = ((n && n.massnahmen) || []).find((x) => x && x.id === massnahmeId) || {}, heute = heuteIso(), alt = String(m.frist || "");
  const [tag, setTag] = useState(() => berlinTagPlus(alt > heute ? alt : heute, 7)), [grund, setGrund] = useState("");
  if (!Rahmen || !Feld) return null;
  return (
    <Rahmen anker="nk.panel.frist" titel="Frist ändern" senden="Frist speichern" busy={busy} onAbbrechen={onAbbrechen} kannSenden={!!tag && tag >= heute && tag !== alt}
      grund="Bitte einen neuen Tag ab heute wählen." onSenden={() => onPorte("fristSetzen", { id: n.id, massnahmeId, frist: tag, grund })}>
      <p className="nk-panel-hinweis">{m.text}</p>
      <Feld label="Neue Frist" anker="nk.panel.frist-tag"><DatumFeld className="nk-inp" value={tag} onChange={(e) => setTag(e.target.value)} /></Feld>
      <Feld label="Grund" anker="nk.panel.frist-grund"><input className="nk-inp" type="text" value={grund} placeholder={tt("freiwillig")} onChange={(e) => setGrund(e.target.value)} /></Feld>
    </Rahmen>
  );
}
