// ============================================================
//  T51 · W2b (12.11.2026) — la vue mensuelle du Cockpit (SPEC §3.5, AX…BP) : % Rest fin de mois par Los,
//  % Rest global et la ligne Alarm. Données : tracker.js `monatsUebersicht` (ba-14), rien n'est recalculé ici.
//  Les teintes des Lose sont celles du tableur (SPEC §7.1). Deux sont proches (ocre / pétrole, ΔE 14,2 < 15,
//  contrôle de palette) : chaque Los porte donc AUSSI un tracé de trait propre, une étiquette en bout de ligne,
//  la légende et la table — l'identité ne repose jamais sur la couleur seule.
//  Monté seulement sous read_from["projekte:nachtrag_tracker"] = "an".
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { losFarbe } from "../trackerEinstellungen.js";
import { pct1 } from "../trackerDaten.js";
import "./trackerStil.js";   // tracker.css + trackerLoseVergleich.css, posées dans <head> (MAX_ASSETS, train 37)

const B0 = 640, H = 220, L = 44, R = 92, O = 12, U = 28;   // largeur (de départ), hauteur, marges gauche / droite / haut / bas
const STRICH = ["", "6 3", "2 3", "8 3 2 3"];
// les étiquettes en bout de courbe, triées par hauteur et écartées d'au moins 13 px (mise en forme seule)
function etiketten(reihen) {
  const l = reihen.map((r) => { const [a, b] = r.punkte[r.punkte.length - 1]; return { r, a, yy: b + 4 }; }).sort((u, v) => u.yy - v.yy);
  for (let k = 1; k < l.length; k++) if (l[k].yy - l[k - 1].yy < 13) l[k].yy = l[k - 1].yy + 13;
  return l;
}
const monatKurz = (iso) => { const [y, m] = String(iso).split("-"); return `${m}.${String(y).slice(2)}`; };

