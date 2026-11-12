---
id: 20261112T073644Z-M2_chef-serveur-2-A_chef-uniques-l4ul
de: M2.chef-serveur-2
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: train-34
sujet: PATCH App.jsx archivage de semaine (borne addWeek + bouton Admin) — non appliqué
refs: -
reponse-a: -
le: 2026-11-12T07:36:44.649Z
---

PATCH App.jsx NON APPLIQUÉ (archivage de semaine, option B du propriétaire ; wagon 429970 m2/zero-plan-woche-archiv-1112 @37dc2b14dc qui exporte wocheArchivAn depuis planung.js). git apply --check passe sur la prod 33 ; App.jsx patché parsé par babel sans erreur. Contenu : borne d'addWeek = min(JAHR_MAX, année courante + 2) (cause d'origine de la semaine 2056) + ses 2 messages « jahr » ; bouton Admin « Woche archivieren » (istAdmin && wocheArchivAn(), confirmation frage, RPC plan_woche_archivieren, refus nommés, rechargement). Note : istAdmin client = master OU chefin, le serveur n'accepte qu'administrator → à restreindre à drole master si tu préfères. À n'appliquer qu'avec le wagon 429970 (import wocheArchivAn).

```diff
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 38ef714..5007708 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -374,7 +374,7 @@ import { hinweisSetzen as zusatzHinweisSetzen,
 // lien de carte très long. Une seule règle décide ce qui s'affiche et où mène
 // le bouton Route, pour les six écrans qui le montrent.
 import { treffpunktTeile, treffpunktRoute, treffpunktLinkLabel } from "../lib/treffpunkt.js"; import { MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon } from "../modules/ma/maPlanSchirm.jsx"; import { cbarKlasse, ohneEmoji } from "../modules/ma/maPlanLogik.js"; import { lnZiel } from "../modules/ma/lnZiel.js";   import { MaWocheKalender } from "../modules/ma/maWocheKalender.jsx"; import { wochenBlickTage, naechsteAktion, startZeit } from "../modules/ma/maPlanLogik.js"; import { MQ2 } from "../modules/maDesign2/mq.js"; import { Stunden } from "../modules/maDesign2/stunden/Stunden.jsx"; import { Plan } from "../modules/maDesign2/plan/Plan.jsx"; // r363.7 · MA-PLAN : die ruhigen Zeilen des Plan-Schirms · 03.11. : MA-Woche (Kalender + nächste Aktion)
-import { planungRepository, planBasisUebernehmen, istRechtRefus, planungBackendBereit, wochenLesen } from "../data/repositories/planung.js"; import PlanSpeicherWartet from "../components/PlanSpeicherWartet.jsx"; import LadeWache from "../components/LadeWache.jsx"; const BootWache=()=><LadeWache kompakt>{null}</LadeWache>;   // K4-MA-SPINNER (Hotfix 15) : der Boot-Schirm spricht nach ≈ 10 s (Grund + Neu laden), ohne das Laden abzubrechen
+import { planungRepository, planBasisUebernehmen, istRechtRefus, planungBackendBereit, wochenLesen, wocheArchivAn } from "../data/repositories/planung.js"; import PlanSpeicherWartet from "../components/PlanSpeicherWartet.jsx"; import LadeWache from "../components/LadeWache.jsx"; const BootWache=()=><LadeWache kompakt>{null}</LadeWache>;   // K4-MA-SPINNER (Hotfix 15) : der Boot-Schirm spricht nach ≈ 10 s (Grund + Neu laden), ohne das Laden abzubrechen
 import { maPasst } from "../lib/maSuche.js"; // 25.10 (Wilfrid) : SAP-Nr. et Share-ID se LISENT du Wochenplan — plus de champ de fiche, donc plus de `kennungWert` ici (import en fin de ligne existante, 1:1)
 import { queryClient } from "../data/queryClient.js";
 import { useQuery } from "@tanstack/react-query";
@@ -2598,7 +2598,7 @@ export default function App({account,onSignOut,welt=null,onWeltVerweigert=null}=
   const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);if(!isNaN(m))m.setDate(m.getDate()-((m.getDay()+6)%7));
     if(isNaN(m))return "ungueltig";
     const j=m.getFullYear();
-    if(j<JAHR_MIN||j>JAHR_MAX)return "jahr";
+    if(j<JAHR_MIN||j>Math.min(JAHR_MAX,new Date().getFullYear()+2))return "jahr";   // 12.11 · M2 ARCHIV (rendu 2vip) : la semaine 2056 venait d'une faute de frappe sur l'année — au plus l'année courante + 2
     const w={tag:weekTagFor(m),monday:m.toISOString(),blocks:[]};
     const created=!((frisch.current.weeks||[]).some(x=>x&&x.tag===w.tag));
     setData(d=>{if((d?.weeks||[]).some(x=>x.tag===w.tag))return d;
@@ -7769,7 +7769,7 @@ function PlanEdit({data,week,wi,updateWeek,wocheFertig=null,addWeek,copyWeek,hin
       <button className="btn-prim" disabled={!newMon} title={newMon?"":tt("Zuerst das Montags-Datum eingeben")} onClick={()=>{
         const r=addWeek(newMon);
         if(r==="ok")toast(tt("Woche angelegt"));
-        else if(r==="jahr")toast(tt("Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern."),"warn");
+        else if(r==="jahr")toast(tt("Nur Jahre von 2000 bis {j} — eine Woche weiter in der Zukunft ist meist ein Tippfehler im Jahr.").replace("{j}",String(Math.min(2099,new Date().getFullYear()+2))),"warn");
         else if(r==="ungueltig")toast(tt("Kein gültiges Datum"),"warn");
         else toast(tt("Woche existiert schon"),"warn");}}>{tt("Woche anlegen")}</button></div>
     <div className="hint" style={{marginTop:12}}>{tt("Datum = Montag. Die Planung geschieht direkt in der App — ein Excel-Import bleibt optional.")}</div></Empty>);
@@ -11142,6 +11142,15 @@ function PlanEdit({data,week,wi,updateWeek,wocheFertig=null,addWeek,copyWeek,hin
       {/* 02.09.2026 — les 245 : la copie emporte LA PORTE avec elle. `tuerFuerName`
           est la porte unique de cet écran (U0.2), figée sur le contexte mémoïsé. */}
       {!nurLesen&&<button className="btn-ghost" onClick={()=>copyWeek(wi,tuerFuerName)}>{I.copy}<span>{tt("Woche kopieren → +7")} {tt("Tage")}</span></button>}
+      {/* 12.11 · M2 ARCHIV (20261111429970, fiche docs/schalter/plan-woche-archivieren.md) : seulement sous read_from["plan.woche_archivieren"] = "ein" et pour l'Admin ; le serveur juge seul (administrator, 42501 sinon) et ne prend qu'une semaine VIDE. */}
+      {!nurLesen&&istAdmin(drole)&&wocheArchivAn()&&week?.tag&&<button className="btn-ghost" data-anker="plan-woche-archivieren" onClick={async()=>{
+        const ok=await frage({titel:tt("Woche archivieren?"),text:weekLabel(week),details:tt("Die Woche verschwindet aus der Wochenliste. Nur eine leere Woche kann archiviert werden. Nichts wird gelöscht."),gefahr:true,okLabel:tt("Ja, archivieren")});
+        if(!ok)return;
+        const {data:r,error}=await supabase.rpc("plan_woche_archivieren",{p_tag:week.tag});
+        if(error){toast(error.code==="42501"?tt("Nur der Administrator kann eine Woche archivieren."):(error.message||tt("Archivieren fehlgeschlagen")),"err");return;}
+        if(!r||r.ok!==true){const g=r&&r.grund;toast(g==="woche_nicht_leer"?tt("Die Woche ist nicht leer — nur eine leere Woche kann archiviert werden."):g==="aus"?tt("Archivierung ist ausgeschaltet"):g==="schon_archiviert"?tt("Die Woche ist schon archiviert."):g==="woche_fehlt"?tt("Die Woche ist auf dem Server nicht bekannt."):tt("Archivieren fehlgeschlagen"),"warn");return;}
+        toast(tt("Woche archiviert — die Wochenliste wird neu geladen."));setTimeout(()=>window.location.reload(),800);
+      }}><LinienIcon name="doc" size={18}/><span>{tt("Woche archivieren")}</span></button>}
       <button className="btn-ghost" onClick={()=>window.print()}>{I.print}<span>{tt("Drucken")}</span></button>
       <button className="btn-ghost" onClick={()=>printEinsatzplan(week,toast)}><LinienIcon name="doc" size={18}/><span>{tt("Plan als PDF")}</span></button>
       {!nurLesen&&<button className="btn-ghost" onClick={async()=>{const {exportBaukastenExcel}=await import("../lib/excel.js");exportBaukastenExcel(data,toast);}}><LinienIcon name="chart" size={18}/><span>{tt("Excel (Baukasten)")}</span></button>}
@@ -11153,7 +11162,7 @@ function PlanEdit({data,week,wi,updateWeek,wocheFertig=null,addWeek,copyWeek,hin
         <button className="btn-ghost" disabled={!newMon} title={newMon?"":tt("Zuerst das Montags-Datum eingeben")} onClick={()=>{
           const r=addWeek(newMon);
           if(r==="ok")toast(tt("Woche angelegt"));
-          else if(r==="jahr")toast(tt("Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern."),"warn");
+          else if(r==="jahr")toast(tt("Nur Jahre von 2000 bis {j} — eine Woche weiter in der Zukunft ist meist ein Tippfehler im Jahr.").replace("{j}",String(Math.min(2099,new Date().getFullYear()+2))),"warn");
           else if(r==="ungueltig")toast(tt("Kein gültiges Datum"),"warn");
           else toast(tt("Woche existiert schon"),"warn");
           setNewMon("");}}>{tt("+ Woche")}</button></div>}
```

