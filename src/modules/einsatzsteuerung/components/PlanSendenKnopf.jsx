// ============================================================
//  24.10.2026 · ORDRE DE PROPRIETAIRE, deuxième forme (capture à l'appui) —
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
import { planAnAlleSenden, planSendenLage, versandUnvollstaendig, waSicht } from "../planSenden.js";
import { useWaOhne } from "../useWaOhne.js"; import { maeClientAn } from "../../bestaetigung/maeClient.js";
import { planSendenHinweisAn, PLAN_HINWEIS_SATZ, planNichtGesendetSignalAn } from "../planSendenHinweis.js";   // P3 P39, P3 P38
import { darfSchreiben } from "../../../lib/roles.js";

//  P3 P38 — L'ANCRE DE LA LIGNE : le nom stable que le signal du haut vise.
const ANKER_ZEILE = "plan.senden-zeile";

//  P3 P38 — LE CALCUL, À UN SEUL ENDROIT. La ligne et le signal du haut
//  doivent dire le MÊME chiffre : ils lisent la même lage, `mae:client`
//  compris (waSicht, ausser). Un second calcul, c'est deux chiffres.
function useSendeLage({ data, week, waState, drole, ausser = null }) {
  const darf = !!drole && darfSchreiben("plan", drole, (data && data.stammdaten && data.stammdaten.schreibrechte) || null);
  //  Tour 9 (D5, sous mae:client) : la liste des orphelines (state:wa_ohne) entre dans la vue ; la ligne se recalcule à sa lecture. AUS : rien de lu, la vue du 38.
  const maeAn = maeClientAn();
  const waOhne = useWaOhne();
  const lage = useMemo(() => planSendenLage({ week, waState: maeAn ? waSicht(waState, waOhne) : waState, stammdaten: data && data.stammdaten, ...(maeAn ? { ausser } : {}) }),
    [week, waState, waOhne, data, ausser, maeAn]);
  return { darf, maeAn, lage };
}

