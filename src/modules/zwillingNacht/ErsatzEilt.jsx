// ============================================================
//  24.12.2026 · T5, lot 6c (COORD, 20:15) — « la carte Übernehmen va tout en haut » : devant « Bei dir », jamais au-dessus de la tête de la Lage
//  (ordre 556). Une carte par personne tombée, la Schicht la plus proche d'abord. « Ersatzplan ansehen » (MA-TELEFON) ouvre la feuille « Ersatzplan für … », qui rejoue
//  le plan et demande le Ja. Rien à décider : ce composant ne rend rien.
// ============================================================
import { useState, useSyncExternalStore } from "react";
import VorschlagMarke from "../gemeinsam/VorschlagMarke1226.jsx"; import { alsVorschlag, NICHT_EINGETRAGEN } from "../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { eiltStand, eiltAbonnieren, eiltGetan, eiltGetanAbonnieren, eiltGetanMelden } from "./eilt.js";
import { eiltEinsetzen, eiltZuruecknehmen } from "./eiltTun.js"; import { alsGetan } from "../planspielFassung/vorschlagWort.js";

const CSS = `.zee{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:12px 0 0;padding:12px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0}
.zee>svg{flex:none;color:var(--zn-rot)}
.zee[data-stand=getan]>svg{color:var(--zn-mint)}
.zee p{flex:1 1 16rem;min-width:0;margin:0;font-size:var(--fs-md);line-height:1.4;overflow-wrap:anywhere}
.zee b{display:block;font-weight:700}
.zee .zee-tun{display:flex;flex-wrap:wrap;gap:8px;flex:none}
.zee .zee-fehl{display:block;margin-top:4px;color:var(--zn-rot)}
.zee button{flex:none;min-height:36px;margin:0;padding:0 16px;border-radius:8px;font-size:var(--fs-md);white-space:nowrap}
.zee .zee-oder{display:flex;flex:1 1 100%;flex-wrap:wrap;align-items:center;gap:8px;margin-left:36px;padding-top:10px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);color:var(--tx-muted)}
.zee .zee-wer{display:block;font-weight:600}
@media (max-width:620px){.zee{padding:12px 14px}.zee .zee-tun{flex:1 1 100%}.zee .zee-oder{margin-left:0}.zee button{flex:1 1 100%;min-height:44px;justify-content:center;white-space:normal}.zee .zee-oder>span{flex:1 1 100%}.zee .zee-oder button{flex:1 1 auto;padding:0 12px}}`;

