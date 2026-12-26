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
import { useEffect, useMemo, useState } from "react"; import { entferntWiederAn, entferntGlockenLesen } from "../entferntWieder.js";   // CONF2-3 (21.11) : einsatzsteuerung:entfernt_wieder_senden_1121 (AUS : rien n'est lu)
import { tt } from "../../../i18n.js";
import { DispoFalte } from "./DispoFalten.jsx"; import AutopilotPlanKarte from "../../autopilotPlanung/AutopilotPlanKarte.jsx"; import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx"; import { planGesendetMelden } from "../../zwillingZustand/planAenderung.js"; import Mitgezogen from "../../zwillingRegler/q3/Mitgezogen.jsx"; import { sendungMelden } from "../../zwillingRegler/q3/mitgezogenStand.js";   // Z1 5b (13.12) : aperçu d'impact, clé zwilling:modul_band_1213 ; correctif 13.12 : la Planänderung part avec le plan (zwilling:ein_zustand_1213, AUS : rien) · Q3 G5 (13.12) : « Mit dem Plan mitgezogen » après l'envoi (clé zwilling:q3_konzept_1213, AUS : rien)
import BesterPlanVorSenden from "../besterPlan/BesterPlanVorSenden.jsx"; import { besterPlanVorSendenAn } from "../besterPlan/schalter.js"; import { planAnAlleSenden, planSendenLage, versandUnvollstaendig, waSicht, letzterVersand, versandWort } from "../planSenden.js";
import ZusagenNachziehen from "./ZusagenNachziehen.jsx"; import { useWaOhne } from "../useWaOhne.js"; import { maeClientAn } from "../../bestaetigung/maeClient.js"; import { chiffresEinsatzAn, nichtGesendetText, isoWoche } from "../../../lib/hotfixChiffresEinsatz1215.js"; import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";   // hotfix:chiffres_einsatz_1215
import { darfSchreiben } from "../../../lib/roles.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { PlanSendenSipla } from "../../projektierung/components/KastenSipla.jsx"; import { nichtGesendetHinweisAn } from "../nichtGesendetSchalter.js"; import { sendenHinweisAn } from "../sendenHinweisSchalter.js"; import PlanUnterkunftHinweis from "./PlanUnterkunftHinweis.jsx";   /* MANQUE n°312 (14.12) : concept:plan_unterkunft_1214 (AUS : rien) */   /* T44 P39 (verdict M6 cfhu) : la phrase d'aide, ÉTEINTE */

// ============================================================
//  M1.ba-02 · F-BA02-03 (12.11.2026, faute terrain de ba-04 routée par M1) —
//  AU TÉLÉPHONE, LE PLAN NON ENVOYÉ SE VOIT.
//  La ligne vit dans un dépliant après la grille (Wortlaut 474). Au
//  téléphone, elle était FERMÉE même quand des hommes attendaient leur plan.
//  Or sans cet envoi, personne ne voit sa Schicht (planKopie). Donc :
//  (1) s'il reste quelqu'un à servir, le dépliant s'ouvre de lui-même
//      (comme le Zwilling allumé) ;
//  (2) `PlanNichtGesendetHinweis`, posé en haut du Wochenplan, dit
//      « Plan noch nicht gesendet (n) » et mène au bouton : il ouvre le
//      dépliant et l'amène à l'écran.
//  Même garde, même compte (`planSendenLage`) que la ligne : les deux ne
//  peuvent pas se contredire.
// ============================================================
const ANKER_ZEILE = "plan.senden-zeile";

function useSendeLage({ data, week, waState, drole, ausser = null }) {
  const darf = !!drole && darfSchreiben("plan", drole, (data && data.stammdaten && data.stammdaten.schreibrechte) || null);
  //  Tour 9 (D5, sous mae:client) : la liste des orphelines (state:wa_ohne) entre dans la vue ; la ligne se recalcule à sa lecture. AUS : rien de lu, la vue du 38.
  const maeAn = maeClientAn();
  const waOhne = useWaOhne(); const entfAn = entferntWiederAn(); const [entfernt, setEntfernt] = useState(null); useEffect(() => { if (!entfAn) { setEntfernt(null); return undefined; } let lebt = true; entferntGlockenLesen().then((l) => { if (lebt) setEntfernt(l); }); return () => { lebt = false; }; }, [entfAn, week, waState]);   // CONF2-3 : les cloches « Aus Schicht entfernt », relues quand la semaine ou les envois changent
  const lage = useMemo(() => planSendenLage({ week, waState: maeAn ? waSicht(waState, waOhne) : waState, stammdaten: data && data.stammdaten, ...(maeAn ? { ausser } : {}), ...(entfernt ? { entfernt } : {}) }),
    [week, waState, waOhne, data, ausser, maeAn, entfernt]);
  return { darf, lage, maeAn };
}

