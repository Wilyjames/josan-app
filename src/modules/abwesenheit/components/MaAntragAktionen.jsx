// ============================================================
//  K3-MA-AU-2 · 02-M2 (Audit 30.10.2026) — SOUS CHAQUE DEMANDE DU
//  MITARBEITER : le motif (Ablehnung, Rückfrage, Storno) qu'il ne lisait que
//  dans le chat, et « Antworten » sur une Rückfrage, qui ouvre le fil avec la
//  Disposition au lieu de le laisser chercher.
//
//  « Zurückziehen » N'EST PAS ICI : le gel 39 le porte déjà, mieux, dans
//  components/MaAntragZurueckziehen.jsx (porte `abwesenheitTor.zurueckziehen`,
//  interrupteur `abwesenheit:selbstrueckzug`, mois clos, motif obligatoire,
//  deux temps). App.jsx monte les deux l'un après l'autre.
//  Banc : src/modules/abwesenheit/__tests__/k3-ma-antraege-schirm.test.jsx
// ============================================================
import { tt } from "../../../i18n.js";   // B10 (15.11.2026) : un bouton qui refuse dit pourquoi — banc src/__tests__/audit-knopf-ohne-grund.test.js ; phrase de la maison pour ce meme nurLesen (dispoteam/komm/NeueGruppe.jsx l.58, komm/MaFaden.jsx l.48, chat/alleProfil.js l.42)
import { maGrundText } from "../maAntragListe.js";

export default function MaAntragAktionen({ antrag, nurLesen = false, zumChat = null }) {
  if (!antrag) return null;
  const grund = maGrundText(antrag);
  const rueckfrage = antrag.status === "rueckfrage";
  if (!grund && !(rueckfrage && zumChat)) return null;
  return (
    <div className="ma-antrag-aktionen" data-anker="ma-antrag-aktionen" onClick={(ev) => ev.stopPropagation()}>
      {grund && <div className="hint" data-anker="ma-antrag-grund">
        <b>{tt(rueckfrage ? "Rückfrage" : "Begründung")}:</b> {grund}</div>}
      {rueckfrage && zumChat && <button type="button" className="btn-ghost sm" data-anker="ma-antrag-antworten" title={nurLesen ? tt("In der Ansicht nur lesen") : ""}
        disabled={nurLesen} onClick={() => zumChat(antrag)}>💬 {tt("Antworten")}</button>}
    </div>
  );
}
