// ============================================================
//  24.10.2026 · ORDRE DE WILFRID, deuxième forme (capture à l'appui) —
//  LA LIGNE « PLAN SENDEN » DU PLANUNGSASSISTENT, APRÈS ZWILLING.
//
//  « Ce n'est pas là-bas que tu dois mettre ce bouton... ça surcharge et
//  c'est pas beau... Mets ça dans le Planungsassistent... ce paramètre doit
//  venir à la ligne après Zwilling... ça doit être premium. Le chiffre
//  entre parenthèses... si c'est le nombre de personnes qui n'ont pas
//  encore reçu leur plan, c'est très faux. Quand on clique, ça doit
//  envoyer le planning chez tous les mitarbeiter ; si un mitarbeiter a
//  déjà reçu le planning, ça ne doit plus envoyer à ce mitarbeiter-là. »
//
//  DONC : même langage visuel que la ligne Zwilling (étiquette en gras,
//  état discret, action en `linkbtn` — aucune couleur en dur, aucun bouton
//  sombre) ; le CHIFFRE est le nombre d'eingeplante AVEC fiche qui n'ont
//  PAS ENCORE reçu le plan de cette semaine (`planSendenLage`, autorité
//  `state:wa`) ; et le clic n'envoie QU'À EUX (`nurNeue`). Quand tout le
//  monde a reçu, la ligne le dit et l'action se tait.
//  Le corps de l'envoi reste le fabricant unique ../planSenden.js.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { DispoFalte } from "./DispoFalten.jsx";
import { planAnAlleSenden, planSendenLage } from "../planSenden.js";
import { hatRecht } from "../../../lib/rechte.js";

export default function PlanSendenZeile({ data, week, wi, hinweise, drole, toast,
  setMsgs, setWaState, waState, telefon = false }) {
  // 27.10.2026 R3.3 (Koordinator-Entscheid, kein neues Recht) : role_permissions
  // entscheidet — `schreiben.plan`, dessen Halter gemessen genau master, chefin
  // und einsatzleiter sind (r33-schreiben-plan-halter-pglite). Vorher eine feste Liste.
  const darf = !!drole && hatRecht("schreiben.plan", drole);
  const lage = useMemo(() => planSendenLage({ week, waState, stammdaten: data && data.stammdaten }),
    [week, waState, data]);
  //  URGENCE KW44, second temps (ordre de Wilfrid, 24.10 au soir) : la garde
  //  lisait `mitFiche`. Si AUCUN eingeplanter n'avait de fiche, la ligne
  //  entière disparaissait — et avec elle la seule phrase qui dit que ces
  //  hommes ne recevront rien. Elle lit donc `alle` : il y a des eingeplante,
  //  donc il y a quelque chose à dire. Le compteur et l'envoi restent sur
  //  `mitFiche` : rien ne part vers un homme sans dossier.
  if (!darf || !week || !lage.alle.length) return null;
  //  Le compteur dit les DEUX dettes : jamais reçu, et reçu AVANT une
  //  modification (le rappel d'assistance du 24.10). La seconde se montre
  //  en ambre, en toutes lettres — une couleur seule ne se lit pas.
  const n = lage.zuSenden.length;
  //  URGENCE KW44 (relève, 24.10) : LA LIGNE DIT AUSSI CEUX QU'ELLE NE PEUT
  //  PAS SERVIR. `planSendenLage` rend `alle` ET `mitFiche` ; la ligne ne
  //  montrait que `mitFiche`, et quand la dette était soldée elle affirmait
  //  « Alle Eingeplanten haben den Plan erhalten » — alors que les eingeplante
  //  SANS fiche Mitarbeiter (ceux que l'import du classeur laisse sans
  //  dossier) sont bien eingeplant, ne reçoivent rien, et n'étaient comptés
  //  nulle part. Ils se disent maintenant en toutes lettres, dans l'idiome de
  //  la puce `veraltet` juste en dessous, et la phrase absolue est réservée au
  //  cas où il n'en reste aucun.
  const ohneAkte = lage.alle.filter((x) => !lage.mitFiche.includes(x));
  return (
    <DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={n || null}>
      <div className="geld-banner no-print reihe">
        <b>📨 {tt("Plan senden")}</b>
        <span className="fns">{n
          ? `${n} / ${lage.mitFiche.length} ${tt("haben den Plan noch nicht erhalten")}`
          : ohneAkte.length ? `${lage.mitFiche.length} / ${lage.mitFiche.length} ${tt("haben den Plan erhalten")}`
            : tt("Alle Eingeplanten haben den Plan erhalten")}</span>
        {ohneAkte.length > 0 && <span className="wchip amber"
          title={ohneAkte.join(", ")}>⚠ {ohneAkte.length} {tt("eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan")}</span>}
        {lage.veraltet.length > 0 && <span className="wchip amber"
          title={lage.veraltet.join(", ")}>⚠ {lage.veraltet.length} {tt("Änderungen noch nicht gesendet")}</span>}
        {n > 0 && <button className="linkbtn" onClick={() => {
          planAnAlleSenden({ week, wi, hinweise, stammdaten: data.stammdaten, wochen: data.weeks,
            eins: lage.einsaetze, setMsgs, setWaState, toast, nurNeue: true, waState })
            .catch((e) => toast(e && e.message ? e.message : String(e), "err")); }}>
          {tt("Plan an alle senden")} ({n})</button>}
      </div>
    </DispoFalte>);
}
