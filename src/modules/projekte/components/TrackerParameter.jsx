// ============================================================
//  T51 · W6 (12.11.2026) — « Parameter » du Nachtrag-Tracker (SPEC §2.1, §6.1).
//  Monté par LvLosePanel SEULEMENT sous read_from["projekte:nachtrag_tracker"] = "an".
//  Seuils, MwSt, Ziel-Rest, dates de prévision (vide = Zeitraum du projet, E15),
//  en-tête du contrat, et la table des Lose : libellé court, Bestell-Nr.,
//  budget commandé (vide = LV netto), NT manuel €, couleur (E12).
//  Écrit par la porte existante (projekteRepository.aendern via `onSpeichern`) ;
//  sans droit `projekte` : lecture seule.
// ============================================================
import { useState } from "react"; import DatumFeld from "../../../components/DatumFeld.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import {
  trackerParameter, losBudget, parameterPatch, eingabenLesen, prozentText, losFarbe, TRACKER_FARBEN, TRACKER_STANDARD,
} from "../trackerEinstellungen.js";

const pct = (x) => (x == null ? "" : String(Math.round(x * 1000) / 10).replace(".", ","));
const zahl = (x) => (x == null || x === "" ? "" : String(x).replace(".", ","));
const deTag = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : "");
const FARB_WORT = { blau: "Blau", petrol: "Petrol", ocker: "Ocker", violett: "Violett" };

/** M10-B3 (04.12) : ne garde que ce qui a changé depuis l'ouverture (règle F5, feldWert.nurGeaendert). Avant : tous les champs
 *  partaient, vide = delete — un budget, un NT manuel, une Bestell-Nr. posés entre-temps par un collègue étaient effacés.
 *  Une photo d'ouverture illisible : tout part, comme avant. */
function nurGeaenderteParameter(vorher, nachher) {
  if (!vorher || vorher.fehler) return nachher;
  const gleich = (a, b) => String(a ?? "") === String(b ?? "");
  const nur = (alt = {}, neu = {}) => Object.fromEntries(Object.entries(neu).filter(([k, v]) => !gleich(v, alt[k])));
  const lose = {};
  for (const [id, l] of Object.entries(nachher.lose || {})) { const d = nur((vorher.lose || {})[id], l); if (Object.keys(d).length) lose[id] = d; }
  return { tracker: nur(vorher.tracker, nachher.tracker), vertrag: nur(vorher.vertrag, nachher.vertrag), lose };
}

function startWerte(projekt) {
  const t = projekt.tracker || {}, v = projekt.vertrag || {};
  return {
    alarm: pct(t.alarm), warn: pct(t.warn), mwst: pct(t.mwst), ziel: pct(t.ziel), toleranzEur: zahl(t.toleranzEur),
    beginn: clean(t.beginn), ende: clean(t.ende),
    auftraggeber: clean(v.auftraggeber), vergabeNr: clean(v.vergabeNr), massnahme: clean(v.massnahme),
    lose: Object.fromEntries((projekt.lose || []).map((l) => [l.id, {
      kurz: clean(l.kurz), bestellNr: clean(l.bestellNr), budgetNetto: zahl(l.budgetNetto), ntManuellNetto: zahl(l.ntManuellNetto), farbe: clean(l.farbe),
    }])),
  };
}

/** M11 (NACHTRAG-MODELL-1203, D2/D3) : `modell` (optionnel) — ni NT manuel €, ni « Budget gesamt » du Tracker (le budget
 *  du modèle = Σ positions × prix, dans le Cockpit). Absent = l'écran d'aujourd'hui. */
