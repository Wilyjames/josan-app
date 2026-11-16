// ============================================================
//  PROJEKTIERUNG · L'ÉCRAN
//
//  Ordre du propriétaire (16.11.2026) : sur un SiPla, déterminer et faire la
//  Projektierung automatiquement ; le tout relié au Wochenplan et à l'app ;
//  toutes les voies, toutes les mesures, tous les équipements.
//
//  L'écran ne calcule rien : il dépose le PDF, appelle le lecteur, le modèle
//  et les règles, et montre ce qui en sort. Le PDF est lu DANS le navigateur :
//  il ne part vers aucun service, et il n'est pas gardé (il porte des noms).
//
//  Tout passe par le DOSSIER (dossier.js) : ce que le planificateur saisit,
//  règle ou acquitte y laisse une ligne, et la feuille ne sort qu'après le
//  contrôle par une deuxième personne (DossierAblauf.jsx). Tant que
//  l'enregistrement du module n'est pas posé, le dossier vit dans la page :
//  il se perd à la fermeture, et l'écran le dit.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import SchirmKopf from "../../schale/components/SchirmKopf.jsx";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { siplaSeiten } from "../siplaLesen.js";
import { siplaModell } from "../siplaModell.js";
import { ZUSTAND, blattOptionen, dossierAnlegen, modellMitKorrekturen, optionSetzen, planVon } from "../dossier.js";
import { hinweisText } from "../hinweisText.js";
import { offeneSipla, schichtenZumPlan } from "../wochenplan.js";
import { kmText } from "../schema.js";
import { PARAMETER } from "../regelwerk.js";
import DossierAblauf from "./DossierAblauf.jsx";
import SystemAbschnitt from "./SystemAbschnitt.jsx";
import WeitereAbschnitt from "./WeitereAbschnitt.jsx";
import LageplanAbschnitt from "./LageplanAbschnitt.jsx";
import LfBereich from "./LfBereich.jsx";
import { ZahlFeld } from "./felder.jsx";

