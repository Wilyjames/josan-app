// ============================================================
//  24.10.2026 · ORDRE DE WILFRID — le bouton « 📨 Plan an alle senden »
//  À CÔTÉ DE L'EINSATZPLAN. L'Einsatzleiter modifie son plan (ou vérifie un
//  import Excel) confortablement ; quand il a fini, il clique ICI et chaque
//  Mitarbeiter planifié reçoit la notif et son plan dans l'app, à
//  bestätigen. Le corps de l'envoi vit dans UN SEUL fabricant
//  (../planSenden.js), le même que l'écran KOMMUNIKATION → WhatsApp.
//  Le bouton se tait (null) pour qui n'a pas le droit d'envoyer, sans
//  semaine, ou quand personne n'est planifié : un bouton qui ne peut rien
//  n'a rien à montrer.
//
//  24.10.2026 (SIM5, soir) · SECONDE CAPTURE DE WILFRID — « mettre le bouton
//  là là-bas est tout sauf esthétique et premium, change ça ».
//
//  CE QUI ÉTAIT MESURÉ, et ce n'était pas le point de montage : le bouton est
//  posé au bon endroit depuis le matin (App.jsx l.5566, juste après le
//  <WeekPicker/>, dans le <header className="mainbar">). C'était le GABARIT.
//  `.btn-dark` est LA GRANDE ACTION SOMBRE de la maison (styles.js:111 puis
//  :1243 — fond navy, 11px 16px, rayon 13, var(--fs-md), graisse 800, ombre
//  portée large). C'est le gabarit d'un appel à l'action de PAGE, et ses
//  voisins dans cette barre sont `.wp button` (34×36) et `.mbt` (38×38) : il
//  était hors d'échelle avec chacun d'eux. Et comme il ne portait aucun
//  dimensionnement souple, l'enveloppement de la barre au téléphone
//  (styles.js:1148, :1807) l'envoyait sur sa propre rangée, sous le sélecteur
//  de semaine — la « pilule sombre flottante, détachée de tout ».
//
//  LA CLASSE CHANGE DONC, et c'est assumé : la ligne « aucune classe neuve »
//  de ce matin visait à ne rien inventer, mais `.btn-dark` ne sait exprimer ni
//  les six états, ni un compteur en badge, ni l'échelle d'une commande de
//  barre. `.plansend` vit dans la feuille, à côté des règles de `.wp`, et ne
//  tire que des JETONS — y compris sa teinte (`--st-info`), qui porte sa
//  version sombre.
//
//  LE FOND NE BOUGE PAS : même fabricant, même compteur, même clé i18n, même
//  droit, même silence. Le nombre sort du libellé pour devenir un badge — la
//  clé « Plan an alle senden » est donc INCHANGÉE, et aucune langue n'est à
//  retraduire. `en cours` ne pose aucun mot neuf : il se dit par `aria-busy`
//  et par la feuille, parce qu'un mot neuf coûte cinq langues et que l'état
//  n'en a pas besoin pour se lire.
// ============================================================
import { useMemo, useState, useCallback } from "react";
import { tt } from "../../../i18n.js";
import { planEmpfaenger } from "../../../lib/planNachricht.js";
import { planAnAlleSenden, planSendenEinsaetze } from "../planSenden.js";

export default function PlanSendenKnopf({ data, week, wi, hinweise, drole, toast, setMsgs, setWaState }) {
  const darf = ["master", "chefin", "einsatzleiter"].includes(drole || "");
  const eins = useMemo(() => planSendenEinsaetze(week), [week]);
  const names = useMemo(() => planEmpfaenger(eins), [eins]);
  // L'envoi est un vol : tant qu'il dure, le bouton le DIT et ne repart pas.
  // Le fabricant est le même, appelé une seule fois — c'est le second clic
  // pendant le vol qui n'a plus lieu, et c'est tout ce qui change au fond.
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
  return (
    <button type="button" className="plansend no-print" disabled={laeuft}
      aria-busy={laeuft ? "true" : undefined}
      title={`${names.length} ${tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`}
      onClick={senden}>
      <span aria-hidden className="plansend-i">📨</span>
      <span className="plansend-t">{tt("Plan an alle senden")}</span>
      <span className="plansend-n">{names.length}</span></button>);
}