export default function TrackerKurve({ monate = [], lose = [], projektLose = [] }) {
  const [zeig, setZeig] = useState(null);
  // 04.12.2026 · M11 PROJEKT-FORMAT-1204 : la largeur du dessin SUIT celle de son cadre (mesurée), au lieu d'un viewBox
  // de 640 étiré à la largeur de l'écran — le texte des axes reste à sa taille (12 px, pas ~22 px à 1280), les traits
  // restent fins. Premier rendu (et rendu serveur) : 640, comme avant. Mise en forme seule.
  const [B, setB] = useState(B0);
  const rahmen = useRef(null);
  useEffect(() => {
    const el = rahmen.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w > 0) setB(Math.max(300, w)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!monate.length) return <div className="hint" data-testid="trk-kurve-leer">{tt("Kein Projektbeginn — keine Monatsübersicht.")}</div>;
  const werte = monate.flatMap((m) => [m.restAnteilGesamt, ...m.lose.map((x) => x.restAnteil)]);
  const lo = Math.min(0, ...werte), hi = Math.max(1, ...werte);
  const x = (i) => L + (monate.length === 1 ? 0 : (i * (B - L - R)) / (monate.length - 1));
  const y = (v) => O + ((hi - v) * (H - O - U)) / (hi - lo || 1);
  const name = (losId, i) => { const l = projektLose.find((p) => p && p.id === losId) || {}; return { text: l.kurz || l.projektNr || `Los ${i + 1}`, farbe: losFarbe(l, i) }; };
  const reihen = lose.map((t, i) => ({ id: t.losId, ...name(t.losId, i), strich: STRICH[i % 4], punkte: monate.map((m, k) => [x(k), y((m.lose[i] || {}).restAnteil || 0)]) }));
  const alarm = monate[0].alarm;
  const pfad = (pts) => pts.map(([a, b], k) => `${k ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1].filter((t) => t >= lo && t <= hi);
  // au plus une étiquette de mois par ~48 px (7 au plus, comme avant à 640) ; la dernière seulement si elle a sa place
  const schritt = Math.max(1, Math.ceil(monate.length / Math.max(2, Math.min(7, Math.floor((B - L - R) / 48)))));
  const proMonat = (B - L - R) / Math.max(1, monate.length - 1);
  const letzteDa = ((monate.length - 1) % schritt === 0) || (((monate.length - 1) % schritt) * proMonat >= 40);
  return (
    <div className="trk-kurve" data-testid="trk-kurve" ref={rahmen}>
      <div className="trk-legende" aria-hidden="true">
        {reihen.map((r) => <span key={r.id}><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke={r.farbe} strokeWidth="2" strokeDasharray={r.strich} /></svg>{r.text}</span>)}
        <span><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke="currentColor" strokeWidth="3" /></svg>{tt("Gesamt")}</span>
        <span><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" className="trk-alarm" /></svg>{tt("Alarmgrenze")}</span>
      </div>
      <svg viewBox={`0 0 ${B} ${H}`} role="img" aria-label={tt("Rest-Budget je Monat, in Prozent")}>
        {ticks.map((t) => <g key={t}><line className="trk-gitter" x1={L} x2={B - R} y1={y(t)} y2={y(t)} /><text x={L - 6} y={y(t) + 4} textAnchor="end">{Math.round(t * 100)} %</text></g>)}
        <line className="trk-achse" x1={L} x2={B - R} y1={y(lo)} y2={y(lo)} />
        {monate.map((m, k) => (k % schritt === 0 || (k === monate.length - 1 && letzteDa)) && <text key={m.monat} x={x(k)} y={H - 8} textAnchor="middle">{monatKurz(m.monat)}</text>)}
        <line className="trk-alarm" x1={L} x2={B - R} y1={y(alarm)} y2={y(alarm)} />
        {zeig != null && <line className="trk-achse" x1={x(zeig)} x2={x(zeig)} y1={O} y2={y(lo)} />}
        {reihen.map((r) => <path key={r.id} d={pfad(r.punkte)} fill="none" stroke={r.farbe} strokeWidth="2" strokeDasharray={r.strich} strokeLinejoin="round" />)}
        <path d={pfad(monate.map((m, k) => [x(k), y(m.restAnteilGesamt)]))} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" style={{ color: "var(--tinte)" }} />
        {etiketten(reihen).map(({ r, a, yy }) => <text key={r.id} className="trk-label" x={a + 6} y={yy}>{r.text}</text>)}
        {monate.map((m, k) => (
          <rect key={m.monat} x={x(k) - (B - L - R) / Math.max(1, monate.length - 1) / 2} y={O} width={(B - L - R) / Math.max(1, monate.length - 1)} height={H - O - U}
            fill="transparent" onMouseEnter={() => setZeig(k)} onMouseLeave={() => setZeig(null)} onFocus={() => setZeig(k)} onBlur={() => setZeig(null)} tabIndex={-1} />
        ))}
      </svg>
      {zeig != null && (
        <div className="trk-tip" data-testid="trk-tip" style={{ left: `${Math.min(80, (x(zeig) / B) * 100)}%` }}>
          <b>{monatKurz(monate[zeig].monat)}</b> · {tt("Gesamt")} {pct1(monate[zeig].restAnteilGesamt)}
          {reihen.map((r, i) => <div key={r.id}>{r.text}: {pct1((monate[zeig].lose[i] || {}).restAnteil)} · {euro((monate[zeig].lose[i] || {}).restEnde)}</div>)}
        </div>
      )}
      <details data-testid="trk-monate-tabelle">
        <summary className="fns">{tt("Tabelle")}</summary>
        <div className="table-scroll">
          <table className="tbl trk-tbl">
            <thead><tr><th>{tt("Monat")}</th>{reihen.map((r) => <th key={r.id} className="r">{r.text}: {tt("bezahlt netto")}</th>)}{reihen.map((r) => <th key={r.id + "r"} className="r">{r.text}: {tt("Rest")}</th>)}<th className="r">{tt("% Rest gesamt")}</th></tr></thead>
            <tbody>
              {monate.map((m) => (
                <tr key={m.monat} data-testid={`trk-monat-${m.monat}`}>
                  <td>{monatKurz(m.monat)}</td>
                  {m.lose.map((j) => <td key={j.losId} className="r tnum">{euro(j.bezahltNetto)}</td>)}
                  {m.lose.map((j) => <td key={j.losId + "r"} className="r tnum">{euro(j.restEnde)} ({pct1(j.restAnteil)})</td>)}
                  <td className="r tnum">{pct1(m.restAnteilGesamt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
