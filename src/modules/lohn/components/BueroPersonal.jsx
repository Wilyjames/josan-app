// ============================================================
//  28.10.2026 · EXT-15 · DER SCHIRM « BÜRO-PERSONAL » (Entscheid 2).
//
//  Inhaber 28.10 : « créer un Mitarbeiter-Stammdaten uniquement pour les
//  mitarbeiter qui travaillent au bureau. Ils n'ont pas nécessairement besoin
//  de compte dans l'app … mais tout le Lohn du personnel du bureau doit être
//  abgerechnet dans l'app. »
//
//  Liste NUR `einsatzbereich: "buero"` ; anlegen / bearbeiten / austreten mit
//  Name, Eintritt, Austritt, DATEV-PNr. (gleiches Feld, gleiche Prüfung wie
//  EXT-06b), Konditionen (Fixgehalt oder Stundenlohn), Soll Tag/Woche/Monat,
//  Urlaubsanspruch. Kein Konto nötig ; ein Konto bleibt über den bestehenden
//  Weg (Stammdaten › Einladen) optional.
//
//  OHNE GESTE KEINE SCHREIBUNG : das Öffnen liest (Büro-Konditionen), es
//  schreibt nichts. Jede Schreibung ist ein Klick auf « Speichern » /
//  « Anlegen » / « Austreten ».
//  Rechte aus EINER Quelle : `bueroPersonal.js` (wie am Server).
// ============================================================
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { euro, uid } from "../../../lib/format.js";
import { berlinDatum, heuteIso } from "../../../lib/dates.js";
import { datevPnrEingabe } from "../../../lib/datevPersonalnr.js";
import { bueroPersonal } from "../../../lib/einsatzbereich.js";
import { verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js";
import { grundlohnAm } from "../../../lib/lohn.js";
import { bueroRepository, bueroSoll, BUERO_QK } from "../buero.js";
import {
  siehtBueroPersonal, darfBueroAnlegen, darfFicheAendern, darfBueroKonditionen, darfDatevPnr,
  bueroPersonAnlegen, bueroFicheAendern, bueroKonditionenSetzen, istAusgetreten,
  FICHE_RECHT_FEHLT, KONDITION_RECHT_FEHLT, DATEV_PNR_RECHT_FEHLT,
} from "../bueroPersonal.js";

const LEER = { name: "", eintritt: "", austritt: "", datevPersonalnr: "", urlaubTage: "",
  modus: "fix", fixgehalt: "", stundenlohn: "", stundenTag: "", stundenWoche: "", stundenMonat: "" };

const tag = (iso) => (iso ? berlinDatum(iso) : "—");


export default function BueroPersonal({ sd, drole, toast = null, mutiere = null, schreibRechte = null }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: [...BUERO_QK, "personal-konfig"], queryFn: () => bueroRepository.konfigListe() });
  const konfig = q.data || {};
  const liste = useMemo(() => bueroPersonal((sd && sd.mitarbeiter) || []), [sd]);
  const [offen, setOffen] = useState(null);         // null | "neu" | maId
  const [form, setForm] = useState(LEER);
  const [start, setStart] = useState(LEER);         // was beim Öffnen galt : nur Geändertes wird geschrieben
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [ehemalige, setEhemalige] = useState(false);

  if (!siehtBueroPersonal(drole)) return null;
  const anlegen = darfBueroAnlegen(drole) && !!mutiere;
  const konditionen = darfBueroKonditionen(drole, schreibRechte);
  const pnr = darfDatevPnr(drole);
  const wer = akteurPerson(verlaufAkteur()) || tt("Lohnbüro");
  const heute = heuteIso();
  const sichtbar = liste.filter((m) => ehemalige || !istAusgetreten(m, heute));

  const oeffnen = (ma) => {
    setFehler("");
    if (!ma) { setForm(LEER); setStart(LEER); setOffen("neu"); return; }
    const k = konfig[ma.id] || {};
    const satz = grundlohnAm(sd, ma.id, heuteIso());
    const f = { ...LEER, name: ma.name || "", eintritt: ma.eintritt || "", austritt: ma.austritt || "",
      datevPersonalnr: ma.datevPersonalnr || "", urlaubTage: ma.urlaubTage ?? "",
      modus: k.modus === "fix" ? "fix" : "stunden", fixgehalt: k.fixgehalt ?? "", stundenlohn: satz > 0 ? String(satz) : "",
      stundenTag: k.stundenTag ?? "", stundenWoche: k.stundenWoche ?? "", stundenMonat: k.stundenMonat ?? "" };
    setForm(f); setStart(f); setOffen(ma.id);
  };
  const set = (f) => (e) => setForm({ ...form, [f]: f === "datevPersonalnr" ? datevPnrEingabe(e.target.value) : e.target.value });
  const kWerte = () => ({ modus: form.modus, fixgehalt: form.fixgehalt, stundenlohn: form.stundenlohn,
    stundenTag: form.stundenTag, stundenWoche: form.stundenWoche, stundenMonat: form.stundenMonat });

  const speichern = async () => {
    setLaeuft(true); setFehler("");
    try {
      if (offen === "neu") {
        const r = await bueroPersonAnlegen({ sd, id: uid(), felder: form, k: konditionen ? kWerte() : null,
          mutiere, drole, akteur: wer, schreibRechte });
        if (!r.ok) { setFehler(r.fehler); return; }
        if (r.hinweis) toast && toast(r.hinweis, "warn");
        toast && toast(`✓ ${r.fiche.name} · ${tt("als Büro-Personal angelegt")}`);
      } else {
        const ma = liste.find((m) => m.id === offen);
        if (darfFicheAendern(drole, ma) && mutiere) {
          const felder = { name: form.name, eintritt: form.eintritt, austritt: form.austritt, urlaubTage: form.urlaubTage };
          if (pnr) felder.datevPersonalnr = form.datevPersonalnr;
          const r = await bueroFicheAendern({ sd, maId: offen, felder, mutiere, drole });
          if (!r.ok) { setFehler(r.fehler); return; }
        }
        const kGeaendert = ["modus", "fixgehalt", "stundenTag", "stundenWoche", "stundenMonat"].some((f) => String(form[f] ?? "") !== String(start[f] ?? ""));
        const satzGeaendert = String(form.stundenlohn ?? "") !== String(start.stundenlohn ?? "");
        if (konditionen && (kGeaendert || satzGeaendert)) await bueroKonditionenSetzen({ maId: offen, k: { ...kWerte(), stundenlohn: satzGeaendert ? form.stundenlohn : "" }, ab: form.eintritt && form.eintritt > heute ? form.eintritt : heute,
          akteur: wer, drole, schreibRechte });
        toast && toast(`✓ ${form.name} · ${tt("gespeichert")}`);
      }
      try { qc.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
      setOffen(null);
    } catch (e) { setFehler(e && e.message ? e.message : String(e)); }
    finally { setLaeuft(false); }
  };

  const austreten = async (ma) => {
    const datum = form.austritt || heute;
    setLaeuft(true); setFehler("");
    try {
      const r = await bueroFicheAendern({ sd, maId: ma.id, felder: { austritt: datum }, mutiere, drole });
      if (!r.ok) { setFehler(r.fehler); return; }
      toast && toast(`✓ ${ma.name} · ${tt("Austritt")} ${tag(datum)}`);
      setOffen(null);
    } finally { setLaeuft(false); }
  };

  const ficheGesperrt = offen === "neu" ? !anlegen : !darfFicheAendern(drole, liste.find((m) => m.id === offen));

  return (
    <section className="sec" data-anker="lohn.buero-personal">
      <div className="sec-h"><span className="sec-n">👥</span>
        <span className="sec-t">{tt("BÜRO-PERSONAL")} ({sichtbar.length})</span>
        <span className="grow" />
        {anlegen && <button className="btn-prim sm no-print" onClick={() => oeffnen(null)}>{tt("+ Büro-Mitarbeiter")}</button>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Mitarbeiter im Büro: eigene Stammdaten, kein App-Konto nötig. Sie erscheinen in keinem Baustellen-Ablauf (Wochenplan, Disposition, LN, Kraftstoff, Fahrgemeinschaft, Unterkunft) — ihr Lohn läuft über Lohn › Büro.")}</div>
        {!anlegen && <div className="hint" role="note">🔒 {tt(FICHE_RECHT_FEHLT)}</div>}
        {!konditionen && <div className="hint" role="note">🔒 {tt(KONDITION_RECHT_FEHLT)}</div>}
        <label className="lbl no-print"><input type="checkbox" checked={ehemalige} onChange={(e) => setEhemalige(e.target.checked)} /> {tt("Ausgetretene zeigen")}</label>
        {!sichtbar.length
          ? <div className="fns" data-anker="lohn.buero-personal.leer">{tt("Noch kein Büro-Personal. Neu anlegen, oder auf der Mitarbeiter-Fiche (Stammdaten) „Einsatzbereich: Büro“ wählen.")}</div>
          : <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
            <thead><tr><th>{tt("Name")}</th><th>{tt("Eintritt")}</th><th>{tt("Austritt")}</th><th>{tt("DATEV-PNr.")}</th>
              <th>{tt("Konditionen")}</th><th>{tt("Soll")}</th><th>{tt("Urlaub/J.")}</th><th /></tr></thead>
            <tbody>{sichtbar.map((m) => {
              const k = konfig[m.id] || null;
              const s = bueroSoll(k);
              const std = grundlohnAm(sd, m.id, heute);
              const kText = k && k.modus === "fix" && +k.fixgehalt > 0 ? `${tt("Fixgehalt")} ${euro(+k.fixgehalt)}`
                : std > 0 ? `${tt("Stundenlohn")} ${euro(+std)}/h` : "—";
              return (<tr key={m.id} data-ma-id={m.id}>
                <td data-lbl={tt("Name")}><b>{m.name}</b>{istAusgetreten(m, heute) && <span className="fns"> · {tt("ausgetreten")}</span>}</td>
                <td data-lbl={tt("Eintritt")}>{tag(m.eintritt)}</td>
                <td data-lbl={tt("Austritt")}>{tag(m.austritt)}</td>
                <td data-lbl={tt("DATEV-PNr.")}>{m.datevPersonalnr || "—"}</td>
                <td data-lbl={tt("Konditionen")}>{kText}</td>
                <td data-lbl={tt("Soll")}>{[s.tag && `${s.tag} h/${tt("Tag")}`, s.woche && `${s.woche} h/${tt("Woche")}`, s.monat && `${s.monat} h/${tt("Monat")}`].filter(Boolean).join(" · ") || "—"}</td>
                <td data-lbl={tt("Urlaub/J.")}>{m.urlaubTage ?? "—"}</td>
                <td className="no-print"><button className="btn-ghost sm" onClick={() => oeffnen(m)}>{tt("Bearbeiten")}</button></td>
              </tr>);
            })}</tbody></table></div>}

        {offen && <div className="ln-panel no-print" style={{ marginTop: 12 }} data-anker="lohn.buero-personal.form">
          <div className="ln-panel-t">{offen === "neu" ? tt("Neuer Büro-Mitarbeiter") : `${tt("Büro-Mitarbeiter bearbeiten")} · ${form.name}`}</div>
          <div className="fgrid" style={{ marginTop: 8 }}>
            <label>{tt("Name")} *<input className="inp" value={form.name} disabled={ficheGesperrt} onChange={set("name")} /></label>
            <label>{tt("Eintritt")}<DatumFeld className="inp" value={form.eintritt} disabled={ficheGesperrt} onChange={set("eintritt")} /></label>
            <label>{tt("Austritt")}<DatumFeld className="inp" value={form.austritt} disabled={ficheGesperrt} onChange={set("austritt")} /></label>
            <label>{tt("DATEV-PNr.")}<input className="inp" inputMode="numeric" maxLength={5} value={form.datevPersonalnr}
              disabled={ficheGesperrt || !pnr} title={pnr ? tt("DATEV-Personalnummer: 1–5 Ziffern, eindeutig") : tt(DATEV_PNR_RECHT_FEHLT)} onChange={set("datevPersonalnr")} /></label>
            <label>{tt("Urlaubsanspruch (Tage/Jahr)")}<input className="inp" type="number" min="0" max="60" value={form.urlaubTage} disabled={ficheGesperrt} onChange={set("urlaubTage")} /></label>
          </div>
          <div className="fgrid" style={{ marginTop: 8 }}>
            <label>{tt("Modus")}
              <JosanWahl className="inp" value={form.modus} disabled={!konditionen} onChange={set("modus")}>
                <option value="fix">{tt("Fixgehalt (monatlich)")}</option>
                <option value="stunden">{tt("Stundenlohn (Grundlohn)")}</option>
              </JosanWahl></label>
            {form.modus === "fix"
              ? <label>{tt("Fixgehalt (€/Monat)")}<input className="inp" inputMode="decimal" value={form.fixgehalt} disabled={!konditionen} onChange={set("fixgehalt")} /></label>
              : <label>{tt("Stundenlohn (€/h)")}<input className="inp" inputMode="decimal" value={form.stundenlohn} disabled={!konditionen} onChange={set("stundenlohn")} /></label>}
            <label>{tt("Soll Tag (h)")}<input className="inp" inputMode="decimal" value={form.stundenTag} disabled={!konditionen} onChange={set("stundenTag")} /></label>
            <label>{tt("Soll Woche (h)")}<input className="inp" inputMode="decimal" value={form.stundenWoche} disabled={!konditionen} onChange={set("stundenWoche")} /></label>
            <label>{tt("Soll Monat (h)")}<input className="inp" inputMode="decimal" value={form.stundenMonat} disabled={!konditionen} onChange={set("stundenMonat")} /></label>
          </div>
          {fehler && <div className="hint" role="alert">{fehler}</div>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            <button className="btn-prim" disabled={laeuft || (ficheGesperrt && !konditionen)} onClick={speichern}>
              {offen === "neu" ? tt("Anlegen") : tt("Speichern")}</button>
            {offen !== "neu" && !ficheGesperrt && <button className="btn-ghost" disabled={laeuft}
              title={tt("Setzt das Austrittsdatum (leer = heute). Die Fiche bleibt, der letzte Monat wird abgerechnet.")}
              onClick={() => austreten(liste.find((m) => m.id === offen))}>{tt("Austreten")}</button>}
            <button className="btn-ghost" disabled={laeuft} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>}
      </div>
    </section>
  );
}
