// ============================================================
//  Q6 (04.11.2026, décision du propriétaire) · AUD-D20-G5-009 —
//  « MEINE UNTERSCHRIFTEN » dans le Profil de l'app Mitarbeiter.
//
//  La liste de SES signatures (Leistungsnachweise, Checklisten, Kontrollen,
//  confirmations PSA) : quoi, quand (TT.MM.JJJJ), dans quel état, et le
//  document s'ouvre en lecture par la même porte que la Mappe du jour
//  (`onOeffnen` → MaDokument). Aucune lecture neuve, aucun droit neuf : la
//  liste vient de ce que l'écran tient déjà (meineUnterschriften.js).
// ============================================================
import { tt } from "../../i18n.js"; import { nichtAllesGeladen } from "../../lib/planUngelesen.js";
import { meineUnterschriften, PSA_STRENG_SCHALTER } from "./meineUnterschriften.js"; import { schalterAn } from "../../data/backendFlag.js"; import PsaAusgabeUnterschreiben from "./PsaAusgabeUnterschreiben.jsx";   // FAUTE-A2-partiels-34   // M9 C41 (30.11) : la remise PSA à signer (psa:ausgabe_signatur_1130, AUS = rien)

export default function MeineUnterschriften({ dokumente, person, psaq = null, weeks = null, onOeffnen = null }) {
  const gefallen = nichtAllesGeladen();   // MA-3 24.12 : eine gefallene Lesung lädt nicht mehr, sie wird gesagt ; gelesen, verschwindet der Satz
  // Sans mémo : quelques dizaines de documents au plus, et le Profil se rend rarement.
  const r = meineUnterschriften({ dokumente, person, psaq, weeks, psaStreng: (() => { try { return schalterAn(PSA_STRENG_SCHALTER); } catch { return false; } })() });   // FAUTE-A2-partiels-34 : sous EIN, la PSA se rapproche par maId d'abord
  return (
    <section className="sec" data-anker="ma-profil.meine-unterschriften">
      <div className="sec-h"><span className="sec-n">✍</span><span className="sec-t">{tt("MEINE UNTERSCHRIFTEN")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Was du in der App unterschrieben oder bestätigt hast — nur zum Lesen.")}</div><PsaAusgabeUnterschreiben person={person} mitErledigten leer={r.gemessen && !r.liste.length ? <div className="hint" data-stand="keine">{tt("Noch keine Unterschrift in der App.")}</div> : null} />{/* M9 C41 (30.11) : « PSA erhalten — bitte unterschreiben », sous psa:ausgabe_signatur_1130 (AUS : rien rendu, rien lu) */}
        {!r.gemessen
          ? <div className="hint" data-stand={gefallen ? "unlesbar" : "laedt"}>{tt(gefallen ? "Deine Unterschriften konnten gerade nicht geladen werden." : "wird geladen …")}</div>
          : r.liste.map((z) => (
              <div key={z.id} className="drow" data-anker="ma-profil.meine-unterschriften.zeile" data-art={z.art}>
                <span className="b w150">{tt(z.titel)}</span>
                <span className="mono">{z.datumText}</span>
                {z.status && <span className={"wchip" + (z.status === "abgelehnt" ? " red" : z.status === "unterschrieben" || z.status === "bestätigt" ? " green" : "")}>{tt(z.status)}</span>}
                {z.neuere && <span className="wchip amber">{tt("neuere Fassung vorhanden")}</span>}
                {z.zusatz && <span className="fns">{z.zusatz}</span>}
                {z.oeffnen && onOeffnen && <button type="button" className="linkbtn" data-anker="ma-profil.meine-unterschriften.oeffnen"
                  onClick={() => onOeffnen(z.id)}>{tt("Ansehen")}</button>}
              </div>))}
      </div>
    </section>
  );
}
