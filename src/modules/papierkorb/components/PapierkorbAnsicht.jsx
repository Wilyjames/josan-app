// ============================================================
//  EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LA VUE « Papierkorb » (schlicht).
//
//  Inhaber 12:16Z : « c'est un hotfix » — une liste : was, wer, wann, Grund ;
//  un bouton « Wiederherstellen » pour Admin/GF. Rien d'autre (pas de filtre,
//  pas de vidage : endgültig leeren reste au serveur, master ou 30 jours).
//  Sans droit de lecture : rien n'est rendu. Le refus de la porte revient
//  tel quel dans le toast.
// ============================================================
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { berlinZeit } from "../../../lib/dates.js";
import { darfPapierkorbLesen, darfPapierkorbWiederherstellen, papierkorbZeile, PAPIERKORB_GRUND as GRUND } from "../logic.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { papierkorbLesen, papierkorbWiederherstellen, papierkorbVerlaufNachziehen, PAPIERKORB_QK } from "../repository.js";

// 3.5.5 (EXT-21) : les phrases des refus du serveur (GRUND) vivent dans
// logic.js (PAPIERKORB_GRUND) — un composant n'exporte que des composants
// (react-refresh), et le banc ext21/papierkorb-ansicht-plan les lit là.
// Domaine « plan » (Wochenplan) : kasten / tag / person, avec les refus
// woche_fehlt, monat_geschlossen, sid_vorhanden, schicht_fehlt, tag_belegt,
// kasten_zuerst. La signature du composant garde sa ligne : le registre
// LAUF 4 (LIENS-LAUF-4.json) ancre la lecture du Papierkorb à cette ligne.

const wannText = (iso) => (iso ? berlinZeit(iso) : "—");

export default function PapierkorbAnsicht({ drole = "", toast = () => {}, lesen = papierkorbLesen, wiederherstellen = papierkorbWiederherstellen }) {
  const darfLesen = darfPapierkorbLesen(drole);
  const darfZurueck = darfPapierkorbWiederherstellen(drole);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: PAPIERKORB_QK, queryFn: lesen, enabled: darfLesen });
  const [laeuft, setLaeuft] = useState(null);
  const zeilen = q.data ? q.data.map(papierkorbZeile) : (q.isError ? [] : null);
  const fehler = q.isError ? String((q.error && q.error.message) || q.error) : "";

  if (!darfLesen) return null;

  async function zurueck(z) {
    setLaeuft(z.id);
    try {
      const r = await wiederherstellen(z.id);
      if (r && r.ok) {
        toast(tt("Wiederhergestellt") + `: ${z.was}`);
        // RETEST-355 R5 : la ligne « wiederhergestellt » doit se lire dans le Verlauf de ce poste.
        try { await papierkorbVerlaufNachziehen((q.data || []).find((x) => x.id === z.id), z.was); } catch { /* journal */ }
      }
      else toast(tt(GRUND[r && r.grund] || "Wiederherstellen nicht möglich."), "err");
      await qc.invalidateQueries({ queryKey: PAPIERKORB_QK });
      if (r && r.ok) qc.invalidateQueries({ queryKey: DOKUMENTE_QK });   // la fiche revenue dans la liste des Ausgangsdokumente
    } catch (e) {
      toast(String((e && e.message) || e), "err");
    } finally { setLaeuft(null); }
  }

  return (
    <section className="card" data-testid="papierkorb">
      <h3>🗑 {tt("Papierkorb")}</h3>
      <p className="muted">{tt("Gelöschte Einträge liegen hier zuerst. Endgültig entfernt werden sie nach 30 Tagen oder ausdrücklich durch den Administrator.")}</p>
      {fehler && <div className="hint orange" role="status" data-testid="papierkorb-fehler">{fehler}</div>}
      {zeilen === null ? <div className="muted">{tt("Lädt …")}</div>
        : zeilen.length === 0 ? <div className="muted" data-testid="papierkorb-leer">{tt("Der Papierkorb ist leer.")}</div>
        : (
          <table className="tbl"><thead><tr>
            <th>{tt("Domäne")}</th><th>{tt("Was")}</th><th>{tt("Wer")}</th><th>{tt("Wann")}</th><th>{tt("Grund")}</th><th></th>
          </tr></thead><tbody>
            {zeilen.map((z) => (
              <tr key={z.id} data-testid="papierkorb-zeile" data-id={z.eintragId}>
                <td data-testid="papierkorb-domaene">{tt(z.domaene)}{z.teil && <div className="muted">{z.teil}</div>}</td>
                <td>{z.was}{z.art && <div className="muted">{tt(z.art)}</div>}</td>
                <td>{z.wer === "System" ? tt("System") : z.wer}</td>
                <td>{wannText(z.wann)}</td>
                <td>{z.grund || <span className="muted">—</span>}</td>
                <td>
                  {z.zurueck ? <span className="muted" data-testid="papierkorb-zurueck">{tt("wiederhergestellt")} {wannText(z.zurueck)}</span>
                    : darfZurueck && (
                      <button type="button" className="btn-ghost sm" data-testid="papierkorb-wiederherstellen"
                        disabled={laeuft === z.id} onClick={() => zurueck(z)}>↩ {tt("Wiederherstellen")}</button>)}
                </td>
              </tr>))}
          </tbody></table>)}
    </section>
  );
}