const REIHEN = [
  ["sperrung", "Sperrung"], ["festeAbsperrung", "Feste Absperrung"], ["raeumzeit", "Räumzeit [s]"],
  ["zuschlag", "Sicherheitszuschlag [s]"], ["frist", "Sicherheitsfrist [s]"], ["annaeherungsstrecke", "Annäherungsstrecke [m]"],
  ["signal", "Warnsignal"], ["arbeitsunterbrechung", "Arbeitsunterbrechung"],
];
// Les réglages offerts à l'écran : [paramètre, libellé]. Les autres gardent
// leur valeur par défaut ; tous sont décrits, avec leur source, dans regelwerk.js.
const REGEL_ZAHLEN = [
  ["sicherheitszuschlagS", "Sicherheitszuschlag [s]"], ["raeumzeitAglS", "Räumzeit im gewarnten Arbeitsgleis [s]"],
  ["raeumzeitNglS", "Räumzeit im Nachbargleis [s]"], ["abstandWarngeberM", "Abstand der Warngeber [m]"],
  ["faElementLaengeM", "Feste Absperrung: Länge eines Elements [m]"], ["faUeberstandM", "Feste Absperrung: Überstand je Seite [m]"],
];
const REGEL_WAHLEN = [
  ["asVerfahren", "Ermittlung der Annäherungsstrecke"], ["laVerfahren", "Herabgesetzte Geschwindigkeit gilt"], ["einschaltungWahl", "Einschaltung, wenn die BzS sie offen lässt"],
];
const REGEL_SCHALTER = [
  ["maschineneigeneWarnanlage", "Maschineneigene Warnanlage im nicht gesperrten Gleis (150 m mehr)"],
  ["handschalterVerlaengerung", "Handschalter im nicht gesperrten Gleis (150 m mehr)"],
];
const WAHL_WORT = {
  tabelle: "nach amtlicher Tabelle", stufe: "nächste Stufe von 20 km/h, dann Formel", formel: "genaue Geschwindigkeit, Formel",
  durchgehend: "auf der ganzen Annäherungsstrecke", arbeitsstelle: "nur an der Arbeitsstelle (Langsamfahrstelle)",
  handschalter: "Sicherungsposten mit Handschalter", technisch: "technische Detektion", posten: "Sicherungsposten ohne Warnsystem",
};
const WAHL_WERTE = { asVerfahren: PARAMETER.asVerfahren.werte, laVerfahren: PARAMETER.laVerfahren.werte, einschaltungWahl: ["handschalter", "technisch", "posten"] };
const HERKUNFT_WORT = ["Standard", "Vorgabe des Hauses", "aus dem Plan gelesen", "hier eingestellt"];
const REFUS_SATZ = {
  wert_ausserhalb_regel: "Dieser Wert liegt außerhalb der Grenzen der Regel und wurde nicht übernommen.",
  akteur_fehlt: "Ohne den Namen des Bearbeiters wird nichts in das Dossier eingetragen.",
  feld_unbekannt: "Diese Angabe gehört nicht zum Dossier.",
};
const zelle = (v) => (v == null ? "—" : v === "gestrichen" ? "—" : String(v));
const jetzt = () => new Date().toISOString();
const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `pj-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
// Les réglages de la maison : vides tant que l'enregistrement du module n'est pas posé.
const HAUS = Object.freeze({});

export default function ProjektierungBereich({ data, toast, oeffneZiel, akteur: akteurName, firma }) {
  const [dossier, setDossier] = useState(null);
  const [datei, setDatei] = useState(null);
  const [lesung, setLesung] = useState(null);
  const [liest, setLiest] = useState(false);
  const [zeichnungen, setZeichnungen] = useState({});
  const akteur = useMemo(() => {
    const name = akteurPerson(akteurName) || akteurPerson(verlaufAkteur());
    return name ? { id: name, name } : null;
  }, [akteurName]);
  const weeks = useMemo(() => (data && Array.isArray(data.weeks) ? data.weeks : []), [data]);
  const offen = useMemo(() => offeneSipla(weeks, dossier ? [dossier.nummer] : []), [weeks, dossier]);
  const plan = useMemo(() => (dossier ? planVon(dossier, { haus: HAUS }) : null), [dossier]);
  const m = useMemo(() => (dossier ? modellMitKorrekturen(dossier.modell, dossier.korrekturen) : null), [dossier]);
  const schichten = useMemo(() => (dossier ? schichtenZumPlan(weeks, dossier.modell.kopf) : null), [weeks, dossier]);
  const optionen = (dossier && dossier.optionen) || {};
  const imEntwurf = Boolean(dossier) && dossier.zustand === ZUSTAND.ENTWURF;
  const gesperrt = !imEntwurf;

  /** Un réglage du dossier. Rend `false` quand le dossier refuse (borne d'une règle, pas d'acteur). */
  function setzen(feld, wert) {
    const r = optionSetzen(dossier, { feld, wert, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); return false; }
    setDossier(r.dossier);
    return true;
  }

  async function dateiLesen(f) {
    if (!f) return;
    setLiest(true);
    try {
      const pdfjs = await pdfjsLaden();
      const { seiten, unklareKaestchen } = await siplaSeiten(pdfjs, await f.arrayBuffer());
      const modell = siplaModell(seiten);
      const r = dossierAnlegen({ id: neueId(), modell, datei: { name: f.name }, akteur, zeit: jetzt() });
      if (r.fehler) {
        if (toast) toast(tt(r.fehler === "akteur_fehlt" ? REFUS_SATZ.akteur_fehlt : "Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10."));
        return;
      }
      setDossier(r.dossier); setDatei(f); setZeichnungen({});
      setLesung({ unklar: unklareKaestchen.length, seitenzahl: seiten.length });
    } catch {
      if (toast) toast(tt("Die Datei konnte nicht gelesen werden."));
    } finally { setLiest(false); }
  }

  return (
    <div data-anker="projektierung">
      <SchirmKopf titel="Projektierung" anker="projektierung"
        sub="Aus dem Sicherungsplan werden die Annäherungsstrecken, die Projektierungsblätter und die Stücklisten berechnet. Die Datei wird nur in diesem Browser gelesen und nicht gespeichert." />

      <section className="sec">
        <div className="sec-h"><span className="sec-n">📅</span>
          <span className="sec-t">{tt("IM WOCHENPLAN OHNE PROJEKTIERUNG")} ({offen.length})</span></div>
        <div className="sec-b">
          {!offen.length && <div className="hint">{tt("Keine Schicht im Wochenplan nennt einen Sicherungsplan ohne Projektierung.")}</div>}
          {offen.length > 0 && <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Sicherungsplan Nr.")}</th><th>{tt("Baustelle")}</th><th>{tt("Erste Schicht")}</th><th className="r">{tt("Schichten")}</th><th /></tr></thead>
            <tbody>{offen.map((o) => (
              <tr key={o.nummer}><td className="b">{o.nummer}</td><td>{o.baustelle}</td><td className="tnum">{o.ersterTag}</td>
                <td className="r tnum">{o.schichten.length}</td>
                <td>{oeffneZiel && <button className="linkbtn" data-anker="projektierung-zur-schicht"
                  onClick={() => oeffneZiel({ view: "plan", weekTag: weeks[o.schichten[0].wi].tag, bi: o.schichten[0].bi })}>{tt("Zur Schicht")}</button>}</td></tr>))}
            </tbody></table></div>}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">📄</span><span className="sec-t">{tt("SICHERUNGSPLAN LESEN")}</span></div>
        <div className="sec-b">
          <label className="no-print">{tt("Sicherungsplan als PDF (nach Abschnitt 2)")}
            <input className="inp" type="file" accept="application/pdf" data-anker="projektierung-datei" disabled={liest}
              onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; dateiLesen(f); }} /></label>
          {liest && <div className="hint">{tt("Der Sicherungsplan wird gelesen …")}</div>}
          {!akteur && <div className="hint"><span className="kf-chip orange">{tt("muss korrigiert werden")}</span>{" "}{tt(REFUS_SATZ.akteur_fehlt)}</div>}
          {dossier && <div className="hint" data-anker="projektierung-kopf">
            <b>{dossier.nummer}</b>{dossier.datei && dossier.datei.name ? <>{" · "}{dossier.datei.name}</> : null}
            {m.kopf.inKraft && m.kopf.ausserKraft && <>{" · "}{tt("gültig")} {m.kopf.inKraft.datum} {m.kopf.inKraft.uhrzeit} – {m.kopf.ausserKraft.datum} {m.kopf.ausserKraft.uhrzeit}</>}
            {lesung && lesung.unklar > 0 && <>{" · "}<span className="kf-chip orange">{tt("Kästchen nicht eindeutig lesbar")}: {lesung.unklar}</span></>}
          </div>}
          {dossier && <div className="hint" data-anker="projektierung-nicht-gespeichert">{tt("Dieses Dossier ist noch nicht gespeichert, es geht mit dem Schließen der Seite verloren.")}</div>}
        </div>
      </section>

      {plan && <section className="sec" data-anker="projektierung-tabelle">
        <div className="sec-h"><span className="sec-n">🧮</span><span className="sec-t">{tt("TABELLE 3.1 · ERMITTLUNG DER ANNÄHERUNGSSTRECKEN")}</span></div>
        <div className="sec-b">
          <div className="hint">{plan.projektierungNoetig ? tt("Für diesen Plan ist eine Projektierung nötig.") : tt("Für diesen Plan ist keine Projektierung nötig.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr><th />
            {plan.tabelle31.map((s, i) => <th key={s.gleis}>{m.gleise[i].art === "agl" ? tt("Arbeitsgleis") : tt("Nachbargleis")} {m.gleise[i].nr}<div className="fns">{s.name}</div></th>)}</tr></thead>
            <tbody>
              <tr><td>{tt("km von – bis")}</td>{m.gleise.map((g) => <td key={g.art + g.nr} className="tnum">{kmText(g.kmVon) || "—"} – {kmText(g.kmBis) || "—"}</td>)}</tr>
              <tr><td>{tt("Geschwindigkeit aus 2.9 [km/h]")}</td>{m.gleise.map((g) => <td key={g.art + g.nr} className="tnum">{zelle(g.vArbeitKmh)}</td>)}</tr>
              {REIHEN.map(([feld, wort]) => <tr key={feld}><td>{tt(wort)}</td>{plan.tabelle31.map((s) => <td key={s.gleis} className="tnum">{zelle(s[feld])}</td>)}</tr>)}
            </tbody></table></div>
        </div>
      </section>}

      {dossier && <DossierAblauf key={dossier.id} dossier={dossier} akteur={akteur} haus={HAUS} onDossier={setDossier} toast={toast} firma={firma} />}

      {plan && <section className="sec" data-anker="projektierung-regeln">
        <div className="sec-h"><span className="sec-n">⚙️</span><span className="sec-t">{tt("RECHENREGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Jede Regel hat einen Standardwert und eine Quelle. Ein Wert außerhalb der Grenzen einer Regel wird nicht übernommen.")}</div>
          {gesperrt && <div className="hint">{tt("Die Rechenregeln lassen sich nur im Entwurf ändern.")}</div>}
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Regel")}</th><th>{tt("Wert")}</th><th>{tt("Herkunft")}</th><th>{tt("Quelle")}</th></tr></thead>
            <tbody>
              {REGEL_ZAHLEN.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><ZahlFeld anker={`projektierung-regel-${k}`} wert={optionen[k]} platzhalter={plan.regelwerk.werte[k] ?? "—"} gesperrt={gesperrt} onWert={(v) => setzen(k, v)} /></td>
                  <td>{tt(HERKUNFT_WORT[optionen[k] != null ? 3 : plan.regelwerk.herkunft[k] === 2 ? 2 : 0])}</td>
                  <td className="fns">{PARAMETER[k].quelle}</td></tr>))}
              {REGEL_WAHLEN.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><select className="inp" data-anker={`projektierung-regel-${k}`} disabled={gesperrt} value={optionen[k] ?? (PARAMETER[k] ? plan.regelwerk.werte[k] : "")} onChange={(e) => setzen(k, e.target.value || undefined)}>
                    {!PARAMETER[k] && <option value="">—</option>}
                    {WAHL_WERTE[k].map((w) => <option key={w} value={w}>{tt(WAHL_WORT[w])}</option>)}</select></td>
                  <td>{tt(HERKUNFT_WORT[optionen[k] != null ? 3 : 0])}</td>
                  <td className="fns">{PARAMETER[k] ? PARAMETER[k].quelle : ""}</td></tr>))}
              {REGEL_SCHALTER.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><input type="checkbox" data-anker={`projektierung-regel-${k}`} disabled={gesperrt} checked={optionen[k] === true} onChange={(e) => setzen(k, e.target.checked ? true : undefined)} /></td>
                  <td>{tt(HERKUNFT_WORT[optionen[k] ? 3 : 0])}</td><td className="fns">{PARAMETER[k].quelle}</td></tr>))}
            </tbody></table></div>
        </div>
      </section>}

      {plan && plan.blaetter.length > 0 && <section className="sec" data-anker="projektierung-blatt">
        <div className="sec-h"><span className="sec-n">📐</span><span className="sec-t">{tt("PROJEKTIERUNGSBLATT")} ({plan.blaetter.length})</span></div>
        <div className="sec-b">
          <label className="no-print"><input type="checkbox" data-anker="projektierung-km-absteigend" disabled={gesperrt} checked={optionen.planKmAbsteigend === true} onChange={(e) => setzen("planKmAbsteigend", e.target.checked ? true : undefined)} />{" "}
            {tt("Im Lageplan fallen die Kilometer von links nach rechts")}</label>
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Gewarnt vor Fahrten in")}</th><th className="r">{tt("Beginn der AS links")}</th><th className="r">{tt("AS links [m]")}</th>
            <th className="r">{tt("Arbeitsstelle [m]")}</th><th className="r">{tt("AS rechts [m]")}</th><th className="r">{tt("Beginn der AS rechts")}</th>
            <th className="r">{tt("Warngeber je Richtung")}</th><th>{tt("Einschaltung")}</th><th>{tt("Quelle")}</th></tr></thead>
            <tbody>{plan.blaetter.map((b, i) => (
              <tr key={i}><td>{b.schutzgleise.join(" / ")}</td><td className="r tnum b">{kmText(b.links.beginnKm)}</td><td className="r tnum">{b.links.annaeherungsstreckeM}</td>
                <td className="r tnum">{b.ausdehnungM}</td><td className="r tnum">{b.rechts.annaeherungsstreckeM}</td><td className="r tnum b">{kmText(b.rechts.beginnKm)}</td>
                <td className="r tnum">{b.warngeber ? b.warngeber.jeRichtung : "—"}</td>
                <td>{b.einschaltArt ? tt(WAHL_WORT[b.einschaltArt]) : "—"}</td><td className="fns">{b.quelle || "—"}</td></tr>))}
            </tbody></table></div>
        </div>
      </section>}

      {plan && <SystemAbschnitt plan={plan} optionen={optionen} setzen={setzen} gesperrt={gesperrt} />}

      {plan && plan.festeAbsperrungen.length > 0 && <section className="sec" data-anker="projektierung-fa">
        <div className="sec-h"><span className="sec-n">🚧</span><span className="sec-t">{tt("FESTE ABSPERRUNG")} ({plan.festeAbsperrungen.length})</span></div>
        <div className="sec-b">
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Nachbargleis")}</th><th className="r">{tt("km von – bis")}</th><th className="r">{tt("Länge [m]")}</th>
            <th className="r">{tt("Elemente")}</th><th className="r">{tt("Pfosten")}</th><th className="r">{tt("Mindesthöhe über Schienenoberkante [m]")}</th></tr></thead>
            <tbody>{plan.festeAbsperrungen.map((f) => (
              <tr key={f.gleis}><td>{f.name}</td><td className="r tnum">{f.fehler ? "—" : `${kmText(f.kmVon)} – ${kmText(f.kmBis)}`}</td><td className="r tnum b">{zelle(f.gesamtM)}</td>
                <td className="r tnum">{zelle(f.elemente)}</td><td className="r tnum">{zelle(f.pfosten)}</td><td className="r tnum">{f.hoeheMinM != null ? String(f.hoeheMinM).replace(".", ",") : "—"}</td></tr>))}
            </tbody></table></div>
        </div>
      </section>}

      {plan && <WeitereAbschnitt modell={m} plan={plan} optionen={optionen} setzen={setzen} gesperrt={gesperrt} toast={toast}
        blattAngaben={blattOptionen(dossier, { firma: firma || "" })} />}

      {plan && plan.blaetter.length > 0 && <LageplanAbschnitt datei={datei} anlagen={m.anlagen} seitenzahl={lesung ? lesung.seitenzahl : 0}
        blaetter={plan.blaetter} zeichnungen={zeichnungen} onZeichnungen={setZeichnungen} nurLesen={false} />}

      {schichten && <section className="sec" data-anker="projektierung-schichten">
        <div className="sec-h"><span className="sec-n">🔗</span><span className="sec-t">{tt("SCHICHTEN ZU DIESEM PLAN")} ({schichten.schichten.length})</span></div>
        <div className="sec-b">
          {!schichten.schichten.length && <div className="hint">{tt("Keine Schicht im Wochenplan nennt diesen Sicherungsplan.")}</div>}
          {schichten.schichten.map((s) => (
            <div key={`${s.wi}|${s.bi}|${s.tag}`} className="hint">
              <span className="tnum">{s.datum}</span>{" · "}{s.baustelle}
              {s.imZeitraum === false && <>{" "}<span className="kf-chip orange">{tt("außerhalb der Gültigkeit des Plans")}</span></>}
            </div>))}
        </div>
      </section>}

      <LfBereich toast={toast} firma={firma} />
    </div>
  );
}
