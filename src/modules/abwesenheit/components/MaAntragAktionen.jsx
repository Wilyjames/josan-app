// ============================================================
//  K3-MA-AU-2 · 02-M1 / 02-M2 (Audit 30.10.2026) — SOUS CHAQUE DEMANDE DU
//  MITARBEITER : le motif (Ablehnung, Rückfrage, Storno) qu'il ne lisait que
//  dans le chat, « Antworten » sur une Rückfrage (vers le fil Disposition),
//  et « Zurückziehen » tant que rien n'est décidé. Le retrait passe par la
//  porte `abwesenheitTor.zurueckziehen` (relit, juge, écrit) ; le Verlauf ne
//  part qu'après l'écriture tenue (n°119). Deux temps : on ne retire pas une
//  demande d'un seul doigt.
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { abwesenheitTor } from "../repository.js";
import { maDarfZurueckziehen, maGrundText } from "../maAntragListe.js";

export default function MaAntragAktionen({ antrag, name, setAntraege, toast, nurLesen = false, zumChat = null }) {
  const [frage, setFrage] = useState(false);
  const [busy, setBusy] = useState(false);
  const laeuft = useRef(false);
  if (!antrag) return null;
  const grund = maGrundText(antrag);
  const rueckfrage = antrag.status === "rueckfrage";
  const zurueck = maDarfZurueckziehen(antrag) && !!setAntraege;
  if (!grund && !zurueck && !(rueckfrage && zumChat)) return null;
  const ziehen = async () => {
    if (nurLesen || laeuft.current) return;
    laeuft.current = true;
    setBusy(true);
    try {
      const tor = await abwesenheitTor.zurueckziehen({ id: antrag.id, akteur: name, schreibe: setAntraege });
      if (tor.fehler) { toast && toast(tor.fehler, "warn"); return; }
      if (!tor.ok) return;   // l'écrivain a déjà dit pourquoi
      logEreignis({
        domaene: "antraege", aktion: "antrag_zurueckgezogen", akteur: name, rolle: "mitarbeiter",
        vorher: antrag.status, nachher: "storniert",
        ref: { antragId: antrag.id, typ: antrag.typ, name: antrag.name, von: antrag.von, bis: antrag.bis },
      }).catch((e) => console.warn("[antrag] Verlauf", e));
      toast && toast("↩ Antrag zurückgezogen");
    } catch (e) {
      toast && toast((e && e.message) || "Antrag konnte nicht zurückgezogen werden", "err");
    } finally {
      laeuft.current = false;
      setBusy(false);
      setFrage(false);
    }
  };
  const sperre = nurLesen || busy;
  return (
    <div className="ma-antrag-aktionen" data-testid="ma-antrag-aktionen" onClick={(ev) => ev.stopPropagation()}>
      {grund && <div className="hint" data-testid="ma-antrag-grund">
        <b>{tt(rueckfrage ? "Rückfrage" : "Begründung")}:</b> {grund}</div>}
      {rueckfrage && zumChat && <button type="button" className="btn-ghost sm" data-testid="ma-antrag-antworten"
        disabled={nurLesen} onClick={() => zumChat(antrag)}>💬 {tt("Antworten")}</button>}
      {zurueck && !frage && <button type="button" className="btn-ghost sm" data-testid="ma-antrag-zurueckziehen"
        disabled={sperre} onClick={() => setFrage(true)}>↩ {tt("Zurückziehen")}</button>}
      {zurueck && frage && <>
        <button type="button" className="btn-ghost sm" data-testid="ma-antrag-zurueckziehen-ja"
          disabled={sperre} onClick={ziehen}>{busy ? tt("Wird zurückgezogen …") : tt("Ja, zurückziehen")}</button>
        <button type="button" className="linkbtn" disabled={busy} onClick={() => setFrage(false)}>{tt("Abbrechen")}</button></>}
    </div>
  );
}
