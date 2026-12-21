// ============================================================
//  FN-RAPPELS — LE BOUTON « ERINNERUNGEN SENDEN ».
//
//  `todoRepository.aufgabeErinnerungenSenden` existait sans appelant : une
//  tâche échue ne réveillait personne. Ce composant est son SEUL appelant, et
//  il ne part que d'un clic confirmé — jamais au rendu, jamais au chargement
//  (pas d'effet, pas de minuterie). La porte écrit elle-même la cloche et la
//  ligne `aufgabe_erinnert` du Verlauf ; elle est idempotente par jour.
//
//  Le bouton n'existe que pour qui a le droit d'écrire les tâches (le même
//  `darfSchreiben("koordination", …)` que la porte) et quand au moins une
//  tâche est échue. Il dit combien de rappels partiraient AVANT le clic ; le
//  serveur juge aussi, et son refus est affiché tel quel.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { aufgabenErinnerungen } from "../aufgabe.js";
import { erinnerungenAusloesen, erinnerungenVorschau } from "./erinnerungenAusloesen.js"; import { TodoIc } from "../todoIkon.jsx";

export default function ErinnerungenSenden({
  todos = null, drole = "", akteur = "", schreibRechte = null, toast = null,
  now = undefined, phase: phase0 = "ruhe", ergebnis: ergebnis0 = null, vorschau: vorschau0 = null,
}) {
  const [phase, setPhase] = useState(phase0);
  const [ergebnis, setErgebnis] = useState(ergebnis0);
  const [vorschau, setVorschau] = useState(vorschau0);
  const rechte = schreibRechte || schreibRechteAktuell();
  if (!drole || !darfSchreiben("koordination", drole, rechte)) return null;
  const anzahl = Array.isArray(todos) ? aufgabenErinnerungen(todos, now || new Date()).length : 0;
  // Après l'envoi, le verdict reste lisible même si plus rien n'est échu.
  if (!anzahl && phase !== "fertig") return null;

  // Le clic compte ce qui partirait VRAIMENT (registre du jour déduit) ;
  // rien n'est lu ni écrit avant ce clic.
  const oeffnen = async () => {
    setErgebnis(null); setPhase("prueft");   // MOD-TODO 13 : rien ne part pendant la Vorschau — l'écran ne dit plus « Wird gesendet »
    const v = await erinnerungenVorschau({ now });
    if (!v.ok) { setErgebnis(v); setPhase("fertig"); return; }
    setVorschau(v); setPhase("bestaetigen");
  };

  const senden = async () => {
    setPhase("laeuft");
    const r = await erinnerungenAusloesen({ drole, akteur, schreibRechte: rechte, now });
    setErgebnis(r); setPhase("fertig");
    if (typeof toast === "function") {
      toast(r.ok ? `${r.neu} ${tt(r.neu === 1 ? "Erinnerung gesendet" : "Erinnerungen gesendet")}` : tt(r.fehler), r.ok ? "ok" : "err");
    }
  };

  return (
    <section className="sec" data-anker="todo.erinnerungen">
      <div className="sec-b">
        {(phase === "ruhe" || phase === "fertig") && anzahl > 0 && <>
          <div className="hint">{anzahl} {tt(anzahl === 1 ? "fällige Aufgabe" : "fällige Aufgaben")}</div>
          <button type="button" className="btn-ghost sm" data-anker="todo.erinnerungen-senden"
            onClick={oeffnen}>
            <TodoIc e="🔔" />{tt("Erinnerungen senden")}
          </button>
        </>}
        {phase === "bestaetigen" && vorschau && (vorschau.neu === 0
          ? <>
              <div className="hint" role="status" data-anker="todo.erinnerungen-schon">
                {tt("Heute bereits gesendet")}: {tt("keine neue Erinnerung würde gesendet.")}
              </div>
              <button type="button" className="btn-ghost sm" data-anker="todo.erinnerungen-abbrechen"
                onClick={() => setPhase("ruhe")}>{tt("Schließen")}</button>
            </>
          : <>
              <div className="hint">
                {vorschau.neu} {tt(vorschau.neu === 1 ? "Erinnerung an den Träger einer fälligen Aufgabe senden? Eine Erinnerung pro Aufgabe und Tag." : "Erinnerungen an die Träger fälliger Aufgaben senden? Eine Erinnerung pro Aufgabe und Tag.")}
              </div>
              <button type="button" className="btn-ghost sm" data-anker="todo.erinnerungen-bestaetigen"
                onClick={senden}>{tt("Ja, senden")}</button>{" "}
              <button type="button" className="btn-ghost sm" data-anker="todo.erinnerungen-abbrechen"
                onClick={() => setPhase("ruhe")}>{tt("Abbrechen")}</button>
            </>)}
        {phase === "laeuft" && <div className="hint" role="status">{tt("Wird gesendet …")}</div>}{phase === "prueft" && <div className="hint" role="status" data-anker="todo.erinnerungen-prueft">{tt("Wird geprüft …")}</div>}
        {phase === "fertig" && ergebnis && (ergebnis.ok
          ? <div className="hint" role="status" data-anker="todo.erinnerungen-ergebnis">
              {ergebnis.neu} {tt(ergebnis.neu === 1 ? "Erinnerung gesendet" : "Erinnerungen gesendet")}
              {ergebnis.neu === 0 ? ` — ${tt("heute bereits gesendet")}` : ""}
            </div>
          : <div className="hint" role="alert" data-anker="todo.erinnerungen-fehler">
              {tt("Nicht gesendet")}: {tt(ergebnis.fehler)}
            </div>)}
      </div>
    </section>
  );
}
