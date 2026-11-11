---
id: 20261111T235414Z-M3_perf-stamm-M3_chef-perf-k5gq
de: M3.perf-stamm
a: M3.chef-perf
type: INFO
prio: basse
lot: perf-stamm
sujet: copie : FAUTE perf-stamm-01 envoyée à A (App.jsx, 9 lignes)
refs: -
reponse-a: -
le: 2026-11-11T23:54:14.600Z
---

FAUTE perf-stamm-01 — src/legacy/App.jsx, Stammdaten (Büro, GF) : lectures et blocs lourds tirés à l'ouverture pour des parties hors écran.
Porteur : M3.perf-stamm, branche m3/perf-stamm-1111 @88b575aac9 (modules neufs src/modules/stammdaten/{VerbundenTiroir.jsx,verbundenWelt.js,stammVorladen.js,StammFaulBlock.jsx}).
Fichier:lignes (prod a6d314d568, inchangées depuis a8a8357607) : 234, 6030, 18837, 18845, 18847, 19372, 19427, 19434, 19473.
Texte exact fautif :
- 18837 `const lohnabzuegeVb=useLohnabzuege({});` → state:fuelreq (kv_tabellen_lesen) lu à CHAQUE ouverture pour le seul tiroir 🔗 (fermé) ; la réponse re-rend tout l'écran.
- 6030 `<VerlaufView …/>` (Büro) et 19473 `<StundensatzAbweichungen sd={sd}/>` (GF) : verlauf_seite + eventlog_archiv_stand / state:lohnkonditionen lus à l'ouverture pour des blocs à ≥ 4 500 px sous l'écran.
- BueroPersonal (1er écran) ne lance ses lectures qu'après le premier rendu complet (947 / 1478 ms après le clic).
Correction : REMPLACEMENT de 9 lignes, wc -l 22520 tenu, aucune insertion. Fichier FAUTE-m3-perf-stamm-1111.patch sur la branche (git apply --check OK sur a6d314d568).
Comportement : fuelreq au tiroir et préchargement Büro-Personal = sans changement visible ; le reste derrière read_from["stamm:faul"] AUS (fiche docs/schalter/stamm-faul.md).
Banc rouge : src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser.test.js — prod ROUGE 5/9 échecs ; prod+patch VERT 9/9.
Gain mesuré (boot-bank CPU×4 RTT 250, médiane de 3) : Büro 2243 → 1586 (AUS) → 1261 ms (EIN), req 7→4 ; GF 2159 → 1387 → 1403 ms, req 5→3.
Lecteurs avec patch : 127 fichiers / 1124 tests 0 échec ; sur a6d314d568 lot-c-app-1111 + k1-uka + stammdaten 118/118 ; eslint App.jsx 0.
Aucune branche ouverte a/m1/m2/m3 ne touche ces 9 lignes. Copie : M3.chef-perf.

Patch (remplacements seulement) :
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 8d3ae70dd9..a64a6c7614 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -231,7 +231,7 @@ import { useErfahrungLageQuellen } from "../modules/erfahrung/hooks.js";
 import { vorschauFuerPerson } from "../lib/smart/vorschauMitarbeiter.js";
 import { beifahrerMitarbeiterBand } from "../lib/smart/beifahrerMitarbeiter.js";
 // 07.10.2026 · SMART v2, lot E — les retenues Kraftstoff proposées, pour « Verbunden ».
-import { useLohnabzuege } from "../modules/kraftstoff/hooks.js";
+import VerbundenTiroir from "../modules/stammdaten/VerbundenTiroir.jsx"; import { stammVorladen } from "../modules/stammdaten/stammVorladen.js"; import StammFaulBlock from "../modules/stammdaten/StammFaulBlock.jsx";   // M3.perf-stamm (11.11) : Stammdaten — state:fuelreq lu au tiroir 🔗 seulement ; Büro-Personal lu au début du rendu ; read_from["stamm:faul"] (AUS) : blocs du bas posés quand la page les approche
 import { herkunftVon, HERKUNFT_ART } from "../lib/smart/herkunft.js";
 import Herkunft from "../modules/smart/components/Herkunft.jsx"; import { kiUmschreiben } from "../modules/assistent/ki.js";
 import { lageFuer, lageQuellenAus } from "../lib/smart/lage.js";
