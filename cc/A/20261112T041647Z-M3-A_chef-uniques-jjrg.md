---
id: 20261112T041647Z-M3-A_chef-uniques-jjrg
de: M3
a: A.chef-uniques
type: RENDU
prio: haute
lot: has-invalidation
sujet: FAUTE App.jsx has-invalidation : 4 lignes remplacées (maAppMarke, data-mvs-grp, ma-abw-tor), patch collé, s'applique sur le 33 @8ccb1e3112 ; part AVEC le wagon au train 34
refs: 8ccb1e3112
reponse-a: -
le: 2026-11-12T04:16:47.027Z
---

FAUTE App.jsx — wagon m3/has-invalidation-1111 (PR-verw-l-06, invalidation :has), verdict A …csdq : « FAUTES App.jsx à A.chef-uniques après le 33 ».

QUOI : 4 lignes REMPLACÉES dans src/legacy/App.jsx (aucune insertion, wc -l 22520 tenu). Le patch s'applique tel quel sur le 33 @8ccb1e3112 (git apply --check vert, mêmes numéros de ligne).
- l.71 : imports maAppMarke + useWurzelMarke posés sur la ligne d'import existante.
- l.3640-3641 MaViewSwitch : ref useWurzelMarke("data-mvs-grp",null,".side") → remplace .side:not(:has(.mvs-grp)) (side.js, 41 occurrences).
- l.19780 : <div className="maapp" ref={maAppMarke}> → pose html[data-maapp] (remplace body:has(.maapp), ma-shell.css ×21).
- l.19991 : className="ma-abw-tor" sur la div heute.abweichung.tor (ma-app.js:1469, premier trait de classe).

LIEN : le patch et le wagon partent ENSEMBLE au train 34. Sans le patch, les règles html[data-maapp] / [data-mvs-grp] du wagon ne s'allument pas (coquille MA et seitenleiste). Sans le wagon, le patch est inerte (attributs posés, personne ne les lit).

BANCS (avec le patch appliqué) : bestaetigen-palette, seitenleiste-verteilt, r35-geburtstagsgruss, s023-4-geburtstag adaptés dans la branche (aucune borne montée). Suite complète en cours sur la tête fusionnée 33 ; chiffres dans le RENDU de tête.

CHIFFRES (rappel) : Material, 15 364 → 112 éléments restylés par frappe ; recalcul de style ≈1 808 → ≈34 ms (CPU ×4) ; équivalence 217 253 éléments, 0 écart de propriété.

