// ============================================================
//  HF-TEXTE · Abläufe neu (14.12.2026) — clé `zwilling:ablaeufe_neu_1214` (ablaeufeNeu/schalter.js).
//  Deux pièces montées par NetzCockpit.jsx, clé AN seulement :
//   · ReglerLinks : à la place de « Steuern » et des Stufen — deux liens vers la Zwilling-Steuerung, l'Expertenansicht,
//     « Automatik fortsetzen » s'il est là (rendu par le Cockpit, inchangé) et « Lohn entscheidest immer du » ;
//   · NaturKarte : une nature de décisions (« 24 × Tankbeleg-Mahnungen ») ; « Alle ansehen » déplie la liste, chaque ligne
//     avec ses propres Ja / Nein (les gestes du Cockpit) ; « Alle bestätigen » demande d'abord, puis fait ce que ferait Ja.
//  Styles : ceux du Cockpit (prop `S`), jetons --sp-* / --fs-* ; ni liste déroulante native, ni champ date, ni px sauf 1px.
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import Bestaetigen from "../../../components/Bestaetigen.jsx";
import { netzIc } from "../../tagesbericht/netzLinien.jsx";
import { gestartetOhneEntscheidung, NACHTRAGEN_KNOPF } from "../../tagesbericht/netzVorschlaege.js";
import { ABLAEUFE_TEXT as T, zumRegler } from "./schalter.js";
import { ablaeufeDossierAn } from "./dossier.js";   // V2 (20.12) : clé concept:v2_ablaeufe_dossier_1220 AN + concept:v2_echte_daten_1217 AN
import { AblaeufeDossierKarte } from "./AblaeufeDossier.jsx";

const LINK = { display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: "var(--sp-1)", minWidth: 0, textAlign: "start", minHeight: "var(--tap)", width: "100%", whiteSpace: "normal", hyphens: "none", padding: "var(--sp-3) var(--sp-4)" };
const WO = { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)", fontWeight: 400, overflowWrap: "anywhere" };

/** Props : `S` (styles du Cockpit), `li`, `expertenOffen`, `onExperten`, `weiter` (le bouton d'hier ou null), `neuText`, `lohnText`. */
export function ReglerLinks({ S, li = false, expertenOffen = false, onExperten = () => {}, weiter = null, neuText = "", lohnText = "", expertenText = "", expertenZuText = "" }) {
  const dossier = ablaeufeDossierAn();   // AUS : faux, la carte d'hier seule, au caractère près
  const karte = (
    <div style={S.karte} data-cockpit="regler-links" data-anker="netz.cockpit.regler-links">
      <h3 style={{ ...S.h, display: "flex", alignItems: "center", gap: "var(--sp-2)" }}><span aria-hidden="true" style={S.ic}>{netzIc("🎛️", li, { solo: true })}</span> {tt(T.links_titel)}</h3>
      <p style={S.text}>{tt(T.links_satz)}</p>
      {neuText ? <p style={{ ...S.text, fontWeight: 700 }} data-cockpit-neu="">{netzIc("🏷️ ", li)}{tt(neuText)}</p> : null}
      <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))", alignItems: "start", minWidth: 0 }}>
        {weiter}
        <button type="button" className="tb-knopf-prim" style={LINK} data-geste="zum-regler-erweitert" onClick={() => zumRegler("uebersicht")}>
          <span>{netzIc("🎛️ ", li)}{tt(T.zum_erweitert)}</span><span style={{ ...WO, color: "inherit" }}>{tt(T.zum_erweitert_wo)}</span></button>
        <button type="button" className="tb-knopf" style={LINK} data-geste="zum-regler-selbst" onClick={() => zumRegler("autonomie")}>
          <span>{netzIc("🧭 ", li)}{tt(T.zum_selbst)}</span><span style={WO}>{tt(T.zum_selbst_wo)}</span></button>
        <button type="button" className="tb-knopf" style={LINK} aria-expanded={expertenOffen} data-cockpit-steuer="experten" onClick={onExperten}>
          <span>{netzIc("🛠️ ", li)}{tt(expertenOffen ? expertenZuText : expertenText)}</span><span style={WO}>{tt(T.experten_wo)}</span></button>
      </div>
      {lohnText ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-lohn="">{tt(lohnText)}</p> : null}
    </div>
  );
  return dossier ? <>{karte}<AblaeufeDossierKarte S={S} /></> : karte;
}

