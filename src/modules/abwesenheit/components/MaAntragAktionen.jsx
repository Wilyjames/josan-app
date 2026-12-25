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
import WartetAufNetz from "../../../components/WartetAufNetz.jsx";
import { abwesenheitSatz, NOCH_AUF_TELEFON } from "../../ma-design/infoSatz.js";   // MA-3 23.12 : seit wann, was gilt bis dahin, ein Griff
import MaDatumVorschlag from "./MaDatumVorschlag.jsx"; import { vorschlagOffen } from "../datumVorschlag.js"; import { maGrundText } from "../maAntragListe.js"; import GespraechTerminMaZeile from "./GespraechTerminMaZeile.jsx"; import { gespraechTerminMaZeigen } from "../gespraechTermin.js";   // M9 C24 (30.11) : le Gesprächstermin du MA, sous antraege:gespraech_termin_ma_1130 (AUS : rien)

export default function MaAntragAktionen({ antrag, nurLesen = false, zumChat = null, name = "", maId = null }) {
  if (!antrag) return null;
  const grund = maGrundText(antrag);
  const rueckfrage = antrag.status === "rueckfrage";
  const info = abwesenheitSatz(antrag);
  const fragen = !!(info && info.fragen && zumChat && !nurLesen);
  if (!info && !grund && !(rueckfrage && zumChat)) return gespraechTerminMaZeigen(antrag, nurLesen) ? <div className="ma-antrag-aktionen" data-anker="ma-antrag-aktionen" onClick={(ev) => ev.stopPropagation()}><GespraechTerminMaZeile antrag={antrag} nurLesen={nurLesen} /></div> : null;   // M9 C24 (30.11) : un Gespräch accordé sans motif montre son Termin (clé AUS : null, comme hier)
  return (
    <div className="ma-antrag-aktionen" data-anker="ma-antrag-aktionen" style={{ flex: "1 1 260px" }} onClick={(ev) => ev.stopPropagation()}>
      {info && info.text && <div className="hint" data-anker="ma-antrag-info"><WartetAufNetz schluessel="state:antraege" id={antrag.id} klasse="" wort={NOCH_AUF_TELEFON}>{tt(info.text)}</WartetAufNetz></div>}
      {fragen && <button type="button" className="btn-ghost sm" data-anker="ma-antrag-nachfragen" onClick={() => zumChat(antrag)}>💬 {tt("Nachfragen")}</button>}
      {grund && !vorschlagOffen(antrag) && <div className="hint" data-anker="ma-antrag-grund">
        <b>{tt(rueckfrage ? "Rückfrage" : "Begründung")}:</b> {grund}</div>}<MaDatumVorschlag key={antrag.id + antrag.status} antrag={antrag} name={name} maId={maId} nurLesen={nurLesen} /><GespraechTerminMaZeile antrag={antrag} nurLesen={nurLesen} />
      {rueckfrage && zumChat && <button type="button" className="btn-ghost sm" data-anker="ma-antrag-antworten" title={nurLesen ? tt("In der Ansicht nur lesen") : ""}
        disabled={nurLesen} onClick={() => zumChat(antrag)}>💬 {tt("Antworten")}</button>}
    </div>
  );
}
