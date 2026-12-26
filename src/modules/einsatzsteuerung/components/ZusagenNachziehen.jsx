// JUMEAU-2 26.12.2026 (planung:zusage_folgt_1226, AUS : rien) — au-dessus de « Plan senden » : les Zusagen qui ont changé
// de place, et qui avait dit oui et n'est plus dans le plan. Règle et textes : ../../bestaetigung/zusageFolgt1226.js
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { queryClient } from "../../../data/queryClient.js";
import { useBestaetigung } from "../../bestaetigung/hooks.js";
import { zusageFolgtAn, zusagenDanach, zusagenErledigen, zusagenLesen, zusagenSaetze } from "../../bestaetigung/zusageFolgt1226.js";
import { zusagenUmzug } from "../../bestaetigung/zusagenUmzug1226.js";
import "../zusagenNachziehen1226.css";

export default function ZusagenNachziehen(props) { return zusageFolgtAn() ? <Zeile key={props.week.tag} {...props} /> : null; }

function Zeile({ week, wi, mitarbeiter, anstoss, mitSenden, toast }) {
  const { conf2 } = useBestaetigung(week);
  const [l, setL] = useState(null), [laeuft, setLaeuft] = useState(false), [zurueck, setZurueck] = useState(null), [runde, setRunde] = useState(0);
  useEffect(() => {
    let lebt = true;
    void zusagenLesen({ week, mitarbeiter: mitarbeiter || [], conf2: conf2 || undefined }).then((x) => { if (lebt) setL(x); });
    return () => { lebt = false; };
  }, [week, conf2, mitarbeiter, anstoss, runde]);
  const neuLesen = useCallback(() => queryClient.invalidateQueries({ queryKey: ["bestaetigung", week.tag] }).finally(() => setRunde((n) => n + 1)), [week.tag]);
  const saetze = zusagenSaetze(l);
  if (!saetze.length && !zurueck) return null;
  const tun = async (nurFolgen) => {
    if (laeuft) return;
    if (!nurFolgen && !await frage({ titel: tt("Diesen Personen Bescheid geben?"), gefahr: false, text: tt("In der App steht dann: für diese Schicht nicht mehr eingeplant."), details: saetze.filter((s) => s.art === "weg").flatMap((s) => s.wer).join(", "), okLabel: tt("Bescheid geben") })) return;
    setLaeuft(true);
    try {
      const jetzt = nurFolgen ? { ...l, weg: [] } : { ...l, folgt: [] }, r = await zusagenErledigen({ week, wi, l: jetzt, nurFolgen });
      if (r.gefolgt) setZurueck(l.folgt.map((f) => ({ ...f, von: f.nach, nach: f.von })));
      toast(zusagenDanach(r) || tt("Es war nichts mehr zu tun"), r.nicht.length ? "err" : undefined);
      await neuLesen();
    } finally { setLaeuft(false); }
  };
  const rueck = async () => {
    setLaeuft(true);
    try { const n = await zusagenUmzug.zusagenFolgen(week.tag, zurueck); setZurueck(null); toast(n ? tt("Zusagen stehen wieder wie vorher") : tt("Es war nichts mehr zu tun")); await neuLesen(); }
    catch (e) { toast((e && e.message) || String(e), "err"); } finally { setLaeuft(false); }
  };
  return (
    <div className="zun-block no-print" data-anker="plan.zusagen-nachziehen" aria-busy={laeuft || undefined}>
      {saetze.map((s) => (
        <div key={s.art} className="zun-zeile">
          <div><b>{s.text}</b>{s.wer.length > 0 && <p>{s.wer.join(", ")}</p>}{s.art === "weg" && mitSenden && <p>{tt("Der Bescheid geht mit „Plan senden“ mit.")}</p>}</div>
          {s.art === "folgt" && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => tun(true)}>{tt("Übernehmen")} ({l.folgt.length})</button>}
          {s.art === "weg" && !mitSenden && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => tun(false)}>{tt("Bescheid geben")} ({l.weg.length})</button>}
          {s.art === "ungelesen" && <button type="button" className="btn-ghost sm" onClick={neuLesen}>{tt("Neu laden")}</button>}
        </div>))}
      {zurueck && <div className="zun-zeile" role="status"><div>{tt("Zusagen übernommen")}</div><button type="button" className="btn-ghost sm" disabled={laeuft} onClick={rueck}>{tt("Rückgängig")}</button></div>}
    </div>
  );
}
