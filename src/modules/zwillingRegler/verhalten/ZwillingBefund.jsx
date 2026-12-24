// ============================================================
//  Z1 · F5b (13.12.2026) — LE PANNEAU COMMUN des comportements du chapitre 6 (clé zwilling:modul_verhalten_1213 ;
//  AUS : rien rendu, rien calculé, rien lu).
//
//  Chaque module donne une fonction PURE `rechne(daten)` → un « Befund » :
//    { ueber, titel, sub, zahlen:[{n, text, ton}], zeilen:[{tag, klein, wer, was, grund, ton, warum[]}],
//      aktion?:{ text, grund, los }, ruhig?:boolean }
//  et ce panneau le dit dans la grammaire de fix 5 (stil.js) : un titre qui dit le fait, des chiffres clés en tuiles,
//  UNE action principale, puis la liste où chaque ligne porte sa raison en couleur. Trois états soignés :
//    · un fait à dire  → le panneau entier ;
//    · rien à dire     → une seule ligne calme (« ruhig »), sans tuiles creuses ; `ruhigOffen` : point orange (il reste une chose à contrôler) ;
//    · calcul en échec → une ligne sobre qui le dit, l'écran d'hier reste entier (jamais de message technique).
// ============================================================
import { zahlenOhneNull, leerSatz, nichtAllesGeladen, LUECKE_TEXT } from "../../../lib/planUngelesen.js"; import { Component, createContext, useContext, useMemo, useState, useSyncExternalStore } from "react"; import ZahlTeile, { Zahl } from "../../statistik/components/ZahlAuf.jsx"; import { useZahlAuf } from "../../statistik/zahlAuf1224.js"; import { aufLeseFehler, abgelehnte, leseFehlerListe } from "../../../lib/leseFehler.js"; const lesestand = () => [...leseFehlerListe(), ...abgelehnte()].map((f) => f.key).join("|");   // MA-1 24.12 : die Regeln fragen beim Rechnen, was nicht gelesen ist — ändert sich das, wird neu gerechnet
import { tt } from "../../../i18n.js";
import { modulVerhaltenAn } from "./schalter.js"; import WennZahl from "../../smart/components/WennZahl.jsx"; const WENN = Object.freeze({ "zwilling.geld-wirtschaft": "rentab", "zwilling.geld-defizit": "defizit", "zwilling.geld-kosten": "statkosten" });   // « Was wäre, wenn … » sous les nombres (24.12)
import { ZVH_CSS } from "./stil.js"; import "./bandRuhig1224.css"; import EntlastenFalte from "../../../components/EntlastenFalte.jsx"; import { ZahlenKnoepfe, GrundKnoepfe } from "./befundKnoepfe1214.jsx"; import EinsatzRuhig from "./EinsatzRuhig1215.jsx"; import BefundAntworten from "./BefundAntworten1223.jsx"; import GanzUnten from "../../gemeinsam/GanzUnten.jsx"; import BefundImBlock from "./BefundImBlock.jsx"; import { useBefundMelden } from "./befundStand1224.js"; const Frei = ({ children }) => children;   // hotfix:abdeckung_1214 : tuiles et fonctions cliquables (seulement si le Befund en porte)

const MAX = 6;
/** Z2 24.12 : die Teile hinter den Beträgen (geldTeile1224.js) ; ohne : der Befund von gestern. */
const Teile = createContext(null);
const zt = (t, z, k) => ({ za: t.za, k, z, drole: t.drole, goto: t.goto, fest: true, rechne: t.rechne });
export const ZVH_RUHIG_CSS = `
@media(min-width:1800px){.zvh-liste{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:stretch}.zvh-liste>li:last-child:nth-child(odd){grid-column:1/-1}}
@media(min-width:2400px){.zvh-zahlen{max-width:none}}
.zvh[data-ruhig]{flex-direction:row;align-items:center;gap:12px;padding:12px 16px}
.zvh-ruhig-punkt{flex:none;width:10px;height:10px;border-radius:999px;background:var(--st-ok);box-shadow:0 0 0 4px var(--st-ok-fl)}
.zvh[data-fehler] .zvh-ruhig-punkt{background:var(--st-warn);box-shadow:0 0 0 4px var(--st-warn-fl)}
.zvh-ruhig-t{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;min-width:0}
.zvh-ruhig-t .zvh-ueber{white-space:nowrap}
.zvh-ruhig-t b{font-size:var(--fs-lg);font-weight:650;overflow-wrap:anywhere}
.zvh-ruhig-t span.zvh-sub{font-size:var(--fs-md)}
.zvh-warum-zeile{margin-left:10px;vertical-align:baseline}.zvh-warum-zeile>summary{min-height:0!important;padding:0!important}.zvh-warum-zeile[open]{display:block;margin-left:0}
.zvh-kopf>.zvh-k{max-width:100%}@media(max-width:640px){.zvh-kopf>.zvh-k{white-space:normal;text-align:center;line-height:1.3;padding:10px 14px}}
.zvh-teile{grid-column:1/-1;min-width:0}.zvh-teile:empty{display:none}.zvh-z[data-ton=info]{border-left-color:var(--st-info)}.zvh-z[data-ton=ok]{border-left-color:var(--st-ok)}.zvh-z[data-ton=ok] .zvh-grund{color:var(--st-ok)}
`;

