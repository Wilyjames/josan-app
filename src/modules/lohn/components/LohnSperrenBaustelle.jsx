// ============================================================
//  QCM C10 · INHABER-ENTSCHEID 30.10.2026 — « QM et EL voient les blocages de
//  paie d'un chantier : une liste sans montants ».
//
//  Ein Abschnitt des Baustellen-Postfachs : wer auf diesem Kasten eine
//  gesperrte Lohn-Freigabe hat, und warum. Sichtbar mit dem Einzelrecht
//  `sonder.lohnsperren_baustelle` (einstellbar). Keine Euro-Beträge — die
//  Liste (../lohnSperrenBaustelle.js) trägt nur Namen und Gründe. Nicht
//  gelesen heißt « nicht gelesen », nie « keine Sperre ».
// ============================================================
import { useMemo } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import SecFalte from "../../gemeinsam/SecFalte.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { hatRecht } from "../../../lib/rechte.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { personalUngelesen, PERSONAL_QUELLEN, PERSONAL_UNGELESEN } from "../satzUngelesen.js";
import { lohnSperrenBaustelle, kastenEinsaetze, LOHNSPERREN_RECHT } from "../lohnSperrenBaustelle.js";

export default function LohnSperrenBaustelle({ week = null, bi = null, sd = null, drole = "" }) {
  const darf = !!drole && hatRecht(LOHNSPERREN_RECHT, drole);
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht(), enabled: darf });
  const gefallen = useLeseFehler(PERSONAL_QUELLEN), blind = !!gefallen || personalUngelesen(sd);   // Z4 24.12
  const liste = useMemo(() => {
    if (!darf || !week || !vwQ.data || blind) return null;
    return lohnSperrenBaustelle({ einsaetze: kastenEinsaetze(weekEinsaetze(week), week, bi), sd,
      maDokumente: vwQ.data.maDokumente || [], dokumentTypen: vwQ.data.dokumentTypen || [] });
  }, [darf, week, bi, sd, vwQ.data, blind]);
  if (!darf || !week) return null;
  return (
    <SecFalte data-testid="lohnsperren-baustelle" data-anker="postfach.lohnsperren" offen={!!vwQ.isError || !!(liste && liste.length)}
      kopf={<><span className="sec-n">{secIkone("🔒")}</span><span className="sec-t">{tt("Lohnsperren dieser Baustelle")}</span>
        {liste && <span className="sec-act"><span className="wchip slate">{liste.length}</span></span>}</>}>
      <div className="sec-sub">{tt("Wessen Lohn-Freigabe gesperrt ist und warum — ohne Beträge.")}</div>
      <div className="sec-b">
        {vwQ.isError ? <div className="hint">{tt("Nachweise nicht lesbar — die Sperren können hier nicht gezeigt werden.")}</div>
          : blind ? <div className="hint" data-testid="lohnsperren-ungelesen">{tt(PERSONAL_UNGELESEN)}</div>
          : !liste ? <div className="hint">{tt("Wird gelesen …")}</div>
            : !liste.length ? <div className="hint">{tt("Keine Lohnsperre auf dieser Baustelle.")}</div>
              : liste.map((x) => (
                <div key={x.name} className="drow">
                  <span className="b w150">{x.name}</span>
                  <span className="grow fns">{x.gruende.join(" · ")}</span>
                </div>))}
      </div>
    </SecFalte>);
}
