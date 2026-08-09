// ============================================================
//  SchichtBestaetigung — bloc tri-état d'une carte Schicht (vue MA,
//  mobile-first). Statut + Bestätigen / Ablehnen (motif OBLIGATOIRE —
//  `ablehnungGrundFehler`, versionierung.js — car un refus déclenche
//  aussitôt la recherche d'un remplaçant ; « Noch unsicher » = pendeln,
//  et lui n'a rien à justifier) ; bandeau « Geändert — bitte neu
//  bestätigen » listant ce qui a changé (Datum / Uhrzeit / Ort).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { farbeFuer } from "../logic.js";

const LABEL = {
  bestaetigt: ["✓", "bestätigt"],
  abgelehnt: ["✕", "abgelehnt"],
  pendeln: ["⏳", "unsicher"],
  geaendert: ["⚠", "neu zu bestätigen"],
  offen: ["·", "offen"],
};

export default function SchichtBestaetigung({ e, status, onAntwort, busy }) {
  const [ablehnenOffen, setAblehnenOffen] = useState(false);
  const [grund, setGrund] = useState("");
  // storniert / ausgefallen : rien à bestätigen. MAIS une Schicht simplement
  // PAS ENCORE confirmée porte aussi zaehlt:false (la porte de confirmation) —
  // cacher son bloc, c'est retirer le seul bouton qui permet de la confirmer.
  if (!e || !e.wirk || (!e.wirk.zaehlt && !e.unbestaetigt)) return null;
  const st = (status && status.st) || "offen";
  const farbe = farbeFuer(st);

  const sende = (s, g) => {
    setAblehnenOffen(false); setGrund("");
    onAntwort(e, s, g || null);
  };

  return (
    <div className="bst no-print">
      {st === "geaendert" && (
        <div className="bst-band">
          <b>⚠ {tt("Geändert — bitte neu bestätigen")}</b>
          {(status.aenderungen || []).map((a, i) => (
            <span key={i} className="bst-diff">
              {tt(a.feld)}: <s>{a.alt || "—"}</s> → <b>{a.neu || "—"}</b>
            </span>
          ))}
        </div>
      )}
      <div className="bst-row">
        <span className={"bst-pill " + farbe}>{(LABEL[st] || LABEL.offen)[0]} {tt((LABEL[st] || LABEL.offen)[1])}</span>
        {st === "abgelehnt" && status.grund && <span className="bst-grund">„{status.grund}“</span>}
        {st !== "bestaetigt" && (
          <button className="bst-ok" disabled={busy}
            onClick={() => sende("bestaetigt")}>
            ✓ {tt(st === "geaendert" ? "Neu bestätigen" : "Bestätigen")}
          </button>
        )}
        {st !== "abgelehnt" && (
          <button className="bst-nein" disabled={busy}
            onClick={() => setAblehnenOffen((v) => !v)}>
            ✕ {tt("Ablehnen")}
          </button>
        )}
      </div>
      {ablehnenOffen && (
        <div className="bst-form">
          <input className="inp" value={grund} maxLength={140}
            placeholder={tt("Grund (Pflicht)")}
            onChange={(ev) => setGrund(ev.target.value)} />
          {/* Le bouton reste visible mais inerte : un bouton qui disparaît
              laisse croire que le refus est impossible. */}
          <button className="bst-nein solid" disabled={busy || !grund.trim()}
            title={!grund.trim() ? tt("Bitte kurz sagen, warum — die Einsatzleitung muss Ersatz finden") : ""}
            onClick={() => sende("abgelehnt", grund.trim())}>✕ {tt("Ablehnen")}</button>
          <button className="bst-later" disabled={busy}
            onClick={() => sende("pendeln")}>⏳ {tt("Noch unsicher")}</button>
          {!grund.trim() && <div className="bst-hint">{tt("Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen. Unsicher? → „Noch unsicher“.")}</div>}
        </div>
      )}
    </div>
  );
}