function Ruhig({ anker, ueber, text, sub, fehler = false }) {
  return (
    <section className="zvh no-print" data-ruhig="" {...(fehler ? { "data-fehler": "" } : {})} data-anker={anker} aria-label={tt(ueber)}>
      <style>{ZVH_CSS + ZVH_RUHIG_CSS}</style>
      <span className="zvh-ruhig-punkt" aria-hidden="true" />
      <div className="zvh-ruhig-t"><span className="zvh-ueber">{tt(ueber)}</span><b>{tt(text)}</b>{sub ? <span className="zvh-sub">{tt(sub)}</span> : null}</div>
    </section>
  );
}

class Fang extends Component {
  constructor(p) { super(p); this.state = { kaputt: false }; }
  static getDerivedStateFromError() { return { kaputt: true }; }
  componentDidCatch() {}
  render() {
    if (this.state.kaputt) return <Ruhig anker={this.props.anker} ueber={this.props.ueber} text="Der Abgleich ist gerade nicht verfügbar." sub="Der Schirm arbeitet wie gewohnt weiter." fehler />;
    return this.props.children;
  }
}

function Zeilen({ zeilen, label }) {
  const [alle, setAlle] = useState(false); const t = useContext(Teile), hat = (k, s) => !!t && !!t.rechne({ k, s });
  if (!zeilen || !zeilen.length) return null;
  const sicht = alle ? zeilen : zeilen.slice(0, MAX);
  return (
    <>
      <ul className="zvh-liste" aria-label={tt(label || "Befund")}>
        {sicht.map((z, i) => (
          <li key={z.key || i} className="zvh-z" data-ton={z.ton || "orange"} data-anker="zwilling.befund-zeile">
            <span className="zvh-tag">{z.tag ? tt(String(z.tag)) : ""}{z.klein ? <small>{tt(String(z.klein))}</small> : null}</span>
            <span className="zvh-was">{z.wer ? <b>{z.wer}</b> : null}{z.was && hat(z.key, "was") ? <>{z.wer ? " · " : ""}<Zahl za={t.za} k={z.key} s="was">{tt(z.was)}</Zahl></> : z.was ? `${z.wer ? " · " : ""}${tt(z.was)}` : ""}</span>
            <span className="zvh-grund">{t && hat(z.key, "grund") ? <Zahl za={t.za} k={z.key} s="grund">{tt(z.grund || "")}</Zahl> : tt(z.grund || "")}{z.knoepfe ? <GrundKnoepfe knoepfe={z.knoepfe} /> : null}{z.antworten ? <BefundAntworten l={z.antworten} /> : z.warum && z.warum.length ? (
              <details className="zvh-warum zvh-warum-zeile">
                <summary><span className="zvh-warum-t">{tt("Warum?")}</span></summary>
                <ul className="zvh-gruende" aria-label={tt("Warum?")}>{z.warum.map((g, j) => <li key={j}>{tt(g)}</li>)}</ul>
              </details>
            ) : null}</span>{t ? <div className="zvh-teile"><ZahlTeile {...zt(t, z.key, z.key)} /></div> : null}
          </li>
        ))}
      </ul>
      {zeilen.length > MAX ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${zeilen.length})`}</button> : null}
    </>
  );
}

function Aktion({ a }) {
  const [laeuft, setLaeuft] = useState(false);
  if (!a || !a.text) return null;
  const grund = a.grund || (laeuft ? "Läuft gerade." : typeof a.los !== "function" ? "Auf diesem Schirm nicht verfügbar." : "");
  const los = async () => { if (grund) return; setLaeuft(true); try { await a.los(); } catch { /* le geste hôte dit lui-même son échec */ } finally { setLaeuft(false); } };
  return <button type="button" className="zvh-k" data-haupt="" data-anker={a.anker || "zwilling.befund-aktion"} disabled={!!grund} title={tt(grund)} onClick={los}>{tt(a.text)}</button>;
}

function Ansicht({ b: bRoh, anker }) { const t = useContext(Teile);
  if (!bRoh) return null; const b = nichtAllesGeladen() ? { ...bRoh, zahlen: zahlenOhneNull(bRoh.zahlen) } : bRoh;
  if (b.kurz1215) return <EinsatzRuhig b={b} anker={anker} voll={b.ruhig ? (b.ruhigSub ? tt(b.ruhigSub) : null) : <Ansicht b={{ ...b, kurz1215: null, aktion: null }} anker={anker} />} />; if (b.ruhig || (!(b.zeilen || []).length && !(b.zahlen || []).some((z) => z.n))) return <Ruhig anker={anker} ueber={b.ueber} text={leerSatz(b.ruhigText || b.titel)} sub={nichtAllesGeladen() && leerSatz(b.ruhigText || b.titel) === LUECKE_TEXT ? "" : b.ruhigSub || ""} fehler={!!b.ruhigOffen || leerSatz(b.ruhigText || b.titel) === LUECKE_TEXT} />;
  const Falte = b.frei ? Frei : EntlastenFalte; return (<Falte id={anker} titel={tt(String(b.ueber || "Zwilling").replace(/^Zwilling\s*·\s*/, ""))} kurz={[tt(b.titel || ""), ...(b.zahlen || []).filter((z) => z && z.n).slice(0, 2).map((z) => `${z.n} ${tt(z.text || "")}`)].filter(Boolean).join(" · ")}>{/* hotfix:entlasten_1215 : replié sur son fait (AUS : la section seule) */}
    <section className="zvh no-print" data-anker={anker} aria-label={tt(b.ueber)}>
      <style>{ZVH_CSS + ZVH_RUHIG_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt(b.ueber)}</span>
          <h3 className="zvh-titel">{tt(/\d/.test(b.titel || "") ? b.titel : leerSatz(b.titel))}</h3>
          {b.sub ? <p className="zvh-sub">{tt(b.sub)}</p> : null}
        </div>
        <Aktion a={b.aktion} />
      </div>
      {(b.zahlen || []).some((z) => z && (z.los || z.liste || z.title)) ? <ZahlenKnoepfe zahlen={b.zahlen} /> : (b.zahlen || []).length ? (
        <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
          {b.zahlen.map((z, i) => <li key={i} className="zvh-zahl" data-ton={z.ton || (z.n ? "orange" : "ok")}><b>{t ? <Zahl za={t.za} k={`kachel:${i}`} s="n" z="kachel" leer={!z.n || !t.rechne({ k: `kachel:${i}`, s: "n" })}>{z.n}</Zahl> : z.n}</b><span>{tt(z.text)}</span></li>)}
        </ul>
      ) : null}{t ? <ZahlTeile {...zt(t, "kachel", "kachel:0")} /> : null}
      {WENN[anker] ? <WennZahl view={WENN[anker]} zahl={b.ueber} /> : null}<Zeilen zeilen={b.zeilen} label={b.listeLabel} />
    </section></Falte>
  );
}

const FEHLER = Object.freeze({ fehler: true });
function Rechner({ rechne, daten, anker, ueber }) {
  const stand = useSyncExternalStore(aufLeseFehler, lesestand, lesestand); const b = useMemo(() => { try { return rechne(daten || {}); } catch { return FEHLER; } }, [rechne, daten, stand]);   // eslint-disable-line react-hooks/exhaustive-deps -- `stand` : siehe oben useBefundMelden(anker, b);   // 24.12 (C4) : la bande du haut dit la même chose que cette carte
  if (b === FEHLER) return <Ruhig anker={anker} ueber={ueber} text="Der Abgleich ist gerade nicht verfügbar." sub="Der Schirm arbeitet wie gewohnt weiter." fehler />;
  const karte = <Ansicht b={b ? { ueber, ...b } : null} anker={anker} />; return <BefundImBlock b={b} anker={anker} ueber={ueber} Ansicht={Ansicht} heute={b && b.unten ? <>{karte}<GanzUnten anker={`${anker}.info`} titel={ueber} satz={b.unten.titel || b.unten.ruhigText}><Ansicht b={{ ueber, ...b.unten, kurz1215: null, frei: true }} anker={`${anker}.alles`} /></GanzUnten></> : karte} />;   // seite:ein_block_1224 (AUS : `heute`) ; ressourcen:info_1223 : la version riche tout en bas, fermée
}

/**
 * Le panneau d'un comportement. `rechne(daten)` est pure ; `an` : bancs et scènes (sinon la clé réelle).
 * AUS → null, et `rechne` n'est jamais appelée.
 */
export default function ZwillingBefund({ rechne, daten, anker = "zwilling.befund", ueber = "Zwilling", an = undefined, bereit = true, teile = null }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an, za = useZahlAuf(), t = teile && za.an ? { ...teile, za } : null;
  if (!ein || typeof rechne !== "function" || !bereit) return null;
  return <Fang anker={anker} ueber={ueber}><Teile.Provider value={t}><Rechner rechne={rechne} daten={daten} anker={anker} ueber={ueber} /></Teile.Provider></Fang>;
}

/** Utilitaires partagés par les règles des modules (dates locales, sans fuseau inventé). */
// eslint-disable-next-line react-refresh/only-export-components -- constante partagée par les règles des modules
export const TAGE_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
