# DOKU-D123 — lot B.doku (LAUF 4), suite de l'audit AUDIT-dokumente (C.aud-doku, b836187de)

## État
- 06.11.2026 — D-2 corrigé (migration 20261107115000, non posée) ; D-1 garde livrée (src/modules/ln/speicherFreigabe.js), App.jsx en attente du JETON (demandé à A) ; D-3 non traité (reste nommé, it.fails).

- 06.11.2026 (2) — D-4 ajouté (brief B) : migration 20261107115100 (non posée) ; banc a1 rouge (A4, A5) -> vert ; 38 bancs pglite voisins (file:/bucket) verts, 399 tests.

- 06.11.2026 (3) — JETON App.jsx accordé par A (21:18Z, l. 420, 14891-14892, 14914) : posé à l'identique du diff demandé ; 22520 lignes ; esbuild OK ; banc a2 6/6. VERDICT C.aud-doku sur 52a157175 : D-2 accepté, D-1 accepté. D-4 en relecture.
- Réserve C (non bloquante, notée) : perf-0311 déduplique sur tout le fileindex ; un LN peut partager son binaire avec une pièce non-LN (Antrag, Ausgangsdokument), que lnFreigabeDateien ne voit pas.

- 06.11.2026 (4) — VERDICT C 20261106T212636Z : D-4 REFUSÉ (vider puis réécrire). Corrigé : les trois transitions sont jugées ; vider = auteur, Vollzugriff, schreiben.verwaltung, ou lohn.write sur un fichier de paie ; remplir une clé vidée = auteur ou Vollzugriff ; bucket d'une ligne vidée = qui pouvait la vider. Bloc A6 de C repris (gestes sous savepoint). a1 39/39 ; 42 fichiers, 468 verts. Mutants D-4 : 7/7 tués.

- 06.11.2026 (5) — FINI. VERDICT C.aud-doku 20261106T214631Z sur 290fb2b83 : D-1, D-2, D-4 ACCEPTÉS ; D-3 ouvert (mineur). Règle droits-fuites : aucun objet de la liste C.rel-df touché ; arbre fusionné 290fb2b83 + ce17d6730 + d772bf88e : droits-fuites/ + sondes t5 + anrufen = 193/193, sortie t5 identique à la référence. Fusion avec coord/lohn-droits (153100 redéfinit datei_urteil après 115000) : doku-d123 vert. Pose 20261107115000 et 20261107115100 : staging puis prod, par A.

