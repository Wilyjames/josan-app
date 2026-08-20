// ============================================================
//  MaAnschlaege — bannière compacte du Schwarzes Brett côté Mitarbeiter
//  (mobile-first). Affiche les annonces qui ciblent ce Mitarbeiter (Zielgruppe
//  + validité), avec accusé de lecture « gelesen & verstanden ✓ ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { getFile } from "../../../lib/files.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { useAnschlaege } from "../hooks.js";

//  `quittiert` (n°302) — « gelesen & verstanden ✓ » est une SIGNATURE :
//  elle dit que cette personne a lu et compris. Dans la vue empruntée elle
//  serait signée par quelqu'un d'autre ; le bouton ne se monte donc pas, et
//  l'état affiché reste celui du salarié, inchangé. Défaut = `true`.
export default function MaAnschlaege({ me, istSakra = false, toast, quittiert = true }) {
  const leser = useMemo(
    () => ({ istDispo: false, istSakra, id: (me && me.id) || null, name: (me && me.name) || "" }),
    [me, istSakra]
  );
  const an = useAnschlaege(leser);
  const [vorschau, setVorschau] = useState(null);

  if (an.liste.length === 0) return null;

  const oeffnen = async (a) => {
    if (!a.dateiId) return;
    const f = await getFile(a.dateiId);
    if (!f) return toast && toast(tt("Datei nicht gefunden"), "err");
    setVorschau({ ...f, name: f.name || a.dateiName || "Anhang" });
  };

  return (
    <div className="ma-anschlaege">
      {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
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
                : quittiert
                  ? <button className="linkbtn" onClick={() => an.alsGelesen(a.id)}>{tt("gelesen & verstanden ✓")}</button>
                  : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