export default function TrackerParameter({ projekt = {}, nachtraege = [], darf = false, onSpeichern = null, modell = false, zahlen = null }) {   // M11 (revue M3) : `zahlen` = { [losId]: { lvNetto, lvBrutto, ntRegisterNetto } } du MOTEUR du modèle — un seul calcul ; absent = losBudget
  const [start] = useState(() => startWerte(projekt)); const [f, setF] = useState(start);   // M10-B3 : la photo d'ouverture — seuls les champs changés depuis partent
  const [fehler, setFehler] = useState("");
  const par = trackerParameter(projekt);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const setLos = (id, k) => (e) => setF((x) => ({ ...x, lose: { ...x.lose, [id]: { ...(x.lose[id] || {}), [k]: e.target.value } } }));
  const speichern = async () => {
    const r = eingabenLesen(f);
    if (r.fehler) { setFehler(r.fehler); return; }
    setFehler("");
    if (onSpeichern) await onSpeichern(parameterPatch(nurGeaenderteParameter(eingabenLesen(start), r)));
  };
  const feld = (k, label, platz, breit = false) => (
    <label className={breit ? "f2" : undefined}><span className="lbl">{tt(label)}</span>
      <input className="inp" data-testid={`tp-${k}`} value={f[k]} placeholder={platz} readOnly={!darf} onChange={set(k)} /></label>
  );
  return (
    <section className="sec" data-testid="tracker-parameter">
      <div className="sec-h"><span className="sec-t">{tt("PARAMETER (Nachtrag-Tracker)")}</span></div>
      <div className="sec-b">
        <div className="fgrid">
          {feld("alarm", "Alarm-Schwelle (Rest ≤) %", pct(par.alarm))}
          {feld("warn", "Warn-Schwelle (Rest ≤) %", pct(TRACKER_STANDARD.warn))}
          {feld("mwst", "MwSt.-Satz %", pct(TRACKER_STANDARD.mwst))}
          {feld("ziel", "NT-Vorschlag: Ziel-Rest %", pct(TRACKER_STANDARD.ziel))}
          {feld("toleranzEur", "Toleranz RE – LN (€)", zahl(TRACKER_STANDARD.toleranzEur))}
          <label><span className="lbl">{tt("Projektbeginn")}</span>
            <DatumFeld className="inp" data-testid="tp-beginn" value={f.beginn} disabled={!darf} onChange={set("beginn")} />
            {!f.beginn && par.beginnAusProjekt && <span className="fns" data-testid="tp-beginn-projekt">{tt("aus dem Projekt")}: {deTag(par.beginn)}</span>}</label>
          <label><span className="lbl">{tt("Projektende (Prognose)")}</span>
            <DatumFeld className="inp" data-testid="tp-ende" value={f.ende} disabled={!darf} onChange={set("ende")} />
            {!f.ende && par.endeAusProjekt && <span className="fns" data-testid="tp-ende-projekt">{tt("aus dem Projekt")}: {deTag(par.ende)}</span>}</label>
          {feld("auftraggeber", "Auftraggeber", "", true)}
          {feld("vergabeNr", "Vergabe-Nr.", "")}
          {feld("massnahme", "Maßnahme", "", true)}
        </div>
        <div className="fns" data-testid="tp-wirksam">{tt("Wirksam")}: {tt("Alarm")} {prozentText(par.alarm)} · {tt("Achtung")} {prozentText(par.warn)} · {tt("MwSt.")} {prozentText(par.mwst)} · {tt("Ziel-Rest")} {prozentText(par.ziel)}</div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl" data-testid="tp-lose">
            <thead><tr>
              <th>{tt("Los")}</th><th>{tt("Kurzname")}</th><th>{tt("Bestell-Nr.")}</th><th>{tt("Zeitraum")}</th>
              <th className="r">{tt("LV netto")}</th><th className="r">{tt("LV brutto")}</th><th className="r">{tt("Budget netto (bestellt)")}</th>
              {!modell && <th className="r">{tt("NT genehmigt netto (manuell)")}</th>}<th className="r">{tt("NT aus Register")}</th>{!modell && <th className="r">{tt("Budget gesamt netto")}</th>}<th>{tt("Farbe")}</th>
            </tr></thead>
            <tbody>
              {(projekt.lose || []).map((l, i) => {
                const b = (modell && zahlen && zahlen[l.id]) || losBudget(l, nachtraege, par); const e = f.lose[l.id] || {};
                return (
                  <tr key={l.id} data-testid={`tp-los-${l.projektNr}`}>
                    <td><span aria-hidden="true" style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, marginRight: 6, background: losFarbe(l, i) }} />{l.projektNr}</td>
                    <td><input className="inp w-kurz" aria-label={`${tt("Kurzname")} ${l.projektNr}`} value={e.kurz || ""} placeholder={`Los ${i + 1}`} readOnly={!darf} onChange={setLos(l.id, "kurz")} /></td>
                    <td><input className="inp w-kurz" aria-label={`${tt("Bestell-Nr.")} ${l.projektNr}`} value={e.bestellNr || ""} readOnly={!darf} onChange={setLos(l.id, "bestellNr")} /></td>
                    <td className="fns">{l.zeitraum && l.zeitraum.von ? `${deTag(l.zeitraum.von)} – ${deTag(l.zeitraum.bis)}` : "—"}</td>
                    <td className="r tnum" data-testid="tp-lv-netto">{euro(b.lvNetto)}</td>
                    <td className="r tnum">{euro(b.lvBrutto)}</td>
                    <td className="r"><input className="inp w-betrag" aria-label={`${tt("Budget netto")} ${l.projektNr}`} value={e.budgetNetto || ""} placeholder={zahl(b.lvNetto)} readOnly={!darf} onChange={setLos(l.id, "budgetNetto")} /></td>
                    {!modell && <td className="r"><input className="inp w-betrag" aria-label={`${tt("NT manuell")} ${l.projektNr}`} value={e.ntManuellNetto || ""} placeholder="0" readOnly={!darf} onChange={setLos(l.id, "ntManuellNetto")} />
                      {b.ntManuellAbweichung && <div className="fns" data-testid="tp-nt-abweichung">{tt("Menge NT manuell × Preis")}: {euro(b.ntManuellMengenWert)}</div>}</td>}
                    <td className="r tnum" data-testid={modell ? "tp-nt-register" : undefined}>{euro(b.ntRegisterNetto)}</td>
                    {!modell && <td className="r tnum" data-testid="tp-budget-gesamt">{euro(b.gesamtNetto)}</td>}
                    <td><JosanWahl className="inp" aria-label={`${tt("Farbe")} ${l.projektNr}`} value={e.farbe || ""} disabled={!darf} onChange={setLos(l.id, "farbe")}>
                      <option value="">{tt("Standard")}</option>
                      {Object.keys(TRACKER_FARBEN).map((k) => <option key={k} value={k}>{tt(FARB_WORT[k])}</option>)}
                    </JosanWahl></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {fehler && <div className="hint" role="alert" data-testid="tp-fehler">{tt(fehler)}</div>}
        {darf && <div className="fakt no-print"><button type="button" className="btn-dark" data-testid="tp-speichern" style={{ minHeight: 44 }} onClick={speichern}>{tt("Parameter speichern")}</button></div>}
      </div>
    </section>
  );
}
