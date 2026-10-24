// ============================================================
//  24.10.2026 · ORDRE DE WILFRID — le bouton « 📨 Plan an alle senden »
//  À CÔTÉ DE L'EINSATZPLAN. L'Einsatzleiter modifie son plan (ou vérifie un
//  import Excel) confortablement ; quand il a fini, il clique ICI et chaque
//  Mitarbeiter planifié reçoit la notif et son plan dans l'app, à
//  bestätigen. Le corps de l'envoi vit dans UN SEUL fabricant
//  (../planSenden.js), le même que l'écran KOMMUNIKATION → WhatsApp.
//  Le bouton se tait (null) pour qui n'a pas le droit d'envoyer, sans
//  semaine, ou quand personne n'est planifié : un bouton qui ne peut rien
//  n'a rien à montrer. Aucune classe neuve : btn-dark, la feuille connaît.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { planEmpfaenger } from "../../../lib/planNachricht.js";
import { planAnAlleSenden, planSendenEinsaetze } from "../planSenden.js";

export default function PlanSendenKnopf({ data, week, wi, hinweise, drole, toast, setMsgs, setWaState }) {
  const darf = ["master", "chefin", "einsatzleiter"].includes(drole || "");
  const eins = useMemo(() => planSendenEinsaetze(week), [week]);
  const names = useMemo(() => planEmpfaenger(eins), [eins]);
  if (!darf || !week || !names.length) return null;
  return (
    <button type="button" className="btn-dark no-print"
      title={`${names.length} ${tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`}
      onClick={() => { planAnAlleSenden({ week, wi, hinweise, stammdaten: data.stammdaten, wochen: data.weeks,
        eins, setMsgs, setWaState, toast })
        .catch((e) => toast(e && e.message ? e.message : String(e), "err")); }}>
      📨 <span>{tt("Plan an alle senden")} ({names.length})</span></button>);
}
