// ============================================================
//  02.11.2026 · LN-ZENTRALE — die vier Menüs des Leistungsnachweises :
//  AUSGABE (vorbereitet App · Papier · noch draußen) · EINGANG (neu · vom
//  Mitarbeiter) · BEARBEITUNG (zu prüfen · angenommen · abgelehnt) ·
//  ZUORDNUNG (offen · zugeordnet). Warum : `arZentrale.js`.
//
//  JEDE ZEILE KANN ALLES. Sie zeigt Baustelle, Zeitraum, Sakra, Kunde,
//  A-Nummer, die eingegangenen Dateien (ein Klick öffnet sie IN der App) —
//  und klappt die ganzen Werkzeuge der Box auf : die Karte der Box
//  (Vorschlag akzeptieren, manuell zuordnen, nach A-Nummer, auf alle
//  Baustellen, aus dem Datencenter, LN anfordern, selbst hochladen) und je
//  Schicht die Entscheidung (akzeptieren, ablehnen mit Grund, neu zuordnen,
//  Datei löschen, Entscheidung zurücknehmen). Diese Werkzeuge sind die des
//  LN-Managements, unverändert : die Zentrale bekommt sie als
//  Render-Funktionen (`boxKarte`, `schichtKarten`) und erfindet keine zweite
//  Tür zum Speicher.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { tsLabel } from "../../../lib/format.js";
import { datumDe } from "../../gemeinsam/modulNavigation.js";
import { KwSchalter } from "../../gemeinsam/ModulNavigation.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { quelleMeta } from "../logic.js";
import { LN_ZENTRALE_MENUES, lnZentrale, lnZentraleStart, boxStandChip } from "../arZentrale.js";

// 02.11.2026 · « plus premium, plus élégant et professionnel » (Inhaber) :
// nuit / or / ivoire de la maison, classes `lnz-*` (styles.js), jetons
// --navy, --gold, --st-*, aucun ton en dur dans le composant.
const TON = { blue: "info", red: "gefahr", green: "ok", amber: "warn", gold: "warn" };

function zeitraumText(box) {
  const a = datumDe(box.von), b = datumDe(box.bis);
  if (!a) return "";
  return a === b ? a : `${a} – ${b}`;
}