/** `lauf` : { [key]: { stand: "laeuft" | "getan" | "zurueck", x, erg, fehler } } — ce que la personne vient de faire sur cette carte. */
export function ErsatzEiltBild({ liste, onPlan, onTun = null, onZurueck = null, onSenden = null, lauf = {}, runde = 0 }) {
  const alle = Object.values(lauf), fertig = alle.filter((l) => l.stand === "getan"), weg = new Set(fertig.map((l) => l.x.key)), da = new Set(liste.map((x) => x.key));
  const offen = [...liste.filter((x) => !weg.has(x.key)), ...alle.filter((l) => l.stand === "zurueck" && (l.runde || 0) === runde && !da.has(l.x.key)).map((l) => l.x)];   // repris : la Schicht est de nouveau ouverte, la carte revient tout de suite ; un geste fait ailleurs depuis (la feuille) : seule la liste relue compte
  if (!offen.length && !fertig.length) return null;
  return (<><style>{CSS}</style>{fertig.map(({ x: x0, statt, fehler }) => ({ x: { ...x0, ...statt }, fehler })).map(({ x, fehler }) => (
    <section key={x.key} className="zee no-print" data-stand="getan" data-anker="lage.ersatz-eilt-getan" aria-label={tt("Ersatz eingesetzt")}>
      <LinienIcon name="check" size={20} />
      <p role="status"><b>{tt("Ersatz eingesetzt")}: {x.wer}</b>{(x.ersatz || []).map((z) => <span key={z} className="zee-wer">{tt(alsGetan(z))}</span>)}
        {tt("Noch weiß es niemand: Bitte im Wochenplan „Plan senden“.")}{fehler ? <span className="zee-fehl" role="alert">{tt(fehler)}</span> : null}</p>
      <div className="zee-tun">
        <button type="button" className="btn-prim" data-geste="ersatz-eilt-senden" onClick={onSenden}>{tt("Zum Wochenplan")}</button>
        <button type="button" className="btn-ghost" data-geste="ersatz-eilt-zurueck" onClick={() => onZurueck(x)}>{tt("Rückgängig")}</button>
      </div>
    </section>))}{offen.map((x) => { const l = lauf[x.key] || {}, laeuft = l.stand === "laeuft"; return (
    <section key={x.key} className="zee no-print" data-anker="lage.ersatz-eilt" data-vorschlag={(x.ersatz || []).length ? "" : undefined} aria-label={tt("Ersatz jetzt entscheiden")}>
      {(x.ersatz || []).length ? <VorschlagMarke noch={NICHT_EINGETRAGEN} /> : null}
      <LinienIcon name="schild" size={20} />
      <p role="status"><b>{tt("Ersatz jetzt entscheiden")}: {x.wer}</b>{(x.ersatz || []).map((z) => <span key={z} className="zee-wer">{tt(alsVorschlag(z))}</span>)}{tt(x.satz)}{l.stand === "zurueck" ? <span className="zee-wer">{tt("Zurückgenommen. Der Wochenplan ist wieder wie vorher.")}</span> : null}{l.fehler ? <span className="zee-fehl" role="alert">{tt(l.fehler)}</span> : null}</p>
      <div className="zee-tun">
        {onTun && (x.ersatz || []).length ? <button type="button" className="btn-prim" data-geste="ersatz-eilt-einsetzen" disabled={laeuft} onClick={() => onTun(x)}>{laeuft ? tt("Wird eingesetzt") : `${x.ersatzName || tt("Ersatz")} ${tt("einsetzen")}`}</button> : null}
        <button type="button" className={onTun && (x.ersatz || []).length ? "btn-ghost" : "btn-prim"} data-geste="ersatz-eilt-uebernehmen" onClick={() => onPlan(x.panne)}>{tt("Ersatzplan ansehen")}</button>
      </div>
      {onTun && (x.andere || []).length ? <div className="zee-oder" data-anker="lage.ersatz-eilt-andere"><span>{tt("Oder jemand anderes einsetzen")}</span>
        {x.andere.map((o) => <button key={o.ersatzName} type="button" className="btn-ghost" data-geste="ersatz-eilt-andere" disabled={laeuft} aria-label={`${o.ersatzName} ${tt("einsetzen")}`} onClick={() => onTun(x, o)}>{o.ersatzName}</button>)}</div> : null}
    </section>); })}</>);
}
export default function ErsatzEilt() {
  const liste = useSyncExternalStore(eiltAbonnieren, eiltStand, eiltStand);
  const auf = (panne) => { import("./sofortZeigen.jsx").then((m) => m.sofortZeigen({ panne })).catch((e) => console.warn("[ersatz] Ersatzplan nicht gezeigt", e)); };
  const [lauf, setLauf] = useState({}), setze = (x, o) => setLauf((a) => ({ ...a, [x.key]: { ...a[x.key], x, ...o } }));
  const tun = async (x, statt = null) => {   // `statt` : une des deux autres personnes
    setze(x, { stand: "laeuft", fehler: "", statt }); const r = await eiltEinsetzen({ ...x, ...statt });
    setze(x, { stand: r.erg.length ? "getan" : "", erg: r.erg, fehler: r.fehler }); if (r.erg.length) eiltGetanMelden();
  };
  const runde = useSyncExternalStore(eiltGetanAbonnieren, eiltGetan, eiltGetan);
  const zurueck = async ({ key }) => { const { x, erg } = lauf[key], r = await eiltZuruecknehmen(erg); eiltGetanMelden(); setze(x, r.rest.length ? { erg: r.rest, fehler: r.fehler } : { stand: "zurueck", erg: [], fehler: "", statt: null, runde: eiltGetan() }); };
  const senden = () => { import("../planspielFassung/direkt/gesten/anschluss.js").then((m) => m.gesteOeffnen({ pfad: "/plan" }, window, () => null)).catch((e) => console.warn("[ersatz] Wochenplan nicht geöffnet", e)); };
  return <ErsatzEiltBild liste={liste} onPlan={auf} onTun={tun} onZurueck={zurueck} onSenden={senden} lauf={lauf} runde={runde} />;
}
