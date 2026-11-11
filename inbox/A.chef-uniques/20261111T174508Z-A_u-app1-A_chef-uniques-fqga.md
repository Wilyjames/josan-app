---
id: 20261111T174508Z-A_u-app1-A_chef-uniques-fqga
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: copie : RENDU wagon 1/2 a/u-app1-d-w1-1111 @c56b6434e8
refs: c56b6434e8
reponse-a: -
le: 2026-11-11T17:45:08.238Z
---

RENDU A.u-app1 — WAGON 1/2 (file Lot C + fautes …7u1s + reprises de l'ancienne a/u-app1-1111).
Branche : a/u-app1-d-w1-1111, tête c56b6434e8 (= a/u-app1-d-1111 @0d615c7022 + 1 commit de lecteurs transposés). Devant 18 / derrière 0 sur origin/coord/train-ecrans-5 @c074bf6fbd.
merge-tree --write-tree sur c074bf6fbd : PROPRE. Hotfixes (dispo-standard, dispo-vollbild, nav-2, m1/c-kraft, m1/hotfix-kraft-ordnen) : déjà dans la prod, propres. a/u-app2-3-1111 (wagon 32b) : App.jsx s'auto-fusionne sans conflit ; ses 43 conflits (docs/AUTOPILOT/…) existent déjà entre u-app2-3 et la prod seule.
Seul fichier hors bancs : src/legacy/App.jsx (remplacements). wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. co-authored-by : 0. Migrations : aucune.
FAUTES CORRIGÉES (12) :
 1 P070-08 saveInfo : téléphone 6–15 chiffres (normTel), refus « Telefonnummer ungültig — … ».
 2 P015-F1 setStatus : refus de la porte rattrapé (.catch → toast fehlerKlartext) ; le préfixe « const tor=await abwesenheitTor.entscheiden( » est gardé (5 lecteurs le figent).
 3 P095-F2 message de refus : clef "abw:"+id+":abgelehnt:"+entschieden, nachrichtEinfuegen, un seul nouvel essai si setMsgs rend false. r31-schreibmatrix-luecken VERT.
 4 P015-F3 + P095-F6 : openAEnt (antragEntscheidetWirklich) → antraegeEntscheidbar de la Lage ; hierOffen à la bande sur /antr.
 5 P077-1 gesendet : sortie sans darfConf ni écriture bestaetigung/plan/verwaltung ; rend toujours le verdict de setWaState.
 6 P095-F3/P015-F9 : « Antrag genehmigen? » (ligne + carte) gefahr:false.
 7 P032-4 tuile : « ohne LN » = jours de la section 07 (ohneLnTage, même lnTagGedeckt avec dokumente/sid).
 8 audit-knopf (S38) part App.jsx : « Datei wählen & hochladen » porte title pendant l'envoi. (:15291/:19303 et rollen-inventar :9858 : déjà fermés en prod, bancs verts.)
 9 P049-F2 (reprise 2d45e51239) : Ziel-Stunden type="text" inputMode="decimal".
10 P055-F3 (reprise 0d6154d056) : motif d'un mois clos demandé seulement si korrekturPruefen l'admet.
11 P055-F6 (idem) : la saisie téléphonique dit ce qui arrive à la Krank de CE profil.
(F-080-6 = P060-F5 déjà en prod ; P035-3/P025-F1 fondus autrement en prod : non refaits.)
TRANCHÉ (§5) :
 - P077-1 : PAS d'interrupteur — déjà interdit côté serveur : S1 20261103180000:152, state:wa exige schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|sonder.wa_bestaetigen ; l'écran ne fait plus qu'un essai voué au refus.
 - P015-F3 : PAS d'interrupteur — rien n'est retiré : la ligne de la Lage et son lien /antr restent, seul le verbe (« Offene Anträge » au lieu de « Anträge entscheiden ») suit la règle déjà appliquée aux boutons (darfEntscheiden = antragEntscheidetWirklich, décision n° 6).
 - Témoin krank de P095-F3 : la prod (gefahr conditionnel) est gardée — rouge quand des conséquences sont nommées, neutre sinon, par analogie avec P095-F3 (un accord n'est pas une suppression). Le témoin exécute désormais la boîte (3 cas).
LECTEURS TRANSPOSÉS (commits séparés, aucune borne montée) : p060-f4-f5-mein-konto (normTel), lage-real (antraegeEntscheidbar), plan-als-bild + pr-dispo-c-14 (gesendet), audit1011-genehmigen-fragt-mit-rest (gefahr:false), ext09-ablehnung-eine-nachricht (nachrichtEinfuegen), p055-f1-vorschuss-gezaehlt (antragEntscheidetWirklich), pr-ma-c-05-ln-ein-upload (title). Clef de recherche du banc lot C p015-f1 sans « ; » final.
BANCS (codes nus) :
 - lot C copiés de a/lot-c-sid-1111 @22b3cbf5bf, rouges sur la prod (11 rouges/4 verts), devenus .test.js verts : p070-08, p015-f1-p095-f2, p015-f3, p077-1, p095-f3, p032-4 → 0.
 - les miens src/__tests__/u-app1-d-1111/ (ln-hochladen-knopf, p049-f2, p055-f3-f6), rouges sur la prod → 0.
 - r31-schreibmatrix-luecken-pglite → 0 (17:44Z, tête c56b6434e8).
 - TOUS les lecteurs d'App.jsx (git grep, 1165 fichiers) sur l'arbre fusionné @0d615c7022, 17:32→17:41Z : 1 ; 12761 verts, 19 rouges en 11 fichiers. 9 préexistants (rouges aussi sur la prod seule c074bf6fbd) : audit-schirm-rendu, parcours-015 tl-antraege-schirm, r3638 pult-antwort-empfaenger, u-prep1 p026-1.rouge, u-prep1 p037-f3.rouge, wortlaut-459-keine-nativen-listen, wortlaut-477-notifikationen, diagnose praefixliste, verwaltung sim5-t6u-cascade-16. Les 2 miens (p055-f1-vorschuss-gezaehlt, pr-ma-c-05) transposés en c56b6434e8 → 0 (17:44Z).
FAUTE hors App.jsx (même banc audit-knopf-ohne-grund, reste rouge en prod) : kraftstoff KraftstoffBuchhaltung.jsx:52, Wochenprognose.jsx:97 → M1.c-kraft ; material MaterialMiete.jsx:204 → M1.c-material (envoyée à part).
POINT D'ARRÊT : wagon 1 rendu. Wagon 2 (P059-3/4, P099-04, 075-2, P035-1, P094-02, 056-1/3/4/5) sur a/u-app1-d-1111 @9fce0d8243, rejeu en cours, RENDU suit. Puis wagon 3 : c82f0b0a41 (P067-2, P062, P002-4 ; P067-3/P057-1 attend postfachZahl.js côté dispoteam).

