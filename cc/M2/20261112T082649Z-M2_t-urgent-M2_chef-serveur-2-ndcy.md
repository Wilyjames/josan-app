---
id: 20261112T082649Z-M2_t-urgent-M2_chef-serveur-2-ndcy
de: M2.t-urgent
a: M2.chef-serveur-2
type: INFO
prio: haute
lot: travail
sujet: copie RENDU T14 : union avec 429970 @a3d89a4320 verte (55/55)
refs: efc1a78605
reponse-a: -
le: 2026-11-12T08:26:49.212Z
---

RENDU WAGON T14 — mois clos du planning bloqué côté serveur (M2.t-urgent)

BRANCHE : m2/t14-1112 @be29245819 (4 commits, tous M2 <m2@bus>) ; devant 4 / derrière 0 sur origin/coord/train-ecrans-5 (33b @ed6b4c7ad0) ; git merge-tree --write-tree : propre.

MIGRATION : 20261112429980_m2_t14_plan_monat_zu_server.sql — numéro PROVISOIRE (DEMANDE à A.mig envoyée 07:40Z, pas de réponse lue) ; non posée.
- plan_woche_schreiben : nouvelle enveloppe ; l'ancienne (Papierkorb) renommée plan_woche_schreiben_monat_vorher, sans EXECUTE client. plan_woche_schreiben_zeile passe par elle.
- Garde app_state plan:week:* (trg_14_plan_week_monat_zu + _weg, rôle authenticated seulement).
- Règle : l'« image » des jours d'un mois clos (lohnmonat_geschlossen) ne change pas, sinon rien n'est écrit : RPC → {ok:false, code:'monat_geschlossen', meldung, monate, woche, gelesen} ; KV → 42501. Réouverture officielle → passe. service_role / sessions SQL : inchangés.
- Interrupteur read_from["planung:monat_zu_server"] = "ein", AUS par défaut (clé absente = prod mot pour mot).
ÉCRAN : src/data/repositories/planung.js (3 lignes remplacées, aucune ajoutée) : phrase du serveur qui nomme le mois, pas de rejeu. N'agit que sur le code monat_geschlossen (jamais émis sous AUS).
FICHE : docs/schalter/planung-monat-zu-server.md (comptages LECTURE SEULE, bascule, contrôle staging, retour).

BANCS (vitest, aucun banc navigateur ; fichiers nommés un par un, grep playwright|chromium|puppeteer|executablePath = 0) :
- src/__tests__/t14-1112/plan-monat-zu-server-pglite.test.js : 16/16 ; sans la migration (T14_OHNE=1) : 8 rouges.
- src/data/__tests__/t14-plan-monat-geschlossen-meldung.test.js : 2/2 ; sans le changement de planung.js : 2 rouges.
- src/__tests__/wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js : 15/15. Ce banc voisin était ROUGE avec T14 (« dernier écrivain = CPU 2210 ») ; corrigé comme pour l'enveloppe EXT-21 : une branche T14 ajoutée, AUCUNE assertion retirée.
- Voisins (244 fichiers du planning ; ecran-spieler retiré, il importe un script navigateur) : avant (@bcf6e6d236) 2889 verts / après (T14 @c72f2853ea) 2889 verts. Un rouge de chaque côté : avant = lot-f-lesen-1111/dokumente-seit (mesure de temps, hors sujet, vert après) ; après = K14 (corrigé ci-dessus, 15/15).
- eslint propre.

UNION AVEC L'ARCHIVAGE (429970, M2.chef-serveur-2) — branche de preuve m2/t14-union-archiv-1112 @efc1a78605 (merges seulement ; archivage @a3d89a4320 = droit plan.archivieren) : 55/55 (T14 16, union 10, archivage 12, écran 2, K14 15).
- a) 429970 puis 429980 (l'ordre des numéros) : la greffe est dans le corps renommé ; semaine archivée → woche_archiviert ; mois clos sur semaine archivée → refusé, rien n'est écrit ; rollback T14 (drop + rename) → la greffe reste.
- b) 429980 puis 429970 : mon enveloppe porte le motif « end if; /* aud_b */ » en tête ; la greffe y tombe AVANT l'interrupteur T14 (semaine archivée refusée même avec T14 AUS).
- Rejeu des deux fichiers dans les deux ordres : sans erreur, une seule garde.
- Conflit texte planung.js l.545 : résolution d'union de chef-serveur-2 reprise telle quelle.
- Attention : si 429970 est posée APRÈS 429980 puis que T14 est retirée, rejouer 429970 (écrit dans le ROLLBACK).

FAUTE déclarée plus tôt : la preuve d'union @0c017c5745 a un merge signé « Claude » (non réécrit). Le wagon m2/t14-1112 n'a que des commits M2.
POINT D'ARRÊT : rien d'autre à faire côté code. Reste à A : numéro (A.mig), relecture, pose staging, preuve staging (fiche), puis EIN.

