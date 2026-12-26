// ============================================================
//  HOTFIX ausgabe-art (Inhaber 13.11.2026) — DER CHOIX BEIM « AUSGEBEN ».
//  Zwei Schritte, ohne eigenen Zustand (der Schirm hält ihn) :
//   « wahl »     : Persönlich übergeben  |  An einem Ort abgelegt (mit Foto)
//   « abgelegt » : Ablageort (Text) + Foto (Kamera oder Datei, Pflicht)
//  Nur bestehende Klassen (kf-item, kf-lt-akt, lbl, inp, btn-*, hint, warnrow).
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { tt } from "../../../i18n.js";
import { ORT_MAX } from "../ausgabeArt.js";

const zahlDe = (x) => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString("de-DE");

export default function AusgabeArtWahl({ artikelName = "", menge = 0, einheit = "", stufe = "wahl", ort = "", fotoName = null,
  fehler = null, busy = false, onPersoenlich, onAbgelegt, onOrt, onFoto, onBuchen, onZurueck, onAbbrechen }) {
  return (
    <div className="kf-item" data-anker="material-ausgabe-art" role="group" aria-label={tt("Wie wird das Material übergeben?")}
      style={{ marginTop: 8 }}>
      <div className="kf-item-h" style={{ flexWrap: "wrap", gap: 6 }}>
        <b className="kf-item-t">{zeichen("↗")} {tt("Ausgeben")}: {artikelName} · {zahlDe(menge)} {einheit}</b></div>
      {stufe === "wahl" ? (<>
        <div className="hint">{tt("Wie wird das Material übergeben?")}</div>
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          <button type="button" className="btn-prim" data-anker="material-ausgabe-persoenlich" disabled={busy} onClick={onPersoenlich}>
            {zeichen("🤝")} {tt("Persönlich übergeben")}</button>
          <button type="button" className="btn-prim" data-anker="material-ausgabe-abgelegt" disabled={busy} onClick={onAbgelegt}>
            {zeichen("📍")} {tt("An einem Ort abgelegt (mit Foto)")}</button>
          <button type="button" className="btn-ghost" onClick={onAbbrechen}>{tt("Abbrechen")}</button>
        </div>
        <div className="fns" style={{ marginTop: 6 }}>{tt("Persönlich: der Empfänger bekommt das Material in die Hand. Abgelegt: das Material liegt an einem Ort bereit, mit Foto; der Empfänger bestätigt den Empfang später.")}</div>
      </>) : (<>
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          {/* nav37 13.11 : champ pleine largeur (le texte d'aide ne se coupe plus à 390) ; l'exemple complet est dit dessous. */}
          <label className="lbl" style={{ flex: "1 1 240px" }}>{tt("Ablageort")} *
            <input className="inp" style={{ width: "100%", boxSizing: "border-box" }} data-anker="material-ausgabe-ablageort" value={ort} maxLength={ORT_MAX}
              placeholder={tt("z. B. Container")} onChange={(e) => onOrt && onOrt(e.target.value)} />
            <span className="fns">{tt("z. B. Container, Baustelle, Fahrzeug")}</span></label>
          {/* nav37 13.11 : plus de contrôle natif gris (« Choose File ») — un bouton de l'app ; le nom du fichier n'est dit qu'une fois. */}
          <div className="lbl" style={{ flex: "1 1 240px" }}>{tt("Foto des Ablageorts")} *
            <label className="btn-ghost" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", alignSelf: "flex-start", whiteSpace: "nowrap" }}>
              {zeichen("📷")} {tt(fotoName ? "Anderes Foto" : "Foto hinzufügen")}
              <input data-anker="material-ausgabe-ablagefoto" type="file" accept="image/*" capture="environment"
                style={{ position: "absolute", inset: 0, opacity: 0, overflow: "hidden", pointerEvents: "none" }}
                onChange={(e) => onFoto && onFoto((e.target.files && e.target.files[0]) || null)} /></label>
            <span className="fns" data-anker="material-ausgabe-ablagefoto-name">{fotoName ? "📎 " + fotoName : tt("Noch kein Foto")}</span></div>
        </div>
        <div className="hint" style={{ marginTop: 6 }}>{tt("Das Material verlässt das Lager sofort. Der Empfänger bestätigt den Empfang am Ablageort.")}</div>
        {fehler && <div className="warnrow" style={{ marginTop: 6 }}>{zeichen("⚠")} <b>{tt(fehler)}</b></div>}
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
