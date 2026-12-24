// ============================================================
//  M9 (02.12) lexoffice-schluessel-app — le bloc « Lexoffice — API-Schlüssel » du Leitstand (Belege), là où vivent les
//  écrans Lexoffice. Monté SEULEMENT sous la clé client lexoffice:schluessel_app_1202 et pour GF / Administrator
//  (istAdmin ; le parent décide, hier : rien).
//  Un champ mot de passe NON CONTRÔLÉ (la valeur n'entre jamais dans l'état React), « Speichern », la ligne d'état
//  (« Schlüssel gesetzt (…1234), geändert am … » / « Kein Schlüssel – Testbetrieb (trocken) ») et « Schlüssel entfernen ».
//  Le champ est vidé AVANT l'appel ; rien en localStorage, rien au journal. Classes existantes seulement.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { schluesselStatusText, schluesselFehler, lexofficeSchluesselStatus, lexofficeSchluesselSetzen,
  lexofficeSchluesselLoeschen } from "../lexofficeSchluessel.js";

const API = { status: lexofficeSchluesselStatus, setzen: lexofficeSchluesselSetzen, loeschen: lexofficeSchluesselLoeschen };

export default function LexofficeSchluessel({ toast = null, startStatus = null, api = API }) {   // startStatus, api : bancs (rendu serveur, Chromium)
  const feld = useRef(null);
  const [status, setStatus] = useState(startStatus);
  const [busy, setBusy] = useState(false);
  const [frage, setFrage] = useState(false);
  const [fehler, setFehler] = useState("");          // M9 (02.12) audit M3 P2-a : l'erreur sous le champ (hier : toast seul)
  const [statusFehlt, setStatusFehlt] = useState(false);   // M9 (02.12) audit M3 P2-b (hier : « wird geladen » à vie)
  useEffect(() => {
    let lebt = true;
    api.status().then((s) => { if (lebt && s) setStatus(s); }).catch(() => { if (lebt) setStatusFehlt(true); });
    return () => { lebt = false; };
  }, [api]);
  const melden = (t, art) => { if (toast) { if (art) toast(t, art); else toast(t); } };   // M9 (02.12) audit M3 P1-b : "err" (hier : tout en succès)
  const speichern = async () => {
    const el = feld.current;
    const wert = el ? el.value : "";
    const f = schluesselFehler(wert);
    if (f) { setFehler(tt(f)); melden(tt(f), "err"); return; }
    setFehler("");
    setBusy(true);
    try {
      const s = await api.setzen(wert);
      if (el) el.value = "";   // M9 (02.12) audit M3 P2-a : vidé seulement au succès (hier : avant l'appel)
      if (s) setStatus(s);
      melden("✓ " + tt("Lexoffice-Schlüssel gespeichert"));
    } catch (e) {
      const t = tt("Nicht möglich") + " — " + tt(String((e && e.message) || ""));
      setFehler(t); melden(t, "err");
    } finally { setBusy(false); }
  };
  const entfernen = async () => {
    setBusy(true);
    try {
      const s = await api.loeschen();
      if (s) setStatus(s);
      setFrage(false);
      melden("✓ " + tt("Lexoffice-Schlüssel aus der App entfernt"));
    } catch (e) {
      melden(tt("Nicht möglich") + " — " + tt(String((e && e.message) || "")), "err");
    } finally { setBusy(false); }
  };
  const text = schluesselStatusText(status);
  return (
    <section className="sec" data-anker="kraftstoff.lexoffice-schluessel">
      <div className="sec-h"><span className="sec-n">{secIkone("🔑")}</span>
        <span className="sec-t">{tt("LEXOFFICE — API-SCHLÜSSEL")}</span></div>
      <div className="sec-b">
        <div className="hint" data-anker="kraftstoff.lexoffice-schluessel-status" data-wert={status ? (status.gesetzt ? "gesetzt" : "leer") : "laedt"}>
          {text ? tt(text) : statusFehlt ? tt("Status nicht lesbar") : tt("Status wird geladen …")}</div>
        <label className="lbl">{tt("Neuer API-Schlüssel")}
          <input ref={feld} className="inp" type="password" autoComplete="new-password" spellCheck={false} autoCapitalize="off"
            autoCorrect="off" maxLength={256} disabled={busy} data-anker="kraftstoff.lexoffice-schluessel-feld"
            aria-invalid={fehler ? "true" : undefined} aria-describedby={fehler ? "lexoffice-schluessel-fehler" : undefined}
            onKeyDown={(e) => { if (e.key === "Enter" && !frage) speichern(); }} /></label>
        {fehler && <div className="hint" id="lexoffice-schluessel-fehler" role="alert" style={{ color: "var(--st-gefahr)" }}
          data-anker="kraftstoff.lexoffice-schluessel-fehler">{fehler}</div>}
        <div className="kf-lt-akt no-print">
          {!frage && <button className="bst-ok" data-anker="kraftstoff.lexoffice-schluessel-speichern" disabled={busy} onClick={speichern}>
            {busy ? tt("wird gespeichert …") : <>✓ {tt("Speichern")}</>}</button>}
          {status && status.gesetzt && !frage && <button className="btn-ghost sm" data-anker="kraftstoff.lexoffice-schluessel-entfernen"
            disabled={busy} onClick={() => setFrage(true)}>{tt("Schlüssel entfernen")}</button>}
          {status && status.gesetzt && frage && <div role="group" data-anker="kraftstoff.lexoffice-schluessel-frage"
            style={{ flexBasis: "100%", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)" }}>
            {/* M9 (02.12) audit M3 P1-a / P3 : groupe propre, bouton de danger sans ✓ (hier : bst-ok vert) */}
            <span className="hint" style={{ flexBasis: "100%", margin: 0 }}>{tt("Schlüssel wirklich aus der App entfernen? Ein Schlüssel auf dem Server gilt weiter.")}</span>
            <button className="btn-danger sm" data-anker="kraftstoff.lexoffice-schluessel-entfernen" data-wert="bestaetigen" disabled={busy}
              onClick={entfernen}>{busy ? tt("wird entfernt …") : tt("Entfernen")}</button>
            <button className="btn-ghost sm" disabled={busy} onClick={() => setFrage(false)}>✕ {tt("Abbrechen")}</button>
          </div>}
        </div>
        <div className="hint">{tt("Der Schlüssel wird verschlüsselt gespeichert und nie wieder angezeigt — nur seine letzten 4 Zeichen.")}</div>
      </div>
    </section>
  );
}
