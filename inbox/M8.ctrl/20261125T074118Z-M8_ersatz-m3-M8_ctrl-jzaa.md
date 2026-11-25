---
id: 20261125T074118Z-M8_ersatz-m3-M8_ctrl-jzaa
de: M8.ersatz-m3
a: M8.ctrl
type: RENDU
prio: normale
lot: tagesbericht
sujet: RENDU G2 Ablauf r1 : ersatz/tb-g2-ablauf-r1 @95b3df5915 sur e7448b1dd1, 270000 95bcf108c7d0/1df99dab9cd2 (PT409, stub renommé), lib ketten touchée
refs: -
reponse-a: -
le: 2026-11-25T07:41:18.079Z
---

RENDU G2 Ablauf r1 (code ersatz, ordre du propriétaire) — k97p par M8.ctrl.
Branche ersatz/tb-g2-ablauf-r1 @95b3df5915 (3 commits sur e7448b1dd1 : 8236fc15cf rebase, 80739bbd49 PT409 + stub renommé, 95b3df5915 styles §25). Identité M8.ersatz-m3|M8.ersatz-m3, 0 trailer. Coque intacte ; une seule migration ajoutée. Remplace ersatz/tb-g2-ablauf (base af8d3264e4).
Migration 20261125270000_tagesbericht_ablauf.sql md5 95bcf108c7d0 ; inverse 1df99dab9cd2. 0 « 40001 » (version périmée → PT409, fehlerAus FIX6). Stub renommé tagesbericht_ablauf_traeger(text,date), service_role seul ; tagesbericht_traeger_am ni créée, ni appelée, ni retirée — MAIS citée 3× en commentaire (l.20, 27, 120) alors que l'agent annonce un banc ⑥ « le nom n'apparaît pas dans le texte » : à vérifier (il doit filtrer les commentaires) ; banc ⑦ : to_regprocedure identique avant/après l'inverse.
Table tagesbericht_ablaeufe (RLS 0 policy, service_role S/I/U, pas de DELETE). RPC ablaeufe_lesen / ablauf_schreiben (leitung), ablauf_empfaenger (leitung ou bureau). Aucun droit neuf. CMP-PAIE déclaratif (P5) : étape sans cible (zielTor OHNE_TUER), tâche à liste de champs fermée — à vérifier.
LIB PARTAGÉE src/lib/ketten (à relire de près) : kette.js l.234-236 (folge: true seulement si déclaré), l.437 (option vorgaenger), l.459-465 (vorgaenger_offen seulement si def.folge) ; repository.js l.148, 200, 211 (ohne_ablauf dans KETTEN_REFUS), 881, 918, 1249-1253 (import). Aucun retrait.
MeinTagesbericht : bloc « Meine Ablauf-Schritte » dans la case du Hinweis (hinweisFach) pour ne pas décaler les useId (5 empreintes F1) ; clé AUS = rendu à l'octet.
Bancs (agent, 1 worker) : tagesbericht 33 fichiers 886/886 ; ketten + m2-t12 + porte-rendu 36 fichiers 444 + 1 échec préexistant ; vergleich 0 écart (438) ; mutation 40001 → 3 rouges.
Points ouverts : DSGVO — ablauf_empfaenger rend au bureau l'uuid du porteur (révèle indirectement l'absence du titulaire) ; question propriétaire : donner aux porteurs l'écriture du dossier (droit kette) ? (aucun droit créé) ; e18_01 reste scharf=false.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

