// ============================================================
//  MA-1 · 23.12.2026 — « FEIERABEND » SUR HEUTE (décision du Chef, relayée par COORD4, DECISIONS-1223).
//  Avant : après « Vor Ort », il fallait passer par Plan, ouvrir la Schicht et descendre. Le même geste, ici : la même porte que le Plan
//  (planGesten.js#praesenz), les mêmes écritures, aucun droit de plus. Offert seulement une fois « Vor Ort » dit ET la Schicht commencée ;
//  MA-RECETTE D19 (23.12) : « Vor Ort » noté par l'équipe et pas par la personne → le serveur refusait « Feierabend » et Heute n'avait pas
//  le bouton demandé. Maintenant la carte dit l'heure notée par l'équipe, et « Feierabend » la confirme (statusMelden, vorOrtAm) : une seule touche.
//  il reste après l'heure de fin. Banc : src/__tests__/ma1-arbeit-1223/ma1-lot2-1223.test.jsx
// ============================================================
import { useEffect, useState } from "react"; import { maWort } from "../../lib/maWorte1225.js";
import { tt } from "../../i18n.js";
import { useSonstigeAntraege } from "../antraege/hooks.js";
import { StatusHaken, StatusWort } from "../antraege/components/StatusOffen.jsx"; import { useStatusOffen } from "../antraege/statusOffenHook.js";
import { eigeneStatusLesen } from "../antraege/checkinStatus.js";
import { tagesStand, anwesenZeile } from "../maHeute/tagesStand.js";
import { praesenz as praesenzEcht, statusUhr } from "../maDesign2/plan/planGesten.js";

export default function FeierabendHeute({ me, schicht, phase, nurLesen = false, toast = null, anwesen = null, mutiereAnwesen = null, wochen = [], praesenz = praesenzEcht, statusLesen = eigeneStatusLesen }) {
  const sa = useSonstigeAntraege(); const [laeuft, setLaeuft] = useState(false), offen = useStatusOffen(schicht && schicht.ref, "feierabend");
  const checkin = (schicht && (sa.checkins || []).find((c) => c.zuweisungRef === schicht.ref)) || null;
  const anw = schicht && me ? anwesenZeile(anwesen, { id: schicht.id, name: me.name || "", maId: me.id || "" }) : null, stand = tagesStand({ anw, checkin });
  const fragen = !!schicht && phase !== "vor" && !nurLesen && !checkin && !!stand && stand.st === "vorort" ? schicht.ref : ""; const [eigen, setEigen] = useState(null);
  useEffect(() => { if (!fragen) return undefined; let da = true; statusLesen([fragen]).then((m) => { if (da) setEigen({ ref: fragen, vorOrt: !!((m || {})[fragen] || {}).vorOrtAm }); }, () => {}); return () => { da = false; }; }, [fragen, statusLesen]);
  const vomTeam = !!fragen && !!eigen && eigen.ref === fragen && !eigen.vorOrt && !!stand.ts;
  if (!schicht || !me || phase === "vor") return null;
  if (stand && stand.st === "feierabend") return phase === "nach" ? <span className={"mx-btn " + (offen ? "glass" : "here")} data-anker={offen ? "heute.feierabend.offen" : "heute.feierabend.ok"} role="status" style={offen ? { flex: "1 1 100%", marginBottom: "var(--sp-2)" } : undefined}><span><StatusHaken schichtRef={schicht.ref} status="feierabend" ok="✓ " />{tt("Feierabend")} {statusUhr(stand.ts)}<StatusWort schichtRef={schicht.ref} status="feierabend" /></span></span> : null;
  const week = (wochen || []).find((w) => w && w.tag === schicht.weekTag) || null;
  if (nurLesen || !stand || stand.st !== "vorort" || typeof mutiereAnwesen !== "function" || !week) return null;
  const tun = async () => { setLaeuft(true); try { await praesenz({ e: schicht, s: "feierabend", week, me, name: me.name || "", mutiereAnwesen, toast: toast || (() => {}), anw: anw || stand }); } finally { setLaeuft(false); } };
  return <>
    {vomTeam ? <p style={{ flex: "1 1 100%", margin: 0 }} data-anker="heute.feierabend.team">{tt("Dein Team hat dich um")} {statusUhr(stand.ts)} {tt("vor Ort gemeldet. Mit „Feierabend“ bestätigst du das.")}</p> : null}
    <button type="button" className="mx-btn gold" data-anker="heute.feierabend" disabled={laeuft} onClick={tun}>{tt(maWort("Feierabend", "Feierabend melden"))}</button></>;
}
