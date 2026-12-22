// PLANSPIEL · PLAN 1222 · ABLÄUFE — les Vorgänge en cours, rangés là où ils font avancer l'heure (concept §5, tableau).
import { Vorgang } from "./gemeinsam.jsx";
import { useAblaeufe, useBewegung, stundenText } from "./haken.js";
import { Leer } from "../../design/Bauteile.jsx";

const RANG = { rot: 0, orange: 1, gruen: 2 };   // ce qui bloque d'abord ; à égalité, l'ordre de la chaîne

export default function Strecken({ k }) {
  const m = useAblaeufe(k), bewegt = useBewegung(m.punkte);
  if (!m.punkte) return <section className="pab-strecken"><h2>Abläufe unterwegs</h2><Leer titel="Nicht gelesen"><p>Die laufenden Abläufe konnten nicht gelesen werden.</p></Leer></section>;
  const mit = m.orte.filter((o) => o.laeuft).sort((a, b) => RANG[a.zustand] - RANG[b.zustand]), ohne = m.orte.filter((o) => !o.laeuft), v = m.vergleich.engpass, neu = new Set(bewegt.filter((e) => e.art === "neu").map((e) => e.id));
  return (
    <section className="pab-strecken">
      <header><h2>Abläufe unterwegs</h2><p>{m.stunden.verzug == null ? `Wie viele Stunden daran hängen, ist nicht bekannt.${m.stunden.gruende.length ? ` Grund: ${m.stunden.gruende.join("; ")}.` : ""}` : m.stunden.verzug ? `${stundenText(m.stunden.verzug)} hängen an stockenden Abläufen.` : "Keine Stunde hängt an einem stockenden Ablauf."}{v ? ` ${v.satz.replace(/\.$/, "")}.` : ""}</p></header>
      <p className="pab-meldung" role="status">{bewegt.map((e) => e.text).join(" · ")}</p>
      {mit.length ? mit.map((o) => (
        <div key={o.key} className="pab-ort" data-zustand={o.zustand}>
          <h3>{o.label}{o.verzugStunden ? <span>{stundenText(o.verzugStunden)}</span> : null}</h3>
          <ul className="pab-liste">{o.punkte.map((p) => <Vorgang key={p.id} punkt={p} k={k} neu={neu.has(p.id)} />)}</ul>
        </div>
      )) : <Leer titel="Gerade läuft kein Ablauf." />}
      {mit.length && ohne.length ? <p className="psd-quelle">Ohne laufenden Vorgang: {ohne.map((o) => o.label).join(", ")}.</p> : null}
      {m.nichtGelesen.length ? <p className="psd-quelle">{[...new Set(m.nichtGelesen.map((x) => x.text))].join(" ")}</p> : null}
    </section>
  );
}
