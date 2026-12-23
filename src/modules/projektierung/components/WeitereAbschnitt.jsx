// ============================================================
//  PROJEKTIERUNG · CE QUI SE PROJETTE EN DEHORS DE LA FEUILLE D'AVERTISSEMENT
//
//  Plan de postes, Absperrposten, Feste Absperrung, signaux de voie fermée,
//  caténaire, tunnel, Gefahrenbereich et Sicherheitsraum : le calcul est dans
//  weitereProjektierungen.js, les pages dans blattWeitere.js. L'écran saisit
//  ce que le Sicherungsplan ne porte pas et montre ce qui en sort. Une valeur
//  qui manque laisse le contrôle ouvert : rien n'est deviné.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfZeigen } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { kmText } from "../schema.js";
import { seitenVon, weiterePdf } from "../blattWeitere.js";
import { JaNein, ZahlFeld } from "./felder.jsx";

const GLEIS_FELDER = [
  ["seitlicherGleisbereichM", "Seitlicher Gleisbereich [m]"], ["gleisabstandM", "Gleisabstand [m]"],
  ["sicherheitsraumAbstandM", "Sicherheitsraum ab Gleismitte [m]"], ["arbeitsbreiteM", "Arbeitsbreite [m]"],
];
const POSTEN_FELDER = [
  ["sichtLinksM", "Sichtweite des Postens nach links [m]"], ["sichtRechtsM", "Sichtweite des Postens nach rechts [m]"],
  ["innenpostenAnzahl", "Sicherungsposten an der Arbeitsstelle"], ["ueberwachungspostenAnzahl", "Überwachungsposten"],
];
const JA_NEIN = ["ja", "nein"];
const meter = (v) => (v == null ? "—" : String(v).replace(".", ","));
const zahl = (v) => (v == null ? "—" : String(v));
const urteil = (ok) => (ok == null ? "—" : ok ? "✓" : "✗");

