/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  12.11.2026 · T06 (M1.ba-02) — LE BUREAU TRANCHE LES ÄNDERUNGEN D'URLAUB.
//  Monté par `AbwesenheitenView` (à côté de « AU fehlt »). N'EXISTE que derrière
//  read_from["abwesenheit:aenderung_nach_genehmigung"] = "an" (STANDARD AUS) et
//  seulement s'il y a une demande ouverte.
//  · « Annehmen » : la porte rejuge les jours passés, écrit la ligne
//    (storniert, ou von/bis neufs), puis le SOLDE suit tout seul
//    (`urlaubAenderungWirkung` : urlaubStornieren puis urlaubVerbuchen) ; le
//    toast dit les jours rendus — jamais avant de savoir.
//  · « Ablehnen » : le motif est obligatoire ; le congé reste tel quel.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinDatum } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { abwesenheitAenderungTor } from "../repository.js";
import { aenderungAn } from "../aenderung.js";
import { urlaubAenderungWirkung } from "../wirkung.js";

export function offeneAenderungen(antraege) {
  return (antraege || []).filter((a) => a && !a.deletedAt && a.typ === "urlaub" && a.status === "genehmigt"
    && a.aenderung && a.aenderung.status === "offen");
}

export default function UrlaubAenderungen({ antraege, data = null, akteur = null, toast = null, schalter = null, nurLesen = false }) {
  const [erledigt, setErledigt] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  if (!aenderungAn(schalter)) return null;
  const liste = offeneAenderungen(antraege).filter((a) => !erledigt[a.id]);
  if (!liste.length) return null;
  const meld = (t, a) => { if (toast) toast(t, a); };
  const tun = async (a, annehmen) => {
    if (laeuft || nurLesen) return;
    let grund = "";
    if (!annehmen) {
      const z = await frage({ titel: tt("Änderung ablehnen?"), gefahr: true,
        eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true }, okLabel: tt("Ablehnen") });
      grund = z && z.ok ? String(z.text || "").trim() : "";
      if (!grund) return;
    }
    setLaeuft(true);
    try {
      const r = await abwesenheitAenderungTor.aenderungEntscheiden({ id: a.id, annehmen, grund, akteur, schalter,
        wirkung: (alt, neu) => urlaubAenderungWirkung(alt, neu, { data, akteur }) });
      if (!r.ok) { meld(tt(r.fehler || (r.keine ? "Keine offene Änderung mehr" : r.fehlt ? "Dieser Antrag existiert nicht mehr" : "Entscheidung fehlgeschlagen")), "err"); return; }
      setErledigt((e) => ({ ...e, [a.id]: true }));
      if (!annehmen) meld(tt("Änderung abgelehnt"));
      else if (r.wirkung && r.wirkung.ok === false) meld(tt(r.wirkung.satz || "Änderung angenommen — Urlaubskonto NICHT geändert"), "err");
      else meld(tt((r.wirkung && r.wirkung.satz) || "Änderung angenommen"));
    } catch (e) { meld(tt((e && e.message) || "Entscheidung fehlgeschlagen"), "err"); } finally { setLaeuft(false); }
  };
  return (
    <section className="sec" data-anker="abw-urlaub-aenderungen">
      <div className="sec-h"><span className="sec-t">{tt("URLAUB — ÄNDERUNG BEANTRAGT")}</span></div>
      <div className="sec-b">{liste.map((a) => {
        const ae = a.aenderung;
        return (
          <div key={a.id} className="kf-item" data-anker={"abw-urlaub-aenderung." + a.id}>
            <b>{a.name}</b><div className="fns">{tt("Genehmigt")}: {berlinDatum(a.von)}→{berlinDatum(a.bis || a.von)}</div>{/* T40 : plus de « · » orphelin en tête de ligne */}
            <div className="fns">{ae.art === "storno" ? tt("Ganz stornieren") : `${tt("Verkürzen auf")} ${berlinDatum(ae.von)}→${berlinDatum(ae.bis)}`} · {tt("Grund")}: {ae.grund}</div>
            {!nurLesen && <div className="kf-item-z no-print">
              <button type="button" className="btn sm" disabled={laeuft} data-anker={"abw-urlaub-aenderung-annehmen." + a.id} onClick={() => tun(a, true)}>✓ {tt("Annehmen")}</button>{" "}
              <button type="button" className="btn-ghost sm" disabled={laeuft} data-anker={"abw-urlaub-aenderung-ablehnen." + a.id} onClick={() => tun(a, false)}>✕ {tt("Ablehnen")}</button>
            </div>}
          </div>
        );
      })}</div>
    </section>
  );
}
