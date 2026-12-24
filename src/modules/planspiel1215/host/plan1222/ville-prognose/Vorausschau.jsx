// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — L'INTÉRIEUR de la « Vorausschau » (pied du lieu org.voraus, au-dessus de l'intérieur d'hier qui reste).
//  Deux vues : ce qui vient (la voie du temps, puis le bâtiment dessiné (Ansicht1222) : une pièce par station, pour l'horizon choisi. Le même horizon que la carte) et ce qui est arrivé (Rueckblick).
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import Ansicht1222 from "../../../lesen/innen/modell1222/bild/Ansicht.jsx";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { PROGNOSE } from "./speicher.js";
import { hausModell } from "./haus.js";
import { Rueckstrecke, Strecke, Zeitgleis } from "./Strecke.jsx";
import { WARNUNG, antwortSaetze, fehlerText, ohneText, rueckModell } from "./rueckhaus.js";
import { antwortZahlen } from "./rueckblick.js";
import { minutenText } from "./modell.js";
import { versprechenModell } from "./promise.js";
import { bedarfAus, bedarfModell } from "./bedarf.js";
import { MOTOR_SPEICHER } from "../motor/speicher.js";
import { namenDarf } from "../motor/namenDarf.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";
import { horizontSatz } from "./worte.js";
import { LIVE_TAGE } from "../../../../../lib/verlaufTabelle.js";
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

/** AU-1.6 : après la Schicht, le résultat contre la promesse, puis la leçon par sorte de geste. */
function Versprechen({ s, speicher, onZiel }) {
  const v = s.versprechen; useEffect(() => { speicher.versprechen(); }, [speicher, v]);
  const m = useMemo(() => (v ? versprechenModell(v) : null), [v]);
  if (v === undefined) return <p role="status">Die Entscheidungen werden gelesen …</p>;
  if (v === null) return <p>Verlauf der Entscheidungen: nicht gelesen.</p>;
  if (!v.faelle.length) return <p>In den letzten {LIVE_TAGE} Tagen wurde keine Entscheidung zu einer Schicht im Digitalen Zwilling übernommen. Danach steht hier, ob sie gebracht hat, was sie versprach.</p>;
  return <>
    <p className="vpg-leise">Verglichen wird erst, wenn die Schicht vorbei ist. Gelesen sind die Entscheidungen der letzten {LIVE_TAGE} Tage. Auch anderes kann gewirkt haben.</p>
    <Ansicht1222 innen={{ modell1222: m }} leiste={false} onZiel={onZiel} thema="dunkel" />
    {v.lehren.length ? <div className="vpg-lehre"><h4>Was wir daraus lernen</h4>{v.lehren.map((l) => <p key={l.name}><b>{l.satz}</b> {l.vorschlag}</p>)}</div> : null}
  </>;
}
/** H4 : ce qu'il faudra, service par service, avec sa date. La même voie du temps. */
function Bedarf({ s, speicher, app, profil, onZiel }) {
  const M = useSyncExternalStore(MOTOR_SPEICHER.abonnieren, MOTOR_SPEICHER.stand, MOTOR_SPEICHER.stand);
  useEffect(() => MOTOR_SPEICHER.halten({ profil, namen: namenDarf(profil), app, schirme: true }), [profil, app]);
  const st = M ? M.stoerungen : null, tafel = s.tafel, wahl = s.horizont;
  const { b, m } = useMemo(() => { const h = tafel.horizonte.find((x) => x.key === wahl), y = bedarfAus(st, h, berlinTeile(tafel.stand).tag); return { b: y, m: y.gelesen ? bedarfModell(y, h) : null }; }, [st, tafel, wahl]);
  return <>
    <Zeitgleis gross voll="vpg-ist" label="Zeitraum" wahl={s.horizont} onWahl={speicher.waehlen} halte={s.tafel.horizonte.map((x) => { const y = bedarfAus(st, x, berlinTeile(s.tafel.stand).tag), n = y.gelesen ? y.je.reduce((a, z) => a + z.liste.length, 0) : null; return { key: x.key, name: x.name, a: null, b: n, klein: n == null ? "nicht gelesen" : `${n} fällig`, laut: `${x.name}, ${x.text}: ${n == null ? "nicht gelesen" : `${n} fällig`}` }; })} />
    {!b.gelesen ? <p role="status">{M ? "Meldungen: nicht gelesen." : "Die Meldungen werden gelesen …"}</p> : <>
      <p className="vpg-leise">{b.laedt ? "Die Bildschirme werden noch gelesen, die Zahlen können steigen. " : ""}Die Termine sind gelesen, nicht geschätzt. Offen ist, ob vorher jemand handelt.</p>
      <Ansicht1222 key={s.horizont} innen={{ modell1222: m }} leiste={false} onZiel={onZiel} thema="dunkel" /></>}
  </>;
}
const TITEL = { kommt: "Was auf uns zukommt", war: "Vorhergesagt und eingetroffen", versprochen: "Versprochen und gehalten", bedarf: "Was bis dahin gebraucht wird" };

export function Vorausschau({ app = null, profil = "", onZiel = null, speicher = PROGNOSE }) {
  const s = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand);
  useEffect(() => { speicher.oeffnen(app); }, [app, speicher]);
  const T = s.tafel, h = T ? T.horizonte.find((x) => x.key === s.horizont) : null;
  const innen = useMemo(() => { if (!T) return null; let v; try { v = new Set(ansichtenVon(profil)); } catch { v = new Set(); } return { modell1222: hausModell(T, s.horizont, { darf: (x) => v.has(x) }) }; }, [T, s.horizont, profil]);
  return (
    <section className="vpg" aria-label="Vorausschau" data-anker="planspiel.ville-prognose-1222">
      <style>{PROGNOSE_CSS}</style>
      <h3>{TITEL[s.ansicht]}</h3>
      <div className="vpg-reihe" role="group" aria-label="Ansicht">{[["kommt", "Was kommt"], ["bedarf", "Was gebraucht wird"], ["war", "Was eingetroffen ist"], ["versprochen", "Was versprochen war"]].map(([k, t]) => <button key={k} type="button" className="vpg-knopf" data-ansicht={k} aria-pressed={s.ansicht === k} onClick={() => speicher.rueck({ ansicht: k })}>{t}</button>)}</div>
      {T && s.ansicht === "war" ? <Rueckblick s={s} speicher={speicher} onZiel={onZiel} /> : T && s.ansicht === "versprochen" ? <Versprechen s={s} speicher={speicher} onZiel={onZiel} /> : T && s.ansicht === "bedarf" ? <Bedarf s={s} speicher={speicher} app={app} profil={profil} onZiel={onZiel} /> : !T ? <p role="status">{s.grund || "Die Vorschau wird gerechnet …"}</p> : <>
        <Strecke tafel={T} wahl={s.horizont} onWahl={speicher.waehlen} gross />
        <p className="vpg-legende"><i data-art="erwartet" aria-hidden="true" /> erwartet verloren <i data-art="offen" aria-hidden="true" /> heute schon offen</p>
        <p className="vpg-satz" aria-live="polite"><b>{h.name}, {h.text}.</b> {horizontSatz(h)}</p>
        <p className="vpg-leise">Eine Schätzung, kein Ergebnis. Gerechnet: {T.standText}.{s.veraltet ? " Seitdem gibt es neue Daten." : ""} <button type="button" className="vpg-text" data-geste="vorschau-neu" onClick={speicher.neu}>Neu rechnen</button></p>
        <Ansicht1222 key={s.horizont} innen={innen} leiste={false} onZiel={onZiel} thema="dunkel" />
      </>}
    </section>);
}
