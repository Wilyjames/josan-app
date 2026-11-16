// ============================================================
//  PROJEKTIERUNG · L'ÉCRAN
//
//  Ordre du propriétaire (16.11.2026) : sur un SiPla, déterminer et faire la
//  Projektierung automatiquement ; le tout relié au Wochenplan et à l'app.
//
//  L'écran ne calcule rien : il dépose le PDF, appelle le lecteur, le modèle
//  et les règles, et montre ce qui en sort — voie par voie, chiffre par
//  chiffre, alerte par alerte. Le PDF est lu DANS le navigateur : il ne part
//  vers aucun service, et il n'est pas gardé (il porte des noms).
//
//  Première étape de l'écran : lecture, calcul, alertes, feuille en ENTWURF,
//  et la liste des plans que le Wochenplan cite sans Projektierung. Le
//  contrôle par une deuxième personne et l'enregistrement viennent avec les
//  tables du module.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import SchirmKopf from "../../schale/components/SchirmKopf.jsx";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { siplaSeiten } from "../siplaLesen.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { hinweisArt, hinweisSchluessel, HINWEIS_ART } from "../dossier.js";
import { hinweisBezug, hinweisText } from "../hinweisText.js";
import { offeneSipla, schichtenZumPlan } from "../wochenplan.js";
import { kmText } from "../schema.js";
import { blattPdf } from "../blatt.js";
import { PARAMETER } from "../regelwerk.js";
import { lfSignalisierung } from "../lfSignalisierung.js";

const REIHEN = [
  ["sperrung", "Sperrung"], ["festeAbsperrung", "Feste Absperrung"], ["raeumzeit", "Räumzeit [s]"],
  ["zuschlag", "Sicherheitszuschlag [s]"], ["frist", "Sicherheitsfrist [s]"], ["annaeherungsstrecke", "Annäherungsstrecke [m]"],
  ["signal", "Warnsignal"], ["arbeitsunterbrechung", "Arbeitsunterbrechung"],
];
const ART_CHIP = { [HINWEIS_ART.SPERREND]: "kf-chip orange", [HINWEIS_ART.ZU_QUITTIEREN]: "kf-chip grau", [HINWEIS_ART.INFO]: "kf-chip grau" };
const ART_WORT = { [HINWEIS_ART.SPERREND]: "muss korrigiert werden", [HINWEIS_ART.ZU_QUITTIEREN]: "bitte prüfen", [HINWEIS_ART.INFO]: "zur Kenntnis" };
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
const WAHL_WORT = {
  tabelle: "nach amtlicher Tabelle", stufe: "nächste Stufe von 20 km/h, dann Formel", formel: "genaue Geschwindigkeit, Formel",
  durchgehend: "auf der ganzen Annäherungsstrecke", arbeitsstelle: "nur an der Arbeitsstelle (Langsamfahrstelle)",
  handschalter: "Sicherungsposten mit Handschalter", technisch: "technische Detektion", posten: "Sicherungsposten ohne Warnsystem",
};
const WAHL_WERTE = { asVerfahren: PARAMETER.asVerfahren.werte, laVerfahren: PARAMETER.laVerfahren.werte, einschaltungWahl: ["handschalter", "technisch", "posten"] };
const HERKUNFT_WORT = ["Standard", "Vorgabe des Hauses", "aus dem Plan gelesen", "hier eingestellt"];
const LF_FELDER = [["kmVon", "Beginn [km]"], ["kmBis", "Ende [km]"], ["vKmh", "Geschwindigkeit [km/h]"], ["bremsweg", "Bremsweg der Strecke [m]"]];
const LF_RICHTUNG = { beide: "beide Fahrtrichtungen", steigend: "nur in Richtung steigender Kilometer", fallend: "nur in Richtung fallender Kilometer" };
const zahlOderLeer = (text) => { const t = String(text).trim().replace(",", "."); return t === "" || !Number.isFinite(Number(t)) ? undefined : Number(t); };
const zelle = (v) => (v == null ? "—" : v === "gestrichen" ? "—" : String(v));

