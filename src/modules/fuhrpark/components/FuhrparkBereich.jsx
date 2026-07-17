// ============================================================
//  FuhrparkBereich — écran GESTIONNAIRE du Fuhrpark embryonnaire
//  (P3, PLAN-V2 §7-P3 « fahrzeuge embryonnaire » — le cockpit
//  complet avec Ereignisse/Kosten/Fahrten je Fahrzeug arrive en P5).
//  Trois blocs : ① Einstellungen Verbrauch (Auto ET Bus programmables
//  — Wortlaut 17.07) · ② liste des véhicules (TÜV-Ampel, statut,
//  Zuordnung MA historisée) · ③ formulaire ajout/édition.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import {
  FAHRZEUG_STATUS, statusInfo, tuevInfo, effektiverVerbrauch, historieVon,
} from "../logic.js";
import { useFuhrpark } from "../hooks.js";

const lKm = (v) => `${String(v).replace(".", ",")} l/100 km`;
const tagLbl = (iso) => dateLabel(new Date(iso));

const LEERES_FORMULAR = {
  id: null, kennzeichen: "", name: "", typ: "auto",
  verbrauch: "", tuevBis: "", status: "verfuegbar", notiz: "",
};

// ---------- ① Panneau Einstellungen — Verbrauch Auto & Bus ----------
function VerbrauchEinstellungen({ einstellungen, speichern, toast }) {
  const [auto, setAuto] = useState(einstellungen.verbrauchAuto == null ? "" : String(einstellungen.verbrauchAuto));
  const [bus, setBus] = useState(einstellungen.verbrauchBus == null ? "" : String(einstellungen.verbrauchBus));
  const [busy, setBusy] = useState(false);
  const zahl = (s) => clean(s) === "" ? null : parseFloat(String(s).replace(",", "."));
  const tuSpeichern = async () => {
    setBusy(true);
    try {
      await speichern({ verbrauchAuto: zahl(auto), verbrauchBus: zahl(bus) });
      toast && toast("✓ " + tt("Einstellungen gespeichert"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">⚙️</span>
        <span className="sec-t">{tt("EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)")}</span></div>
      <div className="fp-einst">
        <label className="lbl">🚗 {tt("Auto l/100 km")}
          <input className="inp" type="number" step="0.1" min="0" inputMode="decimal"
            value={auto} placeholder="8" onChange={(e) => setAuto(e.target.value)} /></label>
        <label className="lbl">🚐 {tt("Bus l/100 km")}
          <input className="inp" type="number" step="0.1" min="0" inputMode="decimal"
            value={bus} placeholder="12" onChange={(e) => setBus(e.target.value)} /></label>
        <button className="btn-prim fp-einst-btn" disabled={busy} onClick={tuSpeichern}>{tt("Speichern")}</button>
      </div>
      <div className="hint">{tt("Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.")}</div>
    </section>
  );
}

// ---------- ② Carte véhicule : TÜV-Ampel, statut, Zuordnung ----------
function FahrzeugKarte({ f, zuordnungen, einstellungen, mitarbeiter, zuordnen, bearbeiten, toast }) {
  const st = statusInfo(f.status);
  const tuev = tuevInfo(f.tuevBis);
  const v = effektiverVerbrauch(f, einstellungen);
  const [zModus, setZModus] = useState(false);
  const [historie, setHistorie] = useState(false);
  const [busy, setBusy] = useState(false);

  const ma = (mitarbeiter || []).find((m) => m.id === f.mitarbeiterId) || null;
  const offene = historieVon(zuordnungen, f.id).find((z) => !z.bis);
  const maName = (ma && ma.name) || (offene && offene.mitarbeiterName) || f.mitarbeiterId;
  const eintraege = historieVon(zuordnungen, f.id);

  const tuZuordnen = async (mitarbeiterId) => {
    setBusy(true);
    try {
      const m = (mitarbeiter || []).find((x) => x.id === mitarbeiterId) || null;
      await zuordnen({ fahrzeugId: f.id, mitarbeiterId: mitarbeiterId || null, mitarbeiterName: m ? m.name : null });
      toast && toast("✓ " + tt("Zuordnung gespeichert"));
      setZModus(false);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <div className={"kf-item " + st.farbe}>
      <div className="kf-item-h">
        <b className="kf-item-t">{f.typ === "bus" ? "🚐" : "🚗"} {f.kennzeichen}{f.name ? " · " + f.name : ""}</b>
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
        {tuev && (
          <span className={"kf-chip " + tuev.farbe} title={tt("TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.")}>
            TÜV {tagLbl(f.tuevBis)}
            {tuev.stufe === "abgelaufen" ? " · " + tt("abgelaufen")
              : tuev.tage <= 30 ? ` · ${tuev.tage} ${tt("Tage")}` : ""}
          </span>
        )}
      </div>
      <div className="kf-item-z">
        <span>⛽ {lKm(v.wert)}{v.quelle !== "fahrzeug" ? ` (${tt(v.quelle === "einstellung" ? "Einstellung" : "Standard")})` : ""}</span>
        <span>👤 {f.mitarbeiterId ? maName : tt("niemand zugeordnet")}</span>
      </div>
      {f.notiz && <div className="kf-item-g">📝 {f.notiz}</div>}

      <div className="kf-lt-akt no-print">
        <button className="btn-ghost sm" onClick={() => bearbeiten(f)}>✎ {tt("Bearbeiten")}</button>
        <button className="btn-ghost sm" onClick={() => setZModus((x) => !x)}>👤 {tt("Zuordnung ändern")}</button>
        {eintraege.length > 0 &&
          <button className="linkbtn" onClick={() => setHistorie((x) => !x)}>🕓 {tt("Historie")} ({eintraege.length})</button>}
      </div>

      {zModus && (
        <div className="kf-lt-form no-print">
          <label className="lbl">{tt("Zuordnung ändern")}</label>
          <select className="inp" disabled={busy} value={f.mitarbeiterId || ""}
            onChange={(e) => tuZuordnen(e.target.value)}>
            <option value="">{tt("— niemand (Fahrzeug freigeben) —")}</option>
            {(mitarbeiter || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <div className="hint">{tt("Die Zuordnung ist historisiert — jeder Wechsel schließt die alte Periode und öffnet eine neue.")}</div>
        </div>
      )}

      {historie && (
        <div className="fp-hist">
          {!eintraege.length && <div className="hint">{tt("Keine Zuordnungs-Historie.")}</div>}
          {eintraege.map((z) => (
            <div key={z.id} className="fp-hist-z">
              <b>{z.mitarbeiterName || z.mitarbeiterId}</b>
              <span>
                {z.bis
                  ? `${tt("von")} ${tagLbl(z.von)} ${tt("bis")} ${tagLbl(z.bis)}`
                  : `${tt("seit")} ${tagLbl(z.von)}`}
              </span>
              {!z.bis && <span className="kf-chip gruen">{tt("aktiv")}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- ③ Formulaire ajout / édition ----------
function FahrzeugFormular({ start, speichern, schliessen, toast }) {
  const [f, setF] = useState(start);
  const [busy, setBusy] = useState(false);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const tuSpeichern = async () => {
    setBusy(true);
    try {
      await speichern({
        ...f,
        kennzeichen: clean(f.kennzeichen), name: clean(f.name) || null,
        verbrauch: clean(String(f.verbrauch)) === "" ? null : parseFloat(String(f.verbrauch).replace(",", ".")),
        tuevBis: f.tuevBis || null, notiz: clean(f.notiz) || null,
      });
      toast && toast("✓ " + tt("Fahrzeug gespeichert"));
      schliessen();
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };
  return (
    <div className="kf-item blau">
      <div className="kf-item-h"><b className="kf-item-t">
        {f.id ? "✎ " + tt("Fahrzeug bearbeiten") : "＋ " + tt("Fahrzeug hinzufügen")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("Kennzeichen")} *
          <input className="inp" value={f.kennzeichen} placeholder="GG-JS 123"
            onChange={(e) => patch({ kennzeichen: e.target.value })} /></label>
        <label className="lbl">{tt("Bezeichnung (z. B. VW Caddy)")}
          <input className="inp" value={f.name || ""}
            onChange={(e) => patch({ name: e.target.value })} /></label>
        <div className="lbl">{tt("Fahrzeugtyp")}
          <div className="fp-typ">
            {[["auto", "🚗", "Auto"], ["bus", "🚐", "Bus"]].map(([typ, ic, lbl]) => (
              <button key={typ} className={"btn-ghost sm" + (f.typ === typ ? " fp-typ-on" : "")}
                onClick={() => patch({ typ })}>{ic} {tt(lbl)}</button>
            ))}
          </div>
        </div>
        <label className="lbl">{tt("Eigener Verbrauch l/100 km (leer = Einstellung/Standard)")}
          <input className="inp" type="number" step="0.1" min="0" inputMode="decimal"
            value={f.verbrauch == null ? "" : f.verbrauch}
            onChange={(e) => patch({ verbrauch: e.target.value })} /></label>
        <label className="lbl">{tt("TÜV bis")}
          <input className="inp" type="date" value={f.tuevBis || ""}
            onChange={(e) => patch({ tuevBis: e.target.value })} /></label>
        <label className="lbl">{tt("Status")}
          <select className="inp" value={f.status}
            onChange={(e) => patch({ status: e.target.value })}>
            {FAHRZEUG_STATUS.map((s) => <option key={s} value={s}>{tt(statusInfo(s).label)}</option>)}
          </select></label>
        <label className="lbl">{tt("Notiz (optional)")}
          <textarea className="inp ta" rows={2} value={f.notiz || ""}
            onChange={(e) => patch({ notiz: e.target.value })} /></label>
      </div>
      <div className="kf-lt-akt no-print">
        <button className="btn-prim fp-einst-btn" disabled={busy} onClick={tuSpeichern}>{tt("Speichern")}</button>
        <button className="btn-ghost sm" disabled={busy} onClick={schliessen}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

// ---------- Écran ----------
export default function FuhrparkBereich({ mitarbeiter, toast }) {
  const fp = useFuhrpark();
  const [form, setForm] = useState(null); // null | formulaire (LEERES_FORMULAR ou véhicule)

  return (
    <div className="kf-lt">
      <VerbrauchEinstellungen einstellungen={fp.einstellungen}
        speichern={fp.einstellungenSpeichern} toast={toast} />

      <section className="sec">
        <div className="sec-h"><span className="sec-n">🚙</span>
          <span className="sec-t">{tt("FUHRPARK — FAHRZEUGE")} ({fp.fahrzeuge.length})</span>
          <span className="grow" />
          {!form && <button className="btn-ghost sm no-print"
            onClick={() => setForm({ ...LEERES_FORMULAR })}>＋ {tt("Fahrzeug hinzufügen")}</button>}
        </div>
        {fp.laedt && <div className="hint">{tt("Wird geladen …")}</div>}
        {!fp.laedt && !fp.fahrzeuge.length && !form &&
          <div className="hint">{tt("Noch keine Fahrzeuge — lege das erste an.")}</div>}
        <div className="kf-liste">
          {form && <FahrzeugFormular start={form} speichern={fp.speichern}
            schliessen={() => setForm(null)} toast={toast} />}
          {fp.fahrzeuge.map((f) => (
            <FahrzeugKarte key={f.id} f={f} zuordnungen={fp.zuordnungen}
              einstellungen={fp.einstellungen} mitarbeiter={mitarbeiter}
              zuordnen={fp.zuordnen} toast={toast}
              bearbeiten={(x) => setForm({ ...LEERES_FORMULAR, ...x, verbrauch: x.verbrauch == null ? "" : x.verbrauch, notiz: x.notiz || "", tuevBis: x.tuevBis || "" })} />
          ))}
        </div>
        <div className="hint">{tt("TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.")}</div>
      </section>
    </div>
  );
}
