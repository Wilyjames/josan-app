// ============================================================
//  VIER APPS · « WEITER IN » (SMART-3, 26.12.2026 ; clé zwilling:vier_apps_1226) — sous une chose : où elle peut continuer.
//    <Weiter von="wily" sache={{ art: "baustelle", id: "", name: "Musterstadt Gbf", tag: "2026-12-21" }} />
//    <Weiter von="smart" loesen={{ ursache, dinge }} ort="Musterstadt Gbf" ohne={["zwilling"]} />      un problème ; `ohne` : le chemin que l'écran montre déjà
//  Seulement ce que ce profil peut déjà ouvrir ; rien : elle ne dessine rien. `vorher` : ce qui se ferme d'abord (une feuille).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import LinienIcon from "../../modules/gemeinsam/LinienIcon.jsx";
import { HAUS_TUEREN, weiterBereit, weiterDarf, weiterOeffnen } from "../../lib/vierApps/oeffnen.js";
import { APPS, sacheAus, sacheRein, sacheWort } from "../../lib/vierApps/sache.js";
import { sacheEcht } from "../../lib/vierApps/kunde.js";
import "./vierApps.css";

const BILD = { smart: "ziel", team: "chat", wily: "stern", zwilling: "baustelle" };
export default function Weiter({ von, sache = null, loesen = null, ort = "", person = "", titel = "", tag = "", ohne = [], vorher = null, tueren = HAUS_TUEREN }) {
  const s = sacheRein(sache) || (loesen && tueren.an() ? sacheEcht(sacheAus({ ...loesen, ort, person, titel, tag }), tueren.host() || {}) : null), an = tueren.an(), [bereit, setBereit] = useState(false), [geht, setGeht] = useState(""), [nein, setNein] = useState("");
  useEffect(() => { if (!an) return undefined; let da = true; weiterBereit(tueren).then(() => { if (da) setBereit(true); }, () => {}); return () => { da = false; }; }, [an, tueren]);
  if (!an || !s || !bereit) return null;
  const l = Object.keys(APPS).filter((a) => a !== von && !ohne.includes(a) && weiterDarf(a, s, tueren)); if (!l.length) return null;
  const auf = (app) => async (e) => {
    if (geht) return; const el = e.currentTarget; setGeht(app); setNein("");
    const gut = await weiterOeffnen(app, s, { von, el, vorher }, tueren); setGeht(""); if (!gut) setNein(app);
  };
  return (
    <div className="va no-print" data-anker="vier-apps" data-von={von} data-art={s.art} role="group" aria-label={`${tt("Weiter in")}: ${sacheWort(s)}`} onClick={(e) => e.stopPropagation()}>
      <span className="va-wort" aria-hidden="true">{tt("Weiter in")}</span>
      {l.map((a) => <button key={a} type="button" className="va-knopf" data-app={a} data-geste={`weiter-${a}`} aria-busy={geht === a || undefined} aria-label={`${APPS[a]}: ${sacheWort(s)}`} onClick={auf(a)}><LinienIcon name={BILD[a]} size={16} />{APPS[a]}</button>)}
      {nein ? <p className="va-nein" role="status">{`${APPS[nein]} ${tt("ließ sich gerade nicht öffnen.")}`}</p> : null}
    </div>
  );
}