export default function PlanSendenZeile({ data, week, wi, hinweise, drole, toast,
  setMsgs, setWaState, waState, telefon = false, schreibtPlan = false, ausser = null, pruefung = "gelesen" }) {
  // 27.10.2026 R3.3 (Koordinator-Entscheid, kein neues Recht) : role_permissions
  // entscheidet — `schreiben.plan`, dessen Halter gemessen genau master, chefin
  // und einsatzleiter sind (r33-schreiben-plan-halter-pglite). Vorher eine feste Liste.
  // 30.10.2026 · QCM C11 (Inhaber-Entscheid) : « Une seule source pour écrire et envoyer le
  // plan — Oui ; d'ici là un message « droit d'envoi manquant » ». EINE Quelle : dieselbe Frage
  // wie das Schreiben der Einsatztabelle (App.jsx `nurLesen` = !darfSchreiben("plan", …), roles.js
  // SCHREIB_BEREICHE.plan) — role_permissions `schreiben.plan` zuerst, sonst die Surcharge der
  // Stammdaten, sonst der Standard. Vorher fragte die Zeile `hatRecht("schreiben.plan")` ohne
  // Surcharge : wer schreiben durfte, sah die Zeile manchmal ohne ein Wort verschwinden.
  const { darf, maeAn, lage } = useSendeLage({ data, week, waState, drole, ausser });
  //  URGENCE KW44, second temps (ordre de Proprietaire, 24.10 au soir) : la garde
  //  lisait `mitFiche`. Si AUCUN eingeplanter n'avait de fiche, la ligne
  //  entière disparaissait — et avec elle la seule phrase qui dit que ces
  //  hommes ne recevront rien. Elle lit donc `alle` : il y a des eingeplante,
  //  donc il y a quelque chose à dire. Le compteur et l'envoi restent sur
  //  `mitFiche` : rien ne part vers un homme sans dossier.
  //  QCM C11 : « d'ici là un message « droit d'envoi manquant » ». Hat der Host die Zeile
  //  montiert, WEIL das Profil den Plan schreibt (`schreibtPlan`, App.jsx `!nurLesen`), und
  //  sagt die Frage hier trotzdem nein, schweigt die Zeile nicht : sie NENNT das fehlende Recht.
  //  Mit der einen Quelle oben tritt das nicht mehr ein — der Satz bleibt als Sicherung.
  if (!darf && schreibtPlan && week && lage.alle.length) return (
    <DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={null}>
      <div className="geld-banner no-print reihe" data-testid="plan-senden-recht-fehlt">
        <b>📨 {tt("Plan senden")}</b>
        <span className="wchip amber">⚠ {tt("Senderecht fehlt")} — {tt("Plan senden darf, wer die Einsatztabelle schreiben darf.")}</span>
      </div>
    </DispoFalte>);
  if (!darf || !week || !lage.alle.length) return null;
  //  Le compteur dit les DEUX dettes : jamais reçu, et reçu AVANT une
  //  modification (le rappel d'assistance du 24.10). La seconde se montre
  //  en ambre, en toutes lettres — une couleur seule ne se lit pas.
  //  LAUF 4 · tour 4 (P3) — tant que les urlaubFreigaben ne sont pas lues, le
  //  compteur serait gonflé (un Urlaub n'écarte personne) : la ligne dit
  //  « wird geprüft », sans chiffre ni bouton.
  if (pruefung === "laedt") return (
    <DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={null}>
      <div className="geld-banner no-print reihe">
        <b>📨 {tt("Plan senden")}</b>
        <span className="fns" data-testid="plan-senden-pruefung">{tt("wird geprüft")}</span>
      </div>
    </DispoFalte>);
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
  //  LAUF 4 · ma-erreichbarkeit · D1/D2 (06.11.2026) — LE RENVOI DIT À QUI IL VA.
  //  Une fois la semaine envoyée (une personne au moins dans state:wa), le
  //  bouton ne renvoie qu'à ceux qui n'ont rien reçu ou dont une Schicht a
  //  changé depuis : il le dit dans son libellé. Et un envoi dont l'heure n'a
  //  pas été écrite (D2) reste nommé « unvollständig » jusqu'au renvoi réussi.
  const schonGesendet = maeAn && lage.mitFiche.length > lage.offen.length;   // D5 : AUS → le libellé du 38
  //  P3 P39 (sous plan:senden_hinweis, AUS) : la ligne compte les dettes sans jamais dire
  //  la CAUSE — qu'écrire le plan ne prévient personne. La phrase la nomme, à côté du
  //  libellé ; le bouton la porte aussi en `title`, pour qui n'a pas l'écran large.
  const hinweis = planSendenHinweisAn();
  //  P3 P38 (sous plan:nicht_gesendet_signal, AUS) : au téléphone la ligne est
  //  repliée — quand quelqu'un attend, le dépliant s'ouvre SEUL, et la ligne
  //  porte l'ancre que le signal du haut vise. AUS : l'écran du 41, replié.
  const signalAn = planNichtGesendetSignalAn();
  const unvollstaendig = maeAn ? versandUnvollstaendig(week && week.tag) : [];
  return (
    <DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={n || null} offen={signalAn && n > 0}>
      <div className="geld-banner no-print reihe" data-anker={signalAn ? ANKER_ZEILE : undefined}>
        <b>📨 {tt("Plan senden")}</b>
        {hinweis && <span className="plansend-h">{tt(PLAN_HINWEIS_SATZ)}</span>}
        <span className="fns">{n
          ? `${n} / ${lage.mitFiche.length} ${lage.veraltet.length ? tt("haben den aktuellen Plan noch nicht erhalten") : tt("haben den Plan noch nicht erhalten")}`   // revue 11.11 TRANCHÉ : la phrase reste vraie quand le compteur porte aussi les modifications
          : ohneAkte.length ? `${lage.mitFiche.length} / ${lage.mitFiche.length} ${tt("haben den Plan erhalten")}`
            : tt("Alle Eingeplanten haben den Plan erhalten")}</span>
        {pruefung === "fehler" && <span className="wchip red" data-testid="plan-senden-pruefung">⚠ {tt("Prüfung nicht möglich")}</span>}
        {ohneAkte.length > 0 && <span className="wchip amber"
          title={ohneAkte.join(", ")}>⚠ {ohneAkte.length} {tt("eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan")}</span>}
        {lage.veraltet.length > 0 && <span className="wchip amber"
          title={lage.veraltet.join(", ")}>⚠ {lage.veraltet.length} {lage.veraltet.length === 1 ? tt("Änderung noch nicht gesendet") : tt("Änderungen noch nicht gesendet")}</span>}
        {unvollstaendig.length > 0 && <span className="wchip red" data-testid="plan-senden-unvollstaendig"
          title={unvollstaendig.join(", ")}>⚠ {tt("Versand unvollständig")} ({unvollstaendig.length})</span>}
        {n > 0 && <button className="linkbtn" title={hinweis ? tt(PLAN_HINWEIS_SATZ) : undefined} onClick={() => {
          planAnAlleSenden({ week, wi, hinweise, stammdaten: data.stammdaten, wochen: data.weeks,
            eins: lage.einsaetze, setMsgs, setWaState, toast, nurNeue: true, waState,
            freigabenStand: pruefung })   // tour 6 (M1') : le clic suit l'état de lecture de la ligne
            .catch((e) => toast(e && e.message ? e.message : String(e), "err")); }}>
          {schonGesendet ? tt("Nicht gesendete Schichten senden") : tt("Plan an alle senden")} ({n})</button>}
      </div>
    </DispoFalte>);
}

