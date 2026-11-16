// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:35Z, AUDIT DE PARITÉ, « gêne ») — LES AUTRES SCHICHTEN DU JOUR DANS HEUTE.
//
//  L'ancienne Mappe (SakraMappe.jsx, une carte par Schicht du jour) donnait pour CHAQUE Schicht son en-tête
//  (Baustelle, heure), ce qui reste ouvert avant de partir (Kopfpunkte, ou « nicht gemessen ») et ses faits
//  (Treffpunkt, Funktion, Kunde, A-Nr.). Heute palette ne montre que la Schicht principale (« Alles zur Schicht ») :
//  une Sakra à deux Schichten perdait la seconde. Cette carte rend les AUTRES Schichten de la Mappe, à l'habit de la
//  palette ; un jour à une seule Schicht ne change pas (rien n'est rendu).
// ============================================================
import { tt } from "../../i18n.js";

const Wert = ({ v }) => (v ? <>{v}</> : <em>{tt("nicht angegeben")}</em>);

function Kopf({ kopf }) {
  if (!kopf || kopf.gelesen !== true) return <p className="mx-q-ws-leer" data-anker="ma-heute-ws-kopfpunkte-stumm">{tt("Noch offen vor der Schicht")} · {tt("nicht gemessen")}</p>;
  if (!kopf.punkte.length && !kopf.stumm.length) return <p className="mx-q-ws-leer" data-anker="ma-heute-ws-kopfpunkte-leer">{tt("Vor dieser Schicht ist nichts mehr offen.")}</p>;
  return (
    <div data-anker="ma-heute-ws-kopfpunkte">
      {kopf.punkte.length ? <small className="mx-q-ws-k">{tt("Noch offen vor der Schicht")} · {kopf.punkte.length}</small> : null}
      {kopf.punkte.length ? <ul className="mx-q-ws-p">{kopf.punkte.map((p) => (
        <li key={p.id} data-anker="ma-heute-ws-kopfpunkt" data-regel={p.regel} className={p.schwere === "rot" ? "rot" : ""}>
          {tt(p.text)}{p.objekte && p.objekte.length ? <span>{" · "}{p.objekte.join(" · ")}</span> : null}</li>))}</ul> : null}
      {kopf.stumm.length ? <p className="mx-q-ws-leer" data-anker="ma-heute-ws-kopfpunkte-ungemessen">{tt("Nicht gemessen")}: {kopf.stumm.map((p) => tt(p.text).replace(/\s+—\s+nicht gemessen$/i, "")).join(" · ")}</p> : null}
    </div>);
}

export default function MaWeitereSchichten({ schichten = [] }) {
  const liste = (Array.isArray(schichten) ? schichten : []).filter((s) => s && s.einsatz);
  if (!liste.length) return null;
  return (
    <section className="mx-card mx-q-ws" data-anker="ma-heute-weitere-schichten">
      <div className="mx-sec-h"><h3>{tt("Weitere Schichten heute")}</h3><small>{liste.length}</small></div>
      {liste.map((s, i) => { const e = s.einsatz; return (
        <article key={e.id || i} className="mx-q-ws-s" data-anker="ma-heute-ws-schicht" data-schicht={e.id}>
          <header data-anker="ma-heute-ws-schicht-kopf"><b>{e.baustelle || tt("Baustelle")}</b><span data-anker="ma-heute-ws-zeit"><Wert v={e.uhrzeit} /></span></header>
          <Kopf kopf={s.kopf} />
          <dl className="mx-q-ws-f" data-anker="ma-heute-ws-fakten">
            <dt>{tt("Treffpunkt")}</dt><dd data-anker="ma-heute-ws-treffpunkt"><Wert v={e.treffpunkt} /></dd>
            <dt>{tt("Funktion")}</dt><dd data-anker="ma-heute-ws-funktion"><Wert v={[e.funktion, e.zweitfunktion].filter(Boolean).join(" / ")} /></dd>
            <dt>{tt("Kunde")}</dt><dd data-anker="ma-heute-ws-kunde"><Wert v={e.kunde} /></dd>
            <dt>{tt("A-Nr.")}</dt><dd data-anker="ma-heute-ws-anr"><Wert v={e.anr} /></dd>
          </dl>
        </article>); })}
    </section>);
}
