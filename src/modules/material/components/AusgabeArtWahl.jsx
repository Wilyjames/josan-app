// ============================================================
//  HOTFIX ausgabe-art (Inhaber 13.11.2026) — DER CHOIX BEIM « AUSGEBEN ».
//  Zwei Schritte, ohne eigenen Zustand (der Schirm hält ihn) :
//   « wahl »     : Persönlich übergeben  |  An einem Ort abgelegt (mit Foto)
//   « abgelegt » : Ablageort (Text) + Foto (Kamera oder Datei, Pflicht)
//  Nur bestehende Klassen (kf-item, kf-lt-akt, lbl, inp, btn-*, hint, warnrow).
// ============================================================
import { tt } from "../../../i18n.js";
import { ORT_MAX } from "../ausgabeArt.js";

const zahlDe = (x) => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString("de-DE");

export default function AusgabeArtWahl({ artikelName = "", menge = 0, einheit = "", stufe = "wahl", ort = "", fotoName = null,
  fehler = null, busy = false, onPersoenlich, onAbgelegt, onOrt, onFoto, onBuchen, onZurueck, onAbbrechen }) {
  return (
    <div className="kf-item" data-anker="material-ausgabe-art" role="group" aria-label={tt("Wie wird das Material übergeben?")}
      style={{ marginTop: 8 }}>
      <div className="kf-item-h" style={{ flexWrap: "wrap", gap: 6 }}>
        <b className="kf-item-t">↗ {tt("Ausgeben")}: {artikelName} · {zahlDe(menge)} {einheit}</b></div>
      {stufe === "wahl" ? (<>
        <div className="hint">{tt("Wie wird das Material übergeben?")}</div>
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          <button type="button" className="btn-prim" data-anker="material-ausgabe-persoenlich" disabled={busy} onClick={onPersoenlich}>
            🤝 {tt("Persönlich übergeben")}</button>
          <button type="button" className="btn-prim" data-anker="material-ausgabe-abgelegt" disabled={busy} onClick={onAbgelegt}>
            📍 {tt("An einem Ort abgelegt (mit Foto)")}</button>
          <button type="button" className="btn-ghost" onClick={onAbbrechen}>{tt("Abbrechen")}</button>
        </div>
        <div className="fns" style={{ marginTop: 6 }}>{tt("Persönlich: der Empfänger bekommt das Material in die Hand. Abgelegt: das Material liegt an einem Ort bereit, mit Foto; der Empfänger bestätigt den Empfang später.")}</div>
      </>) : (<>
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          <label className="lbl">{tt("Ablageort")} *
            <input className="inp w-text" data-anker="material-ausgabe-ablageort" value={ort} maxLength={ORT_MAX}
              placeholder={tt("z. B. Container, Baustelle, Fahrzeug")} onChange={(e) => onOrt && onOrt(e.target.value)} /></label>
          <label className="lbl">{tt("Foto des Ablageorts")} *
            <input className="inp" data-anker="material-ausgabe-ablagefoto" type="file" accept="image/*" capture="environment"
              onChange={(e) => onFoto && onFoto((e.target.files && e.target.files[0]) || null)} /></label>
        </div>
        {fotoName && <div className="fns">📎 {fotoName}</div>}
        <div className="hint" style={{ marginTop: 6 }}>{tt("Das Material verlässt das Lager sofort. Der Empfänger bestätigt den Empfang am Ablageort.")}</div>
        {fehler && <div className="warnrow" style={{ marginTop: 6 }}>⚠️ <b>{tt(fehler)}</b></div>}
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          <button type="button" className="btn-prim" data-anker="material-ausgabe-ablage-buchen" disabled={busy || !!fehler}
            title={fehler ? tt(fehler) : busy ? tt("Buchung läuft …") : ""} onClick={onBuchen}>
            ✓ {tt("Ablage buchen")}</button>
          <button type="button" className="btn-ghost" onClick={onZurueck}>← {tt("Zurück")}</button>
          <button type="button" className="btn-ghost" onClick={onAbbrechen}>{tt("Abbrechen")}</button>
        </div>
      </>)}
    </div>);
}
