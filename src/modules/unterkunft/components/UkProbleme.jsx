// ============================================================
//  M1.ba-01 · 12.11.2026 — « GEMELDETE PROBLEME » (FAUTE ba-05 …062958Z-3ahu), au bureau Unterkunft.
//  Ce que le MA signale depuis MEINE UNTERKUNFT devient un CAS : ouvert jusqu'à ce qu'un humain
//  réponde ; la réponse part au MA (« meine Meldungen ») et au Verlauf. Modèle : FgProbleme.jsx.
//  Sous l'interrupteur read_from["unterkunft:meldung_status"] = "an" (le parent ne monte pas ce bloc sinon).
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { Erklaerung } from "../../gemeinsam/Platz1223.jsx";   /* ressourcen:platz_1223 */
import { darfSchreiben } from "../../../lib/roles.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
import { ukProblemeListe, unterkunftProblemErledigen, unterkunftProblemUebernehmen, UK_PROBLEM_QK, UK_PROBLEM_KEY } from "../repository.js"; import { LeereListeOderFehler, leereListeAn } from "../../gemeinsam/LeereListeOderFehler.jsx";   // T44 I4

const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

export default function UkProbleme({ toast, akteur, drole = "verwaltung", schreibRechte = null, probleme: vorgegeben = null }) {
  const q = useQuery({ queryKey: UK_PROBLEM_QK, queryFn: () => ukProblemeListe(), enabled: !vorgegeben });
  const probleme = vorgegeben || (q.isSuccess && Array.isArray(q.data) ? q.data : []);
  const lf = useLeseFehler(UK_PROBLEM_KEY), ungelesen = !vorgegeben && !probleme.length && (!q.isSuccess || !!lf);   // A4 23.12 : « 0 offen » au-dessus de « konnte nicht geladen werden »
  const [alleZeigen, setAlleZeigen] = useState(false);
  const darf = darfSchreiben("unterkunft", drole, schreibRechte);
  const offen = probleme.filter((p) => p && p.status !== "erledigt");   // T03 : offen ET in Bearbeitung restent à traiter
  const erledigt = probleme.filter((p) => p && p.status === "erledigt").slice().reverse();

  const erledigen = async (p) => {
    const a = await frage({ gefahr: false, titel: tt("Antwort an den Mitarbeiter (Pflicht — er liest sie unter „Meine Meldungen“)"),
      text: p.text, eingabe: { label: tt("Antwort"), pflicht: true, mehrzeilig: true }, okLabel: tt("Erledigt") });
    if (!a || !a.ok) return;
    try {
      await unterkunftProblemErledigen(p.id, { antwort: a.text, akteur, drole, schreibRechte });
      toast && toast(tt("Erledigt ✓ — der Mitarbeiter ist benachrichtigt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const uebernehmen = async (p) => {
    const a = await frage({ gefahr: false, titel: tt("Übernehmen — Kommentar an den Mitarbeiter (optional)"),
      text: p.text, eingabe: { label: tt("Kommentar"), pflicht: false, mehrzeilig: true }, okLabel: tt("Übernehmen") });
    if (!a || !a.ok) return;
    try {
      await unterkunftProblemUebernehmen(p.id, { kommentar: a.text, akteur, drole, schreibRechte });
      toast && toast(tt("In Bearbeitung ✓ — der Mitarbeiter ist benachrichtigt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const fotoOeffnen = async (p) => {
    try { const f = await getFile(p.fotoId); if (!f || !f.data) return toast && toast(tt("Foto nicht gefunden."), "warn");
      downloadDataUrl(f.name || "unterkunft-problem.jpg", f.data); } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <section className="sec" data-anker="unterkunft.gemeldete-probleme">
      <div className="sec-h"><span className="sec-n">⚠</span>
        <span className="sec-t">{tt("GEMELDETE PROBLEME")} ({ungelesen ? tt("nicht gelesen") : `${offen.length} ${tt("offen")}`})</span></div>
      <div className="sec-b">
        {q.isError && !vorgegeben && !leereListeAn() && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div>}
        <Erklaerung><div className="hint">{tt("Jede Meldung bleibt offen, bis jemand antwortet: Übernehmen (in Bearbeitung), dann Erledigt mit Antwort. Jeder Schritt geht an den Mitarbeiter und in den Verlauf.")}</div></Erklaerung>
        {offen.map((p) => (
          <div key={p.id} className="drow" data-anker="unterkunft.problem-offen" data-id={p.id}>
            <span className="w150 dchip">{p.status === "in_bearbeitung" ? <span className="wchip amber" data-status="in_bearbeitung">{tt("In Bearbeitung")}</span> : <span className="wchip red">{tt("Offen")}</span>}</span>
            <span className="grow">{p.text}
              <span className="fns drow-sub">{zeichen("🏠")} {p.haus || tt("ohne Unterkunft")} · {tagDe(p.ts)}{p.von ? ` · ${p.von}` : ""}{p.kommentar ? ` · ↳ ${p.kommentar}` : ""}</span></span>
            {p.fotoId && <button className="linkbtn no-print" data-anker="unterkunft.problem-foto" data-id={p.id} onClick={() => fotoOeffnen(p)}>{zeichen("📷")} {tt("Foto")}</button>}
            {darf && p.status === "offen" && <button className="linkbtn no-print" data-anker="unterkunft.problem-uebernehmen" data-id={p.id} onClick={() => uebernehmen(p)}>▶ {tt("Übernehmen")}</button>}
            {darf && <button className="linkbtn no-print" data-anker="unterkunft.problem-erledigen" data-id={p.id} onClick={() => erledigen(p)}>✓ {tt("Erledigt")}</button>}
          </div>))}
        {!offen.length && <LeereListeOderFehler quelle={vorgegeben ? null : UK_PROBLEM_KEY} fehler={q.isError && !vorgegeben} onErneut={() => q.refetch()}><div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem.")}</div></LeereListeOderFehler>}   {/* T44 I4 : AN + lecture tombée → « Erneut laden », jamais « Kein offenes Problem. » */}
        {erledigt.length > 0 && <>
          <div className="ln-panel-t" style={{ marginTop: 12 }}>{tt("Erledigt")} ({erledigt.length})</div>
          {(alleZeigen ? erledigt : erledigt.slice(0, 8)).map((p) => (
            <div key={p.id} className="drow dim" data-anker="unterkunft.problem-erledigt" data-id={p.id}>
              <span className="w150 dchip"><span className="wchip green">✓ {tt("Erledigt")}</span></span>
              <span className="grow">{p.text}<span className="fns drow-sub">↳ {p.antwort}{p.erledigtAm ? ` · ${tagDe(p.erledigtAm)}` : ""}</span></span>
            </div>))}
          {erledigt.length > 8 && <button className="linkbtn" data-anker="unterkunft.problem-alle" onClick={() => setAlleZeigen((x) => !x)}>
            {alleZeigen ? tt("weniger zeigen") : `${tt("alle erledigten Fälle zeigen")} (${erledigt.length})`}</button>}
        </>}
      </div>
    </section>
  );
}
