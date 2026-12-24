/* eslint-disable react-hooks/immutability, react-hooks/exhaustive-deps -- T36 : régime d’App.jsx (ligne 1), sans purity qui ne sert pas ici, le corps de MaPlan y est identique */
// T36 · MaPlan (12.11.2026, M2.u-app1-a, train 36) — l’onglet « Plan » du MA, SORTI d’App.jsx à comportement ÉGAL.
// Le corps de la fonction est octet pour octet celui d’App.jsx (l.20492–21218 de la base @81a1752953) ; preuves :
// src/__tests__/t36/e1-maplan-gleicher-text.test.js (texte, sources) et e2-maplan-gleiches-dom.test.jsx (rendu).
// Ce qui reste dans App.jsx (Empty, WeekPicker, kvFarbe, Zeiterfassung, MaBestZaehler, maSichtbareKarten), déclarations
// intactes, est importé d’App.jsx : cycle ESM sain, rien n’est lu à l’évaluation du module. App.jsx les exporte par la l.6933.
import { wortOderWartet } from "../../lib/ehrlicheRueckmeldung.js"; import React from "react";
import { useQuery } from "@tanstack/react-query";
import DatumFeld from "../../components/DatumFeld.jsx";
import MaSchichtInfo from "../../components/MaSchichtInfo.jsx";
// 15.11 · ordre du propriétaire : le plan ne lit plus l'historique (marques « corrigé » retirées) — ligne neutre
import { tt } from "../../i18n.js";
import { Empty, MaBestZaehler, WeekPicker, Zeiterfassung, kvFarbe, maSichtbareKarten } from "../../legacy/App.jsx";
import { archivAbrufen } from "../../lib/archivAbruf.js";
import { ersterGesperrterMonat } from "../../lib/bugs947/monatsgarde.js"; import WartetAufNetz from "../../components/WartetAufNetz.jsx";
import { istHM } from "../../lib/bugs947/zeit.js";
import { DAYS, DAYS_S, dateLabel, dayDate, isoDay, isoWeek, monthKey, monthLabel, tageBis } from "../../lib/dates.js";
import { PDF_ACCEPT, nurPdfPruefen } from "../../lib/dokument/nurPdf.js"; import { lnFotosAlsPdf, lnFotoPdfAn, LN_FOTO_ACCEPT } from "../../lib/lnPapier.js";   // P75 D9 : sous ln:foto_pdf AUS, la piece passe telle quelle
import { WARTET_TEXT, rueckmeldung, wartetInSchlange, PROBLEM_WARTET } from "../../lib/ehrlicheRueckmeldung.js";
import { dateiEntfernen, downloadText, prepFile, saveFile } from "../../lib/files.js";
import { clean, fmtCountdown, fmtH, gleicherName, normTel, slug, uid } from "../../lib/format.js";
import { frage } from "../../lib/frage.js";
import { netMinutes } from "../../lib/lohn.js";
import { schichtModell } from "../../lib/planNachricht.js";
import { psaFuer, safeFuer } from "../../lib/psa.js";
import { MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";
import { entfernenAnkuendigen } from "../../lib/schrumpfRefus.js";
import { schreibFehlerText } from "../../lib/storage.js";
import { treffpunktLinkLabel, treffpunktRoute, treffpunktTeile } from "../../lib/treffpunkt.js";
import { logEreignis } from "../../lib/verlauf.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
import { buildICSWecker, funktionAnzeige, geplanteSchicht, isAbsent, nextShifts, sakraOf } from "../../lib/woche.js"; import "../../lib/homonymRestMaId.js";   /* AUDIT A1 : la porte maId de l'ICS */ import { sakraBinIch, istIchZelle } from "../../lib/sakraMaId.js";   // n°148 (clé AUS)
import { abschlussRepository } from "../abschluss/repository.js";
import GanzeWocheLeiste from "../bestaetigung/components/GanzeWocheLeiste.jsx";
import SchichtBestaetigung, { SPERRE as BST_SPERRE } from "../bestaetigung/components/SchichtBestaetigung.jsx";
import { useBestaetigung } from "../bestaetigung/hooks.js"; import { maeClientAn } from "../bestaetigung/maeClient.js"; import { istMeineSchicht } from "../einsatzsteuerung/meineSchicht.js"; import { nurIchAn, meineId, eigeneEinsaetze } from "../maHeute/nurIch1219.js";   /* I157c (19.12) */
import { selbstAntwortErlaubt, wKey } from "../bestaetigung/logic.js"; import { antwortFehlerMeldung, wocheFehlerMeldung, antwortGehalten, gehaltenChatzeileAn } from "../bestaetigung/kollisionGehalten.js";
import { CONF2_KEY } from "../bestaetigung/repository.js";
import { istAbweichung, istMeldung } from "../durchfuehrung/differenz.js";
import { durchfuehrungRepository } from "../durchfuehrung/repository.js";
import { KLAERUNG_QK, klaerungRepository } from "../ln/klaerung.js";
import { lnLohnWirkungText, lnNachAbschlussText, useGeschlosseneMonate } from "../ln/lnMonatSperre.js";
import { lnKey, lnRecMitInhalt } from "../ln/logic.js";
import { tagDeutsch } from "../zeitbefund/zeitTag.js";   // M3 08.12 (audit Lohn n°5) : mois clos → plus de `lohnKlaerungRepository.anlegen` (la Klärung refuse un cas neuf dans un mois CLOS, L08) ; la cloche dispo:lohn seule (jour, ziel lohnauto/monat) + Verlauf ; l'Ist ne bouge pas
import { cbarKlasse, naechsteAktion, ohneEmoji, startZeit, wochenBlickTage } from "./maPlanLogik.js";
import { MaErinnerungen, MaFreieTage, MaIcon, MaTreffpunkt } from "./maPlanSchirm.jsx";
import { MaWocheKalender } from "./maWocheKalender.jsx";
import { MQ2 } from "../maDesign2/mq.js";
import { Plan } from "../maDesign2/plan/Plan.jsx";
// M3 08.12 : useLnDigitalAn retiré (« digital erfasst ✓ » n'existe plus)
import * as MaCab from "../maHeute/cablage.js";
import { maMeldungSenden } from "../notifications/maMeldung.js";
import { notificationsRepository } from "../notifications/repository.js"; import { pushGrundText } from "../ma-profil/profilTexte1223.js";
import { SchichtUnterkunft } from "../unterkunft/components/MaUnterkunftKommend.jsx";
import { antraegeMaTeil } from "../zeitbefund/adapter.js";
import { MA_IST_NICHT_ERFASST } from "../zeitbefund/maIstAnzeige.js"; import { maIstLage, MA_IST_GEPRUEFT_LESEN } from "../zeitbefund/maLohnSicht.js";   // 30.11 : Istzeit Lohn → MA (affichage seul)
import { maIstHinweise } from "../zeitbefund/maIstHinweis.js";
import { istGeleistet } from "../zeitbefund/maStundenZeitraum.js";
import { istRueckfrage } from "../zeitbefund/zeiterfassung.js"; import { lnPlanVerbinden } from "../zwillingZustand/uploadsVerbunden1214.js";   // ULTRA 14.12 · zwilling:uploads_verbunden_1214 (AUS : rien)
import { C } from "../../styles.js"; import { dialogA11y } from "../../lib/dialogFokus.js"; import { zeTeamDesktopAttribute } from "../zeitbefund/zeTeamDesktop.js";   // M3.css 18.11 : ui:ze_team_desktop (AUS : rien)
const {useEffect,useMemo,useRef,useState}=React;

export function MaPlan({verf=null,onProfil=null,wocheFreigegeben=true,data,name,wi,setWi,week,me,hinweise,conf,setConf,abs,toast,msgs=null,setMsgs,lnState,setLnState,ist,setIst,psaq,setPsaq,anwesen,mutiereAnwesen,schichtZiel,nurLesen=false,befund=null,
  // Z4 (clause 226) — les trois magasins qui manquaient a la vue sakra.
  antraege=null,durchfuehrung=null,conf2=null,lnZeile=null,josanZeile=null,onChat=null}){   // r363.7 · MA-PLAN : die zwei Zeilen unter der Schichtkarte (LN-Hinweis, Josan), vom MA-Schirm gebaut
  // n°303 · Wortlaut 162 — l'onglet Plan portait 17 boutons ARMÉS et aucun
  // `disabled` (recensement du 20.08). Ils deviennent inertes ; la semaine,
  // les Schichten, l'équipe, le Treffpunkt, la PSA, les statuts restent lus.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const sperrHinweis=()=>toast(tt(MA_ANSICHT_SPERRWORT),"warn");
  const[mcAuf,setMcAuf]=useState({});/* r363.8 · Tageskarten eingeklappt, Details je Karte (Schlüssel block-tag) */const lnFileRef=useRef();const[lnForm,setLnForm]=useState(null);/* M3 08.12 : plus de « digital erfasst ✓ » (ordre de la propriétaire) — ni question à la porte serveur, ni bouton */const lnMonatZu=useGeschlosseneMonate(week&&week.monday?[0,1,2,3,4,5,6].map(d=>{const dd=dayDate(week.monday,d);return dd?monthKey(dd):null;}):[]);   // R3.5.1 L-B1 : mois clos de la semaine, lus une fois (même autorité que « digital erfasst »)
  // Deep-link cloche (Wortlaut 18.07) : ouvrir/agrandir le Schicht concerné et
  // montrer avec qui je suis eingeplant (l'équipe est déjà rendue en temps réel).
  useEffect(()=>{if(!schichtZiel||schichtZiel.block==null)return;
    const id=`mcard-${schichtZiel.block}-${schichtZiel.tag}`;setMcAuf(p=>({...p,[schichtZiel.block+"-"+schichtZiel.tag]:true}));/* r363.8 : das Ziel klappt auf */
    setTimeout(()=>{const el=typeof document!=="undefined"&&document.getElementById(id);
      if(el){if(schichtZiel.abschnitt!=="psa")el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("mcard-flash");/* ba-01 V-19 (sonde nav37 …v5ie) : à 1440 la carte et la feuille partagent le défilement de la page ; ce recentrage, 120 ms après le saut PSA du Plan, ramenait la page à 0. La PSA garde son saut. */
        setTimeout(()=>el.classList.remove("mcard-flash"),1800);}},120);
  },[schichtZiel&&schichtZiel.t]);
  const[istOpen,setIstOpen]=useState({});const istTipp=useRef({});
  // M6 (U-ZE-10) : la vue Sakra MONTRE les fils de la case, elle n'en ouvre
  // aucun (le Mitarbeiter ne pose pas de Klärung : `onKlaerung` reste absent,
  // et son bouton porte déjà le motif). `undefined` → `null`.
  const zbKlaerQ=useQuery({queryKey:KLAERUNG_QK,queryFn:()=>klaerungRepository.liste()});
  const zbKlaerungen=zbKlaerQ.data===undefined?null:(zbKlaerQ.data||[]);
  const tol=(()=>{const t=data.stammdaten.istToleranz;return(t===""||t==null||isNaN(+t))?15:+t;})();const lnLaeuft=useRef(false);const[lnSendet,setLnSendet]=useState(false);   // PR-ma-c-05 : un dépôt LN à la fois
  const upLn=async(ev)=>{const f=ev.target.files&&ev.target.files[0];ev.target.value="";
    if(nurLesen)return sperrHinweis();
    if(!f||!lnForm)return;
    const vo=lnForm.von<=lnForm.bis?lnForm.von:lnForm.bis,bi2=lnForm.von<=lnForm.bis?lnForm.bis:lnForm.von;
    // Tous les jours OÙ CE MA travaille sur cette Baustelle dans le Leistungszeitraum.
    const tage=[];for(let dd2=0;dd2<7;dd2++){const day=dayDate(week.monday,dd2);const iso=day?isoDay(day):null;
      if(!iso||iso<vo||iso>bi2)continue;
      if(eins.some(x=>x.block===lnForm.block&&x.tag===dd2))tage.push(dd2);}
    if(!tage.length)return toast(tt("Kein Einsatztag im Zeitraum"),"warn");if(lnLaeuft.current)return;lnLaeuft.current=true;setLnSendet(true);const lnZuM=await ersterGesperrterMonat([...new Set(tage.map(t=>monthKey(dayDate(week.monday,t))))],mk=>abschlussRepository.istGeschlossen(mk)).catch(e=>{lnLaeuft.current=false;setLnSendet(false);throw e;});   // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : on dépose TOUJOURS ; le mois clos se dit, il ne refuse pas
    try{const fPdf=await lnFotosAlsPdf(f);await nurPdfPruefen(fPdf); /* nur PDF : les octets tranchent, pas le nom */ const pf=await prepFile(fPdf,1600);const fid=uid();await saveFile(fid,pf);
      const meta={st:"hochgeladen",fileId:fid,fname:pf.name,wer:name,quelle:"mitarbeiter",
        baustelle:lnForm.baustelle,anr:clean(lnForm.anr),von:vo,bis:bi2,tage,ts:new Date().toISOString()};
      const lnR=await rueckmeldung(setLnState(p=>{const nn={...(p||{})};tage.forEach(dd2=>{nn[lnKey(week.tag,lnForm.block,dd2)]=meta;});return nn;}),"state:ln");   // nuit 1121 · W1-f : refusé → le refus a déjà sa phrase ; en file hors ligne → WARTET_TEXT
      if(lnR.ok&&!lnR.wartet)lnPlanVerbinden({keys:tage.map(dd2=>lnKey(week.tag,lnForm.block,dd2)),meta,vorher:(lnState||{})[lnKey(week.tag,lnForm.block,tage[0])]||null});/* ULTRA 14.12 · zwilling:uploads_verbunden_1214 (AUS : rien) : Glocke ln_eingereicht + Anforderung, par les portes existantes ; posé sur la ligne du toast (790 lignes, banc j1) */if(lnR.ok&&lnR.wartet)toast(tt(WARTET_TEXT));else if(lnR.ok)toast(lnZuM?`${tt("LN hochgeladen")} · ${tt(lnLohnWirkungText(lnZuM))}`:tt("LN hochgeladen — Danke!"));}catch(err){toast(tt(err.message)+(err.datei?" · "+err.datei:""),"err");}
    lnLaeuft.current=false;setLnSendet(false);setLnForm(null);};
  // ============================================================
  //  04.09.2026 — S20 · L'IST-ZEIT D'UN MOIS CLOS NE MENT PLUS.
  //
  //  MESURÉ (ronde 6) : `saveIst` écrivait `state:ist` sans jamais consulter
  //  `abschlussRepository.istGeschlossen`. Une correction arrivée le 3 octobre
  //  sur un jour de SEPTEMBRE modifiait un mois DÉJÀ PAYÉ — en silence, avec
  //  un toast qui disait « gespeichert » et un écran de paie qui ne bougeait
  //  plus. Deux mensonges d'un seul geste : l'homme croyait sa correction
  //  prise, et la paie ne la voyait jamais.
  //
  //  LE GESTE JUSTE N'EST PAS UN REFUS SEC. Le salarié a raison de corriger ;
  //  c'est le CHEMIN qui change. Le mois clos aiguille vers la Klärung de la
  //  paie — motif obligatoire, cas ouvert au nom du salarié, cloche chez
  //  `dispo:lohn`. La donnée métier de septembre reste intacte : c'est la
  //  paie qui tranchera, avec sa propre porte et son propre verrou.
  //
  //  La trace n°158 est celle de `lohnKlaerungRepository.anlegen`
  //  (`lohnklaerung_angelegt`, akteur = le salarié, grund = le motif saisi) :
  //  aucun code d'action neuf, aucune ligne écrite deux fois.
  // ============================================================
  // ============================================================
  //  05.09.2026 · S04 « Ist-Zeiten unter dem Regen », PASSAGE DE
  //  CONFIRMATION — LA SAISIE DU SOIR N'ARRIVAIT NULLE PART.
  //
  //  Trois lignes du tableau d'impact du scénario, aucune tenue :
  //   · « 1 saisie, pas deux apres la panne — une seule entree, un seul
  //     horodatage » : le `ts` repartait à `new Date()` à CHAQUE envoi. Le
  //     téléphone rallumé à 23:19 après la panne de 23:14 réécrivait la
  //     saisie de 23:12 avec l'heure de la reconnexion.
  //   · « 1 cloche pour Nadine, 0 pour Ali — Abweichung Ist/Soll · Marek
  //     Nowak · +0:40 » : AUCUN `sende` hors de la branche du mois clos. La
  //     recherche `Abweichung Ist|ist_abweichung|Ist/Soll` sur tout `src/`
  //     rendait zéro occurrence. L'écart partait dans le magasin et personne
  //     n'était prévenu qu'il y avait quelque chose à décider.
  //   · « Verlauf, 2 lignes : saisie (akteur Marek) puis decision (akteur
  //     Nadine) » : la seconde existait (`kontrolle_*`), la première n'a
  //     jamais été émise — pas un `logEreignis` sur ce chemin.
  //
  //  LA RÈGLE VIT À LA PORTE, pas ici : `istMeldung` (durchfuehrung/
  //  differenz.js) est pure et dit si la saisie est un FAIT NEUF. Elle ne
  //  recopie PAS la règle de tolérance — `st`, calculé ci-dessous, reste la
  //  seule autorité, et c'est lui qui décide si la cloche sonne. La dupliquer
  //  recréerait exactement le défaut qu'on ferme.
  //
  //  La cloche part vers `dispo:einsatzleiter` — une boîte de DISPOSITION.
  //  Ali est un `ma:` : « 0 pour Ali » n'est pas une précaution, c'est une
  //  impossibilité. Son id est fixe par Einsatz, si bien qu'une réémission à
  //  l'identique garde l'entrée d'origine et sa date (notifications/
  //  repository.js, « réémettre à l'identique n'est pas émettre ») : la
  //  reconnexion après la panne ne fait pas une seconde cloche.
  // ============================================================
  const saveIst=async(e,dd,von,bis)=>{if(nurLesen)return sperrHinweis();
    if(!istHM(von)||!istHM(bis))return toast(tt("Zeiten im Format HH:MM"),"warn");const rueckfrage=istRueckfrage({von:e.von,bis:e.bis},von,bis);if(rueckfrage&&!await frage({titel:tt("Ist-Zeit prüfen"),text:tt(rueckfrage),okLabel:tt("So speichern"),gefahr:false}))return false;   // TRANCHÉ P062 : une Ist-Zeit improbable se fait confirmer — l app demande, elle ne bloque pas (même règle que Zeiterfassung.jsx)
    const istN=netMinutes(von,bis,dd);   // 01-B9 : la nuit du changement d'heure se mesure comme le plan (woche.js, avec la date)
    const vorherIst=ist[e.id];const neuerWert=!vorherIst||vorherIst.von!==von||vorherIst.bis!==bis;const entschieden=!!(vorherIst&&vorherIst.st&&vorherIst.st!=="offen");const imToleranz=Math.abs(istN-e.net)<=tol;const st=(entschieden&&!neuerWert)?vorherIst.st:"offen";   // AUD-D07-G2-005 (04.11.2026) : le salarié DÉCLARE, il ne libère pas — « ok » seulement par un profil sonder.ist_freigabe (R3.3 · F5)
    const mon=dd?monthKey(dd):(e.date?monthKey(e.date):null);
    let zu=false;
    // On ne refuse jamais sur une ignorance : une lecture ratée laisse passer
    // la saisie ordinaire (le verrou du dépôt de paie reste derrière).
    try{zu=!!(mon&&await Promise.race([abschlussRepository.istGeschlossen(mon),new Promise(r=>setTimeout(()=>r(false),800))]));}   /* P002-7 : hors ligne cette lecture durait 7 s avant tout retour à l écran */
    catch(err){console.warn("[ma] Abschluss-Stand",err);}
    if(zu){
      const a=await frage({titel:tt("Monat abgeschlossen — Korrektur anfragen?"),
        text:`${monthLabel(mon)} · ${e.baustelle||"—"} — ${von}–${bis}`,
        details:tt("Deine Ist-Zeit kann nach dem Monatsabschluss nicht mehr direkt geändert werden. Die Lohnabteilung prüft deine Korrektur."),
        eingabe:{label:tt("Grund (Pflicht)"),pflicht:true,mehrzeilig:true},
        okLabel:tt("Korrektur anfragen")});
      if(!a||!a.ok)return false;
      try{const tagIso=isoDay(dd)||String(dd||e.date||"").slice(0,10);
        await notificationsRepository.sende({an:"dispo:lohn",typ:"lohn_klaerung",
          prioritaet:"wichtig",id:`ist-nach-abschluss:${e.id}`,
          titel:"Ist-Zeit nach Monatsabschluss",
          text:`${name} · ${tagDeutsch(tagIso)} (${monthLabel(mon)}) · ${e.baustelle||"—"} · Ist ${von}–${bis} (geplant ${fmtH(e.net)} h) — ${a.text}`,ziel:{view:"lohnauto",tab:"monat",monat:mon}});
        logEreignis({domaene:"lohn",aktion:"ist_korrektur_nach_abschluss",akteur:name,ref:{monat:mon,schicht:e.id,tag:tagIso||null,baustelle:e.baustelle||null,name},
          nachher:`${von}–${bis}`,grund:a.text,details:{was:"ist_zeit",planMin:e.net}}).catch(err=>console.warn("[ma] Ist-Korrektur-Verlauf",err));
        toast(tt(wortOderWartet("Korrektur an die Lohnabteilung gemeldet — deine Ist-Zeit bleibt unverändert, bis sie entscheidet.","state:notifv2")));
      }catch(err){toast(schreibFehlerText(err),"err");return false;}
      return;
    }
    // S04 — la porte pure décide (bloc au-dessus de `saveIst`), l'écran applique.
    const meldung=istMeldung({vorher:ist[e.id],plan:{von:e.von,bis:e.bis},ist:{von,bis},datum:dd||e.date||null});
    const r=meldung.neu?await rueckmeldung(setIst(p=>({...(p||{}),[e.id]:{von,bis,st,ts:new Date().toISOString(),plan:e.net,...(me&&me.id?{maId:me.id}:{}),name}})),"state:ist"):null;if(r&&!r.ok)return false;   // W1-f · 03-H2 : la porte a refusé → ni Verlauf, ni cloche, ni « gespeichert »
    if(meldung.neu){
      logEreignis({domaene:"durchfuehrung",aktion:"ist_gemeldet",akteur:name,
        vorher:meldung.vorherText,nachher:meldung.nachherText,
        ref:{tag:week&&week.tag,bi:e.block,d:e.tag,schichtDatum:dd?isoDay(dd):null,
          baustelle:e.baustelle||null,name},
        details:{was:"ist_zeit",st,differenz:meldung.abw?meldung.abw.text:null},
      }).catch(err=>console.warn("[ma] Ist-Verlauf",err));
      if(st!=="ok"&&!imToleranz)notificationsRepository.sende({an:"dispo:einsatzleiter",
        typ:"ist_abweichung",prioritaet:"wichtig",id:`ist-abweichung:${e.id}`,
        titel:`${tt("Abweichung")} ${tt("Ist")}/${tt("Soll")}`,
        text:`${name} · ${e.baustelle||"—"}${meldung.abw?" · "+meldung.abw.text:""}`,
        ziel:{view:"durchfuehrung"}}).catch(err=>console.warn("[ma] Ist-Glocke",err));
    }
    toast(st==="ok"?(r&&r.wartet?tt(WARTET_TEXT):tt("Ist-Zeit gespeichert (bereits bestätigt)")):(r&&r.wartet?tt(WARTET_TEXT):tt("Ist-Zeit gespeichert — Einsatzleitung prüft")));};
  const all=useMemo(()=>week?weekEinsaetze(week):[],[week,conf,conf2]);   /* P008-2 (11.11.2026) : weekEinsaetze lit aussi la porte de confirmation (conf/conf2) */
  // n°320 — LE SITE QUE L'ÉCRAN A DÉNONCÉ. `nextShifts` réparé, le bloc
  // « NÄCHSTE SCHICHT » revenait, et la SEMAINE restait vide : compteur
  // `0 Einsätze · 0:00 h`, aucune carte de jour, les sept jours déclarés
  // « Freie Tage » et « genieß die freie Zeit » écrit à un homme qui a trois
  // Schichten. Même asymétrie : `e.name` vient de la cellule (déjà `clean`),
  // `name` des Stammdaten (brut). Le banc n'aurait pas suffi — c'est le
  // rejeu à l'écran qui a montré que la famille n'était pas refermée.
  const eins=useMemo(()=>all.filter(e=>nurIchAn()?gleicherName(e.name,name)&&meineId(e.maId,me&&me.id):maeClientAn()?istMeineSchicht(e,me,name):gleicherName(e.name,name)),[all,name,me]);   /* I157c (ma:sicht_nur_ich_1219, AUS = rien) : AN, une case sans maId n est jamais la mienne */   // LAUF 4 · D3 : maId d abord, nom sinon ; D5 (39) : sous mae:client
  // ============================================================
  //  29.09.2026 · Z4 — SUIS-JE SAKRA AUJOURD'HUI, ET SUR QUEL CHANTIER ?
  //
  //  La vue `sakra` de la Zeiterfassung a besoin des DEUX bornes de la clause
  //  226 : le jour même, et sa propre équipe. On ne les DEVINE pas — on les
  //  lit dans le plan, par `sakraOf`, qui est l'autorité de la maison sur
  //  « qui tient le poste » (et qui sait déjà qu'un Sakra malade ne le tient
  //  plus, n°341). `null` quand l'homme n'a pas de Schicht aujourd'hui ou
  //  qu'il n'y est pas Sakra : l'écran ne se monte alors pas du tout, plutôt
  //  que de se monter vide et de laisser croire qu'il n'y a personne.
  // ============================================================
  const sakraHeute=useMemo(()=>{
    if(!week||!week.monday)return null;
    const jetzt=new Date();
    for(const e of eins){
      const dd=dayDate(week.monday,e.tag);
      if(!dd)continue;const hm=(s)=>{const m=/^(\d{1,2}):(\d{2})$/.exec(s||"");return m?+m[1]*60+ +m[2]:null;},vo=hm(e.von),bi=hm(e.bis),nacht=vo!=null&&bi!=null&&bi<=vo&&dd.toDateString()===new Date(jetzt.getTime()-864e5).toDateString()&&jetzt.getHours()*60+jetzt.getMinutes()<bi;if(dd.toDateString()!==jetzt.toDateString()&&!nacht)continue;   /* C6 : la nuit commencée hier court encore — sa carte reste */
      const sak=sakraOf(week,e.block,e.tag,data.stammdaten,all);
      if(!sak||!sakraBinIch(sak,{eins:all,block:e.block,tag:e.tag},name,me&&me.id))continue;
      return{tag:isoDay(dd),baustelle:clean(e.baustelle)||""};
    }
    return null;
  },[week,eins,all,name,data]);
  // P2 : Bestätigung tri-état versionnée — remplace l'ancien bouton
  // « Wochenplan bestätigen » (state:conf reste la projection semaine :
  // l'entrée n'existe que si TOUTES les Schichten sont vertes).
  const abwesendAm=(e)=>!!(week&&abs&&isAbsent(abs,name,dayDate(week.monday,e.tag)));const best=useBestaetigung(week,name,{ausser:abwesendAm,maId:maeClientAn()?(me&&me.id||null):null,onLegacy:(alleGruen,zelle)=>{   // AUD-D06-G2-007 ; LAUF 4 · M3 : clé conf = nom de CELLULE (zelle n arrive que sous mae:client ; AUS : le nom, comme au 38)
    // n°303 : cette projection `state:conf` s'écrit au SEUL affichage de la
    // semaine — une visite ne doit rien déposer (même famille que le n°302).
    if(nurLesen)return;
    // n°323 : la MÊME clé de `state:conf` s'écrit ici avec le nom des
    // STAMMDATEN (session du salarié) et l. 4901 avec le nom de la CELLULE
    // (écran WhatsApp de la Disposition). Une espace de différence et ce
    // n'étaient plus la même entrée : la Disposition cochait « bestätigt » et
    // le salarié en déposait une SECONDE, fantôme, à côté.
    const k=wKey(week.tag,zelle||name);
    if(alleGruen&&!conf[k])setConf({...conf,[k]:new Date().toISOString()});
    else if(!alleGruen&&conf[k]){const n={...conf};delete n[k];setConf(n);}
  }});
  const[bstBusy,setBstBusy]=useState(false);const[nurUnbest,setNurUnbest]=useState(false);
  // n°118 : le verrou SYNCHRONE des réponses en cours. `bstBusy` sert à
  // griser le bouton ; celui-ci empêche la rafale. Un `useRef` se met à jour
  // dans le tick même du clic — un `useState` attend le rendu suivant, et
  // c'est précisément l'intervalle où passaient les doublons.
  const bstLaufend=useRef(new Set());
  // ============================================================
  //  13.08 · DÉFAUT n°118 — UN GESTE, TROIS TRACES.
  //
  //  S-143 mesuré en production : trois clics rapides sur « ✓ Bestätigen »
  //  (FINALTEST-BAU-S143, samedi 15.08) ont produit TROIS écritures de
  //  `state:conf2`, `state:eventlog` et `state:notifv2`. Relevé après coup :
  //
  //      state:eventlog  → 3 lignes pour la même Schicht
  //      state:notifv2   → 4 notifications
  //
  //  La DÉCISION, elle, restait unique — l'écran affichait bien un seul
  //  « ✓ bestätigt ». Ce n'est donc pas la donnée qui est fausse : c'est le
  //  JOURNAL. L'Einsatzleitung recevait trois cloches pour une confirmation,
  //  et le Verlaufs — dont le seul métier est de dire qui a fait quoi —
  //  montrait trois actes là où il n'y en avait eu qu'un.
  //
  //  `disabled={busy}` existait déjà sur le bouton et ne suffisait pas :
  //  `setBstBusy(true)` est un état REACT, appliqué au rendu suivant. Les
  //  trois clics partent dans le même tick, tous avant ce rendu. Un verrou
  //  qui s'arme trop tard ne garde rien.
  //
  //  Le garde-fou doit donc être SYNCHRONE — posé à la première ligne du
  //  gestionnaire, avant le moindre `await`.
  // ============================================================
  const antworte=async(e2,status,grund)=>{
    if(nurLesen)return sperrHinweis(); if(!wocheFreigegeben)return toast(tt(BST_SPERRE.plan),"err"); /* W3 : la porte « Plan senden » vit aussi dans le geste, pas seulement dans l'écran */
    const schluessel=`${e2&&e2.tag}|${e2&&e2.block}|${e2&&e2.baustelle}|${status}`;
    if(bstLaufend.current.has(schluessel))return;   // même geste, déjà parti
    bstLaufend.current.add(schluessel);
    setBstBusy(true);
    try{await best.antworten(e2,status,grund);
      if(status==="abgelehnt"){const dd2=dayDate(week.monday,e2.tag);
        setMsgs(p=>[...(p||[]),{id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",
          text:`✕ ABGELEHNT · ${e2.baustelle} · ${tt(DAYS[e2.tag])}${dd2?" "+dateLabel(dd2):""}${grund?": "+grund:""}`,
          ts:new Date().toISOString(),rd:false,rm:true}]);}
      toast(wartetInSchlange(CONF2_KEY)?tt(WARTET_TEXT):status==="bestaetigt"?tt("Schicht bestätigt ✓")
        :status==="abgelehnt"?tt("Schicht abgelehnt — Einsatzleitung ist informiert")
        :tt("Als unsicher gespeichert"));return true;}   /* F29 (rev-bestaetigung H3) : l appelant sait si la réponse est enregistrée */
    catch(err){if(status==="abgelehnt"&&gehaltenChatzeileAn()&&antwortGehalten(err,week,e2,status)){const dd2=dayDate(week.monday,e2.tag);setMsgs(p=>[...(p||[]),{id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",text:`✕ ABGELEHNT · ${e2.baustelle} · ${tt(DAYS[e2.tag])}${dd2?" "+dateLabel(dd2):""}${grund?": "+grund:""}`,ts:new Date().toISOString(),rd:false,rm:true}]);}toast(...antwortFehlerMeldung(err,week,e2,status));return false;}   /* n°72 (21.11) : réponse GARDÉE en file (Kollision veraltet) → la phrase d attente, pas un échec ; toute autre erreur : toast(err.message,"err") comme avant · n°198 (bestaetigung:gehalten_chatzeile_1121, AUS) : refus GARDÉ → la même ligne de chat que dans le try */
    // On relâche la clé : un vrai second geste (changer d'avis, refuser après
    // avoir confirmé) doit rester possible. Ce verrou ferme la rafale, pas la
    // porte.
    finally{bstLaufend.current.delete(schluessel);setBstBusy(false);}};
  // n°118 : même rafale possible ici — « Ganze Woche bestätigen » touche
  // toutes les Schichten ouvertes d'un coup, donc trois clics feraient trois
  // fois le tour de la semaine.
  const wocheOk=async()=>{
    if(nurLesen)return sperrHinweis(); if(!wocheFreigegeben)return toast(tt(BST_SPERRE.plan),"err"); /* W3 : la barre du bas confirmait une semaine que la carte refusait */
    if(bstLaufend.current.has("woche"))return;
    bstLaufend.current.add("woche");
    setBstBusy(true);
    try{const n=await best.wocheBestaetigen();
      if(n)toast(wartetInSchlange(CONF2_KEY)?tt(WARTET_TEXT):tt("Alle offenen Schichten bestätigt ✓"));}
    catch(err){toast(...wocheFehlerMeldung(err));}   /* n°97 (21.11) : semaine GARDÉE en file (Kollision veraltet) → la phrase d attente ; toute autre erreur : toast(err.message,"err") comme avant */
    finally{bstLaufend.current.delete("woche");setBstBusy(false);}};
  const[open,setOpen]=useState({});
  const[prob,setProb]=useState(null);const[ptxt,setPtxt]=useState("");
  const sendProblem=async()=>{if(nurLesen)return sperrHinweis();
    const t=clean(ptxt);if(t&&prob&&!me)return toast(tt("Profil nicht gefunden — Problem nicht gemeldet. Bitte neu anmelden."),"err");   /* ma-audit-fix-1208 G9 : sans fiche, le geste se taisait */if(!t||!me||!prob||bstLaufend.current.has("problem"))return;bstLaufend.current.add("problem");   // H5 (11.11.2026) : deux taps avant le re-rendu = un seul message
    const dd=prob.date?` ${dateLabel(prob.date)}`:"";const m={id:uid(),maId:me.id,name,from:"ma",topic:"problem",
      text:`⚠ PROBLEM · ${prob.baustelle} · ${tt(DAYS[prob.tag])}${dd}: ${t}`,ts:new Date().toISOString(),rd:false,rm:true};const gespeichert=setMsgs(p=>[...(p||[]),m]);
    const merkProb=prob;setProb(null);setPtxt("");let ok;try{const urteil=await Promise.resolve(gespeichert).then(x=>x,()=>"fehler");if(urteil===false||urteil==="fehler"){setProb(merkProb);setPtxt(ptxt);if(urteil==="fehler")toast(tt("Problem NICHT gemeldet — die Meldung wurde nicht gespeichert. Bitte erneut versuchen."),"err");return;}ok=await maMeldungSenden(notificationsRepository,"problem",{msgId:m.id,text:m.text, von: name});}finally{bstLaufend.current.delete("problem");}   // AUDIT A1 (30.11) : le verdict de setMsgs est LU — refusé : ni cloche vers une Meldung absente, ni « gemeldet », la feuille et le texte restent · G2 (vague 4) : refusé (false), App.jsx l.1965 a dit le refus et retiré l'entrée (couche G2MSGS) → aucun second toast ici ; promesse rejetée (rien de dit) → le toast d'ici
    if(wartetInSchlange("state:msgs"))return toast(tt(PROBLEM_WARTET),"warn");ok?toast(tt("Problem gemeldet — Einsatzleitung & Cockpit sind informiert")):toast(tt("Problem im Chat gespeichert — Benachrichtigung nicht gesendet"),"warn");};
  // ============================================================
  //  08.10.2026 · Wortlaut 477 et clause 460 — LE BOUTON « BROWSER-ERINNERUNG »
  //  ÉTAIT UNE SECONDE PORTE DE PERMISSION, ET IL MENTAIT.
  //  Il demandait `Notification.requestPermission()` sans dire à quoi elle
  //  servirait, puis affichait « 🔔 Erinnerung aktiv — solange App offen ».
  //  Aucun code de l'app ne montre jamais une notification locale
  //  (`new Notification` : zéro occurrence) : la promesse ne se tenait pas, et
  //  l'appareil n'était abonné à rien. Le bouton passe désormais par la SEULE
  //  chaîne qui livre (push.js : permission, abonnement, porte serveur),
  //  explique avant de demander (la question de la maison), et lit son état
  //  dans `getPushStatus` : actif, bloqué par le navigateur, ou à demander.
  //  Un état illisible n'est jamais pris pour un refus : il reste « à demander ».
  // ============================================================
  const[notif,setNotif]=useState("inaktiv");
  useEffect(()=>{let lebt=true;
    import("../notifications/push.js").then(m=>m.getPushStatus()).then(s=>{if(lebt)setNotif(s);},()=>{});
    return()=>{lebt=false;};},[]);
  // n°323 : la sonde du banc a trouvé ce troisième fabricant de la même clé.
  // Il ne sert aujourd'hui qu'à préfixer un identifiant local (l. 9186), mais
  // une clé de personne ne se fabrique plus qu'à un seul endroit.
  const key=week?wKey(week.tag,name):"";
  const total=eins.filter(e=>geplanteSchicht(e)&&(e.wirk.zaehlt||!istGeleistet({...e,date:dayDate(week.monday,e.tag)},new Date()))).reduce((s,e)=>s+e.net,0); /* W3 : « 1 Einsätze · 0:00 h » — une Schicht encore à confirmer reste PLANIFIÉE (woche.js:1066) ; la paie, elle, ne lit pas ce compteur */
  const upcoming=useMemo(()=>eigeneEinsaetze(nextShifts(data,name).filter(s=>!(abs&&isAbsent(abs,name,dayDate(s.monday,s.tag)))),me&&me.id),[data,name,abs,me]);   /* I157c : AN, idem pour « nächste Schicht » */   // AUD-D06-G2-007 : un jour d'absence accordée n'est pas « nächste Schicht »
  const next=upcoming[0];const now=new Date();
  // n°303 : même famille que les DEUX gardes existantes (`🔔 BENACHRICHTIGUNGEN`
  // et `✱ Passwort ändern`, absentes sous `viewAs`) — la permission demandée
  // serait celle du navigateur du VISITEUR, pas celle du salarié.
  const askNotif=async()=>{if(nurLesen)return sperrHinweis();
    if(notif==="aktiv"){const m=await import("../notifications/push.js");const r=await m.pushProbeSenden({titel:"Josan",text:tt("Benachrichtigungen sind aktiv ✓")}).catch(e=>({ok:false,grund:String((e&&e.message)||e)}));if(r&&r.ok)toast(tt("Testnachricht gesendet — sie kommt gleich aufs Handy."));else{setNotif("inaktiv");toast(tt("Push nicht erreichbar — bitte erneut einschalten."),"warn");}return;}   /* 09.11 Proprietaire : aktiv → le bouton prouve (notification de test) */
    if(notif==="verweigert"){toast(tt("Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben."),"warn");return;}
    // Clause 460 : dire à quoi elle sert AVANT de la demander.
    const a=await frage({titel:tt("Benachrichtigungen aktivieren"),gefahr:false,   /* Vidéo n°28 : allumer les avis n est pas une suppression — « ? » et bouton primaire */
      text:tt("Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist."),
      okLabel:tt("Benachrichtigungen aktivieren")});
    if(!a||(a&&a.ok===false))return;
    const m=await import("../notifications/push.js");
    const r=await m.subscribeToPush().catch(e=>({ok:false,grund:String((e&&e.message)||e)}));
    if(r.ok){setNotif("aktiv");toast(tt("Benachrichtigungen aktiviert ✓ — eine Testnachricht kommt gleich."));m.pushProbeSenden({titel:"Josan",text:tt("Benachrichtigungen sind aktiv ✓")}).catch(()=>{});}   /* 09.11 Proprietaire (« ça redemande ») : l'état suit, la preuve arrive */
    else{if(r.grund==="verweigert")setNotif("verweigert");toast(tt(pushGrundText(r.grund)),"warn");}
    m.getPushStatus().then(setNotif,()=>{});};
  return(MQ2.plan?<Plan k={{onChat,onProfil,data,name,me,verf,week,wi,abs,toast,nurLesen,wocheFreigegeben,hinweise,schichtZiel,eins,all,best,bstBusy,nurUnbest,setNurUnbest,karten:week?maSichtbareKarten(eins,best,nurUnbest,week,name):[],antworte,wocheOk,total,notif,askNotif,zuWoche:(dl)=>{const n=Math.max(0,Math.min(data.weeks.length-1,wi+dl));if(n<=1||n>=data.weeks.length-2)archivAbrufen();setWi(n);},ist,saveIst,anwesen,mutiereAnwesen,psaq,setPsaq,lnState,setLnState,lnForm,setLnForm,lnFileRef,upLn,lnMonatZu,prob,setProb,ptxt,setPtxt,sendProblem,msgs,setMsgs,lnZeile,josanZeile,sakraTeil:sakraHeute?<div className="uk-karte no-print" data-anker="ma-sakra-zeit" {...zeTeamDesktopAttribute()}><Zeiterfassung week={week} sicht="sakra" heute={sakraHeute.tag} data={data} setMsgs={setMsgs} eigenesTeam={sakraHeute.baustelle} drole="mitarbeiter" schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null} anwesen={anwesen!=null?anwesen:null} ist={ist!=null?ist:null} durchfuehrung={durchfuehrung!=null?durchfuehrung:null} antraege={antraege!=null?antraegeMaTeil(antraege,{maId:me&&me.id,name}):null} conf={conf2!=null?conf2:null} klaerungen={zbKlaerungen} toast={toast}/></div>:null,slots:{fahrgemeinschaft:(e,iso)=><MaCab.SchichtFahrgemeinschaft me={me} name={name} toast={toast} nurLesen={nurLesen} baustelle={e.baustelle} datum={iso}/>,unterkunft:(e,iso)=><SchichtUnterkunft maId={me?.id||""} name={name} datum={iso} palette/>,richtigstellung:()=>null}}}/>:(<>   {/* MA-DESIGN-2b (jeton A) : MQ2.plan an = Plan der Palette (modules/maDesign2/plan/Plan.jsx), aus = dieser Schirm, unverändert */}
    <div data-anker="ma-plan" className="ma-week"><WeekPicker data={data} wi={wi} setWi={setWi}/>
      <span className="ma-hsum">{eins.length} {eins.length===1?tt("Einsatz ·"):tt("Einsätze ·")} {fmtH(total)} h</span></div>{/* 03.11.2026 · MA-WOCHE (Inhaber : « il doit tomber sur son planning […] voir rapidement tout son planning de la semaine […] invité à Bestätigen, à la prochaine action ») — die sieben Tage oben, EINE nächste Aktion ; Antippen springt zur Tageskarte. Bank : src/__tests__/hotfix-0311-ma-woche.test.jsx */}{week&&(()=>{const n=eins.filter(geplanteSchicht).length;const akt=naechsteAktion({faellige:best.faellige.length,geaenderte:best.geaenderte.filter(e=>selbstAntwortErlaubt(e,week.monday)).length,alleGruen:best.alleGruen,freigegeben:wocheFreigegeben,schichten:n,vorbei:best.offene.filter(e=>!selbstAntwortErlaubt(e,week.monday)).length});const zu=(s)=>{if(!s)return;setMcAuf(p=>({...p,[s.block+"-"+s.tag]:true}));setTimeout(()=>{const el=typeof document!=="undefined"&&document.getElementById(`mcard-${s.block}-${s.tag}`);if(el){el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("mcard-flash");setTimeout(()=>el.classList.remove("mcard-flash"),1800);}},80);};const g=best.geaenderte.find(e=>selbstAntwortErlaubt(e,week.monday));return <MaWocheKalender tage={wochenBlickTage({tage:DAYS_S.map(x=>tt(x)),datumVon:d=>dayDate(week.monday,d),eins,statusVon:e=>best.statusVon(e),abwesend:dd=>isAbsent(abs,name,dd)||null,heute:now})} kopf={tt("Deine Woche")} unter={`KW ${isoWeek(dayDate(week.monday,0))} · ${n} ${n===1?tt("Schicht"):tt("Schichten")} · ${fmtH(total)} h`} aktion={akt} busy={bstBusy||nurLesen||!wocheFreigegeben} naechste={(akt.art==="ok"||akt.art==="gesperrt")&&next?`${tt("Nächste Schicht")}: ${tt(DAYS_S[(next.start.getDay()+6)%7])} ${dateLabel(next.start)} · ${next.baustelle} · ${startZeit(next.uhrzeit)}`:null} onTag={zu} onAktion={akt.art==="bestaetigen"?wocheOk:akt.art==="geaendert"&&g?()=>zu({block:g.block,tag:g.tag}):null}/>;})()}
    {/* ============================================================
        29.09.2026 · Z4, CLAUSE 226 — LA MAPPE DU SAKRA REÇOIT LA VUE DU JOUR.
        « Le Sakra signale pour sa propre équipe et le jour même » : la vue
        `sakra` de la Zeiterfassung borne l'écran à ces deux-là, et se TAIT en
        nommant son obstacle quand l'équipe ou le jour manque, au lieu de
        montrer la journée d'un autre. Le bloc « Team melden » des cartes ci-
        dessous n'est PAS retiré : c'est le geste que l'homme connaît.
        `eigenesTeam` = le chantier de SA Schicht d'aujourd'hui — pas de
        Schicht aujourd'hui, pas d'équipe, et l'écran le dit lui-même.
        ============================================================ */}
    {sakraHeute&&<div className="uk-karte no-print" data-anker="ma-sakra-zeit" style={{marginBottom:10}}>
      {/* I1 · update 16 — CE MONTAGE-CI NE REÇOIT PAS `saetzeCent`, ET VOICI
          POURQUOI (un refus porte son motif). La table des taux est le barème
          de TOUTE la maison, homme par homme ; cet écran est celui d'un
          MITARBEITER (`drole="mitarbeiter"`, vue `sakra`), et la clause 222
          nomme trois regards — Geschäftsführung, Teamleiter, Administrator —
          dont le Sakra ne fait pas partie. La lui passer mettrait le taux
          horaire de chaque collègue dans son navigateur, pour afficher un
          euro qu'il n'a pas à connaître : un garde ne s'affaiblit pas pour
          compléter un affichage. L'écran écrit donc « unbekannt » pour
          l'argent — ce qui est vrai de SON point de vue — et l'écart en
          minutes, lui, reste lisible. */}
      <Zeiterfassung week={week} sicht="sakra" heute={sakraHeute.tag} data={data} setMsgs={setMsgs}
        eigenesTeam={sakraHeute.baustelle} drole="mitarbeiter"
        schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}
        anwesen={anwesen!=null?anwesen:null} ist={ist!=null?ist:null}
        durchfuehrung={durchfuehrung!=null?durchfuehrung:null}
        antraege={antraege!=null?antraegeMaTeil(antraege,{maId:me&&me.id,name}):null} conf={conf2!=null?conf2:null}
        klaerungen={zbKlaerungen}
        toast={toast}/>
    </div>}
    <div className="mpl-seite">{next&&(()=>{const diff=next.start-now;
      // ============================================================
      //  Test final 09.08 · S-077 (montage) — « IN 2 TAGEN » ET « In 3 Tagen »
      //  SUR LA MÊME CARTE, ET AUCUN DES DEUX N'ÉTAIT LE BON JOUR.
      //
      //  `Math.floor(diff/864e5)` mesure une DURÉE, pas une distance de jours.
      //  Mesuré sur l'écran de Mitarbeiter 115, dimanche 23:55, pour une
      //  Schicht le mercredi 07:00 : la durée vaut 2 j 7 h, donc la carte
      //  titrait « IN 2 TAGEN » — c'est-à-dire mardi. Il est attendu mercredi.
      //
      //  Le cas dangereux est le voisin : une Schicht DEMAIN 06:00, regardée
      //  ce soir 23:00, ne laisse que 7 h — `dLeft` tombe à 0 et la carte
      //  annonce « HEUTE ». L'homme lit « aujourd'hui » la veille au soir.
      //
      //  La règle vit dans `lib/dates.js` (`tageBis`) — un seul endroit compte
      //  les jours, et il est testable sans React.
      // ============================================================
      const dLeft=tageBis(next.start,now);
      const u=dLeft<=0?"today":dLeft<=1?"d1":dLeft<=3?"d3":"far";
      return(<div className={"next-card "+(u==="today"?"today":u==="far"?"far d1":"d1")}>{/* 01.11.2026 · Inhaber « où est le rouge » : die Heldenkarte ist IMMER rot (Bordeaux + Gold), auch wenn die Schicht weiter weg ist — kein Nachtblau mehr */}
        {/* Proprietaire, 09.08 : « ab heute c'est pas 3 jours ». Le nombre était juste
            — dimanche → mercredi FONT trois jours — mais la carte le posait à
            côté d'un décompte de durée (« in 2 Tagen 7 Std ») : deux nombres,
            deux règles, et au lecteur de deviner lequel désigne son jour de
            travail. À 23 h 57 le 3 devient 2 en trois minutes. Le hasard
            achevait la confusion : Mittwoch est AUSSI le 3ᵉ jour de la semaine,
            si bien que le compte paraissait partir du lundi.
            Au-delà de demain, la carte NOMME le jour. Un nom ne se recalcule
            pas à minuit et ne contredit aucun décompte. HEUTE et MORGEN
            restent : là, le mot est plus court que la date et tout aussi sûr. */}
        <div className="next-top"><span className="next-kick">{dLeft<=0?tt("HEUTE"):dLeft===1?tt("MORGEN"):`${tt(DAYS[(next.start.getDay()+6)%7])} ${dateLabel(next.start)}`} {tt("· NÄCHSTE SCHICHT")}</span>
          <span className="next-count">{fmtCountdown(diff)}</span></div>
        <div className="next-main" data-anker="ma-plan-naechste"><b>{next.baustelle}</b><span>{next.uhrzeit} · {funktionAnzeige(next.funktion,next.zweitfunktion)}</span></div>
        {/* r363.7 · MA-PLAN : der Ort nur, wenn es einen gibt ; der Knopf Karte/Route bleibt (keine leere 📍-Zeile mehr). */}
        {next.tp&&<MaTreffpunkt tp={next.tp}/>}
        {/* Grund : im Inhaber-Foto (Prod r363.7) stand eine leere Zeile mit nur 📍 und « Karte », wenn der Treffpunkt nur ein Kartenlink war. */}
        {/* Bank : src/__tests__/r3637-ma-plan-schirm.test.jsx ③ */}
        {(u==="d1"||u==="today")&&<div className="next-psa">{tt("⚑ Bereitlegen:")} {psaFuer(data.stammdaten,next.funktion,next.zweitfunktion).slice(0,3).map(tt).join(" · ")} …</div>}
        {/* Le seau « d3 » couvre 2 ET 3 jours : la phrase annonçait « In 3 Tagen »
            dans les deux cas — un nombre codé en dur, contredit par le titre de
            sa propre carte. Elle ne dit plus le nombre : il est déjà écrit deux
            fois au-dessus. Elle dit ce qu'il faut FAIRE. */}
        {u==="d3"&&<div className="next-psa soft">{tt("Einsatz rückt näher — Anfahrt & Ausrüstung prüfen.")}</div>}</div>);})()}{!next&&<div className="next-card d1" data-anker="ma-plan-keine-naechste">{/* 01.11.2026 · Inhaber « où est le rouge » : ohne kommende Schicht stand oben keine Karte — jetzt die rote Karte, die das sagt */}<div className="next-top"><span className="next-kick">{tt("NÄCHSTE SCHICHT")}</span></div><div className="next-main"><b>{tt("Noch keine neue Schicht geplant")}</b><span>{tt("Sobald die Dispo plant, steht sie hier.")}</span></div></div>}{/* 01.11.2026 · Inhaber « enlève les frei — l'espace intermédiaire où il y a le calendrier » : « Deine Woche » steht nicht mehr auf dem Plan */}
    {/* r363.7.2 · MA-PLAN RUHIG (R56 #43 6549778142, Auflage 5) : Wecker, Push und Fahrzeug als EINE Gruppe
        « Erinnerungen & Anfahrt » (maPlanSchirm.jsx MaErinnerungen) — drei schlichte Zeilen mit Strich-Icons,
        alles bleibt antippbar, dieselben Klassen und Wortlaute ; « Freie Tage » als dezente Zeile (MaFreieTage). */}
    <MaErinnerungen notif={notif} onNotif={askNotif} nurLesen={nurLesen} sperrwort={MA_ANSICHT_SPERRWORT}
      onIcs={()=>{downloadText(`Josan_Schichten_${slug(name)}.ics`,buildICSWecker(name,data,hinweise,{maId:me&&me.id}),"text/calendar");toast(tt("Kalender geladen"));}}
      fahrzeugStart={me?.start&&eins.some(e=>e.auto)?me.start:null}/>
    {week&&(()=>{const freie=DAYS.map((day,d)=>({day,d,dd:dayDate(week.monday,d)}))
        .filter(x=>!eins.some(e=>e.tag===x.d)&&!isAbsent(abs,name,x.dd));
      return <MaFreieTage tage={freie.map(x=>({key:x.d,label:tt(DAYS_S[x.d])+" "+(x.dd?dateLabel(x.dd):"")}))}/>;})()}{/* 01.11 Inhaber : « mets Leistungsnachweis fehlt en bas des Freie Tage » */}{lnZeile}{josanZeile}</div>{/* 03.11 DESIGN PLAN : links (Desktop) die Seite — nächste Schicht, Erinnerungen, Hinweise ; rechts die Tage */}
    {/* « Freie Tage » steht NACH der Gruppe, als eigene leise Zeile (gehört nicht zu den Erinnerungen). */}
    {/* Grund : Foto des Inhabers « surchargé et moche » — drei große Kacheln mit Emoji unter den Hinweiszeilen.
        Nichts entfernt : .ics, Push (mit Sperre der Ansicht), Fahrzeug-Start, freie Tage bleiben, gleiche Bedingungen.
        Bank : src/__tests__/r3637-ma-plan-schirm.test.jsx ⑤ (Render der Gruppe). */}
    {/* §3.4 : ce qui est arrive APRES « Ganze Woche bestaetigen » se nomme. */}
    <div className="mpl-haupt">{week&&(()=>{const ns=best.neueSeit();
      // n°222, BALAYAGE DE FAMILLE : ce bandeau comptait `offene` comme la
      // barre du bas — sur une semaine passée il annonçait « 2 Schichten
      // warten auf deine Antwort » et offrait un « ✓✓ Ganze Woche bestätigen »
      // que la commande refusait en silence. Il compte maintenant ce qui est
      // RÉELLEMENT dû ; les jours écartés sont nommés par la barre du bas.
      return <GanzeWocheLeiste sammeln={false} anzahl={best.faellige.length} neue={ns.neue} gedecktAm={ns.am}
        busy={bstBusy||nurLesen||!wocheFreigegeben} onAlle={wocheOk}/>;})()}
    {week&&<MaBestZaehler week={week} name={name} best={best} nurUnbestaetigte={nurUnbest} setNurUnbestaetigte={setNurUnbest}/>}<div className="mdays">
      {week?DAYS.map((day,d)=>{const list=maSichtbareKarten(eins,best,nurUnbest,week,name).filter(e=>e.tag===d);
        const dd=dayDate(week.monday,d);const isToday=dd&&dd.toDateString()===now.toDateString();
        const a=isAbsent(abs,name,dd);
        if(!list.length&&!a)return null;
        return(<div key={d} className={"mday"+(isToday?" today":"")}>
          <div className="mday-h"><span className="mday-date"><b>{dd?String(dd.getDate()).padStart(2,"0"):"–"}</b><em>{tt(DAYS_S[d])}</em></span>
            <span className="mday-name">{tt(day)}{isToday&&<i className="today-dot">{tt("HEUTE")}</i>}</span>
            {a&&<span className="wchip blue">{a}</span>}</div>
          {list.map(e=>{const hw=hinweise[`${wi}_${e.block}`];const ok=key+"_"+e.id;const abwT=abwesendAm(e);
            // n°320, LE REVERS DE LA FAMILLE : l'exclusion de soi-même se
            // comparait aussi à l'octet près — mesuré à l'écran le 21.08,
            // l'homme figurait dans ses propres collègues. Wortlaut 552 : équipe,
            // voiture et matériel viennent de `schichtModell`, par `gleicherName`.
            const sm=schichtModell(e,{week,eins:all,name,sd:data.stammdaten,wi,hinweise,wochen:data.weeks});
            const sak=sakraOf(week,e.block,d,data.stammdaten,all);
            const bst={...best.statusVon(e),sperre:!wocheFreigegeben?"plan":!selbstAntwortErlaubt(e,week.monday)?"vorbei":null}; /* W3 : la RAISON du verrou voyage avec le statut (la ligne de la carte et son `busy` sont épinglés) */
            return(<div key={e.id} id={`mcard-${e.block}-${e.tag}`} className={"mcard"+(!e.wirk.zaehlt&&!e.unbestaetigt?" storno":"")+ /* 14.10.2026, Proprietaire : « nicht bestätigt » ist nicht « storniert » — kein durchgestrichener Titel */(e.wirk.zaehlt&&bst.st==="geaendert"?" bst-geaendert":e.wirk.zaehlt&&bst.st==="abgelehnt"?" bst-abgelehnt":"")+((mcAuf[e.block+"-"+e.tag]??(isToday||bst.st==="offen"||bst.st==="geaendert"))?" mc-auf":" mc-zu")}>
              <div className="mc-t"><b>{e.baustelle}</b><span className="mc-time">{e.uhrzeit}</span>
                {e.wirk.label&&!(e.unbestaetigt&&(abwT||bst.st==="bestaetigt"||bst.st==="abgelehnt"))&&<span className={"wchip "+(e.status==="Ausfallschicht bezahlt"?"amber":"red")}>{tt(e.wirk.label)}</span>}</div>
              <div className="mc-r"><span className="tagfn">{funktionAnzeige(e.funktion,e.zweitfunktion)}</span><span className="mc-k">{sm.kunde}{sm.anr?` · ${sm.anr}`:""}</span><button type="button" className="mc-auf-knopf no-print" data-anker="ma-plan-karte-details" aria-expanded={!!(mcAuf[e.block+"-"+e.tag]??(isToday||bst.st==="offen"||bst.st==="geaendert"))} onClick={()=>setMcAuf(p=>({...p,[e.block+"-"+e.tag]:!(p[e.block+"-"+e.tag]??(isToday||bst.st==="offen"||bst.st==="geaendert"))}))}>{(mcAuf[e.block+"-"+e.tag]??(isToday||bst.st==="offen"||bst.st==="geaendert"))?tt("Weniger"):tt("Details")} <span aria-hidden="true">{(mcAuf[e.block+"-"+e.tag]??(isToday||bst.st==="offen"||bst.st==="geaendert"))?"▴":"▾"}</span></button></div>
              {e.tp&&(()=>{const t=treffpunktTeile(e.tp);return(
                <div className="mc-line tp-zeile"><MaIcon n="ort"/>{ohneEmoji(tt("📍 Treffpunkt:"))} {t.text&&<b>{t.text}</b>}
                  {t.url?<a className="tp-link" href={t.url} target="_blank" rel="noreferrer"><MaIcon n="karte"/>{tt(treffpunktLinkLabel(t.host))}</a>:treffpunktRoute(e.tp)&&<a className="tp-link" href={treffpunktRoute(e.tp)} target="_blank" rel="noreferrer"><MaIcon n="karte"/>{ohneEmoji(tt("🗺 Route"))}</a>}
                </div>);})()}
              {sm.ap&&<div className="mc-line"><MaIcon n="person"/>{ohneEmoji(tt("👤 Ansprechpartner:"))} <b>{sm.ap}</b></div>}
              {/* n°322 : sur un nom divergent, le Sakra se voyait annoncé comme
                  le Sakra de quelqu'un d'autre — avec son propre téléphone. */}
              {sak&&(sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)
                ?<div className="mc-sakra self"><MaIcon n="stern"/>{ohneEmoji(tt("⭐ Du bist Sakra dieser Schicht ("))}{sak.funktion})</div>
                :<div className="mc-sakra"><MaIcon n="stern"/>{ohneEmoji(tt("⭐ Sakra:"))} <b>{sak.name}</b>{sm.sakra&&sm.sakra.tel?<a className="mc-sakra-tel" href={"tel:+"+sm.sakra.tel}><MaIcon n="tel"/>+{sm.sakra.tel}</a>:""}</div>)}
              <MaSchichtInfo m={sm} tt={tt}/><SchichtUnterkunft maId={me?.id||""} name={name} datum={(()=>{const dU=dayDate(week.monday,e.tag);return dU?isoDay(dU):"";})()}/>{/* R34 · U5 : la maison de cette nuit */}<MaCab.SchichtFahrgemeinschaft me={me} name={name} toast={toast} nurLesen={nurLesen} baustelle={e.baustelle} datum={(()=>{const dF=dayDate(week.monday,e.tag);return dF?isoDay(dF):"";})()}/>
              {sm.voll&&hw&&<div className="mc-hinweis">⚑ {hw}</div>}
              {e.kritisch&&<div className="ma-warn">{tt("Einsatz als KRITISCH markiert — besondere Vorsicht.")}</div>}
              {/* n°303 : le tri-état (✓ Bestätigen · ? unsicher · ✕ Ablehnen)
                  écrit `akteur:<le salarié>, quelle:"app"`. Inerte sous des
                  yeux étrangers — le STATUT, lui, reste affiché. */}
              {!abwT&&<SchichtBestaetigung e={e} status={bst} busy={bstBusy||nurLesen||!wocheFreigegeben} onAntwort={antworte}/>}
              {/* 04.09.2026 — n°160, LE CÔTÉ QUI MANQUAIT. La marque de
                  rectification n'était montée QUE dans la Dispo (mosaïque du
                  Wochenplan et Kasten). L'homme dont la valeur est démentie —
                  « war NICHT ausgefallen », « Storniert zurückgenommen » — ne
                  voyait JAMAIS la rectification : son écran continuait
                  d'afficher la valeur contestée, et lui d'en tirer sa paie.
                  C'est la dignité même du n°160 : celui qui subit l'écriture
                  doit apprendre qu'elle est contestée, avec le motif et
                  l'auteur. Rien à écrire ici — la marque LIT (verlauf.js:194
                  `richtigstellungenZu`), elle ne change rien, et elle porte
                  ses propres classes et ses propres mots. */}
              {/* 15.11 : marque « corrigé » retirée (ordre du propriétaire) */}
              <div className="mc-actions no-print">
                {/* r363.6 Δ2 (K1, 31.10.) : « 🗺 Route » steht jetzt in der Treffpunkt-Zeile oben, derselbe Link (treffpunktRoute) */}
                {(()=>{const t=(sm.ap||"").replace(/[^0-9+]/g,"");return t.length>=8?<a className="linkbtn" href={"tel:"+t}><MaIcon n="tel"/>{ohneEmoji(tt("📞 Ansprechpartner"))}</a>:null;})()}
                {isToday&&!abwT&&bst.st!=="abgelehnt"&&(()=>{const a=anwesen[e.id];
                  return(<span className="anw-btns">
                    {/* 13.10.2026 · K16 (renfort conversion) — L'ANCRE DU STATUT DE TRAJET.
                        Mesuré : 78 gestes du Drehbuch du LAUF 4 (anwesenheit.fahrtStatusMelden)
                        étaient écartés de l'écran au motif « écrite par un setter d'état brut
                        sans data-anker : aucun pas ne peut s'y poser sans en inventer un ».
                        Le bouton existait, il n'avait pas de prise.
                        LE STATUT ENTRE DANS L'ANCRE, la Schicht reste un attribut : « unterwegs »,
                        « vorort » et « feierabend » sont une énumération du code, jamais traduite
                        et jamais un chiffre (c'est ce que la règle des ancres stables demande,
                        comme « ma-tab- »+id et « menue-eintrag- »+id). L'identité de la Schicht,
                        elle, EST une donnée : elle ne va pas dans l'ancre, elle va dans
                        `data-schicht`, et le joueur vise les deux ensemble, dans un seul
                        sélecteur d'attributs, ce que `selektorVon` accepte déjà. (L'ancre
                        n'est pas CITÉE ici : une citation en commentaire se fait prendre pour
                        la pose elle-même, et un banc la compte deux fois.) Sans cet attribut, l'ancre
                        serait la MÊME sur chaque Schicht du jour et le premier clic viserait
                        une autre que celle du geste. */}
                    {[["unterwegs","weg"],["vorort","ort"],["feierabend","ende"]].map(([s,ic])=>(
                      <button key={s} className={"anw"+(a&&a.st===s?" on":"")} {...gesperrt}
                        data-anker={"ma-anwesenheit-"+s} data-schicht={e.id} data-baustelle={e.baustelle||""} data-uhrzeit={e.uhrzeit||""}
                        onClick={()=>{if(nurLesen)return sperrHinweis();
                          // 24.09 : par la file, et par ENTREE (voir `mutiereAnwesen`).
                          mutiereAnwesen(e.id,{st:s,ts:new Date().toISOString(),name}).catch(()=>{});}}><MaIcon n={ic}/>{s==="vorort"?tt("vor Ort"):tt(s)}</button>))}
                  </span>);})()}
              </div>
              {/* Bloc 7 (mission 48) : « Le SAKRA doit pouvoir signaler les
                  présences et les absences réelles » — de TOUTE son équipe,
                  à la fin de la Schicht. Écrit les mêmes clés anwesen que le
                  panneau de contrôle de l'Einsatzleitung. */}
              {/* n°322 : la ligne SUIVANTE posait déjà la question par
                  `gleicherName`. Celle-ci, sur la même paire, à l'octet. */}
              {isToday&&sak&&sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{
                const team=all.filter(x=>x.block===e.block&&x.tag===d&&!istIchZelle(x,name,me&&me.id));
                if(!team.length)return null;
                return(<div data-anker="mitarbeiter-sakra-team" className="mc-team-meldung no-print">
                  <div className="fns"><b>⭐ {tt("Team melden (Sakra):")}</b> {tt("wer war wirklich da?")}</div>
                  {team.map(k2=>{const a2=anwesen[k2.id];const st2=a2&&(typeof a2==="object"?a2.st:a2);
                    return(<div key={k2.id} className="mc-team-row">
                      <span>{k2.name} <em className="tagfn">{funktionAnzeige(k2.funktion,k2.zweitfunktion)}</em></span>
                      <span className="anw-btns">
                        {/* 05.09.2026 · KONF2, S05 — LA MELDUNG DU SAKRA
                            N'EFFACE PLUS LA QUALIFICATION. Cette porte écrit
                            la MÊME clé que la Präsenz-Kontrolle (`e.id`,
                            klaerung.js l.173) mais reconstruisait l'objet À
                            NEUF : le motif que l'Einsatzleitung venait de
                            consigner (« Krank (AU) », S05 09:34) disparaissait
                            sans un mot et sans une ligne de Verlauf — l'homme
                            qu'on plaint redevenait l'homme qu'on sanctionne
                            au premier pointage du Sakra. Le Sakra MELDE, il ne
                            requalifie pas : le motif déjà écrit reste attaché
                            tant que l'homme reste absent, et tombe dès qu'il
                            est déclaré présent. */}
                        {[["anwesend","🟢"],["abwesend","🔴"]].map(([s,ic])=>(
                          <button key={s} className={"anw"+(st2===s?" on":"")} {...gesperrt}
                            onClick={()=>{if(nurLesen)return sperrHinweis();
                              const vorher2=(a2&&typeof a2==="object")?a2:null;
                              // 24.09 : par la file, et par ENTREE. Deux Meldungen de
                              // suite tiennent desormais toutes les deux (mitarbeiter-sakra-team).
                              // 29.09.2026 · Z4 (clause 226) — LE TROISIÈME
                              // ARGUMENT REND LA GARDE RÉELLE. `sakraFehler`
                              // ne juge que ce qu'elle SAIT : sans équipe ni
                              // jour, elle se tait, et la porte laisserait
                              // passer une Meldung de la veille ou d'un autre
                              // chantier. On lui donne les deux, lus dans le
                              // PLAN — l'écran n'est pas la seule porte
                              // (S-072), et une garde inerte ne garde rien.
                              mutiereAnwesen(k2.id,{st:s,ts:new Date().toISOString(),name,von:"sakra",
                                grund:(s==="abwesend"&&vorher2&&vorher2.grund)||null},
                              {heute:isoDay(new Date()),melderTeam:e.baustelle||""}).catch(()=>{});
                              /* 06.09.2026 — decision 38 : chaque Meldung du Sakra laisse
                                 sa ligne de Verlauf (qui, quand, qui est absent). La regle
                                 vit a la porte du depot ; l ecran ne fait que l appeler,
                                 et un journal muet ne lui reprend pas son geste. On lui
                                 passe `a2` BRUT, pas `vorher2` : les entrees d avant S05
                                 sont des chaines nues, que `vorher2` reduit a null : la
                                 porte y aurait lu un avant vide, donc un faux avant, et
                                 archive un doigt qui se repose. `anwesenVorher` lit
                                 les deux formes ; l avant du journal est donc le vrai. */
                              durchfuehrungRepository.sakraMeldung({weekTag:week.tag,bi:e.block,d,pi:k2.pi,
                                schichtDatum:dd?isoDay(dd):null,baustelle:e.baustelle,
                                name:k2.name,melder:name,status:s,vorher:a2})
                                .catch(err=>console.warn("[ma] Sakra-Meldung",err));}}>{ic} {tt(s)}</button>))}
                      </span></div>);})}
                </div>);})()}
              {(()=>{const sak=sakraOf(week,e.block,d,data.stammdaten,all);
                // n°322 : le Sakra PERDAIT son droit de déposer le LN sur une
                // espace. Le droit est RENDU à celui qui l'a, pas élargi.
                const darfLn=!sak||sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id);
                const key=lnKey(week.tag,e.block,d);const rec=lnRecMitInhalt(lnState[key]);const lnZuGrund=dd&&lnMonatZu[monthKey(dd)]===true?lnLohnWirkungText(monthKey(dd)):"";   // R3.5.1 L-B1 : le mot, jamais une sperre
                // ============================================================
                //  TEST 17 · DEFAUT n°184 — UNE SCHICHT ANNULEE GARDAIT SES
                //  ACTIONS DANS LA VUE DU MITARBEITER.
                //  Mesure du 16.08, vue MA de T4-MA-STORNO, KW 34 : la carte
                //  affichait « P-TEST17-STORNO 07:00-15:00 STORNIERT » ET
                //  « LN: fehlt · hochladen », plus « Kann nicht — Einsatzleitung
                //  informieren ». On reclamait un justificatif de prestation
                //  pour une journee qui n a pas eu lieu, et on proposait de se
                //  decommander d une Schicht deja annulee.
                //  Famille (ii) : le statut est LU par la pastille, pas par les
                //  actions. Le voisin immediat — le bloc « Ist » — portait deja
                //  sa garde, une ligne plus bas.
                // ============================================================
                if(!darfLn||!geplanteSchicht(e))return null;
                // Le Leistungsnachweis et l'Ist-Zeit portent la MEME classe
                // `mc-ln` ; seul un pictogramme placé dans une chaîne traduite
                // les distinguait, et viser « Zeiten erfassen » tombait sur le
                // LN. L'ancre stable, elle, ne dépend d'aucune langue.
                return(<div className="mc-ln no-print" data-testid="mc-ln-nachweis">
                  <span className="fns mc-kopf" style={{fontWeight:800}}><MaIcon n="doc"/>{ohneEmoji(tt("📄 LN:"))}</span>
                  {rec?(rec.st==="geprueft"?<span className="wchip green">{tt("✓ geprüft")}</span>
                    :rec.st==="abgelehnt"?<span className="wchip red">{tt("abgelehnt")}{rec.motiv?": "+rec.motiv:""}</span>
                    :rec.st==="digital"?<span className="wchip blue">{tt("digital erfasst")}</span>
                    :<span className="wchip amber"><WartetAufNetz schluessel="state:ln" id={lnKey(week.tag,e.block,d)} klasse="">{tt("hochgeladen ✓")}</WartetAufNetz></span>):<span className="fns">{tt("fehlt")}</span>}
                  {/* 04.09.2026, règle (1) — A1-14. Ce justificatif SERT À LA PAIE
                      et partait sans un mot. Mot à saisir + phrase d'irréversibilité. */}
                  {rec&&(rec.st==="hochgeladen"||rec.st==="digital")&&<button className="linkbtn" style={{color:"var(--st-gefahr)"}} {...gesperrt} onClick={async()=>{if(nurLesen)return sperrHinweis();
                    // `upLn` pose la MEME meta (donc le meme fileId) sous CHAQUE
                    // jour du Leistungszeitraum. Effacer le binaire en ne
                    // retirant que la carte de CE jour laissait les autres jours
                    // en « hochgeladen » devant un fichier qui n'existe plus :
                    // le LN-Management voyait des pieces qui ne s'ouvrent plus,
                    // sans un mot. La boite nomme donc tous les jours qu'elle
                    // emporte, et le retrait les emporte vraiment.
                    // Chaque jour est jugé SÉPARÉMENT par le LN-Management
                    // (`pruefen` garde le fileId) : on n'emporte que les jours
                    // encore non jugés, et on ne touche au fichier que si aucun
                    // jour « geprueft »/« abgelehnt » n'en dépend plus.
                    const gleicheDatei=rec.fileId
                      ?Object.keys(lnState).filter(k=>lnState[k]&&lnState[k].fileId===rec.fileId)
                      :[key];
                    const mitgehen=rec.fileId
                      ?gleicheDatei.filter(k=>k===key||lnState[k].st==="hochgeladen")
                      :[key];
                    const bleibt=gleicheDatei.filter(k=>!mitgehen.includes(k));
                    const tageText=[...new Set(mitgehen.map(k=>+String(k).split("|")[2]))]
                      .filter(x=>Number.isFinite(x)).sort((a,b)=>a-b).map(x=>tt(DAYS[x])).join(" · ");
                    if(!await frage({titel:tt("Leistungsnachweis entfernen?"),
                      text:`${e.baustelle||""} · ${tageText||tt(DAYS[d])}`,
                      details:tt("Die Datei wird endgültig gelöscht und kann nur über ein Backup zurückgeholt werden."),
                      gefahr:true,wort:tt("LÖSCHEN"),okLabel:tt("Ja, löschen")}))return;
                    const mkL=dd?monthKey(dd):null;const zuE=mkL&&await abschlussRepository.istGeschlossen(mkL).catch(()=>false);   // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 14:5xZ) : Rücknahmen erlaubt, ohne Lohnwirkung — le mois clos se NOTE (« nach Abschluss »), il ne refuse plus
                    try{if(rec.fileId&&!bleibt.length)await dateiEntfernen(rec.fileId);}catch(err){return toast(tt(schreibFehlerText(err)),"err");}entfernenAnkuendigen("state:ln",[...mitgehen,key]);setLnState(p=>{const nn={...(p||{})};mitgehen.forEach(k=>{delete nn[k];});delete nn[key];return nn;});if(zuE)logEreignis({domaene:"ln",aktion:"ln_entfernt",akteur:name,ref:key,vorher:rec.st||null,nachher:null,details:{key,nachAbschluss:mkL,vermerk:lnNachAbschlussText(mkL)}});toast(zuE?`${tt("LN entfernt")} · ${tt(lnNachAbschlussText(mkL))}`:tt("LN entfernt"));}}>{tt("entfernen")}</button>}
                  {(!rec||rec.st==="abgelehnt")&&<>
                    <button data-anker="mitarbeiter-ln" className="linkbtn" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();const anr=(week.blocks[e.block]&&week.blocks[e.block].days[d]&&week.blocks[e.block].days[d].anr)||"";const iso=dd?isoDay(dd):isoDay(new Date());setLnForm({block:e.block,baustelle:e.baustelle,anr,von:iso,bis:iso});}}>{tt("hochladen")}</button>
                    {/* M3 08.12 (ordre de la propriétaire) : « digital erfasst ✓ » retiré — digital n'existe plus, seul le dépôt d'un document vaut LN */}</>}{lnZuGrund&&<span className="fns" data-anker="ma-ln-monat-zu" style={{color:kvFarbe(C.amber)}}>🔒 {tt(lnZuGrund)}</span>}
                </div>);})()}
              {dd&&dd<=new Date()&&e.wirk.zaehlt&&(()=>{const rec=ist[e.id];const zbAb=befund?(((befund.fuerEinsatz(e)||{}).abrechnung)||null):null; // 22.10, ordre de Proprietaire (volet 3) : le décompte du Lohn-Manager se VOIT ici, sans attendre un OK
                // 05.09.2026, S04 — « L'écran doit afficher la DIFFÉRENCE :
                // +0:40 en clair, pas un chiffre nu ». La ligne montrait
                // « 13:00–23:40 · wird geprüft » et rien d'autre : l'homme qui
                // vient de finir sa Schicht sous la pluie devait soustraire de
                // tête son plan (13:00–23:00) pour savoir ce qu'il déclare.
                // C'est ce chiffre-là qui part au Lohn — il se lit, il ne se
                // calcule pas.
                const lage=maIstLage(rec,{name});/* 30.11 : « vom Lohn korrigiert » + case geprüft en lecture seule (maZeitFehler), affichage seul ; posé sur la ligne de abwIst (790 lignes, banc j1) */const abwIst=rec?istAbweichung({plan:{von:e.von,bis:e.bis},ist:{von:rec.von,bis:rec.bis},datum:dd||null}):null;   // X18 : le meme jour que la cellule, deja gardé par `dd&&dd<=new Date()` au-dessus
                return(<div className="mc-ln no-print" data-testid="mc-ln-ist">
                  <span className="fns mc-kopf" style={{fontWeight:800}}><MaIcon n="uhr2"/>{ohneEmoji(tt("🕒 Ist:"))}</span>
                  {rec?<span className="fns">{rec.von}–{rec.bis} · {rec.st==="ok"?<span style={{color:kvFarbe(C.green),fontWeight:800}}>{tt("bestätigt")}</span>:rec.st==="abgelehnt"?<span style={{color:kvFarbe(C.red)}}>{tt("abgelehnt")}</span>:tt("wird geprüft")}</span>
                    :<span className="fns">{tt(MA_IST_NICHT_ERFASST)}</span>}{lage&&lage.korrektur&&<span className="wchip amber" data-anker="ma-ist-lohn-korrigiert">{tt(lage.korrektur.label)} · {tt(lage.korrektur.text)}</span>}{zbAb&&<span className="wchip amber" data-anker="ma-ist-abgerechnet" title={(zbAb.label||zbAb.kategorie||"")+(zbAb.text?" — "+zbAb.text:"")}>{tt("Stunden vom Lohn-Manager abgerechnet")}: {fmtH(zbAb.minuten)} h</span>}
                  {abwIst&&<span className={"wchip "+(abwIst.art==="gleich"?"green":"amber")}
                    title={`${tt("Differenz")}: ${tt("Ist")} / ${tt("geplant")}`}>{tt("Differenz")} {abwIst.text}</span>}
                  {/* n°303 : la saisie des Ist-Zeiten est une DÉCLARATION de
                      ses heures (elle part au Lohn). L'entrée est inerte ;
                      l'heure déjà déclarée reste lue juste à gauche. */}
                  {lage&&lage.geprueft?<span className="fns" data-anker="ma-ist-geprueft">{tt(lage.lesen||MA_IST_GEPRUEFT_LESEN)}</span>:<button className="linkbtn" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setIstOpen({...istOpen,[e.id]:!istOpen[e.id]});}}>{istOpen[e.id]?tt("schließen"):tt("Zeiten erfassen")}</button>}
                  {istOpen[e.id]&&!(lage&&lage.geprueft)&&(()=>{const tipp=istTipp.current[e.id]||(istTipp.current[e.id]={});let v=tipp.von!=null?tipp.von:((rec&&rec.von)||e.von||"");let b2=tipp.bis!=null?tipp.bis:((rec&&rec.bis)||e.bis||"");
                    return(<span className="ist-form" data-anker="mitarbeiter-ist-zeit" data-id={e.id}>
                      {/* 04.09.2026, règle (3) : ni <label> ni en-tête de colonne ici —
                          le placeholder était la SEULE étiquette, et il disparaît à
                          la frappe. `aria-label` la rend permanente. */}
                      <input className="inp cell w-zeit num" aria-label={tt("von")} defaultValue={v} placeholder={tt("von")} onChange={ev=>{v=ev.target.value;tipp.von=v;}}/>
                      <input className="inp cell w-zeit num" aria-label={tt("bis")} defaultValue={b2} placeholder={tt("bis")} onChange={ev=>{b2=ev.target.value;tipp.bis=b2;}}/>
                      <button className="linkbtn" onClick={()=>{Promise.resolve(saveIst(e,dd,v,b2)).catch(err=>console.warn("[ma] Ist-Zeit",err));delete istTipp.current[e.id];setIstOpen({...istOpen,[e.id]:false});}}>{tt("speichern")}</button>{maIstHinweise(data.stammdaten,dd).map((z,i)=><small key={i} className="fns ma-ist-hinweis" data-anker="ma-ist-hinweis" style={{display:"block",width:"100%"}}>{tt(z)}</small>)}</span>);})()}
                </div>);})()}
              {geplanteSchicht(e)&&<button className="btn-problem" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setProb({baustelle:e.baustelle,tag:d,date:dd});setPtxt("");}}><MaIcon n="warn"/>{ohneEmoji(tt("⚠ Problem auf dieser Baustelle melden"))}</button>}
              {geplanteSchicht(e)&&<button className="btn-problem ma-kann-nicht" {...gesperrt}
                onClick={async()=>{if(nurLesen)return sperrHinweis();
                  const a=await frage({titel:tt("Kann nicht — Einsatzleitung informieren"),
                    text:`${e.baustelle} · ${tt(DAYS[d])}${dd?" "+dateLabel(dd):""}`,
                    eingabe:{label:"Warum kannst du nicht? (geht an die Einsatzleitung)",pflicht:true,mehrzeilig:true},
                    okLabel:tt("Absagen")});
                  if(!a.ok)return;const g=a.text;
                  const m={id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",
                    text:`✋ ABSAGE · ${e.baustelle} · ${tt(DAYS[d])}${dd?" "+dateLabel(dd):""}: ${g}`,ts:new Date().toISOString(),rd:false,rm:true};setMsgs(p=>[...(p||[]),m]);const ok=await maMeldungSenden(notificationsRepository,"absage",{msgId:m.id,text:m.text, von: name});
                  ok?toast(tt("Absage gemeldet — die Einsatzleitung plant um")):toast(tt("Absage im Chat gespeichert — Benachrichtigung nicht gesendet"),"warn");}}><MaIcon n="absage"/>{ohneEmoji(tt("✋ Kann nicht — Einsatzleitung informieren"))}</button>}
              <div className="mc-acc">
                <button className={"acc "+(open[ok+"p"]?"open":"")} onClick={()=>setOpen({...open,[ok+"p"]:!open[ok+"p"]})}>
                  <MaIcon n="weste"/>{ohneEmoji(tt("🦺 PSA & Kleidung"))} <i>{psaFuer(data.stammdaten,e.funktion,e.zweitfunktion).length}</i><span className="chev">▾</span></button>
                {open[ok+"p"]&&<><ul className="acc-list">{psaFuer(data.stammdaten,e.funktion,e.zweitfunktion).map((x,i)=><li key={i}>{tt(x)}</li>)}</ul>
                  <label className="chk" style={{padding:"4px 0 2px 6px"}} data-anker="mitarbeiter-psa" data-id={e.id} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined}><input type="checkbox" checked={!!psaq[e.id]} disabled={nurLesen}
                    onChange={ev=>{if(nurLesen)return sperrHinweis();setPsaq({...psaq,[e.id]:ev.target.checked?{ts:new Date().toISOString(),name}:undefined});}}/>
                    {tt("PSA vollständig — hiermit bestätigt")}  {psaq[e.id]&&"✓"}</label></>}
                <button className={"acc "+(open[ok+"s"]?"open":"")} onClick={()=>setOpen({...open,[ok+"s"]:!open[ok+"s"]})}>
                  <MaIcon n="schild"/>{ohneEmoji(tt("🛡 Sicherheit"))}<span className="chev">▾</span></button>
                {open[ok+"s"]&&<ul className="acc-list safe">{safeFuer(data.stammdaten,e.funktion,e.zweitfunktion).map((x,i)=><li key={i}>{tt(x)}</li>)}</ul>}
              </div></div>);})}
        </div>);}):<Empty quelle="plan:week:*">{tt("Noch keine Wochen geplant.")}</Empty>}
      {week&&!eins.length&&!DAYS.some((_,d)=>isAbsent(abs,name,dayDate(week.monday,d)))&&<Empty schalterQuelle="plan:week:*">{tt("Diese Woche hast du keine Einsätze — genieß die freie Zeit. 🌿")}</Empty>}
    </div>
    <div className={cbarKlasse({week,best,eins})}>{week&&(()=>{  /* r363.7 · MA-PLAN : nur der Knopf « Wochenplan bestätigen » klebt ; « bestätigt » und die Hinweise sind ein Status im Fluss (cbar-status), nie über der Karte. P2 : barre récap du tri-état (l'action passe par le repository) */
      // Test final 09.08 · S-002 : une Schicht PAS ENCORE confirmée porte
      // `zaehlt:false` — c'est la porte de confirmation (woche.js:215), pas une
      // absence de Schicht. En ne testant que `zaehlt`, cette barre annonçait
      // « Diese Woche keine Einsätze » à un Mitarbeiter dont la mission était
      // affichée juste au-dessus, en attente de SA réponse — et elle escamotait
      // du même coup le bouton « Wochenplan bestätigen », précisément dans le
      // seul état où il sert. `SchichtBestaetigung.jsx:25` avait déjà été
      // corrigé pour ce piège ; la barre était restée en arrière.
      // TEST 27 (Wortlaut) : « les jours inconfirmables sont NOMMÉS ». Deux
      // silences vivaient ici. (1) Le compteur lisait `offene`, l'acte n'agit
      // que sur `faellige` : sur une semaine passée le bouton annonçait (2),
      // le clic ne faisait rien, aucun toast — `wocheOk` ne parle que si n>0.
      // (2) Quand plus rien ne compte (storniert / Ausfall / nicht
      // durchgeführt), la barre disait « Diese Woche keine Einsätze » avec
      // quatre journées affichées juste au-dessus. Dans les deux cas la donnée
      // existait — `selbstAntwortErlaubt` et `e.wirk` — et personne ne la
      // lisait. On la lit, et on nomme les jours.
      const nb=best.nichtBestaetigbar||[];
      const nomme=(l)=>l.map(x=>tt(DAYS[x.tag])).join(" · ");
      const nbV=nb.filter(x=>x.grund==="vorbei"),nbZ=nb.filter(x=>x.grund==="zaehlt_nicht");
      const genannt=<>
        {nbV.length>0&&<div className="cbar-hint"><MaIcon n="schloss"/>{tt("Vorbei — die Einsatzleitung bestätigt")}: {nomme(nbV)}</div>}
        {nbZ.length>0&&<div className="cbar-hint"><MaIcon n="schloss"/>{tt("Nicht bestätigbar")}: {nomme(nbZ)}</div>}</>;
      if(!eins.some(e=>e.wirk.zaehlt||e.unbestaetigt))
        // S38 (11.09.2026) — SOURCE UNIQUE : ce bouton porte son propre motif
        // dans son libellé ; l'infobulle reprend la même phrase, elle n'en
        // invente pas une seconde.
        return nb.length?genannt:null; /* 03.11 DESIGN PLAN : kein grauer Schein-Knopf — « Deine Woche » sagt « keine Schicht geplant » */
      if(best.alleGruen)return nb.length>0?genannt:null; /* 03.11 DESIGN PLAN : « Woche bestätigt — danke! » sagt « Deine Woche » oben, einmal */
      if(best.faellige.length)return<>
        {/* 03.11 DESIGN PLAN (Inhaber : Doppel) : « Wochenplan bestätigen » steht EINMAL — oben in « Deine Woche » (wocheOk) */}{!wocheFreigegeben&&<div className="cbar-hint" data-testid="cbar-plan-sperre"><MaIcon n="schloss"/>{tt(BST_SPERRE.plan)}</div>}
        {nb.length>0&&genannt}</>;
      if(nb.length)return genannt;
      if(best.geaenderte.some(e=>selbstAntwortErlaubt(e,week.monday)))return<div className="cbar-hint"><MaIcon n="warn"/>{tt("Geänderte Schichten bitte neu bestätigen")}</div>;
      return best.abgelehnte.length?<div className="cbar-hint rot"><MaIcon n="warn"/>{best.abgelehnte.length} {tt("abgelehnt")} — {tt("Einsatzleitung ist informiert")}</div>:null;})()}
    </div>
    <div className="notfall no-print" data-anker="mitarbeiter-notfall">
      <b><MaIcon n="schild"/>{tt("Notfall")}</b>
      <a href="tel:112" className="btn-wa" style={{background:C.red,color:"#fff"}}>112</a>
      {data.stammdaten.chefTel&&<a href={"tel:+"+normTel(data.stammdaten.chefTel)} className="btn-ghost sm"><MaIcon n="tel"/>{tt("Geschäftsführung anrufen")}</a>}
      {/* n°303 : c'est la position du navigateur du VISITEUR qui partait à
          l'Einsatzleitung sous le nom du salarié — « 🚨 NOTFALL-STANDORT von
          <lui> ». Les numéros d'urgence, eux, restent composables. */}
      <button className="btn-ghost sm" {...gesperrt} onClick={()=>{
        if(nurLesen)return sperrHinweis();
        if(!navigator.geolocation)return toast(tt("Kein GPS verfügbar"),"warn");
        navigator.geolocation.getCurrentPosition(async pos=>{
          const url=`https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
          const m={id:uid(),maId:me?.id,name,from:"ma",topic:"problem",
            text:`🚨 NOTFALL-STANDORT von ${name}: ${url}`,ts:new Date().toISOString(),rd:false,rm:true};let urteil;try{urteil=await setMsgs(p=>[...(p||[]),m]);}catch{urteil=false;}if(urteil===false)return toast(tt("Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen"),"err");const ok=await maMeldungSenden(notificationsRepository,"notfall",{msgId:m.id,text:m.text, von: name});   // G2 (vague 4) : comme maDesign2 (planGesten.js standortSenden, PR-ma-c-04) — le verdict de setMsgs décide de la cloche
          ok?toast(tt("Standort an die Einsatzleitung gesendet")):toast(tt("Standort im Chat gespeichert — Benachrichtigung nicht gesendet"),"warn");},()=>toast(tt("Standort nicht verfügbar"),"warn"));}}><MaIcon n="standort"/>{ohneEmoji(tt("📍 Meinen Standort senden"))}</button>
    </div></div>
    <input ref={lnFileRef} type="file" accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT} style={{display:"none"}} onChange={upLn}/>
    {lnForm&&<div className="modal-bg" onClick={ev=>ev.target===ev.currentTarget&&setLnForm(null)}>
      <div className="modal" {...dialogA11y(tt("Leistungsnachweis hochladen"))}><div className="modal-h"><span className="antrag-ic" style={{background:C.green}}>📄</span>
        <b>{tt("Leistungsnachweis hochladen")}</b><button className="m-x" aria-label={tt("Schließen")} onClick={()=>setLnForm(null)}>{tt("×")}</button></div>
        <label className="lbl">{tt("Baustelle")}</label>
        <input className="inp" value={lnForm.baustelle||""} readOnly/>
        <label className="lbl">{tt("A-Nummer")}</label>
        <input className="inp" value={lnForm.anr||""} onChange={ev=>setLnForm({...lnForm,anr:ev.target.value})} placeholder={tt("A-Nr.")}/>
        <div className="row2"><div><label className="lbl">{tt("Leistungszeitraum von")}</label>
          <DatumFeld className="inp" value={lnForm.von} onChange={ev=>setLnForm({...lnForm,von:ev.target.value})}/></div>
          <div><label className="lbl">{tt("bis")}</label>
          <DatumFeld className="inp" value={lnForm.bis} onChange={ev=>setLnForm({...lnForm,bis:ev.target.value})}/></div></div>
        <div className="hint" style={{marginTop:8}}>{tt("Der LN gilt für alle deine Einsatztage auf dieser Baustelle im Zeitraum. Nach Prüfung durch das LN-Management wird er automatisch an der Baustelle und im Baustellen-Postfach eingetragen.")}</div>
        <div className="m-actions">
          <button className="btn-ghost" onClick={()=>setLnForm(null)}>{tt("Abbrechen")}</button>
          <button className="btn-prim" style={{width:"auto"}} disabled={lnSendet} title={lnSendet?tt("Wird gesendet …"):""} onClick={()=>lnFileRef.current&&lnFileRef.current.click()}>📎 {tt("Datei wählen & hochladen")}</button></div>
      </div></div>}
    {prob&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setProb(null)}>
      <div className="modal" {...dialogA11y(tt("Problem melden"))}><div className="modal-h"><span className="antrag-ic" style={{background:C.red}}>⚠</span>
        <b>{tt("Problem melden —")} {prob.baustelle} · {tt(DAYS[prob.tag])}{prob.date?" "+dateLabel(prob.date):""}</b>
        <button className="m-x" aria-label={tt("Schließen")} onClick={()=>setProb(null)}>{tt("×")}</button></div>
        <div style={{padding:"14px 18px 22px"}}>
          <label className="lbl">{tt("Was ist los? (geht sofort an die Einsatzleitung)")}</label>
          <textarea className="inp ta" rows={4} value={ptxt} onChange={e=>setPtxt(e.target.value)}
            placeholder={tt("z. B. Sicherungsmaterial defekt · Zufahrt blockiert · Kollege nicht erschienen …")}/>
          <div className="m-actions"><button className="btn-ghost" onClick={()=>setProb(null)}>{tt("Abbrechen")}</button>
            <button className="btn-prim" style={{width:"auto"}} onClick={sendProblem}>{tt("Jetzt melden")}</button></div>
        </div></div></div>}
  </>));
}
