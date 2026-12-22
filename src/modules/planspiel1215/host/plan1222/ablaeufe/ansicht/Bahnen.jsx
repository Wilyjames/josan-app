// PLANSPIEL · PLAN 1222 · ABLÄUFE — le trajet : une ligne par profil ou fonction, l'ordre des étapes en abscisse, les Vorgänge posés dessus.
import { Zeichen } from "../../design/Bauteile.jsx";
import { PSD } from "./haken.js";

const RANG = { rot: 0, orange: 1, gruen: 2 };
export function Bahnen({ schritte, hier, k }) {
  const zeilen = [...new Set(schritte.map((s) => s.funktion))], n = schritte.length;
  if (!n) return null;
  return (
    <div className="pab-fahrplan" tabIndex={n > 5 ? 0 : undefined} role={n > 5 ? "group" : undefined} aria-label={n > 5 ? "Weg des Ablaufs, seitlich schiebbar" : undefined} style={{ "--spalten": n, "--zeilen": zeilen.length }}>
      <svg className="pab-linie" viewBox={`0 0 ${n} ${zeilen.length}`} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={schritte.map((s, i) => `${i + 0.5},${zeilen.indexOf(s.funktion) + 0.5}`).join(" ")} />
      </svg>
      {zeilen.map((f, r) => <span key={f} className="pab-funktion" style={{ gridRow: r + 1 }}><span>{schritte.find((s) => s.funktion === f).funktionName}</span></span>)}
      {schritte.map((s, i) => {
        const l = hier(s).sort((a, b) => RANG[a.zustand] - RANG[b.zustand]);
        return <span key={s.nr} className="pab-station" style={{ gridColumn: i + 2, gridRow: zeilen.indexOf(s.funktion) + 1 }}><b>{s.nr}</b>
          {l.length ? <span className="pab-zuege">{l.map((p) => <button key={p.id} type="button" className="pab-zug" aria-label={`${p.name}, hier`} title={p.name} onClick={() => k.waehlen(`vorgang.${p.id}`)}><Zeichen zustand={PSD[p.zustand]} /></button>)}</span> : null}</span>;
      })}
    </div>
  );
}
