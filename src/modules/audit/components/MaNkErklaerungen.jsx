// ============================================================
//  07.10.2026 — LA QUESTION POSÉE AU MITARBEITER, ET SA RÉPONSE.
//
//  Concept Qualitätsmanager, table des rôles, mot pour mot : « Mitarbeiter :
//  peut signaler une erreur et apporter son explication lors d'une analyse
//  qualité. … aucune sanction automatique liée au constat QM ».
//
//  CE QU'IL VOIT : le titre de l'écart, la question qu'on lui pose, et sa
//  propre réponse. Rien du dossier — ni l'évaluation, ni les mesures, ni
//  d'autres noms (`erklaerungenFuer`). Il explique ; il ne lit pas l'analyse.
//
//  CE QU'IL FAIT : il écrit, puis il envoie. Le bouton reste fermé tant que
//  la réponse est vide et le dit. La porte (`erklaerungAbgeben`) ne laisse
//  passer que la personne interrogée, jugée sur la session. Une réponse
//  donnée ne se réécrit pas ici : elle est un fait daté du dossier.
//
//  Il se tait quand aucune question ne l'attend.
// ============================================================
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { nichtkonformitaetenRepository, NK_QK, erklaerungenFuer } from "../../../lib/audit/nichtkonformitaeten.js";

export default function MaNkErklaerungen({ me = null, toast = null, nurLesen = false }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: NK_QK, queryFn: () => nichtkonformitaetenRepository.liste() });
  const [text, setText] = useState({});
  const [laeuft, setLaeuft] = useState("");
  const [refus, setRefus] = useState("");
  const person = { name: (me && me.name) || "", maId: (me && me.id) || "" };
  const liste = erklaerungenFuer(q.isSuccess ? q.data : null, person);
  if (!Array.isArray(liste) || !liste.length) return null;

  const senden = async (x) => {
    setLaeuft(x.erklaerungId); setRefus("");
    try {
      const r = await nichtkonformitaetenRepository.erklaerungAbgeben({
        id: x.nkId, erklaerungId: x.erklaerungId, antwort: text[x.erklaerungId] || "", von: person.name });
      if (r && r.refus) { setRefus(r.refus.text || r.refus.code); return; }
      await qc.invalidateQueries({ queryKey: NK_QK });
      if (typeof toast === "function") toast("✓ " + tt("Erklärung gesendet"));
    } catch (e) {
      setRefus(String((e && e.message) || e));
    } finally { setLaeuft(""); }
  };

  return (
    <section className="card" data-anker="ma.nk-erklaerungen">
      <h3>{tt("Deine Erklärung ist gefragt")}</h3>
      <p className="hint">{tt("Das ist keine Sanktion: du erklärst, was du weißt. Die Qualitätsstelle sucht die Ursache, nicht einen Schuldigen.")}</p>
      {refus ? <p className="hint" role="alert" data-anker="ma.nk-erklaerung-refus">{tt(refus)}</p> : null}
      {liste.map((x) => (
        <div key={x.erklaerungId} className="kf-item" data-anker="ma.nk-erklaerung" data-erklaerung={x.erklaerungId}>
          <div className="kf-item-h"><b className="kf-item-t">{x.titel}</b></div>
          <div className="kf-item-g">{x.frage}</div>
          {x.antwortAm
            ? <div className="kf-item-g" data-anker="ma.nk-erklaerung-gegeben">✓ {x.antwort}</div>
            : <>
              <textarea className="inp" rows={3} value={text[x.erklaerungId] || ""}
                aria-label={tt("Deine Erklärung")} data-anker="ma.nk-erklaerung-text"
                disabled={nurLesen}
                onChange={(e) => { const v = e.target.value; setText((t) => ({ ...t, [x.erklaerungId]: v })); }} />
              <button type="button" className="btn-prim" data-anker="ma.nk-erklaerung-senden"
                disabled={nurLesen || laeuft !== "" || !(text[x.erklaerungId] || "").trim()}
                title={nurLesen ? tt("Nur Ansicht: hier wird nichts gesendet.")
                  : !(text[x.erklaerungId] || "").trim() ? tt("Zuerst deine Erklärung schreiben.")
                    : tt("Deine Erklärung an die Qualitätsstelle senden.")}
                onClick={() => senden(x)}>{tt("Erklärung senden")}</button>
            </>}
        </div>
      ))}
    </section>
  );
}