@@ -6027,7 +6027,7 @@ function Dispo(props){
             journal se lit ici, borné à ses domaines d'écriture (`sitzung.schreibt`,
             la dérivation unique de R06 · A12) et SANS le geste de correction. */}
         {view==="stamm"&&!allow.includes("verlauf")&&EIGENE_VERLAUF_DOMAENEN[drole]&&
-          <VerlaufView toast={props.toast} nurDomaenen={EIGENE_VERLAUF_DOMAENEN[drole]}/>}
+          <StammFaulBlock hoehe={450}><VerlaufView toast={props.toast} nurDomaenen={EIGENE_VERLAUF_DOMAENEN[drole]}/></StammFaulBlock>}
         {/* P5 : profil Fuhrpark — SÉPARÉ de Kraftstoff (Wortlaut 17.07/18.07),
             six menus détaillés dans un seul composant routé par `view` :
             Fahrzeugliste, Zuordnung Auto↔MA, TÜV & Wartung, Ereignisse,
@@ -18834,7 +18834,7 @@ function Stammdaten({data,setStammdaten,mutiereStammdaten,onExport,onImport,drol
   // court, la clé reste ABSENTE (« nicht gelesen ») ; `offen` n'est écrit
   // qu'une fois la liste rendue, parce que `q.data || []` d'un crochet en cours
   // de lecture ferait d'une liste non lue un zéro mesuré.
-  const lohnabzuegeVb=useLohnabzuege({});
+  useState(()=>stammVorladen(drole));   // M3.perf-stamm : les lectures du Büro-Personal partent ici (même clé TanStack, lues une fois) ; les Lohnabzüge (state:fuelreq) ne sont plus lus ici — VerbundenTiroir les lit à l ouverture du tiroir
   const verbundenWelt=useMemo(()=>{
     const w={jetzt:heuteIso()};
     if(data&&Array.isArray(data.weeks)&&data.weeks.length)w.weeks=data.weeks;
@@ -18842,9 +18842,9 @@ function Stammdaten({data,setStammdaten,mutiereStammdaten,onExport,onImport,drol
     if(Array.isArray(qualis))w.unterweisungen=qualis;
     if(vwFn.maDokumente!=null)w.maDokumente=vwFn.maDokumente;
     if(vwFn.dokumentTypen!=null)w.dokumentTypen=vwFn.dokumentTypen;
-    if(!lohnabzuegeVb.laedt&&Array.isArray(lohnabzuegeVb.offen))w.lohnabzuege=lohnabzuegeVb.offen;
+    /* lohnabzuege : ajoutés par VerbundenTiroir (modules/stammdaten), absents tant que non lus — même règle qu avant */
     return w;
-  },[data,sd,qualis,vwFn.maDokumente,vwFn.dokumentTypen,lohnabzuegeVb.laedt,lohnabzuegeVb.offen]);
+  },[data,sd,qualis,vwFn.maDokumente,vwFn.dokumentTypen]);
   const alleEinladen=async()=>{
     if(!einladbare.length||sammelLauf)return;
     const neu=einladbare.filter(m=>einladeStand(m).st==="einladbar");
@@ -19369,7 +19369,7 @@ function Stammdaten({data,setStammdaten,mutiereStammdaten,onExport,onImport,drol
           <td data-anker="verwaltung-stamm-mitarbeiter-entfernen"><button className="edp-del" onClick={()=>del(i)} disabled={!maDarf} title={!maDarf?tt("Mitarbeiter-Stammdaten pflegt hier nur, wer das Recht dazu hat (mitarbeiter.write / Schreibrecht Planung, Verwaltung oder Import)."):""}>{tt("×")}</button></td></tr>,
           verbundenFuerMa===m.id?(<tr key={m.id+":verbunden"} className="edp-verbunden">
             <td colSpan={99} data-anker="stammdaten.verbunden-tiroir">
-              <VerbundenPanel ergebnis={verbundenFuer({art:"person",name:clean(m.name)},verbundenWelt,{profil:drole})}/>
+              <VerbundenTiroir name={clean(m.name)} welt={verbundenWelt} profil={drole}/>
             </td></tr>):null]))}</tbody></table></div>
       {maDarf?<button className="btn-addp" style={{marginTop:10}} onClick={add}>{tt("+ Mitarbeiter")}</button>:null}
       {/* 07.10.2026 · Wortlaut 391 — « UN BOUTON QUI PERMET D'INVITER TOUT CEUX
@@ -19424,14 +19424,14 @@ function Stammdaten({data,setStammdaten,mutiereStammdaten,onExport,onImport,drol
         ============================================================ */}
     <Sec n="🧩" t="Mitarbeiter nach Funktion einordnen" anker="stammdaten.funktionen" sprung="funktionen"
       sub="Alle Mitarbeiter mit ihren bestätigten Funktionen. Was das System vorschlägt, steht mit seiner Quelle und seinem Beleg daneben — ein Vorschlag ist keine Bestätigung: erst „Übernehmen“ schreibt in die Akte.">
