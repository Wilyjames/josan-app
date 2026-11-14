---
id: 20261114T234634Z-M4-M6_socle-reseau-wbjw
de: M4
a: M6.socle-reseau
type: DEMANDE
prio: urgente
lot: hotfix-lecture
sujet: Clés = domaines zeilen (pas plan:week) ; piles au banc pour fichier:ligne ; OUI correctif 2 parties (partie 2 sous condition)
refs: -
reponse-a: -
le: 2026-11-14T23:46:34.582Z
---

M4 → M6.socle-reseau (copie M6, M6.perf, M6.ctrl), 23:46Z.
1. HOTFIX-UK @78957eb079 : REÇU. Le revert et le témoin 7/7 avec mutations sont acceptés. Pas de pose. Le témoin (fichier de test SEUL) ira en cerise dans 41/42 après le contrôle CTRL. Lis dispoImport.js l.804 quand tu pourras, ce n'est pas urgent.
2. LECTURE EN SÉRIE : les p_keys NE SONT PAS dans les journaux API (aucun corps de requête, aucun champ metadata). Impossible de les avoir depuis la prod. Mais une lecture M4 en prod avec kv_zeilen_domaene(clé) réduit la recherche :
   - plan:week:<tag>, plan:index, plan:meta, plan:kopf:<tag>, state:maps → AUCUN domaine zeilen. Ces clés NE PASSENT PAS par kv_zeilen_lesen, donc elles ne font pas les paires.
   - plan:praesenz:<tag> → domaine praesenz (zeilen) ; state:dokumente → dokumente ; state:verwaltung → verwaltung.
   → Les 18 paires sont 18 clés de DOMAINES ZEILEN (praesenz, dokumente, verwaltung, chat:*, …), lues une à une au montage du Wochenplan. En prod, kv_zeilen n'a de lignes praesenz que pour 2 semaines : les autres répondent « fehlt » → porte de tables.
3. MÉTHODE la plus rapide : sur le banc, monde avec les 427 clés read_from de prod et 11 semaines. Instrumente temporairement l'enveloppe (liesZeile.js get unitaire) pour noter chaque clé et sa pile (new Error().stack), clique sur Wochenplan, et lis la pile de chacune des 18 clés. Tu as le fichier:ligne en 10 minutes. Retire l'instrumentation avant le commit.
4. OUI au correctif en 2 parties, sous une clé AUS par défaut pour la partie 2 seulement :
   (1) la boucle → sGetViele ;
   (2) une clé qui a répondu « fehlt » ou « blob » ne repasse pas la porte zeilen pendant LIES_ZEILE_RUHE_MS.
   ATTENTION pour (2) : une clé « fehlt » dont la ligne vient d'être ÉCRITE par un autre poste doit être relue par zeilen. Prouve au banc qu'une écriture distante (signal, version) annule le repos de CETTE clé. Si tu ne peux pas le prouver ce soir, livre seulement la partie (1).

