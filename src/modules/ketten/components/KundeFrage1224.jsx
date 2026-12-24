// A1 · 24.12.2026 — la dernière étape de « Ersatz vorbereiten » (erreur certaine, sans clé ; COORD4, 24.12) : elle attendait « Kundenregel geprüft », que rien dans l'app
// ne pouvait remplir ; le dossier ne se fermait jamais. Aucune règle n'est inventée : la personne répond, et sa réponse reste avec son nom et l'heure.
import { tt } from "../../../i18n.js";
import { KUNDE_FRAGE, KUNDE_JA, KUNDE_NEIN } from "../naechster1224.js";

const wann = (iso) => { const d = new Date(iso); return iso && !Number.isNaN(d.getTime()) ? d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) : ""; };

export default function KundeFrage({ stand = null, planDa = false, laeuft = false, onAntwort = null }) {
  const st = stand || {};
  if (st.stand === "erledigt") {
    const nein = (st.ergebnis || {}).entscheidung === "nicht_noetig", wer = (nein && st.ergebnis.von) || (st.freigabe || {}).von;
    return <div className="kf-item-g" data-anker="kette.kunde-antwort">{tt(KUNDE_FRAGE)} <b>{tt(nein ? "Nein" : "Ja")}</b>{wer ? ` · ${wer}` : ""}{wann(st.am) ? ` · ${wann(st.am)}` : ""}</div>;
  }
  if (typeof onAntwort !== "function") return null;
  if (!planDa) return <div className="kf-item-g" data-anker="kette.kunde-spaeter">{tt("Die Frage an dich kommt, sobald der Ersatz im Plan steht: Muss der Kunde informiert werden?")}</div>;
  return (
    <div data-anker="kette.kunde-frage">
      <div className="kf-item-g"><b>{tt(KUNDE_FRAGE)}</b> {tt("Ja: Der Teamleiter bekommt eine Aufgabe und informiert den Kunden selbst.")}</div>
      <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
        <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => onAntwort(true)}>{tt(KUNDE_JA)}</button>
        <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => onAntwort(false)}>{tt(KUNDE_NEIN)}</button>
      </div>
    </div>);
}
