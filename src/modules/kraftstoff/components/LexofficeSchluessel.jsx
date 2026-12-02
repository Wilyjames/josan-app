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
  useEffect(() => {
    let lebt = true;
    api.status().then((s) => { if (lebt && s) setStatus(s); }).catch(() => {});
    return () => { lebt = false; };
  }, [api]);
  const melden = (t) => { if (toast) toast(t); };
  const speichern = async () => {
    const el = feld.current;
    const wert = el ? el.value : "";
    if (el) el.value = "";   // vidé tout de suite : la valeur ne vit plus que dans cet appel
    const f = schluesselFehler(wert);
    if (f) { melden(tt(f)); return; }
    setBusy(true);
    try {
      const s = await api.setzen(wert);
      if (s) setStatus(s);
      melden("✓ " + tt("Lexoffice-Schlüssel gespeichert"));
    } catch (e) {
      melden(tt("Nicht möglich") + " — " + tt(String((e && e.message) || "")));
    } finally { setBusy(false); }
  };
  const entfernen = async () => {
    setBusy(true);
    try {
      const s = await api.loeschen();
      if (s) setStatus(s);
      setFrage(false);
      melden("✓ " + tt("Lexoffice-Schlüssel entfernt — Testbetrieb (trocken)"));
    } catch (e) {
      melden(tt("Nicht möglich") + " — " + tt(String((e && e.message) || "")));
    } finally { setBusy(false); }
  };
  const text = schluesselStatusText(status);
  return (
    <section className="sec" data-anker="kraftstoff.lexoffice-schluessel">
      <div className="sec-h"><span className="sec-n">{secIkone("🔑")}</span>
        <span className="sec-t">{tt("LEXOFFICE — API-SCHLÜSSEL")}</span></div>
      <div className="sec-b">
        <div className="hint" data-anker="kraftstoff.lexoffice-schluessel-status" data-wert={status ? (status.gesetzt ? "gesetzt" : "leer") : "laedt"}>
          {text ? tt(text) : tt("Status wird geladen …")}</div>
        <label className="lbl">{tt("Neuer API-Schlüssel")}
          <input ref={feld} className="inp" type="password" autoComplete="new-password" spellCheck={false} autoCapitalize="off"
            autoCorrect="off" maxLength={256} disabled={busy} data-anker="kraftstoff.lexoffice-schluessel-feld"
            onKeyDown={(e) => { if (e.key === "Enter") speichern(); }} /></label>
        <div className="kf-lt-akt no-print">
          <button className="bst-ok" data-anker="kraftstoff.lexoffice-schluessel-speichern" disabled={busy} onClick={speichern}>
            ✓ {tt("Speichern")}</button>
          {status && status.gesetzt && !frage && <button className="btn-ghost sm" data-anker="kraftstoff.lexoffice-schluessel-entfernen"
            disabled={busy} onClick={() => setFrage(true)}>{tt("Schlüssel entfernen")}</button>}
          {status && status.gesetzt && frage && <>
            <span className="hint">{tt("Schlüssel wirklich entfernen? Danach Testbetrieb (trocken).")}</span>
            <button className="bst-ok" data-anker="kraftstoff.lexoffice-schluessel-entfernen" data-wert="bestaetigen" disabled={busy}
              onClick={entfernen}>✓ {tt("Entfernen")}</button>
            <button className="btn-ghost sm" disabled={busy} onClick={() => setFrage(false)}>✕ {tt("Abbrechen")}</button>
          </>}
        </div>
        <div className="hint">{tt("Der Schlüssel wird verschlüsselt gespeichert und nie wieder angezeigt — nur seine letzten 4 Zeichen.")}</div>
      </div>
    </section>
  );
}
