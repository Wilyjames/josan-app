# VERIF t40e5 — relecture DANS LE CODE des lignes « NON VÉRIFIÉ » (ORDRES-rech.md) et « À VÉRIFIER » (ORDRES-gf38.md) · LECTURE SEULE

Références : PROD = origin/coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113 @536a7f2678. Auteur : M3.t40e5, 14.11.2026, git seul (git grep, git show, git log -S ; aucune fusion, aucun commit de code, aucune lecture du staging ni de la prod).
Verdicts : **EN PROD** (preuve fichier:ligne @86cba9abef) / **AU 39** (preuve dans a/train39b-1113) / **PAS EN PROD** (branche@tête, sinon « jamais écrit »). Une valeur d'interrupteur ou une mesure en prod n'est pas lisible ici : la ligne le dit, et juge seulement le code.
Ordre : d'abord les défauts hoch de rech (§1), puis toutes les lignes À VÉRIFIER de gf38 (§2), puis le reste de rech (§3, au fil de l'eau). Aucun nom, aucun montant.

## 1. ORDRES-rech.md — lignes NON VÉRIFIÉ de gravité hoch (relues dans le code)

| id (ligne d'origine) | défaut / ce qui était demandé | verdict |
|---|---|---|
| ORDRES-rech.md:19 · gpt-stand S03 | interrupteur v2:schreib_quittung AUS, test staging + runbook | **EN PROD** — code et interrupteur : src/lib/storage.js:2682 @86cba9abef ; runbook docs/AUTOPILOT/AUDIT-CHATGPT-2026-10-26/S03-RUNBOOK-STAGING.md:14. L'allumage reste une décision (valeur prod non lue). |
| ORDRES-rech.md:22 · gpt-stand P17 | boot 16 rôles ≤ 3 s / 5 s, noyau par profil | **EN PROD** (part code) — découpage par rôle scripts/lib/chunk-plan.mjs:26 et interrupteur archive_auf_abruf src/data/repositories/planung.js:62 @86cba9abef. La mesure de temps n'a jamais été écrite. |
| ORDRES-rech.md:56 · K4 G2 | state:dokumente lu en entier | **EN PROD** (code de la bascule) — la source tables « ausgangsdokumente » existe : src/data/kvLeseQuellen.js:45 @86cba9abef. La bascule read_from["kvs:dokumente"]=tables est une valeur de prod, non lue ici. |
| ORDRES-rech.md:57 · K4 G3 | têtes du menu relues en entier : delta dokumente_koepfe_seit | **PAS EN PROD** — jamais écrit : « dokumente_koepfe_seit » absent de la prod et de a/train39b-1113 (git grep). |
| ORDRES-rech.md:59 · K4 G5 | Datencenter charge les 16 sources pour chaque rôle | **EN PROD** — filtre par rôle « nur » : src/modules/datencenter/hooks.js:86 ; catégories visibles : hooks.js:13 (nurSichtbareKategorien) @86cba9abef. |
| ORDRES-rech.md:60 · K4 G6 | erreur de lecture vue comme « aucune entrée » | **EN PROD** — src/components/LeseFehler.jsx:2 (« K4-L-FEHLERTEXTE (Audit G6) ») ; src/legacy/App.jsx:1803 @86cba9abef. |
| ORDRES-rech.md:61 · K4 G7 | textes d'erreur bruts dans les toasts | **EN PROD** — src/legacy/App.jsx:3688 (toastText → fehlerKlartext, « G7 (30.10) ») @86cba9abef. |
| ORDRES-rech.md:62 · K4 G8 | glocke_senden : un MA peut sonner n'importe quelle adresse | **EN PROD** (1er point) — la dernière définition limite le MA à ses propres cas : supabase/migrations/20261107170000_glocke_droits_ma_an_kollegen_sachverhalt.sql:75 @86cba9abef. 2e point (réactivation qui remet lu/quittance à zéro) : non retrouvé dans le code. |
| ORDRES-rech.md:64 · K4 G10 | masque € du Verlauf : drole vide, lohn_kondition_gesetzt, serveur | **EN PROD** — drole vide = masqué : src/modules/verlauf/lohnMaske.js:33 ; lohn_kondition_gesetzt masqué : lohnMaske.js:105 ; côté serveur : supabase/migrations/20261112431410_verlauf_lohn_maske_anwenden_crlf.sql:18 (derrière son interrupteur) @86cba9abef. |
| ORDRES-rech.md:65 · K4 G11 | verlaufListe sans Spanne lit 5 000 lignes | **EN PROD** — lecture bornée par domaine et Spanne : src/lib/verlauf.js:947 (verlaufListeKv(domaene, spanne), OPT-01) @86cba9abef. La RPC « verlauf_nutzung » proposée n'existe pas. |
| ORDRES-rech.md:66 · K4 G12 | le « qui » du Verlauf = nom écrit par le client | **PAS EN PROD** — jamais écrit : aucun libellé « Name laut Gerät » dans la prod ni le 39 ; la correction passe par la bascule verlauf=tables (G11). |
| ORDRES-rech.md:67 · K4 G13 | la Globale Demo écrit dans les vraies tables | **PAS EN PROD** — a/g13-demo-1112@9a69fcc873 (garde de la démo, absente de la prod et du 39) ; « echteWeltSchreibbar » jamais écrit. |
| ORDRES-rech.md:68 · K4 G14 | coûts salariaux seulement si master/chefin ouvre la période ; pas d'écran d'Ablage pour le rôle lohn | **EN PROD** — écran d'Ablage : src/modules/statistik/components/LohnkostenAblage.jsx @86cba9abef (banc p058-2). |
| ORDRES-rech.md:70 · K4 G16 | pas de période trimestre en Statistik | **PAS EN PROD** — jamais écrit : PERIODEN = tag, woche, monat, jahr, alle (src/legacy/App.jsx:15612 @86cba9abef) ; « quartal » reste la vue Wochen-Übersicht (App.jsx:3458). |
| ORDRES-rech.md:75 · K4 G21 | Audit-Mappe ni exportable ni imprimable | **EN PROD** — PDF de la Mappe : src/modules/audit/components/AuditMappe.jsx:34 (mappePdfHerunterladen, MAPPE_PDF_SCHALTER, T35) @86cba9abef, derrière son interrupteur. |
| ORDRES-rech.md:76 · K4 G22 | « Marge gesichert » rouge sans Nachtrag | **EN PROD** — src/modules/projekte/components/ProjekteBereich.jsx:760 (« Marge nicht messbar — kein Erlös erfasst ») @86cba9abef. |
| ORDRES-rech.md:78 · K4 G24 | Nachtrag ni modifiable ni annulable | **EN PROD** — statut storniert : src/modules/projekte/logic.js:34 (AUD-D14-005) ; retrait : src/modules/projekte/repository.js:623 @86cba9abef. |
| ORDRES-rech.md:80 · K4 G26 | projektIst recalculé à chaque rendu | **EN PROD** — useMemo : src/modules/projekte/components/ProjekteBereich.jsx:193 @86cba9abef. |
| ORDRES-rech.md:81 · K4 G27 (= 442 · 26-F1) | rappels d'échéance jamais envoyés (aucun appelant) | **EN PROD** — appelant : src/modules/todo/components/erinnerungenAusloesen.js:28 ; écran ErinnerungenSenden.jsx:4 @86cba9abef. |
| ORDRES-rech.md:87 · K4 G33 | rechte.js tire tout le chunk geteilt avant le masque | **EN PROD** — rechte.js dans le chunk de départ : scripts/lib/chunk-plan.mjs:35 (START_DAZU) @86cba9abef. |
| ORDRES-rech.md:88 · K4 G34 | coquille statique de 1,4 MB pour chaque rôle | **PAS EN PROD** (pour l'essentiel) — le découpage par rôle est en prod (scripts/lib/chunk-plan.mjs:26), mais les imports statiques d'App.jsx restent ; aucune branche ne porte la suite. |
| ORDRES-rech.md:90 · K4 G36 | le rejeu du plan se perd en silence | **EN PROD** — src/data/repositories/planung.js:1389 (planGeschriebenMelden, « K1-OFFLINE G36 ») et :1413 @86cba9abef. |
| ORDRES-rech.md:98 · K4 G44 | la règle de blocage lit mitarbeiter.funktionen (souvent vide) | **EN PROD** — la règle serveur lit ma_gesperrte_funktionen : supabase/migrations/20261111429900_m2_plansperre_serveur.sql:192 @86cba9abef. |
| ORDRES-rech.md:99 · K4 G45 | vague de chargement du MA trop longue | **EN PROD** — clés « eigen » lues d'un coup : src/supabase.js:290 (eigenVieleLesen) @86cba9abef ; la mesure de temps n'est pas refaite ici. |
| ORDRES-rech.md:132 · 13-H1 | chaque porte de l'Ablage lit tout state:dokumente | **EN PROD** (code) — même cause et même preuve que G2 : src/data/kvLeseQuellen.js:45 ; la bascule est une valeur de prod. |
