// ============================================================
//  GfAufgabenblick — gf38 L3 (13.11.2026, M3.gf38).
//  Ordre du propriétaire : « le Geschäftsführer doit avoir un Aufgabenblick ».
//  Ses tâches + les décisions de la file + Berichte neufs + Ziele gemeldet.
//  Monté par GfCockpit (view « gfaufgaben ») SEULEMENT si
//  read_from["gf:profil_v2"] = "an" ; AUS : jamais rendu.
// ============================================================
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { klickbar } from "../logic.js";
import { gfAufgabenblick, NICHT_GEMESSEN } from "../gfKontrolle.js";

const zahl = (n) => (n == null ? tt(NICHT_GEMESSEN) : n);

function Block({ ic, titel, anzahl, leer, children, view, oeffne }) {
  return (
    <section className="sec" data-anker={"gf38." + view}>
      <div className="sec-h"><span className="sec-n">{secIkone(ic)}</span>
        <span className="sec-t">{tt(titel)} ({zahl(anzahl)})</span>
        {view && <button type="button" className="btn ghost" onClick={() => oeffne(view)}>{tt("Alle ansehen")}</button>}</div>
      <div className="sec-b">
        {anzahl === 0 ? <div className="empty">{tt(leer)}</div> : children}
      </div>
    </section>
  );
}

export default function GfAufgabenblick({ ko, file, akteur = "chefin", oeffne = () => {} }) {
  const b = gfAufgabenblick({
    todos: ko && ko.gelesen ? ko.todos : null, ziele: ko && ko.gelesen ? ko.ziele : null,
    berichte: ko && ko.gelesen ? ko.berichte : null, file, akteur,
  });
  const z = b.zaehler;
  return (
    <div className="gf38-aufgabenblick" data-anker="gf38.aufgabenblick">
      <div className="hint">
        {tt("Aufgaben")}: <b>{zahl(z.aufgaben)}</b>{z.ueberfaellig ? <> (⚠ {z.ueberfaellig} {tt("überfällig")})</> : null}
        {" · "}{tt("Offene Entscheidungen")}: <b>{zahl(z.entscheidungen)}</b>{z.rot ? <> (🔴 {z.rot})</> : null}
        {" · "}{tt("Neue Berichte")}: <b>{zahl(z.berichte)}</b>
        {" · "}{tt("Ziele zu prüfen")}: <b>{zahl(z.ziele)}</b>
      </div>
      <Block ic="⚖️" titel="Offene Entscheidungen" anzahl={z.entscheidungen} leer="Keine offenen Entscheidungen." view="entscheidungen" oeffne={oeffne}>
        <ul className="koo-liste">{(b.entscheidungen || []).slice(0, 8).map((e) => (
          <li key={e.id} className={"kf-item " + (e.schwere === "rot" ? "rot" : e.schwere === "orange" ? "orange" : "")}
            {...(e.ziel ? klickbar(() => oeffne(e.ziel)) : {})}>{e.ic} {tt(e.text || e.regel)}</li>))}</ul>
      </Block>
      <Block ic="📋" titel="Meine Aufgaben" anzahl={z.aufgaben} leer="Keine offenen Aufgaben." view="todos" oeffne={oeffne}>
        <ul className="koo-liste">{(b.meine || []).slice(0, 8).map((t) => (
          <li key={t.id} className={"kf-item" + (t.ueberfaellig ? " rot" : "")}>{t.ueberfaellig ? "⚠ " : "• "}{t.titel}{t.frist ? " · " + String(t.frist).slice(0, 10) : ""}</li>))}</ul>
      </Block>
      <Block ic="📨" titel="Neue Berichte" anzahl={z.berichte} leer="Keine neuen Berichte." view="berichte" oeffne={oeffne}>
        <ul className="koo-liste">{(b.berichteNeu || []).slice(0, 5).map((x, i) => (
          <li key={x.id || i} className="kf-item">• {x.titel || x.betreff || tt("Bericht")}</li>))}</ul>
      </Block>
      <Block ic="🎯" titel="Ziele zu prüfen" anzahl={z.ziele} leer="Keine gemeldeten Ziele." view="ziele" oeffne={oeffne}>
        <ul className="koo-liste">{(b.zieleZuPruefen || []).slice(0, 5).map((x, i) => (
          <li key={x.id || i} className="kf-item">• {x.titel || x.text || tt("Ziel")}</li>))}</ul>
      </Block>
    </div>
  );
}
