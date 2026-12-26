// ============================================================
//  C2-CSS-RESSOURCEN P6b (22.12.2026, compte 2 ; choix (a) de COORD2 07:01Z) — LISTE FERMÉE des compléments de
//  css:v2_reiter_ohne_emoji_1222 dans les hôtes épinglés par d'autres lots (legacy/App.jsx, KraftstoffLeitstand.jsx,
//  UnterkunftBereich.jsx, KraftstoffBereich.jsx). Un complément = l'emoji d'un onglet .seg2 écrit `{reiterEmoji("📥 ")}` au lieu
//  de `📥 `, plus UNE ligne d'import complétée (` import { reiterEmoji } from "…/ohneEmoji1222.js";` en fin de ligne).
//  Les gardes des autres lots comparent `ohneReiterEmoji(aujourd'hui)` à leur base : seuls CES compléments, dans CET ordre et
//  en CE nombre, sont retirés ; tout autre écart reste ROUGE. Un appel en plus, en moins, déplacé ou un emoji changé → l'aide
//  lève (« complément inconnu ») : la garde tombe. Rien n'est lu en base ; aucune paie.
// ============================================================
import { ohneDatumBand } from "../datum-sichtbar-1225/_komplemente.js";   // 25.12
import { ohneAbsageApp } from "../alarm-wahr-personen-1224/_absageApp.js";
import { MA_TELEFON_APP } from "../ma-telefon-1223/_komplementeApp.js"; import { LESEJOURNAL_APP, ohneLesejournal } from "../c2-konzept-rechte-1222/_komplementeLesejournal.js";
import { ohneLohnBand } from "../zwilling-lohn-1223/_komplemente.js"; import { ohneVerbunden } from "../smart-verbunden-1223/_komplementeVerbunden.js";
const IMP = (rel) => ` import { reiterEmoji } from "${rel}/ohneEmoji1222.js";`;
export const REITER_HOTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze({ imp: IMP("../lib"), reiter: Object.freeze(["📍 ", "📷 ", "📉 ", "⚖️ ", "📄 ", "🏗 ", "🏢 "]) }),
  "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": Object.freeze({ imp: IMP("../../../lib"),
    reiter: Object.freeze(["📥 ", "⇄ ", "⛽ ", "🧾 ", "🛠 ", "↩ ", "📤 ", "📈 ", "🧭 ", "⚙ "]) }),
  "src/modules/unterkunft/components/UnterkunftBereich.jsx": Object.freeze({ imp: IMP("../../../lib"),
    reiter: Object.freeze(["🧭 ", "📊 ", "🏠 ", "🏗 ", "📄 ", "📅 ", "📍 ", "🛏 ", "📥 "]) }),
  "src/modules/kraftstoff/components/KraftstoffBereich.jsx": Object.freeze({ imp: IMP("../../../lib"), reiter: Object.freeze(["⛽ "]) }),
});
// ============================================================
//  HOTFIX h93c (22.12.2026, compte 2 ; AU-8.2 « Ersatz vorbereiten » ne défait plus ce qu'un collègue vient de changer, commit
//  95c68090306) — 2e LISTE FERMÉE : les SIX compléments de src/legacy/App.jsx, mot pour mot [après, avant]. Six lignes EXISTANTES
//  complétées (96, 377, 2411, 3062, 6936, 12232 : deux imports, `wocheNachziehen`, ses deux passages de props, `onNachziehen` de
//  l'Ersatzkette), aucune ajoutée ; ni motif, ni plage. `ohneReiterEmoji` les défait AVANT les onglets : les six présents, chacun
//  UNE fois → retirés ; aucun (le fichier d'avant le hotfix) → inchangé ; tout autre compte (cinq sur six, un doublon, un
//  complément réécrit) → l'aide lève. Une 7e ligne changée reste dans le texte rendu : la garde qui compare tombe.
//  Banc : komplemente-1222.test.js ④. Rien n'est lu en base ; aucune paie.
// ============================================================
export const AU82_HOTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    Object.freeze(["umbasierteKonflikteVerwerfen, wocheNachgezogen } from \"../lib/planAntwortUebernehmen.js\";",
      "umbasierteKonflikteVerwerfen } from \"../lib/planAntwortUebernehmen.js\";"]),
    Object.freeze(["planungBackendBereit, wochenLesen, planBasis } from \"../data/repositories/planung.js\";",
      "planungBackendBereit, wochenLesen } from \"../data/repositories/planung.js\";"]),
    Object.freeze(["return{...d,weeks};});},[toast]);const wocheNachziehen=useCallback((tag,gesendet,antwort)=>setData(d=>wocheNachgezogen(d,tag,gesendet,planBasis(tag)||antwort,saveT.current)),[]);   /* AU-8.2 (22.12) : une porte hors de la file (Ersatzkette) a écrit la semaine ; ce qu un collègue y avait déjà changé vient à l écran, sinon l enregistrement suivant le défaisait. Pas un geste : ni bandeau, ni jugement du contrat */",
      "return{...d,weeks};});},[toast]);"]),
    Object.freeze(["planKonflikte,setPlanKonflikte,wocheNachziehen,",
      "planKonflikte,setPlanKonflikte,"]),
    Object.freeze(["planKonflikte,setPlanKonflikte,wocheNachziehen=null,oeffneZiel=null,",
      "planKonflikte,setPlanKonflikte,oeffneZiel=null,"]),
    Object.freeze(["z.uebernehmen(w);})} onNachziehen={(gesendet,wo)=>{if(wocheNachziehen)wocheNachziehen(weekTag,gesendet,wo);}}/* M3 audit-fix 08.12 (6)",
      "z.uebernehmen(w);})}/* M3 audit-fix 08.12 (6)"]),
  ]),
});
const norm = (p) => String(p || "").replace(/\\/g, "/");
// ------------------------------------------------------------
//  PLAN 22.12 (C2-UEBERNEHMEN, planspiel:plan_konzept_1222) — les DEUX compléments de « Übernehmen » dans legacy/App.jsx,
//  mot pour mot : l'import, et l'appel qui prête au Planspiel les gestes déjà donnés à l'écran (AUS : l'appel rend null et ne
//  garde rien, <MeinZwilling/> se rend comme hier). 25.12 (JUMEAU-2, zwilling:team_1225, AUS) : le même appel prête aussi à Team ses props (team:{…}). Les deux ou aucun ; un mot changé reste dans le texte → la garde tombe.
// ------------------------------------------------------------
export const HAND_APP = Object.freeze({
  imp: " import { handFensterMelden } from \"../modules/planspiel1215/host/plan1222/hand/fenster.js\";   /* PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : ne garde rien) : « Übernehmen » appelle les gestes de l'app */",
  auf: "<>{handFensterMelden({weeks:data.weeks,week,stammdaten:data.stammdaten,updateWeek:props.updateWeek,wocheFertig:props.wocheFertig,setMsgs:props.setMsgs,setWaState:props.setWaState,waState:props.waState,hinweise:props.hinweise,lnState:props.lnState,antraege:props.antraege,toast:props.toast,darf:planTuerDarf,ziel:oeffneZiel,team:{account:props.account,drole,toast:props.toast,showroom:props.showroom,dispoProfiles:props.dispoProfiles,setDispoProfiles:props.setDispoProfiles,dispoMsgs:props.dispoMsgs,onListe:props.dispoMsgsAnzeigen,go,data,glockeWer,antraege:props.antraege,week,ziel:oeffneZiel,postIch:dispoIch(props.account?.email,props.dispoProfiles),msgs:Array.isArray(props.msgs)?props.msgs:null,setMsgs:props.setMsgs||null,themen:topics,ansichten:allow,lnState:props.lnState}})}", zu: "</>",
});
/** Les mêmes, au format [neu, alt] : pour une ligne de diff. */
const HAND = Object.freeze([[HAND_APP.imp, ""], [`${HAND_APP.auf}<MeinZwilling/>${HAND_APP.zu}`, "<MeinZwilling/>"]]);
/** Le texte sans les deux compléments de « Übernehmen » ; un seul des deux, ou répété → lève. */
export function ohneHand(text, pfad) {
  const t = String(text);
  if (!norm(pfad).endsWith("src/legacy/App.jsx")) return t;
  const a = t.split(HAND_APP.imp).length - 1, b = t.split(`${HAND_APP.auf}<MeinZwilling/>${HAND_APP.zu}`).length - 1;
  if (a === 0 && b === 0) return t;
  if (a !== 1 || b !== 1) throw new Error(`${pfad} : complément inconnu de planspiel:plan_konzept_1222 (import ×${a}, appel ×${b})`);
  return t.replace(HAND_APP.imp, "").replace(`${HAND_APP.auf}<MeinZwilling/>${HAND_APP.zu}`, "<MeinZwilling/>");
}
// ------------------------------------------------------------
//  PLAN 22.12 (T11, planspiel:plan_konzept_1222 ; AUS : planLinkAn rend faux, la bande d'hier) — les TROIS compléments de « Im Planspiel
//  zeigen » dans etape5/ZwillingModulBand.jsx, mot pour mot : l'import, l'ancienne fonction renommée, l'enveloppe en fin de fichier.
//  Les trois ou aucun ; un mot changé reste dans le texte → la garde tombe.
// ------------------------------------------------------------
export const BAND_PLAN = Object.freeze([
  ["import { planLinkAn } from \"../../planspiel1215/host/plan1222/profile/planZiel.js\"; import PlanLink from \"../../planspiel1215/host/plan1222/profile/PlanLink.jsx\"; import { MODUL_KARTE } from \"./modulKarte.js\";   // PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : la bande seule)\n", ""],
  ["\nfunction Band({ view = ", "\nexport default function ZwillingModulBand({ view = "],
  ["\n/** La bande, puis « Im Planspiel zeigen » (PLAN 22.12, T11) : chaque écran connaît son lieu dans la ville. Clé AUS : la bande d'hier. */\nexport default function ZwillingModulBand(p = {}) {\n  const link = !!MODUL_KARTE[p.view] && p.view !== \"mein_zwilling\" && (p.an === undefined ? modulBandAn() : !!p.an) && planLinkAn(p.drole);\n  const band = <Band {...p} />;\n  return link ? <>{band}<PlanLink view={p.view} /></> : band;\n}\n", ""],
].map((p) => Object.freeze(p)));
export function ohneBandPlan(text, pfad) {
  if (!norm(pfad).endsWith("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx")) return String(text);
  const t = ohneLohnBand(ohneDatumBand(text));   // Z1 (23.12, zwilling:nach_planspiel_1223, AUS)
  const n = BAND_PLAN.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de planspiel:plan_konzept_1222 (${n.join(", ")})`);
  return BAND_PLAN.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
}
// ------------------------------------------------------------
//  Z4 · 23.12.2026 (calcul au démarrage de l'app ; perf:app_start_spaeter_1223, AUS) — les DOUZE compléments de legacy/App.jsx, mot
//  pour mot [après, avant] : deux imports en fin de ligne, `useMemo` → `useSpaeter` (AUS : `useMemo`) pour quatre sources du menu, la
//  semaine sans heure réelle « ok » passée sans être dépliée. Aucune ligne ajoutée. Les douze, chacun UNE fois, ou aucun ; sinon lève.
//  Même résultat avant / après : src/lib/start1223/__tests__/.
// ------------------------------------------------------------
export const START_APP = Object.freeze([
  [
    "import { istOkInWoche } from \"../lib/start1223/istWoche.js\";import { useSpaeter } from \"../lib/start1223/spaeter.js\";",
    ""
  ],
  [
    "const lohnAbrechnungUngesehen=useSpaeter(function*(){",
    "const lohnAbrechnungUngesehen=useMemo(()=>{"
  ],
  [
    "if(!w)return null;yield;",
    "if(!w)return null;"
  ],
  [
    "[zeitbefunde,data&&data.weeks,anwesen,ist,durchfuehrung,antraege,conf2],{leer:null,bereit:!!(zeitbefunde&&ist&&data&&data.weeks)}",
    "[zeitbefunde,data&&data.weeks,anwesen,ist,durchfuehrung,antraege,conf2]"
  ],
  [
    "const lohnIstAbweichung=useSpaeter(function*(){",
    "const lohnIstAbweichung=useMemo(()=>{"
  ],
  [
    "for(const w of wochen){yield;",
    "for(const w of wochen){"
  ],
  [
    "if(!w||!istOkInWoche(ist,w)||!weekEinsaetze(w)",
    "if(!w||!weekEinsaetze(w)"
  ],
  [
    "[zeitbefunde,data&&data.weeks,data&&data.stammdaten,anwesen,ist,durchfuehrung,antraege,conf2],{leer:null,bereit:!!(zeitbefunde&&ist&&data&&data.weeks)}",
    "[zeitbefunde,data&&data.weeks,data&&data.stammdaten,anwesen,ist,durchfuehrung,antraege,conf2]"
  ],
  [
    "const radarMenue=useSpaeter(",
    "const radarMenue=useMemo("
  ],
  [
    "data.weeks,props.qualis],{wer:drole});",
    "data.weeks,props.qualis]);"
  ],
  [
    "const pflichtMenue=useSpaeter(",
    "const pflichtMenue=useMemo("
  ],
  [
    "[drole,vwSchale,data.stammdaten,data.weeks],{wer:drole});",
    "[drole,vwSchale,data.stammdaten,data.weeks]);"
  ]
].map((p) => Object.freeze(p)));
// Z5 · 23.12.2026 (fix:vorwarnung_eine_zeile_1223, AUS : la version vaut 0, rien ne se recalcule) — TROIS compléments de App.jsx, en
// fin de ligne : le menu se recompte quand l'état écrit au serveur arrive. Les trois, chacun UNE fois, ou aucun ; sinon lève.
export const MENUE_ZEILE_APP = Object.freeze([
  ["import { zustandVersionMenue } from \"../modules/zwillingZustand/zustand.js\";", ""],
  ["[drole,menueWelt,dokBadgeQ.data,zustandVersionMenue()]", "[drole,menueWelt,dokBadgeQ.data]"],
  ["[drole,menueWelt,zustandVersionMenue()]", "[drole,menueWelt]"],
].map((p) => Object.freeze(p)));
const ohneMenueZeile = (t, pfad) => {
  const n = MENUE_ZEILE_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de fix:vorwarnung_eine_zeile_1223 (${n.join(", ")})`);
  return MENUE_ZEILE_APP.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
};
/** Z2 (24.12.2026) — die Lage liest zu jeder offenen Kette auch, worauf sie wartet (lib/ketten/bedingungenLesen1224.js) : ein Wort in einer Zeile, einmal oder gar nicht. */
export const KETTEN_APP = Object.freeze([Object.freeze(["kettenRepository.listeMitBedingungen()});", "kettenRepository.liste()});"]),
  // 24.12., Punkt 15 : « ⛔ 111 Schichten unvollständig » sagt jetzt, was fehlt (vier vorhandene Zeilen, keine neue)
  Object.freeze([" import { lueckenJeWort, lueckenSatz } from \"../modules/einsatzsteuerung/karteGruende1223.js\";", ""]),
  Object.freeze([",wasFehlt=unvollstaendig?lueckenJeWort(week,span):[];", ";"]),
  Object.freeze(["title={(nurLuecken?tt(\"Alle Schichten zeigen\"):tt(\"Nur unvollständige Schichten zeigen\"))+\" — \"+lueckenSatz(wasFehlt,tt)}", "title={nurLuecken?tt(\"Alle Schichten zeigen\"):tt(\"Nur unvollständige Schichten zeigen\")}"]),
  Object.freeze([": {lueckenSatz(wasFehlt,tt,2)}</button>", "</button>"]),
  // JUMEAU-2 (24.12, 4095164429) : « Öffnen » de « Rechnung fehlt » ouvre la semaine de la carte
  Object.freeze(["if(v===\"plan\"&&ziel&&ziel.regel===\"rechnung_fehlt\"&&/^\\d{4}-\\d{2}-\\d{2}$/.test(ziel.tag||\"\")){const zi=weekIndexForDate(data,new Date(ziel.tag+\"T12:00:00\"));if(zi>=0)setWi(zi);}/* JUMEAU-2 24.12 : « Öffnen » de « Rechnung fehlt » ouvre la semaine de la carte, pas la semaine en cours */", ""]),
  // JUMEAU-2 (26.12, plan:verfuegbarkeit_woche_1226) : à la main la disponibilité ne bloque plus, elle est dite
  Object.freeze([" , SPERRE, vonHand } from \"../modules/einsatzsteuerung/logic.js\"", " , SPERRE } from \"../modules/einsatzsteuerung/logic.js\""]),
  Object.freeze(["=>vonHand(tuer(ma,dayDate(week.monday,d),funktion,name,zweitfunktion,nachtEnde(bi,d))),", "=>tuer(ma,dayDate(week.monday,d),funktion,name,zweitfunktion,nachtEnde(bi,d)),"]),
  Object.freeze(["let daHinweis=null;", ""]),
  Object.freeze(["tuer:(ma,funktion,name,zweitfunktion)=>{const u=vonHand(tuer(ma,dayDate(week.monday,d),funktion,name,zweitfunktion,nachtEnde(bi,d)));if(u&&u.hinweis)daHinweis=`${clean(name)}: ${u.hinweis}`;return u;},   /* plan:verfuegbarkeit_woche_1226 : à la main rien n est bloqué, on le dit */", "tuer:(ma,funktion,name,zweitfunktion)=>tuer(ma,dayDate(week.monday,d),funktion,name,zweitfunktion,nachtEnde(bi,d)),"]),
  Object.freeze(["if(daHinweis)toast(daHinweis,\"info\");", ""]),
  Object.freeze(["sperreVon={(pd,dd)=>{const u=nurSicher(vonHand(tuer(", "sperreVon={(pd,dd)=>{const u=nurSicher(tuer("]),
  Object.freeze(["clean(pd.zweitfunktion))));return u.erlaubt?null:", "clean(pd.zweitfunktion)));return u.erlaubt?null:"])]);
