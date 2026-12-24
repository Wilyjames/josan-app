// MA-3 · 24.12.2026 — VORSCHUSS UND TAUSCH: AUF EINE RÜCKFRAGE ANTWORTEN.
// Le Mitarbeiter lisait la question (« Rückfrage — wartet auf den Mitarbeiter ») et n'avait aucun bouton pour y répondre. Même geste que pour
// l'Urlaub (abwesenheit/components/MaAntragAktionen.jsx) : « Antworten » ouvre la conversation avec ceux qui décident — Lohn pour un Vorschuss,
// Disposition pour un Tausch (App.jsx, `antworten`). Rien ne s'écrit ici : le statut reste au bureau, le serveur ne le laisse pas au Mitarbeiter.
import { tt } from "../../../i18n.js";

export default function RueckfrageAntworten({ antrag, onAntworten = null, nurLesen = false, kurz = false }) {
  if (!antrag || antrag.status !== "rueckfrage" || !onAntworten) return null;
  const wem = tt(antrag.typ === "vorschuss" ? "Der Lohnbuchhaltung antworten" : "Der Disposition antworten");
  return (
    <div className="kf-lt-akt no-print">
      <button type="button" className="btn-prim sm" data-anker="ma-rueckfrage-antworten" disabled={nurLesen} title={nurLesen ? tt("In der Ansicht nur lesen") : undefined}
        aria-label={wem} onClick={() => onAntworten(antrag)}>💬 {kurz ? tt("Antworten") : wem}</button>
    </div>);
}
