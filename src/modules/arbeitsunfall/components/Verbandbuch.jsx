// ============================================================
//  T01 · LE VERBANDBUCH — le registre des Arbeitsunfälle (Verwaltung : vue « medizinisch » ;
//  Lohn : segment « Büro »). Monté seulement quand le schalter ma:arbeitsunfall est « an ».
//  La lecture est jugée au serveur (verbandbuch_lesen, lesen.verbandbuch) : un profil sans
//  le droit reçoit 42501 et ne voit RIEN ici, pas même le cadre.
//  Export PDF : la maison (lib/export/pdf.js#erzeugePremiumPdf), paysage.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { arbeitsunfallRepository } from "../repository.js";
import { VERBANDBUCH_KOPF, verbandbuchZeilen } from "../logic.js";
import { verbandbuchPdf } from "../verbandbuchPdf.js";

export default function Verbandbuch({ toast = null }) {
  const [liste, setListe] = useState(null);
  const [fehler, setFehler] = useState(null);
  const [verboten, setVerboten] = useState(false);
  useEffect(() => {
    let lebt = true;
    arbeitsunfallRepository.verbandbuch().then((l) => { if (lebt) setListe(l); },
      (e) => { if (!lebt) return; if (e && e.code === "42501") setVerboten(true); else setFehler(klartextBreit((e && e.message) || "Verbandbuch nicht lesbar")); });
    return () => { lebt = false; };
  }, []);
  if (verboten) return null;
  const zeilen = verbandbuchZeilen(liste || []);
  return (
    <section className="sec" data-anker="verbandbuch">
      <div className="sec-h"><span className="sec-n">🩹</span>
        <span className="sec-t">{tt("VERBANDBUCH — ARBEITSUNFÄLLE")} ({liste ? zeilen.length : "…"})</span>
        <span className="sec-act no-print">
          <button className="btn-ghost sm" disabled={!liste} title={!liste ? tt("Das Verbandbuch wird noch geladen …") : ""} data-anker="verbandbuch.pdf"
            onClick={async () => { try { await verbandbuchPdf(liste); toast && toast(tt("PDF exportiert")); } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); } }}>
            {tt("Als PDF exportieren")}</button>
        </span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Vertraulich — Gesundheitsdaten. Nur Verwaltung und Lohn sehen diese Liste.")}</div>
        {fehler ? <div className="hint rot" role="alert">{tt(fehler)}</div>   // M9 (29.11) : `hint rot`, l'erreur de la maison (hier : `hint err`, sans règle nulle part : l'erreur s'affichait en note neutre)
          : liste === null ? <div className="hint">{tt("Wird geladen …")}</div>
            : !zeilen.length ? <div className="hint">{tt("Noch keine Arbeitsunfälle gemeldet.")}</div>
              : <div className="tbl-wrap"><table className="tbl">
                  <thead><tr>{VERBANDBUCH_KOPF.map((k) => <th key={k}>{tt(k)}</th>)}</tr></thead>
                  <tbody>{zeilen.map((z, i) => <tr key={(liste[i] && liste[i].id) || i} data-anker="verbandbuch.zeile">{z.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                </table></div>}
      </div>
    </section>
  );
}