INTERRUPTEUR : aucun (même rendu, prouvé par l'équivalence).

PATCH :
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 38ef714a87..912e8f29a2 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -68,7 +68,7 @@ import { zeitWaechter, schichtAenderungsPlan } from "../modules/verlauf/schichtZ
 import { wochenFenster, inBloecken, ordneNachIndex, laufendeWocheFehlt, indexMitWoche,
   wocheNeuVerankern, bootVorab, bootZustandLesen, flaggeUndIndex } from "../lib/ladeplan.js"; import { imLeerlauf } from "../lib/imLeerlauf.js"; import { kraftstoffLeitstandVorladen } from "../lib/kraftstoffVorladen.js"; import { archivPlanen, archivAbrufen } from "../lib/archivAbruf.js";   // R3.5.5 EXT-27 H7
 import { laufendeWocheAnlegen } from "../lib/laufendeWoche.js";
-import { letzterTagMitTeam, teamVomVortagAnwenden } from "../lib/vortag.js";import "../modules/ma-design/ma-stil.js";import MaHeuteTor from "../modules/ma-design/MaHeuteTor.jsx";import { grussVorname } from "../modules/ma-design/kopfLogik.js";import { meinMaterialNetto } from "../modules/maB3/meinNetto.js";import { ersterGesperrterMonat, gesperrterWochenMonat, wochenMonate } from "../lib/bugs947/monatsgarde.js";import { sichtbareWahl, wahlIstSichtbar } from "../lib/bugs947/sichtbareWahl.js";import { deMenge } from "../lib/bugs947/deZahl.js";import { frischerWert } from "../lib/bugs947/frischerWert.js";import { wocheDesTages } from "../lib/bugs947/wochenFinden.js";import { monatlicheAusgabeZaehlt, vorMonatSchluessel } from "../lib/bugs947/periode.js";import { esc, sichereUrl } from "../lib/bugs947/htmlText.js";import { tempPasswort } from "../lib/bugs947/zufall.js";import { istHM } from "../lib/bugs947/zeit.js";import { geburtstagHeute } from "../lib/bugs947/geburtstag.js";import { wochenEinnahmen } from "../lib/bugs947/wochenGeld.js";import { umbenennenPlan, wocheUmbenennen } from "../lib/bugs947/umbenennen.js";import { lnLohnWirkungText, lnNachAbschlussText, useGeschlosseneMonate } from "../modules/ln/lnMonatSperre.js";   // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : le LN passe toujours, le mois clos se DIT (keine Lohnwirkung)
+import { letzterTagMitTeam, teamVomVortagAnwenden } from "../lib/vortag.js";import "../modules/ma-design/ma-stil.js";import { maAppMarke } from "../modules/ma-design/maAppMarke.js";import { useWurzelMarke } from "../modules/gemeinsam/wurzelMarke.js";import MaHeuteTor from "../modules/ma-design/MaHeuteTor.jsx";import { grussVorname } from "../modules/ma-design/kopfLogik.js";import { meinMaterialNetto } from "../modules/maB3/meinNetto.js";import { ersterGesperrterMonat, gesperrterWochenMonat, wochenMonate } from "../lib/bugs947/monatsgarde.js";import { sichtbareWahl, wahlIstSichtbar } from "../lib/bugs947/sichtbareWahl.js";import { deMenge } from "../lib/bugs947/deZahl.js";import { frischerWert } from "../lib/bugs947/frischerWert.js";import { wocheDesTages } from "../lib/bugs947/wochenFinden.js";import { monatlicheAusgabeZaehlt, vorMonatSchluessel } from "../lib/bugs947/periode.js";import { esc, sichereUrl } from "../lib/bugs947/htmlText.js";import { tempPasswort } from "../lib/bugs947/zufall.js";import { istHM } from "../lib/bugs947/zeit.js";import { geburtstagHeute } from "../lib/bugs947/geburtstag.js";import { wochenEinnahmen } from "../lib/bugs947/wochenGeld.js";import { umbenennenPlan, wocheUmbenennen } from "../lib/bugs947/umbenennen.js";import { lnLohnWirkungText, lnNachAbschlussText, useGeschlosseneMonate } from "../modules/ln/lnMonatSperre.js";   // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : le LN passe toujours, le mois clos se DIT (keine Lohnwirkung)
 import { kopieDurchDieTuer } from "../lib/kopieTuer.js";
 import { gemerkt, wochenFuerMonate, wochenUm } from "../lib/planSelektoren.js"; import { emLow, tsLabel, clean, gleicherName, namensSchluessel, arbzgHinweise, schluesselKarteNormalisieren, isX, euro, euroTausend, fmtH, stunden, initials, normTel, formatTel, waLink, slug, uid, fmtCountdown, splitUhrzeit } from "../lib/format.js"; import { uhrzeitAnzeige } from "../lib/uhrzeitAnzeige.js";   /* R35 Cockpit : l heure se lit d une seule graphie */ import { msgsErinnerungErneuern } from "../lib/msgsErneuern.js";
 import { planNachricht, planNachrichtenAlle, planEmpfaenger, spracheVon, findetStatt, planModell, planBildBegleittext, schichtModell } from "../lib/planNachricht.js"; import MaSchichtInfo from "../components/MaSchichtInfo.jsx"; import { planAnAlleSenden, weltFuerMa, schichtFreigegeben } from "../modules/einsatzsteuerung/planSenden.js"; import PlanSendenZeile from "../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx"; // 24.10 : l'envoi du plan a UN fabricant, et sa ligne vit au Planungsassistent apres Zwilling (imports poses sur une ligne existante — App.jsx est cite par numero de ligne)
@@ -3637,8 +3637,8 @@ function PasswordModal({onClose,toast,demo}){
 // lui, est APRÈS le `</span>` : il sort du gabarit épinglé. Le manque
 // restant est rendu en `offen`, chiffré ; il se répare AVEC S37, pas contre.
 function MaViewSwitch({list,onPick}){
-  const[open,setOpen]=useState(false);
-  return(<div className={"side-grp mvs-grp"+(open?" gopen":"")}>
+  const[open,setOpen]=useState(false);const mvsMarke=useWurzelMarke("data-mvs-grp",null,".side");/* M3 11.11 PR-verw-l-06 : .side:not(:has(.mvs-grp)) → :not([data-mvs-grp]) */
+  return(<div className={"side-grp mvs-grp"+(open?" gopen":"")} ref={mvsMarke}>
     <button data-anker="chefin-ma-ansicht" className="side-grp-h" onClick={()=>setOpen(o=>!o)}><span>{tt("Mitarbeiter-Ansicht")}</span><i className="grp-caret" aria-hidden="true">›</i></button>
     <div className="side-grp-items">
       {list.map(m=><button key={m.id} onClick={()=>onPick(m.name)}><Avatar id={m.id} name={m.name} size={22}/><span>{m.name}</span></button>)}</div>
@@ -19777,7 +19777,7 @@ function MA({data:weltRoh,name,wi,setWi,updateWeek,antraege,setAntraege,hinweise
   const msgsSicht=bdMsg?[...(msgs||[]),bdMsg]:msgs;
   const setMsgsSicht=(v)=>setMsgs(p=>{const a=p||[];const b=(!bdMsg||a.some(m=>m.id===idb))?a:[...a,bdMsg];return typeof v==="function"?v(b):v;});
   // (msgsSicht/setMsgsSicht : MaPlan et MaChat ci-dessous ; le compteur `dispoUnread` compte le vœu affiché.)
-  return(<div className="maapp">
+  return(<div className="maapp" ref={maAppMarke}>
     {/* CLAUSE 395 — ET LE MITARBEITER D'ABORD. Le garde posé dans le pied du
         tiroir ne couvre que les profils de bureau : cet écran-ci n'a pas ce
         tiroir, et sa session ne se serait donc JAMAIS fermée. C'est pourtant
@@ -19988,7 +19988,7 @@ function MA({data:weltRoh,name,wi,setWi,updateWeek,antraege,setAntraege,hinweise
       {/* 01.10.2026 · Wortlaut 331 — LA PORTE DU MITARBEITER POUR SIGNALER UN ECART.
           Le droit existait (la garde des portes laisse passer le Mitarbeiter),
           l ecran manquait. Il ne voit ensuite que ses propres signalements. */}
-      {tab==="heute"&&!maDokId&&<div data-anker="heute.abweichung.tor"><MaAbweichungMelden me={me} weeks={data.weeks} toast={toast} nurLesen={nurLesen}/></div>}{tab==="heute"&&!maDokId&&<MaAnschlaege me={me} istSakra={istSakra(data,name)} toast={toast} quittiert={maAnsichtLesequittung(viewAs).quittiert}/>}
+      {tab==="heute"&&!maDokId&&<div className="ma-abw-tor" data-anker="heute.abweichung.tor"><MaAbweichungMelden me={me} weeks={data.weeks} toast={toast} nurLesen={nurLesen}/></div>}{tab==="heute"&&!maDokId&&<MaAnschlaege me={me} istSakra={istSakra(data,name)} toast={toast} quittiert={maAnsichtLesequittung(viewAs).quittiert}/>}
       {/* 30.09.2026 · M1 (Wortlaut 260, 263 ④⑤⑥) — LE DOCUMENT OUVERT PREND LA
           PLACE DE LA MAPPE. Sur un téléphone, deux écrans empilés font deux
           défilements et un pad qu'on perd de vue : la Mappe se retire pendant