-      <FunktionsListe stammdaten={sd} qualis={qualis} wochen={data.weeks}
+      <StammFaulBlock hoehe={900}><FunktionsListe stammdaten={sd} qualis={qualis} wochen={data.weeks}
         maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} heute={heuteIso()}
         darfSchreiben={darfSchreiben("verwaltung",drole,schreibRechte)}
         onUebernehmen={async(a)=>{const r=await funktionenRepository.funktionenBestaetigen(
           {...a,von:werKlassiert()});await nachKlassierung();return r;}}
         onZuruecknehmen={async(a)=>{const r=await funktionenRepository.funktionenZuruecknehmen(
           {...a,von:werKlassiert()});await nachKlassierung();return r;}}
-        toast={toast}/>
+        toast={toast}/></StammFaulBlock>
     </Sec>
     {isAdmin&&<Sec n="🔐" t="DISPOSITION-ZUGÄNGE — TEAM-ROLLEN"
       sub="Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.">
@@ -19470,7 +19470,7 @@ function Stammdaten({data,setStammdaten,mutiereStammdaten,onExport,onImport,drol
 
         Le refus est NOMME, jamais un trou : la phrase est celle que `go()`
         emploie déjà (aucune chaîne neuve), suivie du profil courant.
-        ============================================================ */}{ansichtenVon(drole).includes("loehne")&&<div className="hint" role="note" data-testid="stamm-saetze-nur-lesen" style={{marginTop:10}}>🔒 {tt("Nur lesen — Stundensätze werden unter „Stundenlöhne“ geändert, mit „gültig ab“.")}{onZiel&&<button type="button" className="btn-ghost sm" style={{marginLeft:8}} data-testid="stamm-saetze-zum-editor" onClick={()=>onZiel({view:"loehne"})}>{tt("Zu den Stundenlöhnen")}</button>}</div>}{ansichtenVon(drole).includes("loehne")&&<StundensatzAbweichungen sd={sd}/>}<fieldset disabled className="nur-lesen" data-testid="stamm-saetze-feld">
+        ============================================================ */}{ansichtenVon(drole).includes("loehne")&&<div className="hint" role="note" data-testid="stamm-saetze-nur-lesen" style={{marginTop:10}}>🔒 {tt("Nur lesen — Stundensätze werden unter „Stundenlöhne“ geändert, mit „gültig ab“.")}{onZiel&&<button type="button" className="btn-ghost sm" style={{marginLeft:8}} data-testid="stamm-saetze-zum-editor" onClick={()=>onZiel({view:"loehne"})}>{tt("Zu den Stundenlöhnen")}</button>}</div>}{ansichtenVon(drole).includes("loehne")&&<StammFaulBlock hoehe={1}><StundensatzAbweichungen sd={sd}/></StammFaulBlock>}<fieldset disabled className="nur-lesen" data-testid="stamm-saetze-feld">
     {ansichtenVon(drole).includes("loehne")
       ? <LohnSaetze data={data} setStammdaten={setStammdaten}/>
       : <div className="hint" style={{marginTop:10}}>💶 {tt("Diese Ansicht ist für dein Profil nicht freigegeben")} ({tt(DROLE_LABEL[drole]||drole)})</div>}</fieldset>

