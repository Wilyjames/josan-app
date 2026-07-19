// ============================================================
//  MaterialAktionSheet — écran d'action d'UN article (ouvert depuis la liste
//  Bestand, un scan, ou le deep-link ?mat=<id>). Montre le QR, l'état courant
//  (im Lager / auf welcher Baustelle) et permet :
//    · Ausgeben  : Lager → Baustelle (chantier choisi dans l'Einsattabelle)
//    · Zurücknehmen : Baustelle → Lager (retour)
//  Chaque mouvement est tracé (qui/quand). Objectif : que tout revienne au Lager.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { QrCode, druckeQrEtiketten } from "../../../components/QrCode.jsx";
import { matDeepLink } from "../../../lib/qr.js";
import { artikelStand, matArtikelCode, matKategorieLabel, matKategorieIcon } from "../logic.js";

export default function MaterialAktionSheet({ artikel, bewegungen, baustellen = [], mitarbeiter = [], wer, mat, onClose, toast }) {
  const [modus, setModus] = useState(null); // null | 'ausgabe' | 'rueckgabe'
  const [baustelle, setBaustelle] = useState("");
  const [menge, setMenge] = useState("");
  const [empfaenger, setEmpfaenger] = useState("");
  const [busy, setBusy] = useState(false);

  const stand = useMemo(() => artikelStand(artikel, bewegungen), [artikel, bewegungen]);
  const code = matArtikelCode(artikel);
  const link = matDeepLink(artikel.id);
  const draussenListe = Object.entries(stand.jeBaustelle);

  const buchen = async (typ) => {
    setBusy(true);
    try {
      await mat.bewegungBuchen({ artikelId: artikel.id, typ, baustelle, menge, wer, empfaenger: typ === "ausgabe" ? empfaenger : "" });
      toast && toast("✓ " + (typ === "ausgabe" ? tt("Ausgegeben an") + " " + baustelle : tt("Zurück ins Lager")) + " · " + menge);
      setModus(null); setMenge(""); setBaustelle(""); setEmpfaenger("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-h">
          <b>📦 {artikel.name}</b>
          <button className="linkbtn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-b">
          <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <QrCode value={link} size={130} label={code} badge={matKategorieIcon(artikel.kategorie)} />
            <div style={{ minWidth: 160, flex: 1 }}>
              <div className="fns">{matKategorieLabel(artikel.kategorie)} · {tt("Einheit")}: {artikel.einheit || "Stück"}</div>
              <div style={{ marginTop: 6 }}>
                <div><b>{stand.imLager}</b> <span className="fns">{tt("im Lager")}</span></div>
                <div><b className={stand.draussen ? "neg" : ""}>{stand.draussen}</b> <span className="fns">{tt("draußen (auf Baustellen)")}</span></div>
                <div className="fns">{tt("Bestand gesamt")}: {stand.bestand}</div>
              </div>
              <button className="btn-ghost sm" style={{ marginTop: 6 }}
                onClick={() => druckeQrEtiketten([{ value: link, name: artikel.name, code, sub: matKategorieLabel(artikel.kategorie) }])}>
                🖨 {tt("Etikett drucken")}
              </button>
            </div>
          </div>

          {draussenListe.length > 0 && (
            <div className="kf-item" style={{ marginTop: 10 }}>
              <div className="fns">{tt("Aktuell auf Baustellen")}:</div>
              {draussenListe.map(([b, m]) => (
                <div key={b} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span>🚧 {b}</span><b>{m}</b>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          {!modus && (
            <div className="kf-lt-akt" style={{ marginTop: 12 }}>
              <button className="btn-prim" onClick={() => { setModus("ausgabe"); setBaustelle(baustellen[0] || ""); }}>➡ {tt("An Baustelle ausgeben")}</button>
              <button className="btn-ghost" disabled={!draussenListe.length}
                onClick={() => { setModus("rueckgabe"); setBaustelle(draussenListe[0] ? draussenListe[0][0] : ""); }}>↩ {tt("Zurück ins Lager")}</button>
            </div>
          )}

          {modus === "ausgabe" && (
            <div className="fp-form" style={{ marginTop: 10 }}>
              <label className="lbl">{tt("Baustelle (aus der Einsatzplanung)")} *
                <input className="inp" list="mat-baustellen" value={baustelle} onChange={(e) => setBaustelle(e.target.value)} />
                <datalist id="mat-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              </label>
              <label className="lbl">{tt("Menge")} *
                <input className="inp" type="number" step="0.01" min="0" inputMode="decimal" value={menge}
                  placeholder={"max " + stand.imLager} onChange={(e) => setMenge(e.target.value)} /></label>
              <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Wer nimmt es mit? (für die Rückverfolgung)")}
                <input className="inp" list="mat-empfaenger" value={empfaenger} placeholder={tt("Mitarbeiter (optional)")}
                  onChange={(e) => setEmpfaenger(e.target.value)} />
                <datalist id="mat-empfaenger">{(mitarbeiter || []).map((m) => <option key={m.id} value={m.name} />)}</datalist>
              </label>
              <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                <button className="btn-prim" disabled={busy || !clean(baustelle) || !(+String(menge).replace(",", ".") > 0)} onClick={() => buchen("ausgabe")}>✓ {tt("Ausgeben")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}

          {modus === "rueckgabe" && (
            <div className="fp-form" style={{ marginTop: 10 }}>
              <label className="lbl">{tt("Von welcher Baustelle zurück?")} *
                <select className="inp" value={baustelle} onChange={(e) => setBaustelle(e.target.value)}>
                  {draussenListe.map(([b, m]) => <option key={b} value={b}>{b} ({m})</option>)}
                </select></label>
              <label className="lbl">{tt("Menge")} *
                <input className="inp" type="number" step="0.01" min="0" inputMode="decimal" value={menge}
                  placeholder={"max " + (stand.jeBaustelle[baustelle] || 0)} onChange={(e) => setMenge(e.target.value)} /></label>
              <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                <button className="btn-prim" disabled={busy || !(+String(menge).replace(",", ".") > 0)} onClick={() => buchen("rueckgabe")}>✓ {tt("Zurücknehmen")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
