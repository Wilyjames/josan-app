// Z2 (24.12.2026) — « Bereite die Nachweise vor » : Josan prépare les feuilles, montre pour qui et pour qui pas, et une personne dit Ja. Avant le Ja, rien n'est écrit ni envoyé.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { klartextBreit } from "../../../lib/klartextBreit.js";

const Namen = ({ text, namen }) => (namen.length ? <p className="psg-satz psg-offen">{tt(text)} ({namen.length}): {namen.slice(0, 12).join(", ")}{namen.length > 12 ? ` + ${namen.length - 12}` : ""}.</p> : null);

export default function NachweisKarte({ port, maIds = [], onZiel = null }) {
  const [stand, setStand] = useState(null), [laeuft, setLaeuft] = useState(""), [fehler, setFehler] = useState(""), [fertig, setFertig] = useState(null);
  const tun = (was, f) => async () => { if (laeuft) return; setLaeuft(was); setFehler(""); try { await f(); } catch (e) { setFehler(klartextBreit(tt((e && e.message) || "Das hat nicht geklappt. Es wurde nichts erzeugt."))); } finally { setLaeuft(""); } };
  const vorbereiten = tun("vor", async () => setStand(await port.vorbereiten(maIds))), ja = tun("ja", async () => { setFertig(await port.erzeugen(stand.blaetter, maIds.length > 0)); setStand(null); });
  const zahl = (n) => `${n} ${tt(n === 1 ? "Nachweis" : "Nachweise")}`;
  return (
    <div className="psg-bitte" data-anker="josan.nachweise">
      {!stand && !fertig ? <button type="button" className="pa2-btn pa2-btn-stark" data-anker="josan.nachweise-vor" disabled={!!laeuft} onClick={vorbereiten}>{laeuft ? tt("Wird vorbereitet …") : tt("Vorbereiten und zeigen")}</button> : null}
      {stand ? (<>
        <p className="psg-satz">{stand.blaetter.length ? `${zahl(stand.blaetter.length)} ${tt("vorbereitet. Mit Ja entsteht ein PDF, eine Seite je Person, und jede Person bekommt die Nachricht „Stundenzettel bereit“.")}` : tt("Es gibt noch kein Blatt.")}</p>
        {stand.blaetter.length ? <ul className="psg-liste">{stand.blaetter.map(({ ma, n }) => <li key={ma.id}><b>{ma.name}</b><span>{n.zeilen.length} {tt(n.zeilen.length === 1 ? "Zeile" : "Zeilen")}</span></li>)}</ul> : null}
        <Namen text="Noch nicht freigegeben, darum kein Blatt" namen={stand.nichtFrei} />
        <Namen text="Der Betrag hat sich seit der Freigabe geändert, bitte neu freigeben" namen={stand.veraltet} />
        <Namen text="Ohne Baustellen-Nachweis, der Büro-Nachweis steht im Reiter Nachweis" namen={stand.ohneBlatt} />
        <div className="psg-akt">
          {stand.blaetter.length ? <button type="button" className="pa2-btn pa2-btn-stark" data-anker="josan.nachweise-ja" disabled={!!laeuft} onClick={ja}>{laeuft ? tt("PDF wird erzeugt …") : `${tt("Ja, PDF erzeugen")} (${stand.blaetter.length})`}</button> : null}
          <button type="button" className="pa2-btn" disabled={!!laeuft} onClick={() => setStand(null)}>{tt(stand.blaetter.length ? "Abbrechen" : "Fertig")}</button>
          {onZiel ? <button type="button" className="pa2-btn" onClick={() => onZiel({ lohnSeg: "nachweis" })}>{tt("Nachweise ansehen")}</button> : null}
        </div>
      </>) : null}
      {fertig ? <div role="status" data-anker="josan.nachweise-fertig"><p className="psg-satz">{tt("PDF erzeugt")}: {fertig.datei}, {zahl(fertig.anzahl)}.</p><Namen text="Die Nachricht ist nicht angekommen, bitte selbst Bescheid geben" namen={fertig.ohneNachricht} /></div> : null}
      {fehler ? <p className="psg-satz psg-offen" role="alert">{fehler}</p> : null}
    </div>
  );
}