const ohneKetten = (t, pfad) => {
  if (!norm(pfad).endsWith("src/legacy/App.jsx")) return String(t);
  if (KETTEN_APP.some(([neu]) => String(t).split(neu).length > 2)) throw new Error(`${pfad} : complément inconnu de fehlalarme-1224`);
  return KETTEN_APP.reduce((x, [neu, alt]) => x.replace(neu, () => alt), String(t));
};
// M2 · 23.12.2026 (C4-ABNAHME-3) — DEUX compléments de App.jsx : le radar « nicht planbar » se recompte quand la réponse médicale du
// serveur arrive (avant, il gardait « tout le monde »). Les deux, chacun UNE fois, ou aucun ; sinon lève.
export const MEDIZIN_APP = Object.freeze([
  [" import { medizinStand, nurSicher } from \"../modules/verwaltung/medizinUrteil.js\";", ""],
  ["data.weeks,props.qualis,medizinStand()],{wer:drole});", "data.weeks,props.qualis],{wer:drole});"],
  // 24.12.2026 (COORD4) : « pas de réponse » n'est pas un conflit du Wochenplan
  ["},[openBi,week,planKontext,medizinStand()]);", "},[openBi,week,planKontext]);"],
  ["nichtPlanbar:(()=>{const u=nurSicher(tuer(", "nichtPlanbar:(()=>{const u=tuer("],
  ["clean(pd.gemeldet),clean(pd.zweitfunktion),nachtEnde(bi,d)));", "clean(pd.gemeldet),clean(pd.zweitfunktion),nachtEnde(bi,d));"],
  ["sperreVon={(pd,dd)=>{const u=nurSicher(tuer(", "sperreVon={(pd,dd)=>{const u=tuer("],
  ["clean(pd.zweitfunktion)));return u.erlaubt?null:", "clean(pd.zweitfunktion));return u.erlaubt?null:"],
].map((p) => Object.freeze(p)));
const ohneMedizin = (roh, pfad) => {
  const t = ohneKetten(roh, pfad);
  const n = MEDIZIN_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de M2 (${n.join(", ")})`);
  return MEDIZIN_APP.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
};
/** Z0 (24.12.2026, COORD4) — une somme pas finie n'est jamais montrée comme un vrai nombre (zwillingNeu/kern/zahlFertig.js) : le menu et le bouton J. Tout ou rien. */
export const ZAHL_APP = Object.freeze([
  [" import { ganzOderLetzte, knopfGanz, useZaehlen } from \"../modules/zwillingNeu/kern/zahlFertig.js\";", ""],
  ["const zaehltNoch=useZaehlen(drole),menueGanz=useMemo(()=>ganzOderLetzte(drole,\"menue\",{f:fileZaehler,a:altZaehler},zaehltNoch)||{f:{},a:{}},[drole,fileZaehler,altZaehler,zaehltNoch]);", ""],
  ["zaehler=(id)=>menueZaehler(id,menueGanz.f,menueGanz.a)", "zaehler=(id)=>menueZaehler(id,fileZaehler,altZaehler)"],
  ["const zaehlerWort=(id)=>{const z=zaehler(id);if(zaehltNoch)return tt(\"Wird gezählt\");", "const zaehlerWort=(id)=>{const z=zaehler(id);"],
  ["m.kopf?m:null;const z=zk?gruppenZaehler(zk.glieder,menueGanz.f,menueGanz.a)", "m.kopf?m:null;const z=zk?gruppenZaehler(zk.glieder,fileZaehler,altZaehler)"],
  ["mz.kopf?mz:null;const z=zk?gruppenZaehler(zk.glieder,menueGanz.f,menueGanz.a)", "mz.kopf?mz:null;const z=zk?gruppenZaehler(zk.glieder,fileZaehler,altZaehler)"],
  ["JosanKnopf zahl={knopfGanz(drole,hier,zaehltNoch,lageNeu&&!!(lageL&&lageL.laedt&&lageL.laedt.length))} ", "JosanKnopf zahl={hier} "],
  ["it[0]),NAV),menueGanz.f,menueGanz.a);", "it[0]),NAV),fileZaehler,altZaehler);"],
].map((p) => Object.freeze(p)));
const ohneZahl = (t, pfad) => {
  const n = ZAHL_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de zahlFertig (${n.join(", ")})`);
  return ZAHL_APP.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
};
/** Z4 (24.12.2026) — keine falschen Alarme, Seite Personen : ausgetretene und abwesende Personen, eine Regel für « LN fehlt », gesehene und abgeschlossene Stunden. Alles oder nichts. */
export const PERSONEN_APP = Object.freeze([
  ["boxKey, lnManagementListe } from", "boxKey } from"],
  [" import { usePersonenLageMelden } from \"../modules/abwesenheit/usePersonenLage1224.js\"; import { personenLage } from \"../modules/abwesenheit/trittAn1224.js\";", ""],
  ["import { useOhneGeschlosseneMonate } from \"../modules/zeitbefund/ohneGeschlossen1224.js\";", ""],
  ["entscheidungsQuelleAbrechnung(befunde,{rolle:session&&session.drole})", "entscheidungsQuelleAbrechnung(befunde)"],
  ["antraege,conf2,session&&session.drole],", "antraege,conf2],"],
  ["const lohnIstRoh=useSpaeter(", "const lohnIstAbweichung=useSpaeter("],
  ["const lohnIstAbweichung=useOhneGeschlosseneMonate(lohnIstRoh);   // Z4 24.12 : ein abgeschlossener Monat meldet keine Abweichung mehr", ""],
  ["  //  24.12.2026 — UNE SEULE RÈGLE. Ce compteur refaisait la sienne et se\n  //  trompait : il disait « LN fehlt » pour un jour déjà couvert par le\n  //  Leistungsnachweis d'un autre jour (Zeitraum), et pour un Kasten où\n  //  personne n'est posé. Il lit maintenant la liste du LN-Management :\n  //  `lnStand` « fehlt » = la Schicht est finie et rien n'est là, ou le\n  //  Nachweis est refusé. Le menu, la Lage et le module disent le même\n  //  nombre. `minuteTick` : une Schicht qui finit entre au compte sans\n  //  attendre que l'écran change pour une autre raison.\n  //  Banc : src/__tests__/alarm-wahr-personen-1224/\n  const lnKoepfe=useLnDokumente(liestLnDokumente(drole)),lnSd=(data&&data.stammdaten)||null;const lnOffen=useMemo(()=>week?lnManagementListe(week,props.lnState||{},lnSd,lnKoepfe).filter(e=>e.nachweisPflichtig&&e.lnStand===\"fehlt\").length:0,[week,props.lnState,lnSd,lnKoepfe,minuteTick]);", "  const lnOffen=(()=>{if(!week)return 0;let n=0;\n    week.blocks.forEach((b,bi)=>{\n      const box=(props.lnState||{})[`${week.tag}|${bi}|box`];\n      for(let d=0;d<7;d++){const D=b.days[d];\n      if(!(tagGeplant(D)))continue;\n      if(clean(D.status)===\"Storniert\")continue;\n      if(isX(D.ln))continue;\n      if(box&&box.bestaetigt)continue;if(!lnSchichtBeendet(D,dayDate(week.monday,d)))continue;\n      const rec=lnRecMitInhalt((props.lnState||{})[lnKey(week.tag,bi,d)]);\n      if(!rec||rec.st===\"abgelehnt\")n++;}});return n;})();"],
  ["usePersonenLageMelden({antraege,mitarbeiter:data.stammdaten&&data.stammdaten.mitarbeiter});", ""],
  [" import { useLnDokumente, liestLnDokumente } from \"../modules/ln/useLnDokumente1225.js\";", ""],
  ["props.qualis,medizinStand(),personenLage()],", "props.qualis,medizinStand()],"],
  ["data.stammdaten,data.weeks,personenLage()],", "data.stammdaten,data.weeks],"],
  ["tagVon(e)<=bis&&geplanteSchicht(e)", "tagVon(e)<=bis&&clean(e.status)!==\"Storniert\""],
  [" onMonat={(m)=>go(allow.includes(\"lohnauto\")?\"lohnauto\":\"monat\",{tab:\"monat\",monat:m})}", ""],   // Krank und Schicht im geschlossenen Monat : der Weg zum Monatsabschluss
  ["(r.name?`${r.name} (${tt(\"selbst gemeldet\")})`:tt(\"vom Mitarbeiter gemeldet\")", "tt(\"nicht gemessen\""],   // N6 (24.12.2026, « nicht gelesen ») : die Quelle der Ist-Zeit nennt sich
  ["const fuelSelbst=useRef(\"\");useEffect(()=>{const k=fuelMissing.map(w=>w.tag).join(\"|\");if(!k||fuelSelbst.current===k||busyFuel||!setFuelwk||!darfSchreiben(\"kraftstoff\",drole||\"\",(sd&&sd.schreibrechte)||null))return undefined;return imLeerlauf(()=>{fuelSelbst.current=k;computeFuel();},1500);},[fuelMissing,busyFuel]);   /* N6 24.12 : die fehlenden Wochen rechnet der Schirm selbst, einmal je Stand ; ohne Schreibrecht Kraftstoff bleibt der Hinweis */", ""],   // N6 (24.12.2026, « nicht gelesen ») : fehlende Kraftstoff-Wochen rechnen sich selbst
].map((p) => Object.freeze(p)));
const ohnePersonen = (roh, pfad) => {
  const t = ohneAbsageApp(roh);
  const n = PERSONEN_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de alarm-wahr-personen-1224 (${n.join(", ")})`);
  return PERSONEN_APP.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
};
const START_ERST = Object.freeze([["import { istOkInWoche } from \"../lib/start1223/istWoche.js\";", ""], START_APP[6]]);
export function ohneStart(text, pfad) {
  if (!norm(pfad).endsWith("src/legacy/App.jsx")) return String(text);
  const t = ohneMenueZeile(ohneMedizin(ohneZahl(ohnePersonen(String(text), pfad), pfad), pfad), pfad);
  if (t.includes(START_ERST[0][0]) && !t.includes(START_APP[0][0])) {   // la première écriture (6dfcb148d2c) : deux compléments seulement
    if (START_ERST.some(([neu]) => t.split(neu).length !== 2)) throw new Error(`${pfad} : complément inconnu de perf:app_start_spaeter_1223 (première écriture)`);
    return START_ERST.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
  }
  const n = START_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de perf:app_start_spaeter_1223 (${n.join(", ")})`);
  return START_APP.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
}
const zeileOhneStart = (zeile, pfad) => (norm(pfad).endsWith("src/legacy/App.jsx") ? [...PERSONEN_APP, ...ZAHL_APP, ...MEDIZIN_APP, ...START_APP, ...MENUE_ZEILE_APP].reduce((x, [neu, alt]) => x.replace(neu, () => alt), String(zeile)) : zeile);
const RUF = /\{reiterEmoji\("([^"]*)"\)\}/g;
/** L'hôte nommé par ce chemin (relatif ou absolu), ou null. */
export function reiterHost(pfad) {
  const p = norm(pfad);
  const k = Object.keys(REITER_HOTE).find((h) => p === h || p.endsWith(`/${h}`));
  return k ? REITER_HOTE[k] : null;
}
/** La liste AU-8.2 de l'hôte nommé par ce chemin (relatif ou absolu), ou null. */
export function au82Host(pfad) {
  const p = norm(pfad);
  const k = Object.keys(AU82_HOTE).find((h) => p === h || p.endsWith(`/${h}`));
  return k ? AU82_HOTE[k] : null;
}
/** Le texte d'avant le hotfix h93c : les six compléments AU-8.2 retirés (tous présents, chacun UNE fois). Hors hôte, ou aucun
 *  complément → inchangé. Tout autre compte (cinq sur six, un doublon, un complément réécrit) → lève. */
