// ============================================================
//  24.10.2026 · ORDRE DE WILFRID — le bouton « 📨 Plan an alle senden »
//  À CÔTÉ DE L'EINSATZPLAN. L'Einsatzleiter modifie son plan (ou vérifie un
//  import Excel) confortablement ; quand il a fini, il clique ICI et chaque
//  Mitarbeiter planifié reçoit la notif et son plan dans l'app, à
//  bestätigen. Le corps de l'envoi vit dans UN SEUL fabricant
//  (../planSenden.js), le même que l'écran KOMMUNIKATION → WhatsApp.
//  Le bouton se tait (null) pour qui n'a pas le droit d'envoyer, sans
//  semaine, ou quand personne n'est planifié.
//
//  24.10.2026, SECONDE CAPTURE — « mettre le bouton là là-bas est tout sauf
//  esthétique et premium, change ça ».
//
//  LE MONTAGE ÉTAIT DÉJÀ JUSTE (App.jsx l.5566, après <WeekPicker/>, dans
//  <header className="mainbar">) : c'était le GABARIT. `.btn-dark` est LA
//  GRANDE ACTION SOMBRE de la maison (styles.js:111 puis :1243 — navy,
//  11px 16px, rayon 13, var(--fs-md), graisse 800, ombre large), le gabarit
//  d'un appel à l'action de PAGE ; ses voisins de barre sont `.wp button`
//  (34×36) et `.mbt` (38×38). Et sans dimensionnement souple, l'enveloppement
//  de la barre au téléphone (styles.js:1148, :1807) l'envoyait sur sa propre
//  rangée, sous le sélecteur de semaine — la « pilule sombre flottante ».
//  `.plansend` vit donc dans la feuille à côté des règles de `.wp`, et ne tire
//  que des JETONS, y compris sa teinte (`--st-info`), qui porte sa version
//  sombre.
//
//  24.10.2026, TROISIÈME CAPTURE (hotfix de production) — « comment activer
//  la planification sans notif et ensuite envoyer par ce bouton... ça doit
//  être clair pour le einsatzleiter ».
//
//  LA RÉPONSE EST : PLUS RIEN À ACTIVER. La planification est devenue
//  silencieuse d'elle-même (../planStille.js) — les six gestes qui écrivaient
//  le plan ne sonnent plus l'affectation. Ce bouton est le seul geste qui
//  parle aux hommes, et il le DIT sur l'écran :
//   · le badge compte CEUX QUI ATTENDENT ENCORE leur envoi, pas le nombre brut
//     de destinataires — même clé que celle que l'envoi écrit
//     (`wKey(week.tag, nom)`), sans quoi le compteur dirait un nombre que rien
//     ne vérifie ;
//   · la phrase « Planen ist still — senden ist dein Klick » se lit à côté du
//     libellé au bureau, là où l'Einsatzleiter planifie ;
//   · et le titre nomme le compte : « 39 geplant, noch nicht gesendet ».
//
//  LE FOND NE BOUGE PAS : même fabricant, mêmes droits, même silence. La seule
//  différence de comportement est qu'un second clic PENDANT le vol n'a plus
//  lieu — ce que l'état « en cours » exige pour ne pas mentir.
// ============================================================
import { useMemo, useState, useCallback } from "react";
import { tt } from "../../../i18n.js";
import { planAnAlleSenden, planSendenEinsaetze } from "../planSenden.js";
import { planEmpfaenger } from "../../../lib/planNachricht.js";
import { offeneEmpfaenger } from "../planStille.js";

export default function PlanSendenKnopf({ data, week, wi, hinweise, drole, toast,
  setMsgs, setWaState, waState }) {
  const darf = ["master", "chefin", "einsatzleiter"].includes(drole || "");
  const eins = useMemo(() => planSendenEinsaetze(week), [week]);
  //  DEUX COMPTES, ET ILS NE DISENT PAS LA MÊME CHOSE — les confondre serait
  //  mentir à l'Einsatzleiter.
  //   · `names` : qui RECEVRA, car l'envoi parle à tous les planifiés de la
  //     semaine, même à qui a déjà reçu. C'est la CONSÉQUENCE du clic, et
  //     c'est elle que la phrase d'aide annonce.
  //   · `offen` : qui ATTEND ENCORE, car c'est ce que l'homme a besoin de
  //     lire AVANT de cliquer. C'est le badge.
  const names = useMemo(() => planEmpfaenger(eins), [eins]);
  const offen = useMemo(() => (week ? offeneEmpfaenger(eins, waState, week.tag) : []),
    [eins, waState, week]);
  const [laeuft, setLaeuft] = useState(false);
  const senden = useCallback(() => {
    if (laeuft) return;
    setLaeuft(true);
    planAnAlleSenden({ week, wi, hinweise, stammdaten: data.stammdaten, wochen: data.weeks,
      eins, setMsgs, setWaState, toast })
      .catch((e) => toast(e && e.message ? e.message : String(e), "err"))
      .finally(() => setLaeuft(false));
  }, [laeuft, week, wi, hinweise, data, eins, setMsgs, setWaState, toast]);
  if (!darf || !week || !names.length) return null;
  const zahlwort = `${offen.length} ${tt("geplant")}, ${tt("noch nicht gesendet")}`;
  //  La phrase d'aide garde MOT POUR MOT la conséquence que l'écran promettait
  //  déjà, et sur le compte juste : `names`, pas `offen`.
  const folge = `${names.length} ${tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`;
  return (
    <button type="button" className="plansend no-print" disabled={laeuft}
      aria-busy={laeuft ? "true" : undefined}
      title={`${tt("Planen ist still — senden ist dein Klick")} · ${folge}`}
      aria-label={`${tt("Plan an alle senden")} — ${zahlwort} · ${folge}`}
      onClick={senden}>
      <span aria-hidden className="plansend-i">📨</span>
      <span className="plansend-t">{tt("Plan an alle senden")}</span>
      <span className="plansend-h">{tt("Planen ist still — senden ist dein Klick")}</span>
      <span className="plansend-n" title={zahlwort}>{offen.length}</span></button>);
}
