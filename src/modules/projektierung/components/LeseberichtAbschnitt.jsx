// ============================================================
//  16.11.2026 · PROJEKTIERUNG · LA SECTION « LESEBERICHT »
//
//  Ce que le lecteur a lu du Sicherungsplan, rubrique par rubrique : valeur,
//  page, état. Les rubriques qui pilotent le calcul en tête. Puis la lecture
//  plus profonde (sens des circulations, Ausschlusskriterien, durée par voie,
//  Betriebsstellen) et les cases douteuses, avec ce qui a été vu.
//  Calcul : lesebericht.js. La KI n'apparaît que si la maison l'a allumée
//  (`haus.ki.an`) ET qu'un fournisseur est donné (`kiAnbieter`) : elle
//  propose, l'utilisateur accepte une proposition à la fois.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { ENTFAELLT_WORT, lesebericht, ZUSTAND_WORT } from "../lesebericht.js";
import { LESUNG_TEXT } from "../hinweisTextLesung.js";
import { ANTEIL_AN, ANTEIL_AUS } from "../siplaLesen.js";
import { KI_VERMERK, kiErlaubt, kiVorschlaege, vorschlagUebernehmen } from "../kiHilfe.js";

const CHIP = { sicher: "gruen", unsicher: "orange", nicht_gefunden: "orange", korrigiert: "grau", erfasst: "grau", ohne_fundstelle: "grau", entfaellt: "grau" };
const hinweisSatz = (h) => { const t = LESUNG_TEXT[h.code]; return typeof t === "function" ? t(h) : t || h.code; };
const prozent = (x) => (x == null ? "–" : `${Math.round(x * 100)} %`);

function Zeile({ z, mitAbschnitt }) {
  return (
    <tr data-anker={`lesebericht-${z.pfad}`}>
      {mitAbschnitt && <td>{tt(z.abschnitt)}</td>}
      <td>{tt(z.titel)}{z.steuert && !mitAbschnitt ? <>{" "}<span className="kf-chip grau">{tt("steuert die Berechnung")}</span></> : null}</td>
      <td className="tnum">{z.wert ?? "–"}{z.zustand === "korrigiert" && z.gelesen !== z.wert ? <div className="fns">{tt("gelesen")}: {z.gelesen ?? "–"}</div> : null}</td>
      <td className="tnum">{z.seite ?? "–"}</td>
      <td><span className={`kf-chip ${CHIP[z.zustand] || "grau"}`}>{tt(ZUSTAND_WORT[z.zustand] || z.zustand)}</span>{z.grund ? <div className="fns">{tt(ENTFAELLT_WORT[z.grund] || "")}</div> : null}{z.vonKi ? <div className="fns">{tt(KI_VERMERK)}</div> : null}</td>
    </tr>
  );
}

