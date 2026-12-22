// PLANSPIEL · PLAN 1222 · profile/KreisBild.jsx — la boucle d'un profil, dessinée : quatre étapes, une valeur sur chacune, la Störung de côté.
// L'étape arrêtée porte seule une couleur (et son signe). Ordre de lecture : Soll, Abweichung, Maßnahme, Ist, Störung, puis la phrase.
import { Zeichen } from "../design/Bauteile.jsx";
import { uhrText } from "./ansicht.js";

const PFEIL = { rechts: "M1 6h20m-5-5 5 5-5 5", links: "M23 6H3m5-5-5 5 5 5", unten: "M6 1v20m-5-5 5 5 5-5", oben: "M6 23V3M1 8l5-5 5 5" };
const Pfeil = ({ ort, richtung, wort }) => { const quer = richtung === "rechts" || richtung === "links";
  return <div className="p22k-pfeil" data-ort={ort} aria-hidden="true"><svg viewBox={quer ? "0 0 24 12" : "0 0 12 24"} data-quer={quer ? "" : undefined}><path d={PFEIL[richtung]} /></svg>{wort ? <span>{wort}</span> : null}</div>; };

export default function KreisBild({ r, name }) {
  return (
    <div className="p22k" data-regelkreis={r.profil} data-haengt={r.haengt || "nirgends"} role="group" aria-label={`Regelkreis ${name}`}>
      <div className="p22k-bild">
        {r.schritte.map((s) => <div key={s.id} className="p22k-schritt" data-schritt={s.id} data-psd-zustand={s.zustand || undefined}>
          <span className="p22k-name">{s.zustand ? <Zeichen zustand={s.zustand} /> : null}{s.name}</span>
          <strong className="p22k-wert">{s.wert}</strong>
          {s.neben ? <span className="p22k-neben">{s.neben}</span> : null}
          {s.zeit ? <span className="p22k-neben">gemessen {uhrText(s.zeit)}</span> : null}
        </div>)}
        <Pfeil ort="a" richtung="rechts" /><Pfeil ort="b" richtung="unten" wort="Vorschlag" /><Pfeil ort="c" richtung="links" /><Pfeil ort="d" richtung="oben" wort="neue Messung" />
        <div className="p22k-schritt" data-schritt="stoerung" data-psd-zustand={r.stoerung.zustand === "neutral" ? undefined : r.stoerung.zustand}><span className="p22k-name">{r.stoerung.zustand === "neutral" ? null : <Zeichen zustand={r.stoerung.zustand} />}Störung</span><strong className="p22k-wert">{r.stoerung.text}</strong>{r.stoerung.neben ? <span className="p22k-neben">{r.stoerung.neben}</span> : null}</div>
        <Pfeil ort="s" richtung="oben" />
      </div>
      <p className="p22k-satz" role="status">{r.satz}</p>
    </div>
  );
}