/** Props : `g` (nachNatur), `S`, `li`, `laeuft`, `onJa(k)`, `onNein(k)`, `onAlle(g)`, `stufeChip(k)`. */
export function NaturKarte({ g, S, li = false, laeuft = false, onJa = () => {}, onNein = () => {}, onAlle = () => {}, stufeChip = () => null }) {
  const basis = useId();
  const [offen, setOffen] = useState(false);
  const [frage, setFrage] = useState(false);
  const n = g.karten.length;
  return (
    <li style={{ ...S.karte, ...S.spalte }} data-cockpit-karte="warten" data-cockpit-natur={n} data-natur={g.key}>
      <div style={S.zeile}><span aria-hidden="true" style={S.ic}>{netzIc(g.ic, li, { solo: true })}</span><p style={S.satz}>{n} × {tt(g.titel)}</p></div>
      {stufeChip(g.stufe)}
      <p style={S.text}>{tt(g.lohn ? T.lohn_einzeln : T.alle_folge)}</p>
      {g.jaGesperrt && !g.lohn ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(g.gesperrtText)}</p> : null}
      <div style={{ ...S.knoepfe, ...S.unten }}>
        <button type="button" className="tb-knopf" style={{ ...S.jaNein, flex: "1 1 10rem", whiteSpace: "normal", hyphens: "none" }} aria-expanded={offen} aria-controls={`${basis}-liste`} data-geste="natur-ansehen"
          onClick={() => setOffen(!offen)}>{tt(offen ? T.alle_zu : T.alle_ansehen)} ({n})</button>
        {g.lohn ? null : <button type="button" className="tb-knopf-prim" style={{ ...S.jaNein, flex: "1 1 10rem", whiteSpace: "normal", hyphens: "none" }} disabled={laeuft || g.jaGesperrt} title={g.jaGesperrt ? tt(g.gesperrtText || "Gerade nicht möglich") : undefined} data-geste="natur-alle"
          onClick={() => setFrage(true)}>{netzIc("✅ ", li)}{tt(T.alle_ok)} ({n})</button>}
      </div>
      {offen ? (
        <ol id={`${basis}-liste`} style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0, borderTop: "1px solid var(--linie)" }} data-natur-liste="">
          {g.karten.map((x, i) => { const nach = x.quelle === "vorschlag" && gestartetOhneEntscheidung(x.roh && x.roh.id); return (
            <li key={x.key} style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0, paddingBlock: "var(--sp-2)", borderBottom: "1px solid var(--linie)" }} data-natur-zeile="" data-quelle={x.quelle}>
              <p style={{ ...S.text, overflowWrap: "anywhere" }}>{i + 1}. {x.satz}{x.kontext ? ` · ${x.kontext}` : x.anlass ? ` · ${tt("Anlass")}: ${x.anlass}` : ""}</p>
              <div style={S.knoepfe}>
                <button type="button" className="tb-knopf-prim" disabled={laeuft || x.jaGesperrt} title={x.jaGesperrt ? tt(x.gesperrtText || "Gerade nicht möglich") : undefined} data-cockpit-geste="ja" onClick={() => onJa(x)}>{netzIc("✅ ", li)}{tt(nach ? NACHTRAGEN_KNOPF : T.ja)}</button>
                <button type="button" className="tb-knopf" disabled={laeuft || nach} title={nach ? tt("Schon gestartet — hier nur die Entscheidung nachtragen") : undefined} data-cockpit-geste="nein" onClick={() => onNein(x)}>{netzIc("✋ ", li)}{tt(T.nein)}</button>
              </div>
            </li>); })}
        </ol>) : null}
      {frage ? <Bestaetigen titel={tt(T.frage_titel)} text={tt(T.frage_text(n, g.titel))} okLabel={tt(T.frage_ok)} gefahr={false} ic={netzIc("✅", li)}
        onOk={() => { setFrage(false); onAlle(g); }} onAbbrechen={() => setFrage(false)} /> : null}
    </li>
  );
}
