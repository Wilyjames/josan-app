// PLANSPIEL · PLAN 1222 · ABLÄUFE — la fiche d'un Vorgang (k.wahl « vorgang.<id> ») ou d'un modèle (« abl.<id> »).
import { Gesten, Knopf, Teil, Werte, Zustand } from "../../design/Bauteile.jsx";
import { Strecke } from "./gemeinsam.jsx";
import { useAblaeufe, PSD, stundenText } from "./haken.js";
import { gesteFuer, handVorgang, schirmOeffnen } from "../gesten.js";
import HandGesten from "../../hand/HandGesten.jsx";
import { handAn } from "../../hand/fenster.js";
import { darfWeitergeben } from "../../hand/ablaufRecht.js";
import { tageText } from "../worte.js";
import { Trajekt } from "./Fahrplan.jsx";
import { Hier } from "../../../einstellen/einfach1222/Hier.jsx";

const WORT = { gruen: "Läuft", orange: "In Verzug", rot: "Blockiert" };

export default function Fiche({ k }) {
  const m = useAblaeufe(k), w = String(k.wahl || "");
  if (w.startsWith("abl.")) {
    const modell = m.modelle.find((x) => x.id === w.slice(4));
    return modell ? <Teil titel="Der Weg dieses Ablaufs"><Trajekt modell={modell} punkte={m.punkte || []} fristen={m.fristen} k={k} /></Teil> : null;
  }
  const p = w.startsWith("vorgang.") ? (m.punkte || []).find((x) => `vorgang.${x.id}` === w) : null;
  if (!p) return null;
  const h = handAn() ? handVorgang(p, darfWeitergeben(k.profil)) : null, nurLeitung = !!h && !h.status && p.schritt.stand === "wartet", g = h && (h.status || nurLeitung) ? null : gesteFuer(p), v = p.vergleich, std = stundenText(p.stunden.wert);
  return (
    <div className="pab-fiche">
      <h3>{p.name}</h3>
      <p><Zustand zustand={PSD[p.zustand]} wort={WORT[p.zustand]} /></p>
      <Strecke punkt={p} />
      {p.motive.length ? <ul className="pab-motive">{p.motive.map((x) => <li key={x.key + x.text}><b>{x.titel}</b> {x.text}</li>)}</ul> : null}
      {nurLeitung ? <p className="psd-satz">Weitergeben kann diesen Schritt nur die Geschäftsführung.</p> : null}
      {h ? <HandGesten key={`${p.id}|hand`} objekt={h} dringend={!!h.status || p.zustand !== "gruen"} /> : null}
      <Werte paare={[
        ["Schritt", `${p.schritt.position} von ${p.schritt.von}: ${p.schritt.titel}`],
        ["Zuständig heute", p.traeger.text],
        ["Frist", p.frist.text],
        ["Fertig, wenn", p.schritt.ende.text],
        ["Bringt voran", p.ort ? p.ort.zeileLabel : "Ohne Platz in der Kette"],
        ["Stunden daran", std ? `${std}${p.stunden.name ? ` (${p.stunden.name})` : ""}` : p.stunden.grund],
      ]} />
      <Teil titel="Gegen das Modell">
        {v.uebersprungen.length || v.spaet.length ? <ul className="pab-motive">
          {v.uebersprungen.map((x) => <li key={`u${x.nr}`}><b>Übersprungen</b> Schritt {x.nr}: {x.titel}</li>)}
          {v.spaet.map((x) => <li key={`s${x.nr}`}><b>{x.offen ? "In Verzug" : "Zu spät fertig"}</b> Schritt {x.nr}: {x.titel}, {tageText(Math.max(1, x.tage || 0))}</li>)}
        </ul> : <p className="psd-satz">Bis hier wie vorgesehen.</p>}
      </Teil>
      {g ? <Gesten><Knopf art={h || p.zustand === "gruen" ? "neben" : "haupt"} onClick={() => schirmOeffnen(g.schirm)}>{g.text}</Knopf></Gesten> : null}
      {p.modell.ablauf ? <Hier key={p.modell.ablauf} orte={[`abl.${p.modell.ablauf}`]} titel="Für alle Vorgänge dieser Art einstellen" /> : null}
    </div>
  );
}