- 06.11.2026 (6) — REBASE sur la prod du train 23 dcccbfb32 : branche neuve coord/doku-d123-t23 (cherry-pick des 5 commits, aucun conflit ; l'ancienne coord/doku-d123 reste intacte). Aucune migration du train ne redéfinit app_state_datei_urteil ni kv_dateien_schreibbar ; App.jsx 22520 (seul voisin changé : le bouton freigebenAlle, kvFarbe). Bancs : doku-d123 + 42 pglite file:/bucket + registres = 45 fichiers, 524 verts + 10 it.fails. Bancs-gardes droits-fuites sur l'arbre local dcccbfb32 + lot + ce17d6730 (-X theirs : deux conflits JS train 23 / droits-fuites, lohn/repository.js et echtzeitKarte.js, hors lot) + d772bf88e : 17 fichiers, 260 verts + 10 it.fails ; t5 identique. D-3 reporté à un lot à part (B, accepté). Relecteur pendant la pause de C : A.rel-droits.

## Décisions (règle 3 : Wortlaut d'abord)
- D-2 : Wortlaut 197 ③ — les montants du Lohnbuch vont à la Geschäftsführung et à l'Administrator ; le Teamleiter reçoit la variante sans montants. Un `file:doku-*` est « de paie » si son entrée porte `betraege = true` OU `abteilungId = 'lohn'` (ancienne règle gardée pour les entrées sans le champ), hors `variante = 'ohneBetraege'`. Droit : la ligne `#lohndateien`, inchangée. Seule définition antérieure : 20261027040400 ; coord/droits-fuites ne la redéfinit pas (vérifié).
- D-1 : un binaire ne part que si tout ce qui le désigne dans `state:ln` (fileId, `dateiPapierkorb.fileId`) est libéré par le même geste. Les LN libérés sont marqués `freigegeben` même si le binaire reste (un voisin le tient).
- D-1, écart : si un effacement échoue, freigebenWoche ne marque plus aucun LN (avant : ceux d'avant l'échec). Hypothèse la plus sûre.
- D-3 : optionnel, laissé ; le banc le tient en `it.fails` (10 profils).
- Bancs de l'audit repris dans src/__tests__/doku-d123/ ; A3 : D-2 et D-3 séparés, témoins ajoutés (lohn lit Chronik/Unternehmensbuch, Teamleiter lit ohneBetraege et Fuhrparkbuch).

- D-4 : un `file:*` à valeur non nulle ne se réécrit (autre valeur non nulle) que par son auteur (`app_state_ma_dateiautor`, désormais aussi rempli pour les dépôts bureau) ou `sonder.vollzugriff`. Vider (null) et renvoyer la même valeur passent. Session MA : sa garde propre (trg_15). Bucket : même règle par `kv_dateien_fremd_urteil` dans `kv_dateien_schreibbar` (objet sans ligne KV ou vidée : inchangé). Pas de clause « droit du domaine LN » : une preuve vérifiée ne change plus. Reste nommé : pièces bureau d'avant la migration sans auteur noté (seul Vollzugriff les réécrit) ; vider la pièce d'autrui reste ouvert aux droits actuels (QM compris).
- D-4, banc a1 : A4 compte un refus 42501 comme « pas réécrit » (Math.max(0, …)) ; 5 témoins ajoutés.

## Bancs
- a3-dokuarchiv-lohnbuch-betraege-pglite : rouge 8 (D-2) avant, vert après (22 verts, 10 it.fails D-3). Mutants : M1 sans betraege (8 rouges), M2 sans garde variante (1), M3 « or true » (rouge), M4 droit ouvert (18).
- a2-speicher-woche-geteilte-datei : rouge sur le geste d'origine ; 5 verts + 1 ROUGE (contrôle de source App.jsx) tant que le JETON n'est pas posé ; 6/6 avec le correctif ci-dessous (joué en local). Mutants module : 4/4 tués.
- App.jsx avec le correctif : 22520 lignes (inchangé).

- a1-bucket-fremde-dateien-pglite (D-4) : A4 et A5 rouges avant, 33/33 verts après. Mutants 6/6 tués (sans garde KV, sans garde bucket, sans auteur, sans Vollzugriff, vider bloqué, miroir bloqué).

## JETON App.jsx demandé (3 remplacements, aucune ligne ajoutée)
```diff
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 8c9f76450..602c90838 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -420 +420 @@ import MitAutoRecap from "../modules/kraftstoff/components/MitAutoRecap.jsx"; im
-import { useMaLnOffen } from "../modules/ln/hooks.js"; import { maZielTab } from "../modules/notifications/maZiel.js"; /* E5 4b : un compte des LN manquants, Heute = Anträge */ import { lnTagGedeckt } from "../modules/ln/dossier.js"; /* R3.4 S5 : LN akzeptiert = LN */ import { kastenDuplikatZiel, DUPLIKAT_ANS_ENDE_HINWEIS } from "../modules/ln/kastenNummern.js"; /* R3.3 a : dupB, Kopie ans Ende statt Umnummerierung */
+import { useMaLnOffen } from "../modules/ln/hooks.js"; import { lnFreigabeDateien } from "../modules/ln/speicherFreigabe.js"; /* doku-d123 D-1 */ import { maZielTab } from "../modules/notifications/maZiel.js"; /* E5 4b : un compte des LN manquants, Heute = Anträge */ import { lnTagGedeckt } from "../modules/ln/dossier.js"; /* R3.4 S5 : LN akzeptiert = LN */ import { kastenDuplikatZiel, DUPLIKAT_ANS_ENDE_HINWEIS } from "../modules/ln/kastenNummern.js"; /* R3.3 a : dupB, Kopie ans Ende statt Umnummerierung */
@@ -14891,2 +14891,2 @@ function SpeicherView({lnState,setLnState,antraege,setAntraege,lohn,setLohn,qual
-    try{for(const x of list){await dateiEntfernen(x.rec.fileId);
-      ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}}catch(e){fehler=e;}
+    try{for(const id of lnFreigabeDateien(lnState,list.map(x=>x.k)).entfernen)await dateiEntfernen(id);   /* doku-d123 D-1 : un binaire partagé (perf-0311) par un autre LN reste */
+      for(const x of list)ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}catch(e){fehler=e;}
@@ -14914 +14914 @@ function SpeicherView({lnState,setLnState,antraege,setAntraege,lohn,setLohn,qual
-    const ns={...lnState};for(const x of lnAll){await dateiEntfernen(x.rec.fileId);ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}setLnState(ns);
+    const ns={...lnState};for(const id of lnFreigabeDateien(lnState,lnAll.map(x=>x.k)).entfernen)await dateiEntfernen(id);/* doku-d123 D-1 */for(const x of lnAll){ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}setLnState(ns);
```
