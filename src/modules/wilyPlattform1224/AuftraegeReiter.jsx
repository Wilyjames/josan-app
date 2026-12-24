// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'ONGLET « AUFTRÄGE » (plan 00-STAND, lot 4 ; référence fein-auftraege).
//  Une phrase, puis des lignes : ce qui attend un « Ja », ce que Wily a fait aujourd'hui, ce qui est plus ancien (« Frühere zeigen ») ; à droite les
//  ordres permanents, les rappels et ce qui est chez d'autres. RIEN N'EST DÉCIDÉ ICI : le livre, ses mots et le retour en arrière viennent de la
//  porte de S2 (assistent/wilyAuftraege.js) ; daten/auftraege.js range.
//   · « Ansehen » rend la phrase à Wily AVEC son brouillon (`stellen(satz, { entwurfId })`) : la carte et son « Ja » reviennent, pas une seconde ;
//   · « Rückgängig » : seulement si la porte sait encore défaire ; elle dit d'abord ce que cela ferait, puis attend le « Ja » de la personne ;
//     un message déjà parti ne s'efface pas : une seconde nouvelle est proposée, avec son propre « Ja » ;
//   · un ordre sans réponse du serveur n'offre pas « Noch einmal » : il est peut-être fait.
//  Les props sont le contrat `ctx` (ctx.js#ctxBauen).
// ============================================================
import { useContext, useState } from "react";
import { QueryClientContext } from "@tanstack/react-query";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import AuftraegeNeben from "./AuftraegeNeben.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { auftraegeSicht } from "./daten/auftraege.js";
import { useBuch, useDauer } from "./daten/auftraegeBuch.js";
import { zeitVon } from "./daten/quellen.js";
import "./stil/auftraege.css";

/** Une question sous la ligne, dans les mots de la carte de Wily (AuftragKarte.jsx) : ce qui se passerait, puis « Ja ». */
function Frage({ tt, anker, titel, punkte, ja, laeuft, onJa, onNein }) {
  return (
    <div className="wpl-f-frage" role="group" aria-label={tt(titel)} data-anker={anker}>
      <p>{tt(titel)}</p>
      <ul>{punkte.map((s, i) => <li key={i}>{tt(s)}</li>)}</ul>
      <button type="button" className="wpl-knopf wpl-knopf-gold" data-geste={`${anker}-ja`} disabled={laeuft} onClick={onJa}>{tt(ja)}</button>
      <button type="button" className="wpl-knopf" disabled={laeuft} onClick={onNein}>{tt("Abbrechen")}</button>
    </div>
  );
}

function Zeile({ ctx, z, buch, dauer }) {
  const { tt, stellen, setReiter } = ctx, [frage, setFrage] = useState(false), [laeuft, setLaeuft] = useState(false), [antwort, setAntwort] = useState(null);
  const tun = (f) => async () => { if (laeuft) return; setLaeuft(true); try { setAntwort(await f()); } catch (e) { setAntwort({ ok: false, text: fehlerKlartext(e) }); } setLaeuft(false); setFrage(false); };
  const ansehen = z.ansehen ? () => stellen(z.ansehen.satz, { entwurfId: z.ansehen.entwurfId }) : z.vorbereitung ? () => setReiter("heute") : null, gegen = antwort && antwort.gegen;
  return (
    <li className="wpl-f-zeile" data-anker="wily.auftrag" data-stand={z.stand} data-id={z.id}>
      <div className="wpl-f-text"><b>{z.titel}</b>{z.unter ? <span>{z.unter}</span> : null}</div>
      <span className="wpl-f-stand" data-ton={z.ton}>{z.standText}</span>
      <div className="wpl-f-taten">
        {z.verwerfen ? <button type="button" className="wpl-f-still" data-geste="wily-auftrag-verwerfen" disabled={laeuft} onClick={tun(async () => (z.vorbereitung ? dauer.nicht(z.roh) : buch.verwerfen(z)))}>{tt(z.vorbereitung ? "Diesmal nicht" : "Verwerfen")}</button> : null}
        {ansehen ? <button type="button" className="wpl-knopf wpl-knopf-gold" data-geste="wily-auftrag-ansehen" onClick={ansehen}>{tt("Ansehen")}</button> : null}
        {z.zurueck.length ? <button type="button" className="wpl-knopf" data-geste="wily-auftrag-zurueck" aria-expanded={frage} onClick={() => { setAntwort(null); setFrage(!frage); }}>{tt("Rückgängig")}</button> : null}
        {z.nochmal ? <button type="button" className="wpl-knopf" data-geste="wily-auftrag-nochmal" onClick={() => stellen(z.nochmal)}>{tt("Noch einmal")}</button> : null}
      </div>
      {frage ? <Frage tt={tt} anker="wily-auftrag-zurueck" titel="Rückgängig machen hieße:" punkte={z.zurueck} ja="Ja, rückgängig machen" laeuft={laeuft} onJa={tun(() => buch.zurueck(z))} onNein={() => setFrage(false)} /> : null}
      {antwort && antwort.text ? <p className="wpl-f-antwort" role="status">{tt(fehlerKlartext(antwort.text))}{antwort.grund ? ` ${tt(fehlerKlartext(antwort.grund))}` : ""}</p> : null}
      {gegen ? <Frage tt={tt} anker="wily-auftrag-gegen" titel="Zweite Nachricht, wenn du Ja sagst:" punkte={gegen.schritte.map((s) => s.args.text)} ja="Ja, zweite Nachricht senden" laeuft={laeuft} onJa={tun(() => buch.zweite(z.id, gegen, z.roh.frage))} onNein={() => setAntwort({ ...antwort, gegen: null })} /> : null}
    </li>
  );
}

function Auftraege(ctx) {
  const { tt, kontext } = ctx, person = kontext && kontext.person, buch = useBuch(ctx), dauer = useDauer(person ? person.name : ""), [auf, setAuf] = useState(false);
  const S = auftraegeSicht({ zeilen: buch.zeilen, vorbereitungen: dauer.laedt ? undefined : dauer.lage ? dauer.lage.vorbereitungen : null, jetzt: zeitVon(ctx).getTime(), laeuft: (id) => buch.laufend.has(id) });
  const liste = (zeilen) => <ul className="wpl-f-zeilen">{zeilen.map((z) => <Zeile key={z.id} ctx={ctx} z={z} buch={buch} dauer={dauer} />)}</ul>;
  return (
    <div className="wpl-f2" data-anker="wily.auftraege">
      <section className="wpl-f2-haupt">
        <h2 className="wpl-f-satz" data-anker="wily.auftraege.satz" data-wartend={S.gelesen && !S.laedt ? S.wartend.length : undefined}>{S.satz}</h2>
        {S.wartend.length ? liste(S.wartend) : null}
        {S.heute.length ? <><h3 className="wpl-f-titel">{tt("Heute")}</h3>{liste(S.heute)}</> : null}
        {S.frueher.length ? <button type="button" className="wpl-textlink" data-geste="wily-auftraege-frueher" aria-expanded={auf} onClick={() => setAuf(!auf)}>{tt(auf ? "Frühere ausblenden" : "Frühere zeigen")}<Zeichen name="chevron" /></button> : null}
        {auf && S.frueher.length ? liste(S.frueher) : null}
      </section>
      <AuftraegeNeben ctx={ctx} dauer={dauer} />
    </div>
  );
}

/** Sans la source de données de l'app (rendu statique d'un banc), l'onglet se tait au lieu de tomber (comme Start.jsx). */
export default function AuftraegeReiter(ctx) {
  return useContext(QueryClientContext) ? <Auftraege {...ctx} /> : null;
}