export function LeseberichtAbschnitt({ dossier, plan, haus, nurLesen, toast, akteur, kiAnbieter, seitenText, onDossier }) {
  const lesemodell = dossier ? dossier.modell : null;
  const b = useMemo(() => lesebericht(lesemodell, plan, dossier || {}), [lesemodell, plan, dossier]);
  const [vorschlaege, setVorschlaege] = useState(null);
  const [fragt, setFragt] = useState(false);
  if (!lesemodell) return null;
  const kiAn = kiErlaubt(haus) && Boolean(kiAnbieter && kiAnbieter.aktiv);
  const z = b.zaehler;

  async function kiFragen() {
    setFragt(true);
    try { setVorschlaege(await kiVorschlaege({ seitenText, modell: lesemodell, lesebericht: b }, kiAnbieter, { haus })); } finally { setFragt(false); }
  }
  function uebernehmen(v) {
    if (!onDossier) return;
    const r = vorschlagUebernehmen(dossier, v, { akteur, zeit: new Date().toISOString() });
    if (r.fehler) { if (toast) toast(tt("Der Vorschlag konnte nicht übernommen werden.")); return; }
    onDossier(r.dossier);
    setVorschlaege((vorschlaege || []).filter((x) => x !== v));
  }

  return (
    <section className="sec" data-anker="projektierung-lesebericht">
      <div className="sec-h"><span className="sec-n">🔎</span><span className="sec-t">{tt("LESEBERICHT DES SICHERUNGSPLANS")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Was aus dem Vordruck 132.0118V10 gelesen wurde, wo und wie sicher. Die Lesung ist regelbasiert und nachprüfbar; nichts wird geraten. Unsichere und nicht gefundene Angaben bitte im Dossier von Hand korrigieren.")}</div>
        <div className="kpis">
          <div className="kpi"><div className="kv tnum">{z.sicher}</div><div className="kl">{tt("sicher gelesen")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.unsicher}</div><div className="kl">{tt("unsicher")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.nicht_gefunden}</div><div className="kl">{tt("nicht gefunden")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.korrigiert + z.erfasst}</div><div className="kl">{tt("von Hand")}</div></div>
          {z.entfaellt > 0 && <div className="kpi"><div className="kv tnum">{z.entfaellt}</div><div className="kl">{tt("entfällt oder im Vordruck leer")}</div></div>}
          {z.ohne_fundstelle > 0 && <div className="kpi"><div className="kv tnum">{z.ohne_fundstelle}</div><div className="kl">{tt("ohne Fundstelle")}</div></div>}
        </div>
        {b.hinweise.map((h, i) => <div key={i} className="hint" data-anker={`lesebericht-hinweis-${h.code}`}>{tt(hinweisSatz(h))}</div>)}

        <h4>{tt("Angaben, die die Berechnung steuern")}</h4>
        <div className="table-scroll">
          <table className="tbl" data-anker="lesebericht-steuernd">
            <thead><tr><th>{tt("Abschnitt")}</th><th>{tt("Rubrik")}</th><th>{tt("Wert")}</th><th>{tt("Seite")}</th><th>{tt("Zustand")}</th></tr></thead>
            <tbody>{b.steuernd.map((s) => <Zeile key={s.pfad} z={s} mitAbschnitt />)}</tbody>
          </table>
        </div>

        {b.abschnitte.map((a) => (
          <div key={a.id} data-anker={`lesebericht-abschnitt-${a.id}`}>
            <h4>{tt(a.titel)} <span className="fns">{a.zaehler.sicher} {tt("sicher")} · {a.zaehler.unsicher} {tt("unsicher")} · {a.zaehler.nicht_gefunden} {tt("nicht gefunden")} · {a.zaehler.korrigiert + a.zaehler.erfasst} {tt("von Hand")}</span></h4>
            <div className="table-scroll">
              <table className="tbl">
                <thead><tr><th>{tt("Rubrik")}</th><th>{tt("Wert")}</th><th>{tt("Seite")}</th><th>{tt("Zustand")}</th></tr></thead>
                <tbody>{a.zeilen.map((r) => <Zeile key={r.pfad} z={r} />)}</tbody>
              </table>
            </div>
            {b.vertiefung.gleise[a.id.replace(/^gleise\./, "")] && <Vertiefung g={b.vertiefung.gleise[a.id.replace(/^gleise\./, "")]} />}
          </div>
        ))}

        {b.unklar.length > 0 && <>
          <h4>{tt("Nicht eindeutig lesbare Kästchen")}</h4>
          <div className="hint">{tt("Ein Kästchen gilt als angekreuzt ab")} {prozent(ANTEIL_AN)} {tt("Tintenanteil, als leer bis")} {prozent(ANTEIL_AUS)}{tt(". Dazwischen wird es weder als angekreuzt noch als leer gezählt.")}</div>
          <div className="table-scroll">
            <table className="tbl" data-anker="lesebericht-unklar">
              <thead><tr><th>{tt("Seite")}</th><th>{tt("Bereich")}</th><th>{tt("Gelesene Zeile ([?] = unklar)")}</th><th>{tt("Tintenanteil")}</th></tr></thead>
              <tbody>{b.unklar.map((u, i) => <tr key={i}><td className="tnum">{u.seite ?? "–"}</td><td>{u.bereich || "–"}</td><td>{u.zeile}</td><td className="tnum">{u.anteile && u.anteile.length ? u.anteile.map(prozent).join(", ") : "–"}</td></tr>)}</tbody>
            </table>
          </div>
        </>}

        {kiAn && !nurLesen && <div className="no-print" data-anker="lesebericht-ki">
          <h4>{tt("KI-Hilfe (Vorschläge)")}</h4>
          <div className="hint">{tt("Die KI schlägt nur für unsichere oder nicht gefundene Angaben einen Wert vor. Jeder Vorschlag wird einzeln übernommen und im Verlauf des Dossiers vermerkt.")}</div>
          <button className="btn-ghost" disabled={fragt || !seitenText} title={!seitenText ? tt("Der Text des Sicherungsplans liegt nur direkt nach dem Lesen der PDF-Datei vor.") : fragt ? tt("Die KI wird gerade gefragt.") : ""} onClick={kiFragen}>{fragt ? tt("Die KI wird gefragt …") : tt("Vorschläge der KI holen")}</button>
          {!seitenText && <div className="fns">{tt("Der Text des Sicherungsplans liegt nur direkt nach dem Lesen der PDF-Datei vor.")}</div>}
          {vorschlaege && vorschlaege.length === 0 && <div className="fns">{tt("Keine Vorschläge.")}</div>}
          {vorschlaege && vorschlaege.length > 0 && <table className="tbl"><tbody>{vorschlaege.map((v) => (
            <tr key={v.feld}><td>{v.feld}</td><td className="tnum">{String(v.wertVorschlag)}</td><td className="tnum">{v.seite ?? "–"}</td><td>{v.begruendung}</td>
              <td><button className="linkbtn" disabled={!onDossier} title={!onDossier ? tt("Nur lesbar: Vorschläge können hier nicht übernommen werden.") : ""} onClick={() => uebernehmen(v)}>{tt("Übernehmen")}</button></td></tr>
          ))}</tbody></table>}
        </div>}
      </div>
    </section>
  );
}

function Vertiefung({ g }) {
  const a = g.ausschluss || { gelesen: false, angekreuzt: [], unklar: [] };
  return (
    <div className="fns" data-anker="lesebericht-vertiefung">
      {g.betriebsstellen && <div>{tt("Strecke")} {g.betriebsstellen.streckeNr || "–"}: {tt("von")} {g.betriebsstellen.von} {tt("nach")} {g.betriebsstellen.nach}</div>}
      {g.dauer && g.dauer.zeiten.length > 0 && <div>{tt("Dauer der Arbeiten")}: {g.dauer.zeiten.map((t) => `${t.von.datum} ${t.von.uhrzeit} – ${t.bis.datum} ${t.bis.uhrzeit}`).join("; ")}{g.dauer.zusatz ? ` (${g.dauer.zusatz})` : ""}</div>}
      <div>{tt("Ausschlusskriterien")}: {!a.gelesen ? tt("Spalte nicht gefunden") : a.angekreuzt.length === 0 ? tt("keines angekreuzt") : a.angekreuzt.map((e) => `${tt("Maßnahme")} ${e.massnahme}: ${e.kriterium || "–"}${e.immer ? ` (${tt("auf allen Plänen angekreuzt")})` : ""}`).join(" · ")}</div>
    </div>
  );
}

export default LeseberichtAbschnitt;
