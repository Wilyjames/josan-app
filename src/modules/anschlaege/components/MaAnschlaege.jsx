// ============================================================
//  MaAnschlaege — bannière compacte du Schwarzes Brett côté Mitarbeiter
//  (mobile-first). Affiche les annonces qui ciblent ce Mitarbeiter (Zielgruppe
//  + validité), avec accusé de lecture « gelesen & verstanden ✓ ».
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import { useAnschlaege } from "../hooks.js";

export default function MaAnschlaege({ me, istSakra = false, toast }) {
  const leser = useMemo(
    () => ({ istDispo: false, istSakra, id: (me && me.id) || null, name: (me && me.name) || "" }),
    [me, istSakra]
  );
  const an = useAnschlaege(leser);

  if (an.liste.length === 0) return null;

  const oeffnen = async (a) => {
    if (!a.dateiId) return;
    const f = await getFile(a.dateiId);
    if (!f) return toast && toast(tt("Datei nicht gefunden"), "err");
    downloadDataUrl(a.dateiName || "Anhang", f.data);
  };

  return (
    <div className="ma-anschlaege">
      <div className="ma-an-head">📌 {tt("Schwarzes Brett")}{an.ungelesen > 0 && <span className="wchip red">{an.ungelesen} {tt("neu")}</span>}</div>
      {an.liste.map((a) => {
        const gelesen = an.hatGelesen(a.id);
        return (
          <div key={a.id} className={"ma-an-item" + (gelesen ? "" : " ungelesen")}>
            <div className="ma-an-titel">{a.titel}</div>
            <div className="ma-an-text">{a.text}</div>
            {a.dateiName && <button className="linkbtn" onClick={() => oeffnen(a)}>📎 {a.dateiName}</button>}
            <div className="ma-an-f">
              <span className="fns">{a.von}</span>
              <span className="grow" />
              {gelesen
                ? <span className="wchip" style={{ background: "var(--c-greenSoft,#EAF2EB)", color: "var(--c-green,#3E7A4C)" }}>{tt("gelesen ✓")}</span>
                : <button className="linkbtn" onClick={() => an.alsGelesen(a.id)}>{tt("gelesen & verstanden ✓")}</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
