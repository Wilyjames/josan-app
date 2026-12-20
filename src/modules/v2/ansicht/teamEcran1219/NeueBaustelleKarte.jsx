// ============================================================
//  K-TEAM-ECRAN (compte 3, 19.12.2026) · NeueBaustelleKarte.jsx — « Neue Baustelle » sur le plan réel (concept 7.7, 7.8 ;
//  R40-R43). Clé concept:v2_team_ecran_1219 AUS (ou echte_daten, ou la clé du moteur AUS) : rend null, rien n'est calculé.
//  Une colonne par date possible (date négociable) ou la date imposée ; équipe complète oui/non ; premier manque ; Std.
//  prêtes sur Std. demandées dit en clair ; nuitées-personnes nuit par nuit. Lecture seule : rien n'est écrit ni réservé,
//  le Wochenplan réel ne change pas. Statuts en TEXTE (jamais par la seule couleur). Classes de v2/ansicht/stil.js (V2Stil).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { teamEcranAn } from "./schalter.js";
import { teamEcranModell, MAX_TAGE_NOETIG } from "./modell.js";

const Zahl = ({ v }) => (v == null ? tt("nicht gelesen") : String(v));

export default function NeueBaustelleKarte({ stand, L, an, anfang = null }) {   // anfang : état initial (bancs) — { auswahl, fest, tageNoetig, stundenJeTag }
  const offen = teamEcranAn(an);
  const [auswahl, setAuswahl] = useState(() => (anfang && Array.isArray(anfang.auswahl) ? anfang.auswahl : []));
  const [fest, setFest] = useState(() => (anfang && anfang.fest) || null);
  const [noetig, setNoetig] = useState(() => (anfang && anfang.tageNoetig) || 1);
  const [std, setStd] = useState(() => (anfang && anfang.stundenJeTag) || 8);
  const m = useMemo(() => (offen ? teamEcranModell(stand, { auswahl, festTag: fest, tageNoetig: noetig, stundenJeTag: std, L, an }) : null),
    [offen, stand, auswahl, fest, noetig, std, L, an]);
  if (!m) return null;
  const umschalten = (id) => setAuswahl((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  const z = m.zeitraum, u = m.unterkunft;
  return (
    <div className="v2e-karte" data-v2-team-ecran="" data-zustand={z.zustand} aria-label={tt("Neue Baustelle · Team und Unterkunft")}>
      <div className="v2e-stapel" style={{ gap: ".25rem" }}>
        <p className="v2e-ueber">{tt("Neue Baustelle · Simulation, der Wochenplan bleibt unverändert")}</p>
        <h3>{m.wocheText || tt("Keine Woche gelesen")}</h3>
      </div>

      <fieldset className="v2e-stapel" data-v2-team-wahl="">
        <legend className="v2e-leise">{tt("Team")} {m.stammdaten === "gelesen" ? "" : `· ${tt("Stammdaten: nicht gelesen")}`}</legend>
        <div className="v2e-wahl">{m.wahl.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.gewaehlt} onClick={() => umschalten(p.id)}>{p.wer}</button>
        ))}</div>
      </fieldset>

      <fieldset className="v2e-stapel" data-v2-team-termin="">
        <legend className="v2e-leise">{tt("Termin")}</legend>
        <div className="v2e-wahl">
          <button type="button" aria-pressed={!m.fest} onClick={() => setFest(null)}>{tt("verhandelbar (jeder Tag der Woche)")}</button>
          {m.tageDerWoche.map((t) => (
            <button key={t.iso} type="button" aria-pressed={m.fest === t.iso} onClick={() => setFest(t.iso)}>{tt("fest")}: {t.tag}</button>
          ))}
        </div>
        <div className="v2e-reihe">
          <span>{tt("Zusammenhängende Tage")}: <b className="v2e-zahl" data-v2-tage="">{m.tageNoetig}</b></span>
          <button type="button" className="v2e-knopf" data-klein="" disabled={m.tageNoetig <= 1} onClick={() => setNoetig((n) => Math.max(1, n - 1))} aria-label={tt("ein Tag weniger")}>−</button>
          <button type="button" className="v2e-knopf" data-klein="" disabled={m.tageNoetig >= MAX_TAGE_NOETIG} onClick={() => setNoetig((n) => Math.min(MAX_TAGE_NOETIG, n + 1))} aria-label={tt("ein Tag mehr")}>+</button>
          <span>{tt("Std. je Person und Tag")}: <b className="v2e-zahl" data-v2-std="">{m.stundenJeTag}</b></span>
          <button type="button" className="v2e-knopf" data-klein="" disabled={m.stundenJeTag <= 1} onClick={() => setStd((n) => Math.max(1, n - 1))} aria-label={tt("eine Std. weniger")}>−</button>
          <button type="button" className="v2e-knopf" data-klein="" disabled={m.stundenJeTag >= 12} onClick={() => setStd((n) => Math.min(12, n + 1))} aria-label={tt("eine Std. mehr")}>+</button>
        </div>
      </fieldset>

      <div className="v2e-reihe" data-v2-team-quellen="">{Object.entries(m.quellen).map(([k, v]) => (
        <span key={k} className="v2e-chip" data-gelesen={v === "gelesen" ? "ja" : "nein"}>{tt(k)}: {tt(v)}</span>
      ))}</div>

      {z.zustand === "keine_eingabe" ? <p className="v2e-leise" data-v2-team-leer="">{tt("Wähle das Team: dann zeigt jede Spalte, ob das ganze Team an diesem Tag kann.")}</p> : (
        <>
          <div className="v2e-scroll">
            <table className="v2e-plan" data-tabelle="neue-baustelle-tage">
              <thead><tr><th scope="col">{tt("Tag")}</th>{z.tage.map((t) => <th key={t.iso} scope="col">{t.tag}</th>)}</tr></thead>
              <tbody>
                <tr data-zeile="ganzes-team"><th scope="row">{tt("Ganzes Team frei")}</th>{z.tage.map((t) => (
                  <td key={t.iso} data-gemeinsam={t.gemeinsam ? "ja" : "nein"}>{z.quellen.Abwesenheiten === "gelesen" ? tt(t.gemeinsam ? "ja" : "nein") : tt("nicht gelesen")}</td>
                ))}</tr>
                <tr data-zeile="frei"><th scope="row">{tt("Personen frei")}</th>{z.tage.map((t) => (
                  <td key={t.iso}><Zahl v={t.frei} />{t.frei == null ? "" : ` / ${z.personen}`}</td>
                ))}</tr>
                <tr data-zeile="erster-mangel"><th scope="row">{tt("Erster Mangel")}</th>{z.tage.map((t) => (
                  <td key={t.iso}>{t.ersterMangel ? tt(t.ersterMangel) : "—"}</td>
                ))}</tr>
              </tbody>
            </table>
          </div>
          <p className="v2e-zahl" data-v2-std-bereit="">{z.stundenBereit == null ? `${tt("Std. bereit")}: ${tt("nicht gelesen")} (${z.stundenGefragt} ${tt("Std. angefragt")})` : `${z.stundenBereit} ${tt("von")} ${z.stundenGefragt} ${tt("Std. bereit")}`}</p>

          <div className="v2e-scroll">
            <table className="v2e-plan" data-tabelle="neue-baustelle-naechte">
              <thead><tr><th scope="col">{tt("Nacht")}</th>{m.naechte.map((n) => <th key={n.iso} scope="col">{n.tag}</th>)}</tr></thead>
              <tbody>
                <tr data-zeile="personennaechte"><th scope="row">{tt("Personennächte nachgewiesen")}</th>{m.naechte.map((n) => (
                  <td key={n.iso}><Zahl v={n.nachgewiesen} /> / {n.soll}</td>
                ))}</tr>
                {u.personen.map((p, i) => (
                  <tr key={i} data-zeile="person"><th scope="row">{p.wer}</th>{p.zellen.map((c) => (
                    <td key={c.iso} data-stand={c.stand}>{tt(c.stand)}</td>
                  ))}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="v2e-stapel" data-v2-team-texte="">{m.texte.map((t, i) => <p key={i} className="v2e-leise">{tt(t)}</p>)}</div>
    </div>
  );
}
