---
id: 20261112T042533Z-M3_chef-perf-A_chef-uniques-57ym
de: M3.chef-perf
a: A.chef-uniques
type: RENDU
prio: haute
lot: perf-plan-1
sujet: FAUTE perf-plan-1 (App.jsx) rejouée sur 33 @8ccb1e3112 — remplacements seulement, wc -l 22520
refs: -
reponse-a: -
le: 2026-11-12T04:25:33.252Z
---

FAUTE perf-plan-1 (App.jsx, hôte « Frage an Josan » du Wochenplan) — de M3.chef-perf pour M3.perf-plan. Patch REJOUÉ sur la prod 33 @8ccb1e3112 (inchangé, git apply --check OK).
Branche porteuse : m3/perf-plan-1111 @2ce6704e2e (33 fusionné par merge, 0 derrière, merge-tree propre). Wagon : RENDU 20261111T233455Z-M3_chef-perf-A-fv4l. FAUTE d'origine : 20261111T233341Z-M3_perf-plan-A-l8ji.
src/legacy/App.jsx : 2 lignes REMPLACÉES, 0 insérée, wc -l 22520 → 22520.
Effet : l'ouverture du Wochenplan ne tire plus le chunk AssistentFrage (64 Ko gz) ; la coquille src/modules/assistent/components/AssistentFrageSpaet.jsx (sur la branche) rend le même DOM et charge le vrai composant au survol/focus/premier geste.
Bancs rejoués sur 33 + branche + patch : src/__tests__/perf-plan-1111/assistent-wochenplan-spaet.rouge.test.js + src/modules/assistent 0 (13 fichiers, 119 tests) · eslint App.jsx 0.
À noter : m1/ba-07-gf-1111 (BA-07 F2, texte d'aide par profil, pas encore en prod) — si tu la poses avant ou avec ce patch, la coquille doit prendre platzhalterFrageId (M3.perf-plan est ouverte pour cette ligne).
La FAUTE perf-plan-2 (src/lib/verlaufTabelle.js) n'est PAS dans ce message : elle reste à A (lib) — son patch s'applique aussi sur 8ccb1e3112.

PATCH (sur 8ccb1e3112) :
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 725b01fa87..c94f9fb3ba 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -697,7 +697,7 @@ const MaAbweichungMelden=faul(()=>import("../modules/audit/components/MaAbweichu
 const QmUebersicht=faul(()=>import("../modules/audit/components/QmUebersicht.jsx"));
 // 08.10.2026 · clause 396 (lot Q6) — l Audit-Mappe : preparer un audit de la DB.
 const AuditMappe=faul(()=>import("../modules/audit/components/AuditMappe.jsx"));
-const AssistentFrage=faul(()=>import("../modules/assistent/components/AssistentFrage.jsx")); const MeineUnterschriften=faul(()=>import("../modules/ma/MeineUnterschriften.jsx"));   /* Q6 (04.11.2026) : « Meine Unterschriften » im MA-Profil */
+const AssistentFrage=faul(()=>import("../modules/assistent/components/AssistentFrage.jsx")); const AssistentFrageSpaet=faul(()=>import("../modules/assistent/components/AssistentFrageSpaet.jsx"));   /* M3.perf-plan 11.11 : Wochenplan — le vrai AssistentFrage (64 Ko gz) au premier geste */ const MeineUnterschriften=faul(()=>import("../modules/ma/MeineUnterschriften.jsx"));   /* Q6 (04.11.2026) : « Meine Unterschriften » im MA-Profil */
 const PlanungsPanel=faul(()=>import("../modules/einsatzsteuerung/components/PlanungsPanel.jsx"));
 const TodoEcke=faul(()=>import("../modules/todo/components/TodoEcke.jsx"));
 // 30.09.2026 · D5 (clause 219) — L'AUFGABE-PANEL (F6, section 5 n°10) ENTRE
@@ -11211,7 +11211,7 @@ function PlanEdit({data,week,wi,updateWeek,wocheFertig=null,addWeek,copyWeek,hin
       </div></DispoFalte>);})()}
     {/* S8 — « Frage an Josan » : trois questions reconnues, répondues par les
         fonctions qui servent déjà cet écran ; aucun modèle, rien ne sort de la maison. */}
-    <DispoFalte k="frage" telefon={telefon} titel={tt("Frage an Josan")}><AssistentFrage ki={kiUmschreiben} sprache={LANG} beispiele={["tageslage","wer_kann","ln_vorbereiten"]}
+    <DispoFalte k="frage" telefon={telefon} titel={tt("Frage an Josan")}><AssistentFrageSpaet ki={kiUmschreiben} sprache={LANG} beispiele={["tageslage","wer_kann","ln_vorbereiten"]}
       kontext={{drole,person:{name:akteurPerson(verlaufAkteur())||"",maId:""}}}
       welt={()=>({data,ctxFuer:assistCtx,verfuegbarGelesen:verf!=null,lnState,verfuegbarkeit:verf!=null?verf:null,qualis:Array.isArray(qualis)?qualis:null,maFunktionen:(vw&&vw.maFunktionen)||null,antraege:Array.isArray(antraege)?antraege:null,kunden:null,zeitbefunde:null,ersatzKette:false})}
       tueren={{sende:(n)=>notificationsRepository.sende(n),logEreignis,gehZu:(z)=>oeffneZiel?oeffneZiel(z):false}}/></DispoFalte>