// ------------------------------------------------------------
//  P3 P38 · LE SIGNAL DU HAUT — « 📨 Plan noch nicht gesendet (n) ».
//
//  Le fait était déjà compté, mais seulement DANS la ligne, et la ligne est
//  repliée au téléphone : qui n'ouvre pas le dépliant ne sait pas que
//  personne n'a reçu sa Schicht. Le signal se monte en HAUT du Wochenplan,
//  dit la dette en toutes lettres, et le clic ouvre le dépliant puis amène
//  la ligne à l'écran (ancre `plan.senden-zeile`).
//
//  Il n'ENVOIE rien : le seul geste d'envoi reste le bouton de la ligne.
//  Le chiffre est celui de la ligne (`useSendeLage`, la même lage).
//  Sous `plan:nicht_gesendet_signal`, AUS : rien n'est monté.
//
//  Le montage dans le Wochenplan est dans App.jsx — il part en lignes.
// ------------------------------------------------------------
export function PlanNichtGesendetHinweis({ data, week, waState, drole, ausser = null }) {
  const { darf, lage } = useSendeLage({ data, week, waState, drole, ausser });
  const an = planNichtGesendetSignalAn();
  const n = (lage && lage.zuSenden && lage.zuSenden.length) || 0;
  if (!an || !darf || !week || !n) return null;
  const hin = () => {
    if (typeof document === "undefined") return;
    //  Le dépliant d'abord : au téléphone la ligne est dans un <details>
    //  fermé, et `scrollIntoView` sur un contenu replié ne montre rien.
    const falte = document.querySelector('details[data-falte="plan-senden"]');
    if (falte) falte.open = true;
    const ziel = document.querySelector(`[data-anker="${ANKER_ZEILE}"]`) || falte;
    if (ziel && ziel.scrollIntoView) ziel.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  return (
    <button type="button" className="conf-pill wchip amber no-print" data-anker="plan.nicht-gesendet"
      title={tt("Ohne Senden sieht niemand seine Schicht — zum Knopf „Plan an alle senden“")}
      onClick={hin}>📨 {tt("Plan noch nicht gesendet")} ({n})</button>);
}