export default function LnZentrale({ boxen = [], lnState = {}, nav, onKw, boxKarte, schichtKarten, onOeffnen }) {
  const [teilWahl, setTeilWahl] = useState("");
  const [baustelle, setBaustelle] = useState("");
  const [suche, setSuche] = useState("");
  const [auf, setAuf] = useState(() => new Set());
  const vorab = useMemo(() => lnZentrale(boxen, lnState, { baustelle, suche }), [boxen, lnState, baustelle, suche]);
  const teil = teilWahl || lnZentraleStart(vorab.zahlen);
  const z = useMemo(() => lnZentrale(boxen, lnState, { teil, baustelle, suche }), [boxen, lnState, teil, baustelle, suche]);
  const umschalten = (key) => setAuf((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n; });
  const teilDef = LN_ZENTRALE_MENUES.flatMap((m) => m.teile.map((t) => ({ ...t, menue: m }))).find((t) => t.id === teil);

  const gesamt = z.zahlen["ausgabe-alle"] || 0;
  const kpis = [
    ["eingang-neu", "Zu prüfen", "info"], ["zuord-offen", "Zuordnung offen", "warn"],
    ["bearb-angenommen", "Angenommen", "ok"], ["bearb-abgelehnt", "Abgelehnt", "gefahr"],
  ];

  return (
    <div className="lnz" data-anker="ln.zentrale">
      {/* Kopf : Nachtblau, Gold — Woche, Bilanz, Ordnung */}
      <header className="lnz-kopf no-print">
        <div className="lnz-kopf-zeile">
          <div className="lnz-kopf-titel">
            <span className="lnz-ueber">{tt("Leistungsnachweise")}</span>
            <b>{tt("Zentrale")} · {gesamt} {tt(gesamt === 1 ? "Baustelle" : "Baustellen")}</b>
          </div>
          {nav && <div className="lnz-kw"><KwSchalter nav={nav} onKw={onKw} heuteText="Diese KW" /></div>}
        </div>
        <div className="lnz-kpis">
          {kpis.map(([id, label, ton]) => (
            <button key={id} type="button" className={"lnz-kpi lnz-" + ton + (teil === id ? " an" : "")} onClick={() => setTeilWahl(id)}>
              <b>{z.zahlen[id] || 0}</b><span>{tt(label)}</span></button>))}
        </div>
        <div className="lnz-ordnung">
          <JosanWahl value={baustelle} aria-label={tt("Baustelle")} onChange={(e) => setBaustelle(e.target.value)}>
            <option value="">{tt("Alle Baustellen")}</option>
            {vorab.baustellen.map((b) => <option key={b} value={b}>{b}</option>)}
          </JosanWahl>
          <input className="inp" value={suche} placeholder={tt("Suche: Baustelle, Sakra, Kunde, A-Nummer …")}
            aria-label={tt("Suche")} onChange={(e) => setSuche(e.target.value)} />
        </div>
      </header>

      {/* Die vier Menüs — jedes Teil eine klickbare Zeile mit Zahl */}
      <nav className="lnz-menues" aria-label={tt("Leistungsnachweis-Menüs")}>
        {LN_ZENTRALE_MENUES.map((m, mi) => {
          const aktiv = teilDef && teilDef.menue.id === m.id;
          return (
            <section key={m.id} className={"lnz-menue" + (aktiv ? " an" : "")} data-anker={`ln.zentrale.menue-${m.id}`}>
              <button type="button" className="lnz-menue-kopf" onClick={() => setTeilWahl(m.teile[0].id)}>
                <span className="lnz-schritt">{mi + 1}</span>
                <span className="lnz-menue-titel"><b>{tt(m.titel)}</b><small>{tt(m.unter)}</small></span>
              </button>
              <ul className="lnz-teile">
                {m.teile.map((t) => (
                  <li key={t.id}>
                    <button type="button" className={"lnz-teil" + (teil === t.id ? " an" : "")} aria-pressed={teil === t.id}
                      data-anker={`ln.zentrale.teil-${t.id}`} onClick={() => setTeilWahl(t.id)}>
                      <span>{tt(t.label)}</span><b>{z.zahlen[t.id]}</b></button>
                  </li>))}
              </ul>
            </section>);
        })}
      </nav>

      {/* Die Liste des gewählten Teils */}
      <div className="lnz-pfad">
        <span>{teilDef ? tt(teilDef.menue.titel) : ""}</span><i aria-hidden="true">›</i>
        <b>{teilDef ? tt(teilDef.label) : ""}</b><span className="lnz-zahl">{z.eintraege.length}</span>
      </div>
      {!z.eintraege.length && <div className="lnz-leer">✓ {tt("Nichts in diesem Menü für diese Woche.")}</div>}
      {z.eintraege.map(({ box, art }) => {
        const chip = boxStandChip(box, art);
        const ton = TON[chip.ton] || "neutral";
        const offen = auf.has(box.key);
        const karten = offen && typeof schichtKarten === "function" ? schichtKarten(box) : [];
        const fakten = [
          ["Zeitraum", `${zeitraumText(box)}${box.anzahlTage ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}`],
          ["Schicht", box.uhrzeit], ["Kunde", box.kunde], ["A-Nummer", box.anr],
          [box.sakra ? "Sakra" : "Team", box.sakra || (box.team || []).join(", ")],
        ].filter(([, v]) => v);
        return (
          <article key={box.key} className={"lnz-zeile lnz-" + ton + (offen ? " offen" : "")} data-anker="ln.zentrale.zeile" data-id={box.key}>
            <div className="lnz-zeile-kopf">
              <b className="lnz-bs">{box.title}</b>
              <span className={"lnz-stand lnz-" + ton}>{tt(chip.text)}</span>
              <span className="lnz-marke">{art.vorbereitet ? tt("App") : tt("Papier")}</span>
              {art.quellen.map((q) => <span key={q} className="lnz-marke">{tt(quelleMeta(q).label)}</span>)}
              <span className="grow" />
              <button type="button" className="lnz-auf" aria-expanded={offen} data-anker="ln.zentrale.details" data-id={box.key}
                onClick={() => umschalten(box.key)}>{offen ? tt("Schließen") : tt("Details & Aktionen")} <i aria-hidden="true">{offen ? "▴" : "▾"}</i></button>
            </div>
            <dl className="lnz-fakten">
              {fakten.map(([k, v]) => <div key={k}><dt>{tt(k)}</dt><dd>{v}</dd></div>)}
            </dl>
            {art.einreichungen.length > 0 && (
              <div className="lnz-dateien" data-anker="ln.zentrale.dateien">
                {art.einreichungen.map((e, i) => (
                  <button key={e.fileId || e.key} type="button" className={"lnz-datei" + (i === 0 ? " neu" : "")} data-anker="ln.zentrale.datei-oeffnen"
                    disabled={!e.fileId || typeof onOeffnen !== "function"}
                    onClick={() => onOeffnen(e.fileId, e.fname || tt("Leistungsnachweis"))}
                    title={[tt(quelleMeta(e.quelle).label), e.wer, e.ts ? tsLabel(e.ts) : ""].filter(Boolean).join(" · ")}>
                    <span className="lnz-pdf" aria-hidden="true">PDF</span>
                    <span className="lnz-datei-text"><b>{e.fname || tt("Leistungsnachweis")}</b>
                      <small>{[i === 0 ? tt("Neueste") : tt("Früher"), tt(quelleMeta(e.quelle).label), e.wer, e.ts ? tsLabel(e.ts) : ""].filter(Boolean).join(" · ")}</small></span>
                  </button>))}
              </div>)}
            {!art.einreichungen.length && box.needsLn && (
              <div className="lnz-hinweis">{tt("Noch kein Leistungsnachweis eingegangen.")}</div>)}
            {offen && (
              <div className="lnz-werkzeuge">
                {typeof boxKarte === "function" && boxKarte(box)}
                {karten.length > 0 && <>
                  <div className="lnz-unterkopf">{tt("Bearbeitung je Schicht: öffnen, akzeptieren, ablehnen, neu zuordnen")}</div>
                  {karten}
                </>}
              </div>)}
          </article>);
      })}
    </div>);
}
