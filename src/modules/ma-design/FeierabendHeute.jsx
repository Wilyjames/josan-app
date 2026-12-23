// ============================================================
//  MA-1 · 23.12.2026 — « FEIERABEND » SUR HEUTE (décision du Chef, relayée par COORD4, DECISIONS-1223).
//  Avant : après « Vor Ort », il fallait passer par Plan, ouvrir la Schicht et descendre. Le même geste, ici : la même porte que le Plan
//  (planGesten.js#praesenz), les mêmes écritures, aucun droit de plus. Offert seulement une fois « Vor Ort » dit ET la Schicht commencée ;
//  il reste après l'heure de fin. Banc : src/__tests__/ma1-arbeit-1223/ma1-lot2-1223.test.jsx
// ============================================================
import { useState } from "react";
import { tt } from "../../i18n.js";
import { useSonstigeAntraege } from "../antraege/hooks.js";
import { tagesStand, anwesenZeile } from "../maHeute/tagesStand.js";
import { praesenz as praesenzEcht, statusUhr } from "../maDesign2/plan/planGesten.js";

export default function FeierabendHeute({ me, schicht, phase, nurLesen = false, toast = null, anwesen = null, mutiereAnwesen = null, wochen = [], praesenz = praesenzEcht }) {
  const sa = useSonstigeAntraege(); const [laeuft, setLaeuft] = useState(false);
  if (!schicht || !me || phase === "vor") return null;
  const checkin = (sa.checkins || []).find((c) => c.zuweisungRef === schicht.ref) || null;
  const anw = anwesenZeile(anwesen, { id: schicht.id, name: me.name || "", maId: me.id || "" }), stand = tagesStand({ anw, checkin });
  if (stand && stand.st === "feierabend") return phase === "nach" ? <span className="mx-btn here" data-anker="heute.feierabend.ok" role="status">✓ {tt("Feierabend")} {statusUhr(stand.ts)}</span> : null;
  const week = (wochen || []).find((w) => w && w.tag === schicht.weekTag) || null;
  if (nurLesen || !stand || stand.st !== "vorort" || typeof mutiereAnwesen !== "function" || !week) return null;
  const tun = async () => { setLaeuft(true); try { await praesenz({ e: schicht, s: "feierabend", week, me, name: me.name || "", mutiereAnwesen, toast: toast || (() => {}), anw: anw || stand }); } finally { setLaeuft(false); } };
  return <button type="button" className="mx-btn gold" style={{ flex: "1 1 100%" }} data-anker="heute.feierabend" disabled={laeuft} onClick={tun}>{tt("Feierabend")}</button>;
}
