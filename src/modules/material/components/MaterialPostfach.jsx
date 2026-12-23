// ============================================================
//  BA-05 E-02 (11.11.2026) — MATERIAL-POSTFACH (Wortlaut 525).
//  Monté par l'en-tête du module (`MaterialModulKopf`), comme le
//  Wochenrückblick : aucune ligne d'App.jsx. REPLIÉ par défaut (la première
//  impression de l'écran ne change pas), le compteur se lit fermé. Lecture
//  seule ; chaque ligne ouvre le Reiter du geste (`onOeffnen(seg)`). La
//  Kaution n'apparaît qu'aux profils d'argent (`mieteGeldSicht`).
// ============================================================
import { oderLuecke, leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useState } from "react";
import { useProjekteFuerEnde } from "../useProjekteFuerEnde.js";   // 14.11 · train 42 : la clôture du projet termine la Baustelle (interrupteur AUS)
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { mieteHeute, mieteGeldSicht } from "../miete.js";
import { mieteEndeLeser } from "../mieteEnde.js";
import { materialPostfach } from "../materialPostfach.js";
import { MAT_REITER_LABEL } from "../matBereiche.js"; import { Kurz } from "../../gemeinsam/Platz1223.jsx"; import { platzAn } from "../../gemeinsam/platz1223.js";   // ressourcen:platz_1223

const datumDe = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(2, 4)}` : "");

export default function MaterialPostfach({ mat = {}, engpass = null, weeks = [], stammdaten = null, drole = "", onOeffnen }) {
  const [offen, setOffen] = useState(platzAn());
  const heute = mieteHeute();
  const geld = mieteGeldSicht(drole);
  const projekte = useProjekteFuerEnde();   // 14.11 · train 42 : AUS → null, rien n'est lu
  const leser = useMemo(() => mieteEndeLeser(weeks, stammdaten, heute, projekte), [weeks, stammdaten, heute, projekte]);
  const pf = useMemo(() => materialPostfach({ mat, heute, engpass, leser, geld }), [mat, heute, engpass, leser, geld]);
  const n = pf.eintraege.length;
  return (
    <Kurz was={tt("Material-Postfach")} wert={n ? `${n} ${tt("offen")}` : tt(oderLuecke("nichts offen"))} art="bereich"><section className="sec" data-anker="material.postfach">
      <div className="sec-h"><span className="sec-n">{secIkone("📥")}</span>
        <span className="sec-t">{tt("MATERIAL-POSTFACH")}</span>
        <span className="sec-act fns" data-anker="material.postfach-zahl">{n ? `${n} ${tt("offen")}` : tt(oderLuecke("nichts offen"))}</span></div>
      <div className="sec-b">
        <button type="button" className="btn-ghost sm no-print" aria-expanded={offen} data-anker="material.postfach-klappe"
          onClick={() => setOffen((x) => !x)}>{tt(offen ? "Postfach ausblenden" : "Postfach anzeigen")}</button>
        {offen && <>
          <div className="hint">{tt("Alles, was im Material auf eine Entscheidung wartet — jede Zeile öffnet die Stelle, an der sie erledigt wird.")}</div>
          {n ? <div className="kf-liste">{pf.eintraege.map((x) => (
            <div key={x.id} className="kf-item" data-anker="material.postfach-eintrag" data-art={x.art}>
              <div className="kf-item-h">
                <b className="kf-item-t">{tt(x.titel)}</b>
                <span className="kf-item-g" style={{ margin: 0 }}>{x.was}{x.wer && x.wer !== "—" ? ` · ${x.wer}` : ""}{x.datum ? ` · 📅 ${datumDe(x.datum)}` : ""}</span>
                <span className="kf-chip blau">{tt(x.stand)}</span>
                {x.betrag != null && <span className="kf-item-d">{euro(x.betrag)}</span>}
              </div>
              <div className="kf-lt-akt no-print">
                <span className="fns">{tt("Herkunft")}: {tt(x.herkunft)}</span>
                <button type="button" className="btn-ghost sm" data-anker="material.postfach-oeffnen" data-wert={x.geste}
                  onClick={() => onOeffnen && onOeffnen(x.geste)}>→ {tt(MAT_REITER_LABEL[x.geste] || "Öffnen")}</button>
              </div>
            </div>))}</div>
            : <div className="hint" data-anker="material.postfach-leer">{tt(leerSatz("Nichts offen — alle geladenen Quellen sind erledigt.", QUELLE.material))}</div>}
          <div className="table-scroll"><table className="tbl" data-anker="material.postfach-abdeckung">
            <thead><tr><th>{tt("Quelle")}</th><th>{tt("Offen")}</th></tr></thead>
            <tbody>{pf.quellen.map((q) => (
              <tr key={q.id}><td>{tt(q.label)}</td>
                <td className="tnum">{q.n == null ? <span className="hint">{tt("nicht geladen")}</span> : q.n}</td></tr>))}</tbody>
          </table></div>
        </>}
      </div>
    </section></Kurz>
  );
}
