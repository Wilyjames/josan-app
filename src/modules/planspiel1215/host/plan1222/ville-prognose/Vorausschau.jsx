// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — L'INTÉRIEUR de la « Vorausschau » (pied du lieu org.voraus, au-dessus de l'intérieur d'hier qui reste).
//  Deux vues : ce qui vient (la voie du temps, puis le bâtiment dessiné (Ansicht1222) : une pièce par station, pour l'horizon choisi. Le même horizon que la carte) et ce qui est arrivé (Rueckblick).
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import Ansicht1222 from "../../../lesen/innen/modell1222/bild/Ansicht.jsx";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { PROGNOSE } from "./speicher.js";
import { hausModell } from "./haus.js";
import { Rueckstrecke, Strecke } from "./Strecke.jsx";
import { WARNUNG, antwortSaetze, fehlerText, ohneText, rueckModell } from "./rueckhaus.js";
import { antwortZahlen } from "./rueckblick.js";
import { minutenText } from "./modell.js";
import { horizontSatz } from "./worte.js";
import { PROGNOSE_CSS } from "./stil.js";

const NACH = [["baustelle", "Je Baustelle"], ["grund", "Je Lage"]];
/** Prévu contre arrivé : la voie des semaines, le bilan en minutes, puis le bâtiment. */
function Rueckblick({ s, speicher, onZiel }) {
  const B = s.bilanz, r = useMemo(() => (B && B.wochen.length ? rueckModell(B, { nach: s.rueckNach, woche: s.rueckWoche }) : null), [B, s.rueckNach, s.rueckWoche]);
  if (!B) return <p role="status">Die vergangenen Wochen werden nachgerechnet …</p>;
  if (!r) return <p>Noch keine abgeschlossene Woche gelesen. Ohne sie lässt sich nichts vergleichen.</p>;
  const x = r.summe, a = antwortZahlen(r.zeilen.map((z) => z.s));
  return <>
    <Rueckstrecke bilanz={B} wahl={s.rueckWoche} onWahl={(k) => speicher.rueck({ rueckWoche: k })} />
    <p className="vpg-legende"><i data-art="erwartet" aria-hidden="true" /> vorhergesagt <i data-art="ist" aria-hidden="true" /> eingetroffen</p>
    <p className="vpg-satz" aria-live="polite"><b>{x.prognose == null ? "Kein Vergleich möglich." : `${minutenText(x.prognose)} vorhergesagt, ${minutenText(x.ist)} eingetroffen.`}</b> {x.prognose == null ? "" : fehlerText(x)} {ohneText(x)}</p>
    <div className="vpg-zahlen" role="list">{[[x.treffer, "richtig gewarnt"], [x.fehlalarm, "umsonst gewarnt"], [x.uebersehen, "ohne Warnung verloren"], [x.offen, "noch offen"]].map(([n, t]) => <span key={t} role="listitem"><b>{n.toLocaleString("de-DE")}</b> {t}</span>)}</div>
    <p className="vpg-leise">{x.verglichen} von {x.faelle} Schichten verglichen. {antwortSaetze(a).join(" ")} Der Unterschied ist gemessen, die Ursache nicht.</p>
    <p className="vpg-leise">{WARNUNG}</p>
    <div className="vpg-reihe" role="group" aria-label="Räume">{NACH.map(([k, t]) => <button key={k} type="button" className="vpg-knopf" data-nach={k} aria-pressed={s.rueckNach === k} onClick={() => speicher.rueck({ rueckNach: k })}>{t}</button>)}</div>
    <Ansicht1222 key={`${s.rueckNach}|${s.rueckWoche}`} innen={{ modell1222: r.modell }} leiste={false} onZiel={onZiel} thema="dunkel" />
  </>;
}

export function Vorausschau({ app = null, profil = "", onZiel = null, speicher = PROGNOSE }) {
  const s = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand);
  useEffect(() => { speicher.oeffnen(app); }, [app, speicher]);
  const T = s.tafel, h = T ? T.horizonte.find((x) => x.key === s.horizont) : null;
  const innen = useMemo(() => { if (!T) return null; let v; try { v = new Set(ansichtenVon(profil)); } catch { v = new Set(); } return { modell1222: hausModell(T, s.horizont, { darf: (x) => v.has(x) }) }; }, [T, s.horizont, profil]);
  return (
    <section className="vpg" aria-label="Vorausschau" data-anker="planspiel.ville-prognose-1222">
      <style>{PROGNOSE_CSS}</style>
      <h3>{s.ansicht === "war" ? "Vorhergesagt und eingetroffen" : "Was auf uns zukommt"}</h3>
      <div className="vpg-reihe" role="group" aria-label="Ansicht">{[["kommt", "Was kommt"], ["war", "Was eingetroffen ist"]].map(([k, t]) => <button key={k} type="button" className="vpg-knopf" data-ansicht={k} aria-pressed={s.ansicht === k} onClick={() => speicher.rueck({ ansicht: k })}>{t}</button>)}</div>
      {T && s.ansicht === "war" ? <Rueckblick s={s} speicher={speicher} onZiel={onZiel} /> : !T ? <p role="status">{s.grund || "Die Vorschau wird gerechnet …"}</p> : <>
        <Strecke tafel={T} wahl={s.horizont} onWahl={speicher.waehlen} gross />
        <p className="vpg-legende"><i data-art="erwartet" aria-hidden="true" /> erwartet verloren <i data-art="offen" aria-hidden="true" /> heute schon offen</p>
        <p className="vpg-satz" aria-live="polite"><b>{h.name}, {h.text}.</b> {horizontSatz(h)}</p>
        <p className="vpg-leise">Eine Schätzung, kein Ergebnis. Gerechnet: {T.standText}.{s.veraltet ? " Seitdem gibt es neue Daten." : ""} <button type="button" className="vpg-text" data-geste="vorschau-neu" onClick={speicher.neu}>Neu rechnen</button></p>
        <Ansicht1222 key={s.horizont} innen={innen} leiste={false} onZiel={onZiel} thema="dunkel" />
      </>}
    </section>);
}