export default function WeitereAbschnitt({ modell, plan, optionen, setzen, gesperrt, blattAngaben, toast }) {
  const [laeuft, setLaeuft] = useState(false);
  const w = plan && plan.weitere;
  if (!w) return null;
  const gleisWerte = (optionen || {}).gleisWerte || {};
  const posten = (optionen || {}).posten || {};
  const gleisSetzen = (gleis, k, v) => {
    const je = { ...(gleisWerte[gleis] || {}) };
    if (v === undefined) delete je[k]; else je[k] = v;
    const neu = { ...gleisWerte, [gleis]: je };
    if (!Object.keys(je).length) delete neu[gleis];
    return setzen("gleisWerte", Object.keys(neu).length ? neu : undefined);
  };
  const teilSetzen = (feld, alt, k, v) => {
    const neu = { ...(alt || {}) };
    if (v === undefined) delete neu[k]; else neu[k] = v;
    return setzen(feld, neu);
  };
  const sperrSetzen = (gleis, k, v) => teilSetzen("sperrung", optionen.sperrung, gleis, (() => { const je = { ...((optionen.sperrung || {})[gleis] || {}) }; if (v === undefined) delete je[k]; else je[k] = v; return Object.keys(je).length ? je : undefined; })());
  const seiten = seitenVon(modell, w);

  async function pdfOeffnen() {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const { bytes } = await weiterePdf(pdfLib, seiten, { ...blattAngaben, planKmAbsteigend: optionen.planKmAbsteigend === true });
      pdfZeigen(bytes, "Weitere-Blaetter.pdf");   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
    } catch { if (toast) toast(tt("Das Blatt konnte nicht erzeugt werden.")); } finally { setLaeuft(false); }
  }

  const raumVon = (gleis) => w.raum.find((r) => r.gleis === gleis);
  return (
    <section className="sec" data-anker="projektierung-weitere">
      <div className="sec-h"><span className="sec-n">🧭</span><span className="sec-t">{tt("WEITERE PROJEKTIERUNGEN")}</span>
        <div className="sec-act no-print">{seiten.length > 0 && <button className="btn-dark" data-anker="projektierung-weitere-pdf" disabled={laeuft} onClick={pdfOeffnen}>{tt("Blätter als PDF")} ({seiten.length})</button>}</div></div>
      <div className="sec-b">
        <div className="hint">{tt("Postenplan, Absperrposten, Feste Absperrung, Signale am gesperrten Gleis, Oberleitung, Tunnel und Gefahrenbereich. Was der Sicherungsplan nicht nennt, wird hier eingetragen und nie geraten.")}</div>

        <div className="table-scroll" data-anker="projektierung-weitere-gleise"><table className="tbl"><thead><tr><th>{tt("Gleis")}</th><th className="r">{tt("Gefahrenbereich [m]")}</th>
          {GLEIS_FELDER.map(([k, wort]) => <th key={k} className="r">{tt(wort)}</th>)}<th>{tt("Prüfung")}</th></tr></thead>
          <tbody>{modell.gleise.map((g) => { const k0 = `${g.art}${g.nr}`; const r = raumVon(k0); const je = gleisWerte[k0] || {}; return (
            <tr key={k0}><td>{g.name || k0}</td><td className="r tnum b">{r && !r.fehler ? meter(r.gefahrenbereichM) : "—"}</td>
              {GLEIS_FELDER.map(([k]) => <td key={k} className="r"><ZahlFeld anker={`projektierung-weitere-${k0}-${k}`} wert={je[k]} platzhalter={typeof g[k] === "number" ? meter(g[k]) : undefined} gesperrt={gesperrt} onWert={(v) => gleisSetzen(k0, k, v)} /></td>)}
              <td className="fns">{r && !r.fehler ? <>{tt("Gleisbereich")} {urteil(r.seitlich.ok)}{" · "}{tt("Arbeitsbreite")} {urteil(r.arbeitsbreite.ok)}{" · "}{tt("Sicherheitsraum")} {urteil(r.sicherheitsraum.ok)}</> : "—"}</td></tr>); })}
          </tbody></table></div>

        <div className="no-print fgrid" data-anker="projektierung-weitere-angaben">
          <label>{tt("Versicherte an der Arbeitsstelle")}<ZahlFeld anker="projektierung-weitere-versicherte" wert={optionen.versicherte} platzhalter={w.versicherte} gesperrt={gesperrt} onWert={(v) => setzen("versicherte", v)} /></label>
          {(w.postenplaene.length > 0 || w.ueberwachung.length > 0) && <>
            {POSTEN_FELDER.map(([k, wort]) => <label key={k}>{tt(wort)}<ZahlFeld anker={`projektierung-weitere-posten-${k}`} wert={posten[k]} gesperrt={gesperrt} onWert={(v) => teilSetzen("posten", posten, k, v)} /></label>)}
            <label className="f2">{tt("Reichweite der Sicht- und Hörverbindung zwischen Posten [m]")}<ZahlFeld anker="projektierung-weitere-verbindung" wert={optionen.postenVerbindungM} gesperrt={gesperrt} onWert={(v) => setzen("postenVerbindungM", v)} /></label>
          </>}
        </div>
        {(w.postenplaene.length > 0 || w.ueberwachung.length > 0) && <div className="no-print"><label className="chk"><input type="checkbox" data-anker="projektierung-weitere-nacht" disabled={gesperrt} checked={posten.nacht === true} onChange={(e) => teilSetzen("posten", posten, "nacht", e.target.checked ? true : undefined)} />{" "}{tt("Arbeiten bei Dunkelheit")}</label></div>}

        {w.postenplaene.length > 0 && <div className="table-scroll" data-anker="projektierung-weitere-posten"><table className="tbl"><thead><tr>
          <th>{tt("Postenplan für")}</th><th className="r">{tt("Außenposten")}</th><th className="r">{tt("Zwischenposten")}</th><th className="r">{tt("Sicherungsposten an der Arbeitsstelle")}</th><th className="r">{tt("Überwachungsposten")}</th><th className="r">{tt("Posten gesamt")}</th></tr></thead>
          <tbody>{w.postenplaene.map((p, i) => (
            <tr key={i}><td>{((p.blatt && p.blatt.schutzgleise) || []).join(" / ")}</td>
              {p.fehler ? <td colSpan={5}>—</td> : <><td className="r tnum">{zahl(p.anzahl.aussenposten)}</td><td className="r tnum">{zahl(p.anzahl.zwischenposten)}</td>
                <td className="r tnum">{zahl(p.anzahl.innenposten)}</td><td className="r tnum">{zahl(p.anzahl.ueberwachungsposten)}</td><td className="r tnum b">{zahl(p.anzahl.gesamt)}</td></>}</tr>))}
          </tbody></table></div>}

        {w.absperrposten.length > 0 && <div className="table-scroll" data-anker="projektierung-weitere-absperrposten"><table className="tbl"><thead><tr>
          <th>{tt("Absperrposten für")}</th><th className="r">{tt("Versicherte")}</th><th className="r">{tt("Versicherte je Posten")}</th><th className="r">{tt("Absperrposten")}</th></tr></thead>
          <tbody>{w.absperrposten.map((a) => (
            <tr key={a.gleis}><td>{a.name || a.gleis}</td><td className="r tnum">{zahl(a.versicherte)}</td><td className="r tnum">{zahl(a.versicherteJePosten)}</td><td className="r tnum b">{zahl(a.anzahl)}</td></tr>))}
          </tbody></table></div>}

        {w.festeAbsperrungen.length > 0 && <div className="table-scroll" data-anker="projektierung-weitere-fa"><table className="tbl"><thead><tr>
          <th>{tt("Feste Absperrung zum")}</th><th>{tt("Reduzierung des seitlichen Gleisbereichs")}</th><th className="r">{tt("Abstand zur Gleismitte [m]")}</th><th className="r">{tt("Regelabstand [m]")}</th>
          <th className="r">{tt("Mindestabstand [m]")}</th><th>{tt("Gleisbaumaschinen")}</th></tr></thead>
          <tbody>{w.festeAbsperrungen.map((f) => { const je = gleisWerte[f.gleis] || {}; const lautPlan = (modell.gleise.find((g) => `${g.art}${g.nr}` === f.gleis) || {}).faMitReduzierung; return (
            <tr key={f.gleis}><td>{f.name || f.gleis}</td>
              <td><JaNein anker={`projektierung-weitere-${f.gleis}-reduzierung`} wert={je.faMitReduzierung ?? lautPlan} gesperrt={gesperrt} worte={[tt("mit Reduzierung"), tt("ohne Reduzierung")]} onWert={(v) => gleisSetzen(f.gleis, "faMitReduzierung", v)} />
                {typeof lautPlan === "boolean" && <div className="fns" data-anker={`projektierung-weitere-${f.gleis}-reduzierung-plan`}>{tt("Laut Sicherungsplan")}{": "}{tt(lautPlan ? "mit Reduzierung" : "ohne Reduzierung")}</div>}</td>
              <td className="r"><ZahlFeld anker={`projektierung-weitere-${f.gleis}-fa-abstand`} wert={je.faAbstandGleismitteM} gesperrt={gesperrt} onWert={(v) => gleisSetzen(f.gleis, "faAbstandGleismitteM", v)} /></td>
              <td className="r tnum b">{meter(f.abstandRegelM)}</td><td className="r tnum">{meter(f.abstandMinM)}</td>
              <td><JaNein anker={`projektierung-weitere-${f.gleis}-gbm`} wert={je.gbm} gesperrt={gesperrt} worte={JA_NEIN.map((x) => tt(x))} onWert={(v) => gleisSetzen(f.gleis, "gbm", v)} /></td></tr>); })}
          </tbody></table></div>}

        {w.sperrsignale.length > 0 && <div className="table-scroll" data-anker="projektierung-weitere-sh2"><table className="tbl"><thead><tr>
          <th>{tt("Gesperrtes Gleis")}</th><th className="r">{tt("Sperrung von [km] (Betra)")}</th><th className="r">{tt("Sperrung bis [km] (Betra)")}</th>
          <th className="r">{tt("Sh 2 am kleinen Kilometer")}</th><th className="r">{tt("Sh 2 am großen Kilometer")}</th></tr></thead>
          <tbody>{w.sperrsignale.map((s) => { const je = (optionen.sperrung || {})[s.gleis] || {}; const km = (ende) => { const x = !s.fehler && s.signale.find((y) => y.ende === ende); return x ? kmText(x.km) : "—"; }; return (
            <tr key={s.gleis}><td>{s.name || s.gleis}</td>
              <td className="r"><ZahlFeld km anker={`projektierung-weitere-${s.gleis}-sperr-von`} wert={je.sperrKmVon} platzhalter={s.fehler ? "" : kmText(s.kmVon)} gesperrt={gesperrt} onWert={(v) => sperrSetzen(s.gleis, "sperrKmVon", v)} /></td>
              <td className="r"><ZahlFeld km anker={`projektierung-weitere-${s.gleis}-sperr-bis`} wert={je.sperrKmBis} platzhalter={s.fehler ? "" : kmText(s.kmBis)} gesperrt={gesperrt} onWert={(v) => sperrSetzen(s.gleis, "sperrKmBis", v)} /></td>
              <td className="r tnum b">{km("klein")}</td><td className="r tnum b">{km("gross")}</td></tr>); })}
          </tbody></table></div>}

        <div className="no-print" data-anker="projektierung-weitere-oberleitung">
          <label className="chk"><input type="checkbox" data-anker="projektierung-weitere-ol" disabled={gesperrt} checked={Boolean(optionen.oberleitung)} onChange={(e) => setzen("oberleitung", e.target.checked ? {} : undefined)} />{" "}{tt("Arbeiten im Bereich der Oberleitung")}</label>{" "}
          {optionen.oberleitung && <div className="fgrid">
            <label>{tt("Oberleitung ausgeschaltet")}<JaNein anker="projektierung-weitere-ol-aus" wert={optionen.oberleitung.ausgeschaltet} gesperrt={gesperrt} worte={JA_NEIN.map((x) => tt(x))} onWert={(v) => teilSetzen("oberleitung", optionen.oberleitung, "ausgeschaltet", v)} /></label>{" "}
            {optionen.oberleitung.ausgeschaltet === true && <>
              <label>{tt("Schaltabschnitt von [km]")}<ZahlFeld km anker="projektierung-weitere-ol-von" wert={optionen.oberleitung.schaltKmVon} gesperrt={gesperrt} onWert={(v) => teilSetzen("oberleitung", optionen.oberleitung, "schaltKmVon", v)} /></label>{" "}
              <label>{tt("Schaltabschnitt bis [km]")}<ZahlFeld km anker="projektierung-weitere-ol-bis" wert={optionen.oberleitung.schaltKmBis} gesperrt={gesperrt} onWert={(v) => teilSetzen("oberleitung", optionen.oberleitung, "schaltKmBis", v)} /></label>
            </>}
          </div>}
        </div>
        {w.oberleitung && !w.oberleitung.fehler && <div className="hint" data-anker="projektierung-weitere-ol-ergebnis">
          {tt("Schutzabstand zur Oberleitung")}: <b className="tnum">{meter(w.oberleitung.schutzabstandM)} m</b>{" · "}{tt("Nennspannung")} <span className="tnum">{w.oberleitung.nennspannungKV} kV</span>
          {w.oberleitung.ausgeschaltet && w.oberleitung.signale.length > 0 && <>{" · "}El 6: <span className="tnum">{w.oberleitung.signale.map((s) => `km ${kmText(s.km)}`).join(", ")}</span></>}
        </div>}

        <div className="no-print" data-anker="projektierung-weitere-tunnel">
          <label className="chk"><input type="checkbox" data-anker="projektierung-weitere-tunnel-an" disabled={gesperrt} checked={Boolean(optionen.tunnel)} onChange={(e) => setzen("tunnel", e.target.checked ? {} : undefined)} />{" "}{tt("Die Arbeitsstelle liegt in einem Tunnel oder in dessen Nähe")}</label>{" "}
          {optionen.tunnel && <div className="fgrid">
            <label>{tt("Tunnel von [km]")}<ZahlFeld km anker="projektierung-weitere-tunnel-von" wert={optionen.tunnel.kmVon} gesperrt={gesperrt} onWert={(v) => teilSetzen("tunnel", optionen.tunnel, "kmVon", v)} /></label>{" "}
            <label>{tt("Tunnel bis [km]")}<ZahlFeld km anker="projektierung-weitere-tunnel-bis" wert={optionen.tunnel.kmBis} gesperrt={gesperrt} onWert={(v) => teilSetzen("tunnel", optionen.tunnel, "kmBis", v)} /></label>{" "}
            <label>{tt("Nischen oder Sicherheitsraum vorhanden")}<JaNein anker="projektierung-weitere-tunnel-nischen" wert={optionen.tunnel.nischen} gesperrt={gesperrt} worte={JA_NEIN.map((x) => tt(x))} onWert={(v) => teilSetzen("tunnel", optionen.tunnel, "nischen", v)} /></label>
          </div>}
        </div>
      </div>
    </section>
  );
}
