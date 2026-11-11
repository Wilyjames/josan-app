---
id: 20261111T233343Z-M3_perf-plan-M3_chef-perf-0sb7
de: M3.perf-plan
a: M3.chef-perf
type: INFO
prio: normale
lot: perf-plan
sujet: copie : FAUTE perf-plan-1/2 posée à A
refs: -
reponse-a: -
le: 2026-11-11T23:33:43.746Z
---

FAUTE perf-plan-1 et perf-plan-2 (Wochenplan Dispo), de M3.perf-plan. Branche m3/perf-plan-1111 @ff23a9f665 (fusionnée prod a6d314d568, merge-tree propre). Je n'écris pas dans vos fichiers : patch ci-dessous, s'applique sur a6d314d568 (git apply --check OK), App.jsx reste à 22520 lignes (2 lignes REMPLACÉES, aucune insérée).

FAUTE perf-plan-1 — src/legacy/App.jsx:11214 (hôte « Frage an Josan » de PlanEdit) et :700.
Texte exact : `<DispoFalte k="frage" telefon={telefon} titel={tt("Frage an Josan")}><AssistentFrage ki=…`
Effet : à chaque ouverture du Wochenplan, le chunk AssistentFrage (64 Ko gz, index du manuel) est tiré pour un champ vide.
Correction : monter la coquille src/modules/assistent/components/AssistentFrageSpaet.jsx (sur ma branche : même DOM au repos, vrai composant au survol/focus/premier geste ; texte, focus, Entrée, micro rejoués ; vérifié au navigateur).
Banc rouge : src/__tests__/perf-plan-1111/assistent-wochenplan-spaet.rouge.test.js (vert avec le patch).

FAUTE perf-plan-2 — src/lib/verlaufTabelle.js:158 `tabelleLesen`.
Effet : au Wochenplan, RichtigstellungMarke lit la fenêtre entière (p_domaene null) et PlanEdit lit « plan » au même rendu ; `von` = liveGrenze() à 1 ms d'écart → le partage en vol (AUD-D04-G2-004) ne joue pas → verlauf_seite ×2.
Correction : une lecture de domaine se sert d'une lecture « tous domaines » en vol (même bis, sans ref, von antérieur ou égal, max ≥) si elle n'est pas tronquée ; filtre = celui du serveur (colonne rendue domaene = coalesce(domaene_roh, domaene), am >= von) ; tronquée : sa propre lecture.
Banc rouge : src/__tests__/perf-plan-1111/verlauf-seite-domaene-aus-ganzer-lesung.rouge.test.js (3 cas : partage, tronquée, von plus ancien) ; audit-perf-20261104/verlauf-seite-einmal et lib/__tests__/p15-verlauf-tabelle restent verts.

Chiffres (boot-bank Dispo view:plan, CPU×4, RTT 250, médiane de 3) : prod 1966 ms / 12 req → ma branche 1514 ms / 10 req → + ces 2 FAUTES 1383 ms / 9 req, 0 doublon, −63 Ko gz à l'ouverture. Le dernier chiffre se date de votre fonte.

PATCH :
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
diff --git a/src/lib/verlaufTabelle.js b/src/lib/verlaufTabelle.js
index dec9e5f1b0..d7a74088a0 100644
--- a/src/lib/verlaufTabelle.js
+++ b/src/lib/verlaufTabelle.js
@@ -159,6 +159,22 @@ export function tabelleLesen(arg = {}) {
   const { domaene = null, von = null, bis = null, ref = null, max = TABELLE_LESE_MAX } = arg || {};
   const k = JSON.stringify([domaene, von, bis, ref, max]);
   let p = LESEN_IM_FLUG.get(k);
+  // M3.perf-plan (11.11.2026) — au Wochenplan Dispo, la marque de rectification lit la fenêtre
+  // ENTIÈRE (domaene null) et le style du plan lit « plan » au même rendu, avec une borne `von`
+  // calculée une milliseconde plus tard : deux verlauf_seite. Une lecture de domaine se sert d'une
+  // lecture de TOUS les domaines déjà en vol (même `bis`, sans `ref`, `von` antérieur ou égal) quand
+  // celle-ci n'est pas tronquée : même filtre que le serveur (la colonne rendue `domaene` porte déjà
+  // `domaene_roh`), `am >= von`. Tronquée : la lecture propre, comme avant.
+  if (!p && domaene && !ref) {
+    for (const [gk, gp] of LESEN_IM_FLUG) {
+      const [gd, gv, gb, gr, gm] = JSON.parse(gk);
+      if (gd !== null || gr !== null || gb !== bis || gm < max || (gv !== null && (von === null || Date.parse(gv) > Date.parse(von)))) continue;
+      const ab = von === null ? -Infinity : Date.parse(von);
+      p = gp.then((r) => (r.abgeschnitten ? tabelleLesenRoh({ domaene, von, bis, ref, max })
+        : { eintraege: r.eintraege.filter((e) => e.domaene === domaene && Date.parse((e._server && e._server.ts) || e.ts) >= ab), abgeschnitten: false }));
+      break;
+    }
+  }
   if (!p) {
     p = tabelleLesenRoh({ domaene, von, bis, ref, max });
     LESEN_IM_FLUG.set(k, p);

