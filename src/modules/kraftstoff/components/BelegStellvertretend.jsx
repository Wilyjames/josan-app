// ============================================================
//  M3 · 27.11.2026 — Tankbeleg « stellvertretend » : la marque, le dialogue du Kraftstoff-Manager,
//  la liste de contrôle de la direction. Clé read_from["kraftstoff:beleg_stellvertretend"] (AUS :
//  aucun bouton, aucune liste ; une marque n'existe que si un dépôt stellvertretend a eu lieu).
//  Logique pure et porte : ../belegStellvertretend.js. Protocole serveur : 20261127140000.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";   import "./belegKommentar.css"; import "./belegDatei.css";   // le complément « (mind. … Zeichen) » du libellé Begründung (comme Ablehnen/Teilannahme)
import { euro } from "../../../lib/format.js";
import { EINGANG, EINGANG_LABEL, BEGRUENDUNG_MIN, markeText, plausibilitaet, formularFehler, kontrolleFiltern,
  belegStellvertretendAn, belegStellvertretend, protokollLesen, instantTag } from "../belegStellvertretend.js";

/** La marque visible partout où le Beleg apparaît (Leitstand, et le Mitarbeiter sur SA transaction). */
export function StellvertretendMarke({ beleg }) {
  const stv = beleg && beleg.stellvertretend;
  if (!stv || typeof stv !== "object") return null;
  return (
    <div className="kf-chip" data-anker="kraftstoff.beleg-stellvertretend-marke" role="note"
      style={{ display: "block", whiteSpace: "normal", margin: "6px 0", background: "var(--warn-bg, #fff4d6)", color: "var(--warn-fg, #6b4a00)" }}>
      🛈 {tt(markeText(stv))}
      {stv.entfernt ? " · " + tt("Beleg entfernt (archiviert)") : ""}
      {stv.abweichung ? " · " + tt("Abweichung bestätigt") + (stv.abweichungGrund ? ": " + stv.abweichungGrund : "") : ""}
      {(beleg.ersetzteDateien || []).length ? " · " + (beleg.ersetzteDateien.length) + " " + tt("ersetzte Datei(en) archiviert") : ""}
    </div>);
}

function FeldFehler({ x }) { return x ? <div className="hint rot" role="alert" data-fehler={x.feld}>{tt(x.text)}</div> : null; }

const leer = (a) => ({ datei: null, maId: (a && (a.maId || (a.transaktion && a.transaktion.maId))) || "", transaktionId: (a && a.transaktion && a.transaktion.id) || "",
  eingang: "", begruendung: "", eingangAm: "", belegDatum: "", belegBetrag: "", liter: "", abweichungBestaetigt: false, abweichungGrund: "", ersetzenBestaetigt: false });

