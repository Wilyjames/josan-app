// ============================================================
//  PROJEKTIERUNG · LE PLAN DE POSE ET LES PROTOCOLES
//
//  Par feuille d'avertissement : chaque appareil, son km, son côté, son câble
//  ou sa distance radio, son rang au montage. Le tableau sort en CSV ; les
//  cinq protocoles (Aufbau, Funktionsprüfung, tägliche Prüfung, Störung,
//  Abbau) sortent en PDF, pré-remplis. Les saisies vivent dans UN champ du
//  dossier : `optionen.aufbau`.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { aufstellplan, aufstellplanCsv } from "../aufstellplan.js";
import { PROTOKOLL_ARTEN, TITEL, protokolle } from "../protokolle.js";
import { protokollePdf } from "../protokollePdf.js";
import { AUFBAU_WORT, aufbauText } from "../hinweisTextAufbau.js";
import { GRENZE_WORT } from "../hinweisTextSysteme.js";
import { kmText } from "../schema.js";
import { TextFeld, ZahlFeld } from "./felder.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const meterText = (v) => (v == null ? "—" : String(v).replace(".", ","));
const schritt = (liste, nr) => { const i = liste.indexOf(nr); return i < 0 ? "—" : String(i + 1); };

export function AufbauAbschnitt({ plan, modell, optionen, setzen, haus, nurLesen, toast, firma }) {
  const [laeuft, setLaeuft] = useState(false);
  const opt = optionen || {};
  const aufbau = opt.aufbau && typeof opt.aufbau === "object" ? opt.aufbau : {};
  if (!plan || !Array.isArray(plan.blaetter) || !plan.blaetter.some((b) => b.blattArt === "warnsystem")) return null;
  const ap = aufstellplan(modell, plan, aufbau, { haus, optionen: opt });
  const pr = protokolle(modell, plan, aufbau, { haus, optionen: opt, aufstellplan: ap });
  const hinweise = [...ap.hinweise, ...pr.hinweise];

  // Le champ `aufbau` s'écrit en entier ; vide, il s'efface.
  const feldSetzen = (k, v) => {
    if (!setzen) return false;
    const neu = { ...aufbau };
    if (v === undefined) delete neu[k]; else neu[k] = v;
    return setzen("aufbau", Object.keys(neu).length ? neu : undefined);
  };
  const ausschaltSetzen = (text) => {
    if (text === undefined) return feldSetzen("ausschaltKm", undefined);
    const teile = String(text).split(/[;\s]+/).filter(Boolean).map((t) => Number(t.replace(",", ".")));
    return teile.every((x) => Number.isFinite(x)) ? feldSetzen("ausschaltKm", teile) : false;
  };

  function csvLaden(b) {
    try {
      const url = URL.createObjectURL(new Blob([String.fromCharCode(0xFEFF) + aufstellplanCsv(b, AUFBAU_WORT)], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `aufstellplan-blatt-${b.blatt}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { if (toast) toast(tt("Die CSV-Datei konnte nicht erzeugt werden.")); }
  }

  async function pdfOeffnen(arten) {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const { bytes } = await protokollePdf(pdfLib, pr.protokolle, { arten, firma: firma && firma.name ? firma.name : undefined });
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { if (toast) toast(tt("Die Protokolle konnten nicht erzeugt werden.")); } finally { setLaeuft(false); }
  }

  const mitAus = ap.blaetter.some((b) => b.geraete.some((g) => g.rolle === "ausschaltstelle"));
  return (
    <section className="sec" data-anker="projektierung-aufbau">
      <div className="sec-h"><span className="sec-n">🛠</span><span className="sec-t">{tt("AUFSTELLPLAN UND PROTOKOLLE")}</span>
        <div className="sec-act no-print">{pr.protokolle.length > 0 && <button className="btn-prim" data-anker="projektierung-aufbau-pdf" disabled={laeuft} onClick={() => pdfOeffnen()}>{tt("Alle Protokolle als PDF")}</button>}</div></div>
      <div className="sec-b">
        <div className="hint">{tt("Standorte aus der Stückliste: Warngeber über den Warnbereich verteilt, Einschaltstellen am Beginn der Annäherungsstrecke. Längen sind geometrisch, ohne Reserve.")}</div>
        <div className="no-print fgrid">
          <label>{tt("Gleisseite der Warngeberkette")}
            <JosanWahl className="inp" data-anker="projektierung-aufbau-seite" disabled={nurLesen} value={aufbau.seite || ""} onChange={(e) => feldSetzen("seite", e.target.value || undefined)}>
              <option value="">—</option>
              <option value="links">{tt("links der Gleisachse (in Richtung steigender Kilometer)")}</option>
              <option value="rechts">{tt("rechts der Gleisachse (in Richtung steigender Kilometer)")}</option></JosanWahl></label>
          <label>{tt("Beginn der Kette [km]")}<ZahlFeld anker="projektierung-aufbau-beginn" wert={aufbau.kettenBeginnKm} gesperrt={nurLesen} onWert={(v) => feldSetzen("kettenBeginnKm", v)} /></label>
          {mitAus && <label>{tt("Ausschaltstellen [km], durch Leerzeichen getrennt")}<TextFeld anker="projektierung-aufbau-ausschalt" wert={(aufbau.ausschaltKm || []).map((x) => String(x).replace(".", ",")).join(" ")} gesperrt={nurLesen} onWert={ausschaltSetzen} /></label>}
        </div>

        {pr.protokolle.length > 0 && <div className="no-print" data-anker="projektierung-aufbau-protokolle">
          {PROTOKOLL_ARTEN.map((art) => <button key={art} className="btn-ghost" data-anker={`projektierung-aufbau-pdf-${art}`} disabled={laeuft} onClick={() => pdfOeffnen([art])}>{tt(TITEL[art])}</button>)}
        </div>}

        {ap.blaetter.map((b) => (
          <div key={b.blatt} data-anker="projektierung-aufstellplan">
            <div className="hint"><b>{tt("Blatt")} {b.blatt}{b.gleis ? ` · ${b.gleis}` : ""}</b>{b.hersteller ? <>{" · "}{b.hersteller} {b.baureihe}</> : null}{" "}
              {b.geraete.length > 0 && <button className="linkbtn no-print" data-anker="projektierung-aufbau-csv" onClick={() => csvLaden(b)}>{tt("CSV exportieren")}</button>}</div>
            {b.geraete.length > 0 && <div className="kpis">
              <div className="kpi"><div className="kv tnum">{b.geraete.length}</div><div className="kl">{tt("Geräte")}</div></div>
              {b.kette && <div className="kpi"><div className="kv tnum">{meterText(b.kette.schrittM)} m</div><div className="kl">{tt("Abstand der Warngeber")}</div></div>}
              {b.kabel && <div className="kpi"><div className="kv tnum">{meterText(b.kabel.gesamtM)} m</div><div className="kl">{tt("Kabel gesamt, ohne Reserve")}</div></div>}
              {b.funk && <div className="kpi"><div className="kv tnum">{meterText(b.funk.weitesteM)} m</div><div className="kl">{tt("weiteste Funkstrecke zur Zentrale")}</div></div>}
              {b.funk && b.funk.repeater > 0 && <div className="kpi"><div className="kv tnum">{b.funk.repeater}</div><div className="kl">{tt("Repeater")}</div></div>}
              {b.montagezeit && <div className="kpi"><div className="kv tnum">{meterText(b.montagezeit.minuten)} min</div><div className="kl">{tt("Montagezeit nach Vorgabe des Hauses")}</div></div>}
            </div>}
            {b.geraete.length > 0 && <div className="table-scroll"><table className="tbl"><thead><tr>
              <th className="r">{tt("Nr.")}</th><th>{tt("Gerät")}</th><th>{tt("Rolle")}</th><th className="r">{tt("km")}</th><th>{tt("Gleisseite")}</th><th>{tt("Anbindung")}</th>
              <th className="r">{tt("zur Zentrale [m]")}</th><th className="r">{tt("Kabel zum Vorgänger [m]")}</th><th className="r">{tt("Aufbau")}</th><th className="r">{tt("Abbau")}</th></tr></thead>
              <tbody>{b.geraete.map((g) => { const f = b.funk && b.funk.strecken.find((x) => x.nr === g.nr); return (
                <tr key={g.nr}>
                  <td className="r tnum">{g.nr}</td><td className="b">{g.kennung}</td><td>{tt(AUFBAU_WORT.rolle[g.rolle])}{g.detektor ? ` · ${g.detektor}` : ""}{g.handschalter ? ` · ${tt("Handschalter")}` : ""}</td>
                  <td className="r tnum">{g.km == null ? "—" : kmText(g.km)}</td><td>{g.gleisseite ? tt(AUFBAU_WORT.gleisseite[g.gleisseite]) : "—"}</td>
                  <td>{tt(AUFBAU_WORT.anbindung[g.anbindung])}{f && f.status !== "direkt" ? <>{" "}{f.status === "ueberschritten" ? <span className="kf-chip orange">{tt(AUFBAU_WORT.funk[f.status])}</span> : <span className="kf-chip grau">{tt(AUFBAU_WORT.funk[f.status])}</span>}</> : null}</td>
                  <td className="r tnum">{meterText(g.entfernungZurZentraleM)}</td><td className="r tnum">{meterText(g.kabelZumVorgaengerM)}</td>
                  <td className="r tnum">{schritt(b.reihenfolge.aufbau, g.nr)}</td><td className="r tnum">{schritt(b.reihenfolge.abbau, g.nr)}</td>
                </tr>); })}</tbody></table></div>}
            {b.ungeprueft.length > 0 && <div className="fns">{tt("Nicht geprüft, weil das Profil keine Grenze nennt:")}{" "}{b.ungeprueft.map((k) => tt(GRENZE_WORT[k] || k)).join(", ")}</div>}
          </div>
        ))}

        {hinweise.length > 0 && <div data-anker="projektierung-aufbau-hinweise">
          {hinweise.map((h, i) => <div key={i} className="hint"><span className="kf-chip orange">{tt("Hinweis")}</span>{" "}{h.gleis ? <b>{h.gleis}: </b> : null}{tt(aufbauText(h))}</div>)}
        </div>}
      </div>
    </section>
  );
}

export default AufbauAbschnitt;