export function ohneAu82(text, pfad) {
  const l = au82Host(pfad);
  const t = ohneVerbunden(text, pfad);   // S4-VERBUNDEN 23.12 : sa liste fermée se défait en premier
  if (!l) return t;
  const n = l.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu du hotfix h93c AU-8.2 (présents ${JSON.stringify(n)}, attendu ${l.length} fois 1)`);
  return l.reduce((s, [neu, alt]) => s.replace(neu, () => alt), t);
}
/** Une LIGNE de diff (sans son « + ») : les compléments AU-8.2 qu'elle porte retirés. */
export function zeileOhneAu82(zeile, pfad) {
  const l = au82Host(pfad);
  let z = String(zeile);
  if (!l) return z;
  for (const [neu, alt] of l) if (z.includes(neu)) z = z.replace(neu, () => alt);
  return z;
}
/** Le texte d'hier : les compléments connus retirés (AU-8.2 d'abord, puis les onglets). Hors hôte → inchangé. Texte d'hier (aucun
 *  complément) → inchangé. Compléments présents mais pas EXACTEMENT ceux de la liste (nombre, ordre, emoji, import) → lève. */
export function ohneReiterEmoji(text, pfad) {
  const h = reiterHost(pfad);
  const t = ohneBandPlan(ohneHand(ohneAu82(ohneStart(text, pfad), pfad), pfad), pfad);
  if (!h) return t;
  const rufe = [...t.matchAll(RUF)].map((m) => m[1]);
  const imp = t.split(h.imp).length - 1;
  if (rufe.length === 0 && imp === 0) return t;
  if (imp !== 1 || rufe.length !== h.reiter.length || rufe.some((e, i) => e !== h.reiter[i])) {
    throw new Error(`${pfad} : complément inconnu de css:v2_reiter_ohne_emoji_1222 (import ×${imp}, onglets ${JSON.stringify(rufe)})`);
  }
  return ohneLesejournal(t.replace(h.imp, "").replace(RUF, (_, e) => e), pfad);   // concept:v2_lesejournal_1222 : sa liste fermée à elle
}
/** Une LIGNE de diff (sans son « + ») : les compléments connus retirés (emoji de la liste de cet hôte seulement). */
export function zeileOhneReiterEmoji(zeile, pfad) {
  const h = reiterHost(pfad);
  if (!h) return au82Host(pfad) ? zeileOhneAu82(zeile, pfad) : zeile;
  return HAND.reduce((x, [neu, alt]) => x.replace(neu, () => alt), zeileOhneAu82(zeileOhneStart(ohneKetten(zeile, pfad), pfad), pfad)).replace(h.imp, "").replace(RUF, (m, e) => (h.reiter.includes(e) ? e : m));
}
/** Les compléments au format des listes fermées [neu, alt] (outil K-R8, _komplemente.js) : l'import, puis chaque appel connu,
 *  puis les six compléments AU-8.2 de l'hôte s'il en porte. */
export function reiterKomplementListe(pfad) {
  const h = reiterHost(pfad);
  const au = (au82Host(pfad) || []).map(([neu, alt]) => [neu, alt]);   // hotfix h93c : les six compléments AU-8.2, même format [neu, alt]
  if (!h) return au;
  return [[h.imp, ""], ...[...new Set(h.reiter)].map((e) => [`{reiterEmoji("${e}")}`, e]), ...(norm(pfad).endsWith("src/legacy/App.jsx") ? [...LESEJOURNAL_APP.map((k) => [k, ""]), ...MA_TELEFON_APP, ...START_APP, ...MENUE_ZEILE_APP, ...KETTEN_APP] : []), ...au];
}