/** Le dialogue « Beleg für Mitarbeiter hochladen » (ou « ersetzen »). `optionen` = les cartes du Leitstand (pour choisir la transaction). */
export function BelegStellvertretendDialog({ a, optionen = [], ersetzen = false, repo, wer = "", toast = () => {}, onClose = () => {}, onFertig = () => {} }) {
  const [f, setF] = useState(() => leer(a));
  const [busy, setBusy] = useState(false);
  const [gezeigt, setGezeigt] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e && e.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.type === "file" ? (e.target.files && e.target.files[0]) || null : e.target.value) : e }));
  const karten = optionen.length ? optionen : [a].filter(Boolean);
  const gewaehlt = karten.find((k) => k.transaktion && k.transaktion.id === f.transaktionId) || a;
  const plausi = useMemo(() => plausibilitaet({ anfrage: gewaehlt, transaktion: gewaehlt && gewaehlt.transaktion, maId: f.maId,
    belegDatum: f.belegDatum, belegBetrag: f.belegBetrag, liter: f.liter }), [gewaehlt, f.maId, f.belegDatum, f.belegBetrag, f.liter]);
  const fehler = formularFehler(f, { plausi, ersetzen });
  const fehlerVon = (feld) => gezeigt ? (fehler.find((x) => x.feld === feld) || null) : null;
  // 27.11.2026 (fausse dette) : sans montant > 0 laut Beleg, le bouton reste fermé et la faute se lit tout de suite —
  // un dépôt sans Betrag inscrivait toute l'avance comme tankbeleg_differenz du Mitarbeiter.
  const betragFehler = fehler.find((x) => x.feld === "belegBetrag") || null;
  const mitarbeiter = [...new Map(karten.map((k) => [k.maId || (k.transaktion && k.transaktion.maId), k.name || k.maName || k.maId])).entries()].filter(([id]) => id);

  async function bestaetigen() {
    setGezeigt(true);
    if (fehler.length || busy) return;
    setBusy(true);
    try {
      await belegStellvertretend({ repo, aktion: ersetzen ? "ersetzen" : "hochladen", file: f.datei, transaktion: gewaehlt.transaktion, anfrage: gewaehlt,
        maId: f.maId, eingang: f.eingang, begruendung: f.begruendung, eingangAm: f.eingangAm || null, belegDatum: f.belegDatum || null,
        belegBetrag: f.belegBetrag, liter: f.liter, abweichungGrund: plausi.abweichung ? f.abweichungGrund : null, akteurName: wer });
      toast(tt(ersetzen ? "Tankbeleg ersetzt — alte Datei archiviert, Protokoll geschrieben" : "Tankbeleg im Auftrag hochgeladen — Protokoll geschrieben"));
      onFertig();
    } catch (e) { toast(String((e && e.message) || e)); } finally { setBusy(false); }
  }

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="ksv-titel" data-anker="kraftstoff.beleg-stellvertretend-dialog">
      <div className="modal">
        <div className="modal-h"><h3 id="ksv-titel" style={{ margin: 0 }}>{tt(ersetzen ? "Beleg für Mitarbeiter ersetzen" : "Beleg für Mitarbeiter hochladen")}</h3></div>
        <div className="modal-b">
        <p className="hint">{tt("Wird vollständig protokolliert (wer, wann, Kanal, Grund, SHA-256). Eigene Transaktionen sind ausgeschlossen.")}</p>
        <label className="lbl">{tt("Datei (Foto oder PDF)")} *
          <input type="file" className="kf-datei-wahl" accept="image/*,application/pdf" onChange={set("datei")} data-feld="datei" /></label>
        <FeldFehler x={fehlerVon("datei")} />
        <label className="lbl">{tt("Mitarbeiter")} *
          <select className="inp" value={f.maId} onChange={set("maId")} data-feld="maId">
            <option value="">—</option>
            {mitarbeiter.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select></label>
        <FeldFehler x={fehlerVon("maId")} />
        <label className="lbl">{tt("Transaktion")} *
          <select className="inp" value={f.transaktionId} onChange={set("transaktionId")} data-feld="transaktionId" disabled={ersetzen}>
            <option value="">—</option>
            {karten.filter((k) => k.transaktion && (!f.maId || (k.maId || k.transaktion.maId) === f.maId)).map((k) => (
              <option key={k.transaktion.id} value={k.transaktion.id}>{(k.nummer ? k.nummer + " · " : "") + (instantTag(k.transaktion.gesendetAm || k.transaktion.createdAt) || "") + " · " + euro(k.transaktion.betrag)}</option>))}   {/* M3 c3ox (29.11) : le JOUR DE BERLIN, celui que comparent la porte 901700 et plausibilitaet (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) */}
          </select></label>
        <FeldFehler x={fehlerVon("transaktionId")} />
        <fieldset className="lbl" data-feld="eingang"><legend>{tt("Eingang über")} *</legend>
          {EINGANG.map(([v, l]) => (
            <label key={v} style={{ marginRight: 12, whiteSpace: "nowrap" }}>
              <input type="radio" name="ksv-eingang" value={v} checked={f.eingang === v} onChange={set("eingang")} /> {tt(l)}</label>))}
        </fieldset>
        <FeldFehler x={fehlerVon("eingang")} />
        <label className="lbl">{tt("Begründung")} * <span className="hint kf-lbl-zusatz">({tt("mind.")} {BEGRUENDUNG_MIN} {tt("Zeichen")})</span>
          <textarea className="inp" rows={2} value={f.begruendung} onChange={set("begruendung")} data-feld="begruendung" /></label>
        <FeldFehler x={fehlerVon("begruendung")} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label className="lbl" style={{ flex: "1 1 140px" }}>{tt("Erhalten am")}<input className="inp" type="date" value={f.eingangAm} onChange={set("eingangAm")} data-feld="eingangAm" /></label>
          <label className="lbl" style={{ flex: "1 1 140px" }}>{tt("Belegdatum")}<input className="inp" type="date" value={f.belegDatum} onChange={set("belegDatum")} data-feld="belegDatum" /></label>
          <label className="lbl" style={{ flex: "1 1 100px" }}>{tt("Betrag €")} *<input className="inp" inputMode="decimal" value={f.belegBetrag} onChange={set("belegBetrag")} data-feld="belegBetrag" required aria-required="true" /></label>
          <label className="lbl" style={{ flex: "1 1 80px" }}>{tt("Liter")}<input className="inp" inputMode="decimal" value={f.liter} onChange={set("liter")} data-feld="liter" /></label>
        </div>
        <FeldFehler x={betragFehler} />
        <FeldFehler x={fehlerVon("eingangAm")} />
        <ul className="hint" data-anker="kraftstoff.beleg-stellvertretend-plausi" style={{ paddingLeft: 18 }}>
          {plausi.pruefungen.map((p) => <li key={p.regel} data-plausi={p.regel} data-ok={String(p.ok)}>{p.ok === true ? "✓" : p.ok === false ? "✗" : "–"} {tt(p.text)}</li>)}
        </ul>
        {plausi.abweichung && <div data-anker="kraftstoff.beleg-stellvertretend-abweichung">
          <label><input type="checkbox" checked={f.abweichungBestaetigt} onChange={set("abweichungBestaetigt")} data-feld="abweichungBestaetigt" /> {tt("Abweichung bestätigt")} *</label>
          <FeldFehler x={fehlerVon("abweichungBestaetigt")} />
          <label className="lbl">{tt("Grund der Abweichung")} *<textarea className="inp" rows={2} value={f.abweichungGrund} onChange={set("abweichungGrund")} data-feld="abweichungGrund" /></label>
          <FeldFehler x={fehlerVon("abweichungGrund")} />
        </div>}
        {ersetzen && <>
          <label><input type="checkbox" checked={f.ersetzenBestaetigt} onChange={set("ersetzenBestaetigt")} data-feld="ersetzenBestaetigt" /> {tt("ersetzen — die alte Datei bleibt archiviert erhalten")}</label>
          <FeldFehler x={fehlerVon("ersetzenBestaetigt")} />
        </>}
        <div className="btn-row" style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
          <button type="button" className="btn-prim" onClick={bestaetigen} disabled={busy || !!betragFehler} data-knopf="bestaetigen">
            {busy ? tt("Wird gespeichert …") : tt(ersetzen ? "Ersetzen und protokollieren" : "Hochladen und protokollieren")}</button>
        </div>
        </div>
      </div>
    </div>);
}

