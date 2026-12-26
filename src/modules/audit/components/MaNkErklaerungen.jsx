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
import { wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { nichtkonformitaetenRepository, NK_QK, erklaerungenFuer } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";

export default function MaNkErklaerungen({ me = null, toast = null, nurLesen = false }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const [text, setText] = useState({});
  const [laeuft, setLaeuft] = useState("");
  const [refus, setRefus] = useState("");
  const person = { name: (me && me.name) || "", maId: (me && me.id) || "" };
  const liste = erklaerungenFuer(q.isSuccess ? q.data : null, person);
  // ------------------------------------------------------------
  //  S093-4 (BUGS-947) — UNE LECTURE TOMBEE ET « AUCUNE QUESTION » SE
  //  RESSEMBLAIENT COMME DEUX GOUTTES D EAU : dans les deux cas l ecran ne
  //  rendait RIEN. Le Mitarbeiter a qui la Qualitatsstelle a pose une question
  //  ne voyait donc aucune question, et rien ne lui disait que c etait la
  //  lecture qui avait echoue. Il ne repondait pas, et le dossier attendait sa
  //  parole pour toujours.
  //  Le mot est celui que la maison emploie partout pour cela (« nicht
  //  gelesen ») : aucune cle de langue neuve.
  // ------------------------------------------------------------
  if (q.isError) {
    return (
      <section className="card" data-anker="ma.nk-erklaerungen-ungelesen">
        <h3>{tt("Fragen der Qualitätsstelle")}</h3>
        <p className="hint" role="alert">{tt("Konnte gerade nicht geladen werden. Bitte öffne die Seite später noch einmal.")}</p>
      </section>
    );
  }
  if (!Array.isArray(liste) || !liste.length) return null;

  const offen = liste.some((x) => !x.antwortAm);   // MA-3 (23.12) : tout est répondu — le titre ne réclame plus rien

  const senden = async (x) => {
    setLaeuft(x.erklaerungId); setRefus("");
    try {
      const r = await nichtkonformitaetenRepository.erklaerungAbgeben({
        id: x.nkId, erklaerungId: x.erklaerungId, antwort: text[x.erklaerungId] || "", von: person.name });
      if (r && r.refus) { setRefus(r.refus.text || r.refus.code); return; }
      await qc.invalidateQueries({ queryKey: NK_QK });
      if (typeof toast === "function") toast(tt(wortOderWartet("✓ Erklärung gesendet", "state:nichtkonformitaeten")));
    } catch (e) {
      setRefus(klartextBreit(String((e && e.message) || e)));
    } finally { setLaeuft(""); }
  };

  return (
    <section className="card" data-anker="ma.nk-erklaerungen">
      <h3>{tt(offen ? "Deine Erklärung ist gefragt" : "Deine Erklärung")}</h3>
      {offen && <p className="hint">{tt("Das ist keine Sanktion: du erklärst, was du weißt. Die Qualitätsstelle sucht die Ursache, nicht einen Schuldigen.")}</p>}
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