/** Le signal du haut : rien quand personne n'attend, ou pour qui n'envoie pas. */
export function PlanNichtGesendetHinweis({ data, week, waState, drole, ausser = null }) {
  const { darf, lage } = useSendeLage({ data, week, waState, drole, ausser });
  const n = (lage && lage.zuSenden && lage.zuSenden.length) || 0;
  //  T44 · P38 : signal NEUF, donc ÉTEINT — sans la clé `plan:nicht_gesendet_hinweis`, l'écran est celui d'aujourd'hui.
  if (!nichtGesendetHinweisAn() || !darf || !week || !n) return null;
  const hin = () => {
    if (typeof document === "undefined") return;
    const falte = document.querySelector('details[data-falte="plan-senden"]');
    if (falte) falte.open = true;
    const ziel = document.querySelector(`[data-anker="${ANKER_ZEILE}"]`) || falte;
    if (ziel && ziel.scrollIntoView) ziel.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  return (
    <button type="button" className="conf-pill wchip amber no-print" data-anker="plan.nicht-gesendet"
      title={tt("Ohne Senden sieht niemand seine Schicht — zum Knopf „Plan an alle senden“")}
      onClick={hin}>📨 {chiffresEinsatzAn() ? tt(nichtGesendetText(lage, (isoWoche(montagVon(week)) || {}).kw)) : <>{tt("Plan noch nicht gesendet")} ({n})</>}</button>);   // hotfix:chiffres_einsatz_1215 : la semaine, l'unité, et « geändert » distingué de « nie gesendet » (AUS : la pastille d'aujourd'hui)
}

export default function PlanSendenZeile({ data, week, wi, hinweise, drole, toast,
  setMsgs, setWaState, waState, telefon = false, schreibtPlan = false, ausser = null, pruefung = "gelesen" }) { const aktenFehlen = !!useLeseFehler("app:stammdaten") && !((data && data.stammdaten && data.stammdaten.mitarbeiter) || []).length;   // C4 23.12 : ohne gelesene Akten ist « 0 / 0 haben den Plan erhalten » keine Aussage
  // 27.10.2026 R3.3 (Koordinator-Entscheid, kein neues Recht) : role_permissions
  // entscheidet — `schreiben.plan`, dessen Halter gemessen genau master, chefin
  // und einsatzleiter sind (r33-schreiben-plan-halter-pglite). Vorher eine feste Liste.
  // 30.10.2026 · QCM C11 (Inhaber-Entscheid) : « Une seule source pour écrire et envoyer le
  // plan — Oui ; d'ici là un message « droit d'envoi manquant » ». EINE Quelle : dieselbe Frage
  // wie das Schreiben der Einsatztabelle (App.jsx `nurLesen` = !darfSchreiben("plan", …), roles.js
  // SCHREIB_BEREICHE.plan) — role_permissions `schreiben.plan` zuerst, sonst die Surcharge der
  // Stammdaten, sonst der Standard. Vorher fragte die Zeile `hatRecht("schreiben.plan")` ohne
  // Surcharge : wer schreiben durfte, sah die Zeile manchmal ohne ein Wort verschwinden.
  const { darf, lage, maeAn } = useSendeLage({ data, week, waState, drole, ausser });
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
  const nachziehen = darf && week && !aktenFehlen ? <ZusagenNachziehen week={week} wi={wi} mitarbeiter={data && data.stammdaten && data.stammdaten.mitarbeiter} waState={waState} mitSenden={lage.zuSenden.length > 0} toast={toast} /> : null;   // JUMEAU-2 26.12. (planung:zusage_folgt_1226, AUS : nichts) : auch wenn niemand mehr im Plan steht
  if (!darf || !week || !lage.alle.length) return nachziehen;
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
  const n = lage.zuSenden.length; const letzter = letzterVersand(week, waState);   // HF10 (17.11) : la ligne dit quand le dernier envoi est parti
  //  URGENCE KW44 (relève, 24.10) : LA LIGNE DIT AUSSI CEUX QU'ELLE NE PEUT
  //  PAS SERVIR. `planSendenLage` rend `alle` ET `mitFiche` ; la ligne ne
  //  montrait que `mitFiche`, et quand la dette était soldée elle affirmait
  //  « Alle Eingeplanten haben den Plan erhalten » (24.12 : « An alle Eingeplanten gesendet », la base ne sait que l'envoi) — alors que les eingeplante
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
  const unvollstaendig = maeAn ? versandUnvollstaendig(week && week.tag) : [];
  const senden = () => {   // l'envoi de la ligne ; « So senden » de la proposition du dessus (planung:bester_plan_vor_senden_1224) appelle le même
    planAnAlleSenden({ week, wi, hinweise, stammdaten: data.stammdaten, wochen: data.weeks,
      eins: lage.einsaetze, setMsgs, setWaState, toast, nurNeue: true, waState,
      freigabenStand: pruefung })   // tour 6 (M1') : le clic suit l'état de lecture de la ligne
      .then((ok) => { if (ok === true) sendungMelden(week, lage.einsaetze); return ok; }).then((ok) => { if (ok === true) planGesendetMelden(week, lage.zuSenden); return ok; }).catch((e) => toast(e && e.message ? e.message : String(e), "err")); };
  return (
    <>{nachziehen}{besterPlanVorSendenAn() && <BesterPlanVorSenden week={week} darf={darf} toast={toast} onSoSenden={n > 0 && !aktenFehlen ? senden : null} lage={lage} />}{/* au-dessus de la ligne et HORS du dépliant du téléphone (ordre COORD 24.12.) ; clé éteinte : rien */}<DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={n || null} offen={nichtGesendetHinweisAn() && n > 0}>
      <div className="geld-banner no-print reihe" data-anker={ANKER_ZEILE}>
        <b>📨 {tt("Plan senden")}</b>
        <span className="fns">{aktenFehlen ? tt("Die Mitarbeiter sind gerade nicht geladen. Wer den Plan hat, steht hier noch nicht.") : n
          ? `${n} / ${lage.mitFiche.length} ${lage.veraltet.length ? tt("haben den aktuellen Plan noch nicht erhalten") : tt("haben den Plan noch nicht erhalten")}`   // revue 11.11 TRANCHÉ : la phrase reste vraie quand le compteur porte aussi les modifications
          : ohneAkte.length ? `${tt("An")} ${lage.mitFiche.length} / ${lage.mitFiche.length} ${tt("gesendet")}`
            : tt("An alle Eingeplanten gesendet")}</span>{letzter && <span className="fns" data-testid="plan-senden-letzter">{tt("Zuletzt gesendet")}: {versandWort(letzter)}</span>}
        {pruefung === "fehler" && <span className="wchip red" data-testid="plan-senden-pruefung">⚠ {tt("Prüfung nicht möglich")}</span>}
        {!aktenFehlen && ohneAkte.length > 0 && <span className="wchip amber"
          title={ohneAkte.join(", ")}>⚠ {ohneAkte.length} {tt("eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan")}</span>}
        {lage.veraltet.length > 0 && <span className="wchip amber"
          title={lage.veraltet.join(", ")}>⚠ {lage.veraltet.length} {lage.veraltet.length === 1 ? tt("Änderung noch nicht gesendet") : tt("Änderungen noch nicht gesendet")}</span>}
        {unvollstaendig.length > 0 && <span className="wchip red" data-testid="plan-senden-unvollstaendig"
          title={unvollstaendig.join(", ")}>⚠ {tt("Versand unvollständig")} ({unvollstaendig.length})</span>}<PlanSendenSipla weekTag={week.tag} drole={drole} /><PlanUnterkunftHinweis data={data} week={week} />
        {n > 0 && <button className="linkbtn" {...(sendenHinweisAn() ? { title: tt("Planen ist still — senden ist dein Klick") } : {})} onClick={() => { senden(); }}>
          {schonGesendet ? tt("Nicht gesendete Schichten senden") : tt("Plan an alle senden")} ({n}){sendenHinweisAn() && <> <span className="plansend-h">{tt("Planen ist still — senden ist dein Klick")}</span></>}</button>}
      </div>{n > 0 && <ImpaktVorschau geste="plan_senden" lage={lage} />}<Mitgezogen weekTag={week.tag} /><AutopilotPlanKarte />{/* AUTO-PLAN (14.12) : « Heute automatisch erledigt » — autopilot:plan_1214 + zwilling:autopilot_1214 (AUS : rien rendu, rien lu) */}{/* Z1 5b (13.12) : aperçu d'impact avant l'envoi — clé zwilling:modul_band_1213 (AUS : rien) */}
    </DispoFalte></>);
}