/** Sur la carte du Leitstand : la marque, et (clé AN, droit Kraftstoff) le bouton qui ouvre le dialogue. */
export function StellvertretendZeile({ a, phase, optionen = [], darf = false, repo, wer, toast, onFertig }) {
  const [offen, setOffen] = useState(null);
  const an = belegStellvertretendAn();
  const b = a && a.beleg;
  const ohneBeleg = !b || b.status === "fehlt";
  const kannHoch = an && darf && a && a.transaktion && phase === "freigegeben" && ohneBeleg && !a.belegVerlust;
  const kannErsetzen = an && darf && a && a.transaktion && b && b.status === "eingereicht";
  if (!b?.stellvertretend && !kannHoch && !kannErsetzen) return null;
  return (<>
    <StellvertretendMarke beleg={b} />
    {(kannHoch || kannErsetzen) && <div className="kf-item-z">
      {kannHoch && <button type="button" className="btn-ghost sm" onClick={() => setOffen("hochladen")} data-knopf="beleg-stellvertretend">📎 {tt("Beleg für Mitarbeiter hochladen")}</button>}
      {kannErsetzen && <button type="button" className="btn-ghost sm" onClick={() => setOffen("ersetzen")} data-knopf="beleg-stellvertretend-ersetzen">↺ {tt("Beleg ersetzen")}</button>}
    </div>}
    {offen && <BelegStellvertretendDialog a={a} optionen={optionen} ersetzen={offen === "ersetzen"} repo={repo} wer={wer} toast={toast}
      onClose={() => setOffen(null)} onFertig={() => { setOffen(null); if (onFertig) onFertig(); }} />}
  </>);
}