export default function ProjektierungBereich({ data, toast, oeffneZiel }) {
  const [lesung, setLesung] = useState(null);
  const [liest, setLiest] = useState(false);
  const [absteigend, setAbsteigend] = useState(false);
  const weeks = useMemo(() => (data && Array.isArray(data.weeks) ? data.weeks : []), [data]);
  const offen = useMemo(() => offeneSipla(weeks, lesung && lesung.modell.kopf.nummer ? [lesung.modell.kopf.nummer] : []), [weeks, lesung]);
  const [regeln, setRegeln] = useState({});
  const [lf, setLf] = useState({ kmVon: "", kmBis: "", vKmh: "", bremsweg: "", richtung: "beide" });
  const regelSetzen = (k, wert) => setRegeln((alt) => { const neu = { ...alt }; if (wert === undefined || wert === "") delete neu[k]; else neu[k] = wert; return neu; });
  const plan = useMemo(() => (lesung ? planen(lesung.modell, { planKmAbsteigend: absteigend, ...regeln }) : null), [lesung, absteigend, regeln]);
  const lfPlan = useMemo(() => {
    if (!lf.kmVon || !lf.kmBis) return null;
    return lfSignalisierung({ kmVon: lf.kmVon, kmBis: lf.kmBis, vKmh: zahlOderLeer(lf.vKmh), richtungen: lf.richtung === "beide" ? undefined : [lf.richtung] }, { lfBremswegM: zahlOderLeer(lf.bremsweg) });
  }, [lf]);
  const schichten = useMemo(() => (lesung ? schichtenZumPlan(weeks, lesung.modell.kopf) : null), [weeks, lesung]);

  async function dateiLesen(datei) {
    if (!datei) return;
    setLiest(true);
    try {
      const pdfjs = await pdfjsLaden();
      const { seiten, unklareKaestchen } = await siplaSeiten(pdfjs, await datei.arrayBuffer());
      const modell = siplaModell(seiten);
      if (!modell.kopf.nummer) { toast && toast(tt("Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10.")); setLesung(null); return; }
      setLesung({ name: datei.name, modell, unklar: unklareKaestchen.length });
    } catch {
      toast && toast(tt("Die Datei konnte nicht gelesen werden."));
      setLesung(null);
    } finally { setLiest(false); }
  }

  async function blattOeffnen() {
    const pdfLib = await import("pdf-lib");
    const { bytes } = await blattPdf(pdfLib, plan.blaetter, { status: "entwurf" });
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  const m = lesung && lesung.modell;
  return (
    <div data-anker="projektierung">
      <SchirmKopf titel="Projektierung" anker="projektierung"
        sub="Aus dem Sicherungsplan werden die Annäherungsstrecken und das Projektierungsblatt berechnet. Die Datei wird nur in diesem Browser gelesen und nicht gespeichert." />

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
          {m && <div className="hint" data-anker="projektierung-kopf">
            <b>{m.kopf.nummer}</b>{" · "}{lesung.name}
            {m.kopf.inKraft && m.kopf.ausserKraft && <>{" · "}{tt("gültig")} {m.kopf.inKraft.datum} {m.kopf.inKraft.uhrzeit} – {m.kopf.ausserKraft.datum} {m.kopf.ausserKraft.uhrzeit}</>}
            {lesung.unklar > 0 && <>{" · "}<span className="kf-chip orange">{tt("Kästchen nicht eindeutig lesbar")}: {lesung.unklar}</span></>}
          </div>}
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

      {plan && <section className="sec" data-anker="projektierung-regeln">
        <div className="sec-h"><span className="sec-n">⚙️</span><span className="sec-t">{tt("RECHENREGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Jede Regel hat einen Standardwert und eine Quelle. Ein Wert außerhalb der Grenzen einer Regel wird nicht übernommen.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Regel")}</th><th>{tt("Wert")}</th><th>{tt("Herkunft")}</th><th>{tt("Quelle")}</th></tr></thead>
            <tbody>
              {REGEL_ZAHLEN.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><input className="inp num" inputMode="decimal" data-anker={`projektierung-regel-${k}`} value={regeln[k] ?? ""} placeholder={plan.regelwerk.werte[k] ?? "—"}
                    onChange={(e) => regelSetzen(k, zahlOderLeer(e.target.value))} /></td>
                  <td>{tt(HERKUNFT_WORT[regeln[k] != null ? 3 : plan.regelwerk.herkunft[k] === 2 ? 2 : 0])}</td>
                  <td className="fns">{PARAMETER[k].quelle}</td></tr>))}
              {REGEL_WAHLEN.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><select className="inp" data-anker={`projektierung-regel-${k}`} value={regeln[k] ?? (PARAMETER[k] ? plan.regelwerk.werte[k] : "")} onChange={(e) => regelSetzen(k, e.target.value)}>
                    {!PARAMETER[k] && <option value="">—</option>}
                    {WAHL_WERTE[k].map((w) => <option key={w} value={w}>{tt(WAHL_WORT[w])}</option>)}</select></td>
                  <td>{tt(HERKUNFT_WORT[regeln[k] != null ? 3 : 0])}</td>
                  <td className="fns">{PARAMETER[k] ? PARAMETER[k].quelle : ""}</td></tr>))}
              <tr><td>{tt("Maschineneigene Warnanlage im nicht gesperrten Gleis (150 m mehr)")}</td>
                <td><input type="checkbox" data-anker="projektierung-regel-maschine" checked={regeln.maschineneigeneWarnanlage === true} onChange={(e) => regelSetzen("maschineneigeneWarnanlage", e.target.checked ? true : undefined)} /></td>
                <td>{tt(HERKUNFT_WORT[regeln.maschineneigeneWarnanlage ? 3 : 0])}</td><td className="fns">{PARAMETER.maschineneigeneWarnanlage.quelle}</td></tr>
            </tbody></table></div>
        </div>
      </section>}

      {plan && plan.hinweise.length > 0 && <section className="sec" data-anker="projektierung-hinweise">
        <div className="sec-h"><span className="sec-n">⚠️</span><span className="sec-t">{tt("HINWEISE")} ({plan.hinweise.length})</span></div>
        <div className="sec-b">
          {plan.hinweise.map((h) => { const art = hinweisArt(h.code); return (
            <div key={hinweisSchluessel(h) + h.code} className="hint">
              <span className={ART_CHIP[art]}>{tt(ART_WORT[art])}</span>{" "}{tt(hinweisText(h.code))}
              {hinweisBezug(h) && <div className="fns">{hinweisBezug(h)}</div>}
            </div>); })}
        </div>
      </section>}

      {plan && plan.blaetter.length > 0 && <section className="sec" data-anker="projektierung-blatt">
        <div className="sec-h"><span className="sec-n">📐</span><span className="sec-t">{tt("PROJEKTIERUNGSBLATT")} ({plan.blaetter.length})</span>
          <div className="sec-act no-print"><button className="btn-dark" data-anker="projektierung-blatt-pdf" onClick={blattOeffnen}>{tt("Blatt als PDF (Entwurf)")}</button></div></div>
        <div className="sec-b">
          <label className="no-print"><input type="checkbox" checked={absteigend} onChange={(e) => setAbsteigend(e.target.checked)} />{" "}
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

      <section className="sec" data-anker="projektierung-lf">
        <div className="sec-h"><span className="sec-n">🔻</span><span className="sec-t">{tt("LF-SIGNALISIERUNG EINER LANGSAMFAHRSTELLE")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Die Langsamfahrstelle steht in der Betra, nicht im Sicherungsplan. Der Bremsweg der Strecke steht im VzG und wird nie geraten.")}</div>
          <div className="no-print">
            {LF_FELDER.map(([k, wort]) => <label key={k}>{tt(wort)}{" "}<input className="inp num" inputMode="decimal" data-anker={`projektierung-lf-${k}`} value={lf[k]} onChange={(e) => setLf((alt) => ({ ...alt, [k]: e.target.value }))} />{" "}</label>)}
            <select className="inp" data-anker="projektierung-lf-richtung" value={lf.richtung} onChange={(e) => setLf((alt) => ({ ...alt, richtung: e.target.value }))}>
              {Object.keys(LF_RICHTUNG).map((r) => <option key={r} value={r}>{tt(LF_RICHTUNG[r])}</option>)}</select>
          </div>
          {lfPlan && lfPlan.fehler && <div className="hint"><span className="kf-chip orange">{tt("muss korrigiert werden")}</span>{" "}{tt(hinweisText(lfPlan.fehler))}</div>}
          {lfPlan && !lfPlan.fehler && <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Fahrtrichtung")}</th><th className="r">{tt("Lf 1 (Kennziffer)")}</th><th className="r">{`Lf 1 [km]`}</th><th className="r">{`Lf 2 [km]`}</th><th className="r">{`Lf 3 [km]`}</th></tr></thead>
            <tbody>{lfPlan.richtungen.map((r) => (
              <tr key={r.richtung}><td>{tt(LF_RICHTUNG[r.richtung])}</td><td className="r tnum">{lfPlan.kennziffer}</td>
                <td className="r tnum b">{kmText(r.lf1Km)}</td><td className="r tnum b">{kmText(r.lf2Km)}</td><td className="r tnum b">{kmText(r.lf3Km)}</td></tr>))}
            </tbody></table></div>}
        </div>
      </section>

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
    </div>
  );
}
