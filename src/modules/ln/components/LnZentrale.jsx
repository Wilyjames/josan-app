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
import { C } from "../../../styles.js";
import KpiKachel from "../../../components/KpiKachel.jsx"; import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import { zentraleKopfAn, vonSatz, kennzahl } from "../../gemeinsam/zentraleKopf.js"; import { zentraleKopfKompaktAn } from "../../gemeinsam/zentraleKopfKompakt.js"; import { enteteVueAn } from "../../gemeinsam/enteteModell.js";   /* n°1058-c : sous ui:entete_alle_1123, plus de ModulKopf ici (la bande du Ressort le porte) */   // T32 ; HF8 (ui:zentrale_kopf_kompakt)
import { LN_ZENTRALE_MENUES, lnZentrale, lnZentraleStart, boxStandChip } from "../arZentrale.js";
import { lesbar } from "../../../lib/farbeLesbar.js"; import "../lnZentralePremium.css"; import { lnPremiumAttribute, lnZentralePremiumAn } from "../lnZentralePremium.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";   // HF9 (16.11) : sous ui:ln_zentrale_premium (AUS : rien)

// 02.11.2026 · Inhaber : « les couleurs doivent être harmonieuses … faire
// en fonction de ce qui est dans l'application ». Aucune couleur propre :
// les tuiles `kpi` (KpiKachel, comme le Datencenter), la carte `ln-card` et
// les puces `wchip`/`chip-pick` du module LN, la palette `C` de la maison.
const FARBE = { blue: C.blue, red: C.red, green: C.green, amber: C.amber, gold: C.prim };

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
  const pr = lnZentralePremiumAn(); const ik = (e) => (pr ? secIkone(e) : e);   // HF9 : AN, les emojis deviennent les icônes de la maison
  const teilDef = LN_ZENTRALE_MENUES.flatMap((m) => m.teile.map((t) => ({ ...t, menue: m }))).find((t) => t.id === teil);

  const kpis = [
    ["eingang-neu", "Zu prüfen", C.blue, "⏳"], ["zuord-offen", "Zuordnung offen", C.amber, "🗓"],
    ["bearb-angenommen", "Angenommen", C.green, "✓"], ["bearb-abgelehnt", "Abgelehnt", C.red, "✕"],
  ];

  return (
    <div className="lnz rf-ln-eingang" data-anker="ln.zentrale" {...lnPremiumAttribute()}>
      {zentraleKopfAn() && !enteteVueAn("ln") && <ModulKopf anker="ln-zentrale" ueber={tt("Ressort")} titel="Leistungsnachweise" satz={vonSatz(vorab.zahlen["bearb-angenommen"], vorab.zahlen["ausgabe-alle"], "angenommen")} kennzahl={kennzahl(vorab.zahlen["eingang-neu"], "zu prüfen")} kompakt={zentraleKopfKompaktAn()} />}   {/* T32 : sous ui:zentrale_kopf (AUS : rien) */}
      {/* Ordnung : KW · Baustelle · Suche — wie die Ordnungsleiste der Module */}
      <div className="lnz-ordnung rf-ln-werkzeuge no-print">
        {nav && <div className="wm-head" style={{ margin: 0, borderBottom: 0, paddingBottom: 0 }}><KwSchalter nav={nav} onKw={onKw} heuteText="Diese KW" /></div>}
        <JosanWahl value={baustelle} aria-label={tt("Baustelle")} onChange={(e) => setBaustelle(e.target.value)}>
          <option value="">{tt("Alle Baustellen")}</option>
          {vorab.baustellen.map((b) => <option key={b} value={b}>{b}</option>)}
        </JosanWahl>
        <input className="inp" value={suche} placeholder={tt("Suche: Baustelle, Sakra, Kunde, A-Nummer …")}
          aria-label={tt("Suche")} onChange={(e) => setSuche(e.target.value)} />
      </div>

      {/* Bilanz : die Kacheln des Hauses, klickbar */}
      <div className="kpis">
        {kpis.map(([id, label, farbe, ic]) => (
          <KpiKachel key={id} l={label} v={z.zahlen[id] || 0} c={farbe} ic={ik(ic)} anker={`ln.zentrale.kpi-${id}`}
            onOpen={() => setTeilWahl(id)} titel="Anzeigen" />))}
      </div>

      {/* Die vier Menüs */}
      <nav className="lnz-menues" aria-label={tt("Leistungsnachweis-Menüs")}>
        {LN_ZENTRALE_MENUES.map((m, mi) => {
          const aktiv = teilDef && teilDef.menue.id === m.id;
          return (
            <section key={m.id} className="ln-card lnz-menue" data-anker={`ln.zentrale.menue-${m.id}`}
              style={{ borderLeftColor: aktiv ? C.prim : undefined }}>
              <button type="button" className="lnz-menue-kopf" onClick={() => setTeilWahl(m.teile[0].id)}>
                <span className="ln-card-tag">{String(mi + 1).padStart(2, "0")}</span>
                <b className="ln-card-t">{ik(m.ic)} {tt(m.titel)}</b>
              </button>
              <div className="fns" style={{ margin: 0 }}>{tt(m.unter)}</div>
              <div className="lnz-teile">
                {m.teile.map((t) => (
                  <button key={t.id} type="button" className={"chip-pick" + (teil === t.id ? " on" : "")} aria-pressed={teil === t.id}
                    data-anker={`ln.zentrale.teil-${t.id}`} onClick={() => setTeilWahl(t.id)}>
                    <span className="lnz-zahl">{z.zahlen[t.id]}</span>{tt(t.label)}</button>))}
              </div>
            </section>);
        })}
      </nav>

      {/* Die Liste des gewählten Teils */}
      <div className="lnz-pfad rf-ln-tabkopf">
        <span className="fns" style={{ margin: 0 }}>{teilDef ? (pr ? <>{secIkone(teilDef.menue.ic)} {tt(teilDef.menue.titel)} ›</> : `${teilDef.menue.ic} ${tt(teilDef.menue.titel)} ›`) : ""}</span>
        <b>{teilDef ? tt(teilDef.label) : ""}</b><span className="wchip gold">{z.eintraege.length}</span>
      </div>
      {!z.eintraege.length && <div className="okrow">✓ <span>{tt("Nichts in diesem Menü für diese Woche.")}</span></div>}
      {z.eintraege.map(({ box, art }) => {
        const chip = boxStandChip(box, art);
        const offen = auf.has(box.key);
        const karten = offen && typeof schichtKarten === "function" ? schichtKarten(box) : [];
        return (
          <article key={box.key} className="ln-card rf-ln-zeile" style={{ borderLeftColor: FARBE[chip.ton] }} data-anker="ln.zentrale.zeile" data-id={box.key}>
            <div className="ln-card-h">
              <span className="ln-card-tag">{pr ? <>{secIkone("🗓")} </> : "🗓 "}{zeitraumText(box)}{box.anzahlTage ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</span>
              <b className="ln-card-t">{pr ? <>{secIkone("🛠")} </> : "🛠 "}{box.title}</b>
              <span className={"wchip rf-ln-status " + chip.ton}>{tt(chip.text)}</span>
              <span className="wchip gold rf-ln-art">{art.vorbereitet ? `📱 ${tt("App")}` : `📄 ${tt("Papier")}`}</span>
              {art.quellen.map((q) => <span key={q} className="wchip gold rf-ln-quelle">{quelleMeta(q).ic} {tt(quelleMeta(q).label)}</span>)}
              <span className="grow" />
              <button type="button" className="btn-mini rf-ln-aktion" aria-expanded={offen} data-anker="ln.zentrale.details" data-id={box.key}
                onClick={() => umschalten(box.key)}>{offen ? `▴ ${tt("Schließen")}` : `▾ ${tt("Details & Aktionen")}`}</button>
            </div>
            <div className="ln-card-g rf-ln-kunde">
              {[box.uhrzeit, box.kunde, box.anr].filter(Boolean).join(" · ")}
            </div>
            <div className="ln-card-z rf-ln-ma">
              {box.sakra ? <span className="ln-sakra">⭐ {box.sakra}</span>
                : <span className="fns">{tt("Kein Sakra — ganzes Team")}: {(box.team || []).join(", ") || "—"}</span>}
            </div>
            {art.einreichungen.length > 0 && (
              <div className="lnz-dateien" data-anker="ln.zentrale.dateien">
                {art.einreichungen.map((e, i) => (
                  <div key={e.fileId || e.key} className="fns" style={{ margin: 0 }}>
                    {i === 0 ? <b>{tt("Neueste Einreichung")}: </b> : `${tt("Frühere Einreichung")}: `}
                    {quelleMeta(e.quelle).ic} {tt(quelleMeta(e.quelle).label)}{e.wer ? ` · ${e.wer}` : ""}{e.ts ? ` · ${tsLabel(e.ts)}` : ""}
                    {e.fileId && typeof onOeffnen === "function" && <> · <button type="button" className="linkbtn" data-anker="ln.zentrale.datei-oeffnen"
                      onClick={() => onOeffnen(e.fileId, e.fname || tt("Leistungsnachweis"))}>📄 {e.fname || tt("PDF öffnen")}</button></>}
                  </div>))}
              </div>)}
            {!art.einreichungen.length && box.needsLn && (
              <div className="fns" style={{ margin: 0, color: lesbar(C.amber), fontWeight: 700 }}>⏳ {tt("Noch kein Leistungsnachweis eingegangen.")}</div>)}
            {offen && (
              <div className="lnz-werkzeuge">
                {typeof boxKarte === "function" && boxKarte(box)}
                {karten.length > 0 && <>
                  <div className="fns" style={{ fontWeight: 700, margin: "6px 0 0" }}>⚖ {tt("Bearbeitung je Schicht: öffnen, akzeptieren, ablehnen, neu zuordnen")}</div>
                  {karten}
                </>}
              </div>)}
          </article>);
      })}
    </div>);
}