/** Direction (sonder.vollzugriff) : « Stellvertretend hochgeladene Belege », avec filtres. `zeilen` injectables (banc, démo). */
export function StellvertretendKontrolle({ zeilen: vorgegeben = null, namen = {} }) {
  const [zeilen, setZeilen] = useState(vorgegeben || []);
  const [fehler, setFehler] = useState(null);
  const [fl, setFl] = useState({ akteur: "", von: "", bis: "", mitarbeiter: "", abweichung: "" });
  useEffect(() => { if (vorgegeben) return; protokollLesen().then(setZeilen).catch((e) => setFehler(String(e.message || e))); }, [vorgegeben]);
  const set = (k) => (e) => setFl((x) => ({ ...x, [k]: e.target.value }));
  const liste = kontrolleFiltern(zeilen, fl);
  const akteure = [...new Set(zeilen.map((z) => z.akteur))];
  const mas = [...new Set(zeilen.map((z) => z.mitarbeiter_id))];
  const n = (id) => namen[id] || id;
  return (
    <section className="sec" data-anker="kraftstoff.beleg-stellvertretend-kontrolle">
      <div className="sec-h"><span className="sec-n">🛈</span><span className="sec-t">{tt("Stellvertretend hochgeladene Belege")} ({liste.length})</span></div>
      <div className="sec-b">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label className="lbl" style={{ flex: "1 1 150px" }}>{tt("Manager")}<select className="inp" value={fl.akteur} onChange={set("akteur")} data-filter="akteur"><option value="">{tt("alle")}</option>{akteure.map((x) => <option key={x} value={x}>{n(x)}</option>)}</select></label>
          <label className="lbl" style={{ flex: "1 1 150px" }}>{tt("Mitarbeiter")}<select className="inp" value={fl.mitarbeiter} onChange={set("mitarbeiter")} data-filter="mitarbeiter"><option value="">{tt("alle")}</option>{mas.map((x) => <option key={x} value={x}>{n(x)}</option>)}</select></label>
          <label className="lbl" style={{ flex: "1 1 120px" }}>{tt("von")}<input className="inp" type="date" value={fl.von} onChange={set("von")} data-filter="von" /></label>
          <label className="lbl" style={{ flex: "1 1 120px" }}>{tt("bis")}<input className="inp" type="date" value={fl.bis} onChange={set("bis")} data-filter="bis" /></label>
          <label className="lbl" style={{ flex: "1 1 120px" }}>{tt("Abweichung")}<select className="inp" value={fl.abweichung} onChange={set("abweichung")} data-filter="abweichung"><option value="">{tt("alle")}</option><option value="true">{tt("ja")}</option><option value="false">{tt("nein")}</option></select></label>
        </div>
        {fehler && <div className="hint rot">{fehler}</div>}
        <div className="kf-liste">{liste.map((z) => (
          <div key={z.id} className="kf-item" data-zeile={z.id} style={{ overflowWrap: "anywhere" }}>
            <div className="kf-item-h"><b>{tt({ hochladen: "Hochgeladen", ersetzen: "Ersetzt", entfernen: "Entfernt" }[z.aktion] || z.aktion)}</b>
              {" · "}{new Date(z.am).toLocaleString("de-DE")}{" · "}{n(z.akteur)}{z.akteur_rolle ? " (" + z.akteur_rolle + ")" : ""}
              {z.abweichung && <span className="kf-chip rot" style={{ marginLeft: 6 }}>{tt("Abweichung")}</span>}</div>
            <div className="kf-item-z"><span style={{ marginRight: 10 }}>{tt("Mitarbeiter")}: <b>{n(z.mitarbeiter_id)}</b></span><span style={{ marginRight: 10 }}>{tt("Transaktion")}: {z.transaktion_id}</span>
              <span>{tt("Eingang über")}: {tt(EINGANG_LABEL[z.eingang] || z.eingang)}{z.eingang_am ? " · " + z.eingang_am : ""}</span></div>
            <div className="hint" style={{ margin: 0 }}>{tt("Begründung")}: {z.begruendung}{z.abweichung_grund ? " · " + tt("Abweichung") + ": " + z.abweichung_grund : ""}</div>
            {z.sha256 && <div className="hint fns" style={{ margin: 0 }}>{z.datei_name} · {z.datei_groesse} B · SHA-256 {z.sha256}</div>}
            {(z.ersetzt_datei_ids || []).length > 0 && <div className="hint" style={{ margin: 0 }}>{tt("Archiviert")}: {z.ersetzt_datei_ids.join(", ")}</div>}
          </div>))}</div>
      </div>
    </section>);
}
