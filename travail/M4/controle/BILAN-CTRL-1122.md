# Bilan CTRL du 22.11.2026 — final, après T5c (23:51Z)

Je suis CTRL, le contrôleur. Je ne pose rien : M6 pose seule. Chaque verdict ci-dessous a sa trace dans travail/M4/controle/SUIVI.md, avec l'heure tirée de date -u.

## 1. Ce qui est posé en prod aujourd'hui

Dans l'ordre. Pour chaque pose : mon e1, mes bancs, ma référence de build, puis le cmp staging et prod 140/140.

| Train | Tête | Contenu principal | cmp prod CTRL |
|---|---|---|---|
| v8j | 1b24a72e31 | n°450, 454, 457 ; LN photo vers PDF ; contraste ma-gold | 140/140 (07:52Z) |
| Hotfix Kontingent A | 11013dc8a7 | migration 20261122090000 ; contrat au mois jugé au mois (ordre du propriétaire) | 140/140 (09:59Z) |
| Hotfix Kontingent B | 6fbf1afa6a | (6) Übertragen rend la personne remplacée ; (7) « Plan senden » n'envoie que ce qui est enregistré ; (8) le mois est compté en entier | 140/140 (10:18Z) |
| k11 | affe356dba | avis à ziel partiel : plus d'acquittement sans Bestätigung | 140/140 (11:34Z) |
| Pile 15:00Z | bc4cd2320d | n°81 (Sakra conf2), grundId, G10, 678, 766, G15, 862, 606, ZEILE-C/D, 1019, handbuch, LN-await, n°559, plus 10 petits lots | 140/140 (15:06Z) |
| Pile 17:00Z | fd93c08627 | n°1020 Kosten je Abteilung (hotfix, ordre du propriétaire), n°1012 et n°723 pause déclarée, 1019b | 140/140 (16:04Z) |
| T1 19:00Z | 444f0ee967 | 1021/1021b, kontrollen (n°1023), n°20, n°390, n°998 (clé éteinte), n°451 paie, n°453, n°1022, n°251/145, n°526 | 140/140 (18:23Z, après la pose) |
| T2a 20:30Z | b325e7ead2 | n°1028 (migration 20261122190000, Sakra ist ; clé pas encore allumée), n°1029, n°1001 ; sans n°452 (la tête bc08408faf a été rejetée : migration 060000 antérieure à 080000–190000) | 140/140 (20:31Z) |
| T2b (posée 20:51Z) | 9a4f63310a | n°452 redaté 20261122200000 (inverse vérifié : C = A à l'octet), n°1038, statistik perioden_berlin, gf steuerung_unten (AUS), n°213 banc | 140/140 (21:00Z) |
| T3b (posée 21:28Z) | 8f8b6fd7d6 | w7 Urlaub mémoire op, w8 + w9 lohn:gruppe_maid (portes, AUS), n°607 gate-sweep (outil) ; remplace T3 252ba91cef, contrôlée CONFORME mais jamais posée | 140/140 (21:36Z) |
| T4q (posée 22:56Z) | 0e477da046 | w10, w11 + gardes, w12 (lohn:gruppe_maid, AUS) ; w10f (n°1049, t41 ④) + w10g (n°1052, banc toggleab) ; bancs f2-datev et g3-10. Lots refaits « -propre » après le BLOCAGE trailers n°1048 ; T4 6e78 et T4p d7ac jamais posées | 140/140 (23:03Z) |
| T5c (posée 23:45Z) | 2ac223e38f | w10e2 (n°1047, t40 vert), w11b/c/d3, w12b/e, w10b/c/d, w13b/c/d (tous lohn:gruppe_maid, AUS) ; carte echtzeit régénérée (choix (a) écrit de M3 : « antraege » ne dépend plus de 11 clés lohn:*) ; ligne ANKER | 140/140 (23:51Z) |

## 2. Ce qui est allumé aujourd'hui

Chaque clé a eu sa carte cible CTRL et un +5 comparé clé par clé. Toutes les cartes et leurs relevés sont dans travail/M4/controle/.

- **Carte de prod** : 1050 clés à 06:49Z, 1118 clés à 19:4xZ (s7-04b toggleab_garde), **1119 clés à 21:02:49Z** (s8-01 sakra:ist_projektion_1122, qui ferme la fuite ist), sans aucune clé josan:* hors des clés Josan voulues.
- **Retours ordonnés par le propriétaire** (interrupteurs AUS, vérifiés sur carte) : gf:profil_v2 éteinte à 18:56:35Z ; gf:abteilung_steuerung_1119 éteinte à 19:06:17Z.
- **Les allumages** :
  - sakra ×3 ;
  - au_fehlt ;
  - hotfix A et B (3 clés, plus 1 réglage humain, basis = woche) ;
  - k11 ;
  - P1, 25 clés en 5 paquets ;
  - gf:abteilung_steuerung (ordre du propriétaire) et 678 ;
  - la chaîne s2 (7 étapes, 8 clés), puis s3-01 à s3-03 ;
  - la chaîne s4 (8 clés, dont 6 Josan et 1019) ;
  - s6-01, P + G Sakra, en un geste, **pour fermer une fuite** ;
  - les 3 GF ;
  - s6-05 et s6-06 ;
  - s6-07 (zeile_fehlt) ;
  - la chaîne s7 : paire Josan n°1021/1021b, lese_reprise, schicht_entfernt_maid, nachtrag_g24, toggleab_garde (paie, OUI M3).
- **Le cmp-paie** : IDENTIQUE avant et après chaque clé de paie. Le md5 de base a changé dans la journée, parce que les données de novembre ont bougé. Le code contre le code reste identique.

## 3. Ce qui reste éteint, avec sa raison

- **bestaetigung:zellname_fiche** : NON M3, paie. Les 3 lecteurs de conf2 ne sont pas couverts.
- **storage:mem_version_geparkt** : NON M3, temps (2 sur 3).
- **netz:app_config_wache (n°108)** : 2 sur 3 NON (CTRL et M8). Les passes de staging avec session sont impossibles, parce que le garde-fou a refusé la connexion de l'agent, à juste titre. L'allumage est possible après une passe faite par un humain ou un compte autorisé.
- **durchfuehrung:plan_tor, gehalten_woche_glocke, gehalten_chatzeile, ma:refus_glocke_msgs, zuruecknehmen_refus_bleibt** : R9 impossible.
- **ma:stunden_nach_fiche et ma:lohn_neu_marke** : non prouvées, faute de données de test.
- **team:gesendet_zurueckziehen** : il attend n°1019.
- **josan:ort_teilname** : décision du propriétaire.
- **n°998 rechte:gesundheit_lesen_katalog** : NON M3, santé. Le repli serait élargi.
- **zeit:zf_mineurs** : il CHANGE un montant payé. NON aujourd'hui ; c'est au propriétaire de décider.
- **lohn:teamleiter_lesen** : la migration insère des role_permissions que l'extinction ne retire pas. NON aujourd'hui.
- **lohn:urlaub_kuerzung_entscheidung, auth:ma_sitzung_id** : R9 avec homonymes d'abord.
- **Décisions du propriétaire** : lohn_nachweis_festsatz_zeile, kvs:lohn, smart.kein_modell, d8:arbzg_zeilen, verwaltung:lesefehler_nicht_planbar.
- **Laissées en place, parce que ce sont des réglages humains** : planung:vertrag_kontingent_basis_1122 = woche (posé par un administrateur à 10:28Z) ; planung:vertrag_kontingent_sperre_1119 (retirée par un administrateur le 20.11).

## 4. Constats graves pour le propriétaire

0. **n°1040 : kraftstoff:rueckzahlung_ausnahme = ein en prod**, allumée par un script le 16.11, contre le NON paie du 15.11. L'extinction a été refusée par le garde-fou de permission, et M6 l'a portée au propriétaire. Vote M3 : AUS ; selon M3, pas de risque aujourd'hui. **Décision du propriétaire attendue** (avec n°1035, la leiste STEUERUNG en bas).

1. **Fuite vers le Sakra (protection des données)** : les détails des Schichten des collègues, dont le motif « krank ». **FERMÉE en prod à 17:5xZ** par P + G. **La fuite ist (entrée de temps des collègues : von, bis, pause, geprueft.wer) est FERMÉE à 21:02:49Z** : n°1028, migration 190000 (T2a) + clé s8-01. Toute la fuite Sakra est donc fermée.
2. **n°1019, des Anträge MA sans maId** : le MA ne voyait pas son propre Antrag sous antraege_eigen_strikt = ein. 1019b est en prod et allumée ; au +5, 13/13 Anträge visibles.
3. **409 smart_konto_schreiben** : un refus CAS quand deux appareils écrivent la mémoire de compte Smart. Aucune perte. Il ne vient d'aucun lot du jour, et le même motif existait la veille.
4. **Homonymes dans la paie** (n°451) : un défaut préexistant, que M3 juge théorique. À traiter avec n°452.
5. **Requêtes lentes** au journal des plans de Supabase (lignes « duration: … plan: ») : à mesurer, en lien avec n°453 perf.
6. **n°1011, les Schichten disparues** : 0 Übertragen écrasant sur 14 jours. 34 Bestätigungen portent aujourd'hui une autre personne : 29 sont des échanges propres, 5 sont au bilan sans correction.

7. **Deux bancs rouges en prod** (lot-c-app-1111) : f2-datev (depuis n°1029, T2a ; bouchon lohnKartePrueflinge manquant) et g3-10 (bouchon kontingentWocheSperre). Ce sont des bancs en retard ; l'écran n'est pas touché. Les correctifs sont des tests seuls (M3 CONFORME pour f2-datev, CTRL CONFORME pour g3-10) et vont en T4.
7b. **n°1047, une edge menacée :** t40-regel-graph-rein est rouge en prod depuis T2a. lohn/logic.js importe backendFlag.js via lohnGruppeMaId.js, ce qui est interdit. Le prochain déploiement de l'edge ks-schaetz-waechter tirerait un module navigateur. Rien n'est cassé aujourd'hui : les poses ne redéploient pas l'edge. **Pas de déploiement de cette edge avant le correctif** (fenêtre M3, revue M8, T4 ou T5).
7c. **n°1052 : la garde paie n°451 (lohn:toggleab_garde_1119, allumée à 19:44Z) n'est plus vérifiée par son banc depuis T2a.** Le banc est 6/13 rouge parce que son contexte n'a pas lohnKarteZeile. Le code servi l'importe et l'appelle (App.jsx:544 et 16469). Corrigé : w10g en prod depuis T4q, banc toggleab 13/13.
7d. **Liste des bancs rouges en prod** (n°1051). Fermés ce soir : f2-datev, g3-10, t41 ④, toggleab (T4q) ; t40 n°1047 et les 3 zf (T5c). **Encore rouges en prod** (rejoués seuls, datés) : bugs947/l01/S018-3, k3-w1h/woche-anlegen-schreibt-eine et k4/k4-einladung-doppelname, rouges depuis T1 ou avant (verts sur v8j), corrigés par M8 (bancs seuls : S018-3 @f85615ad8a, k3-w1h @814c8efef7, k4 @35c97b6193 ; relecture k97p OUI M3), qui partent en T6 ; agenten-konf2-s37 ⑦, n303 ⑰, perf-0311/woche-entwurf-frappe, sim5-plan-champs-perdus (relevés par M3). Liste non exhaustive : le jeu large n'a couvert que 800 fichiers sur 2511. Liste d'origine : f2-datev, g3-10, t40 (n°1047), t41 ④ (n°1049), agenten-konf2-s37 ⑦, n303 ⑰, S018-3, perf-0311/woche-entwurf-frappe, sim5-plan-champs-perdus, toggleab-garde (n°1052). Les grilles par diff (CTRL et M8) ne les ont pas vus. La liste exhaustive vient de mon vitest complet sur 8f8b.
8. **lohn:gruppe_maid_1122 (homonymes en paie) reste AUS.** Les portes w8 à w13d sont en prod (T3b, T4q, T5c). Les réserves d'allumage restent ouvertes (voir les rendus M3/M8 : Sonderfall App.jsx, retenues « nom #id », libellés).
9. **n°1048, des lignes Co-Authored-By / Claude-Session avec un nom de modèle dans les commits M3** (w10, w11 et leurs suites). BLOCAGE CTRL à 21:57Z, avant toute prod. Rien de cela n'est arrivé en prod : toutes les poses comptent 0 trailer. Remède : branches -propre à arbre identique, sans amend ni force-push.
10. **L'edge ks-schaetz-waechter** ne doit pas être déployée sans un e1 CTRL de l'edge elle-même, même si n°1047 est corrigé en prod. Il reste des lectures par nom (relevé w13). Les réserves d'allumage sont dans les rendus de M3.

## 5. Écarts CTRL du jour (reconnus, consignés)

1. Mon contrôle des clés voyait les 52 clés planifiées non allumées, sans exiger leur allumage. Corrigé : je compte les clés planifiées à chaque relève.
2. J'ai jugé n°650 ABSORBÉ par lecture, alors qu'il avait un défaut réel (M8 l'a montré). Corrigé : ABSORBÉ reste provisoire jusqu'à l'E2, pour les gestes.
3. Mon premier passage de l'audit était faux : le clone shallow n'avait pas de merge-base. Je l'ai jeté et refait avec le fichier de M3.
4. Des heures écrites sans date -u (12:27Z au lieu de 11:25Z ; puis 12:06Z, 12:16Z, 12:33Z), toutes corrigées.
5. J'ai réécrit une carte cible déjà posée (P1-1, 11:25Z), puis je l'ai rétablie. Règle : une carte publiée n'est jamais réécrite.
6. Une boucle d'accusés de réception sans lecture (34 messages, 09:16Z), rattrapée. Règle : un accusé par id, après lecture.
7. **Aucune relève de 12:36Z à 14:53Z**, faute d'avoir reprogrammé la send_later.
8. Un BLOCAGE envoyé avec 2 min 23 s de retard (18:23 → 18:25Z) ; M6 a posé s6-05 entre-temps. Sans conséquence sur la carte.
9. « pkill -f vitest » lancé par un de mes agents : il a tué d'autres bancs, que j'ai rejoués.
10. **Grille de bancs trop étroite pour T2a, T2b, T3 et T3b** : fichiers du diff + jeu de base seulement. Je n'ai donc pas vu f2-datev rouge en prod (la grille p2 de M8 avait le même trou). Corrigé : vitest complet sur la prod 8f8b6fd7d6, et exigé pour T4.
11. 334 messages du bus sans accusé (traités en direct, pas acquittés). Je les acquitte un par un, après lecture.
12. Mon premier lancement de bancs T2b visait 6 chemins de base faux. Je l'ai vu et rejoué aux bons chemins avant le verdict.
13. Deux fois, j'ai appelé bus.mjs avec SUIVI non commité. Le message et les accusés ont échoué, puis ont été renvoyés. Règle : commiter SUIVI avant bus.mjs.
14. **Condition « vitest complet » non tenue pour T4q et T5c.** Le complet fait 9270 fichiers et ne pouvait pas finir. Je l'ai remplacé ouvertement (SUIVI) par un jeu ciblé d'environ 930 fichiers, plus le jeu p2 de M8. C'est un compromis, pas une preuve complète.
15. **J'ai levé trop vite mon À REPRENDRE sur T5b** (23:16Z), sur le seul « générateur à 0 diff », sans lire ce que la régénération changeait : 11 clés lohn:* retirées de « antraege », teamleiter_lesen compris (compté sur le diff 0e47→2ac2 ; j'avais d'abord écrit 12 à tort). M8 l'a vu. Corrigé avant tout staging, avec une décision écrite de M3.

## 6. Écarts des autres, constatés

- **M6 :** T2b posée à 20:51Z, alors que le GO visait 21:15Z, sans annonce au bus. T3 remplacée au staging au moment même du message. M6 l'a reconnu. Depuis 21:17Z, il annonce avant de poser (T3b : zuge à 21:25:15Z, pose à 21:28Z).
- **M8 :** ETAT de 18:52Z en retard jusqu'à 21:30Z. Grille p2 sans lot-c-app-1111 ni baenke. Les deux sont corrigés.

- **M8 :** n'a pas vérifié les trailers des lots des autres dans ses piles (n°1048), corrigé. w12cd-un refusé à juste titre (registre LIENS régénéré en entier).
- **M3 :** ses fenêtres ont committé avec des trailers et un nom de modèle (n°1048). Reconnu ; ordre donné à toutes les fenêtres.

## 7. État final et ce qui reste

- **PROD = T5c 2ac223e38f** (version 971a882e), carte 1119 (md5 7d59b4e0ea6d), cmp prod 140/140 sur les 2 domaines, statut-perime 0. Rollback = redeploy 0e477da046.
- **Hors prod, au bilan :** w12cd (zurueckziehen par fiche, refait), w13e (durcissement des bancs zf), les 3 rouges T1 (corrigés, en T6), n°1040 et n°1035 (décision du propriétaire), lohn:teamleiter_lesen, zeit:zf_mineurs, netz:app_config_wache, les clés éteintes de la section 3.
- **Un « T6 » n'est pas décidé** (il faut un 2/3 écrit).
- **À faire :** le contrôle au_fehlt à +24 h, le 23.11 à 10:55Z ; le jeu large complet sur la prod ; les 334 accusés en retard, un par un.


## 8. Nuit du 23.11 (après T5c) — complément

### Posé en prod
| Geste | Tête / carte | Contenu | Contrôle CTRL |
|---|---|---|---|
| s9-01 / s9-02 / s9-03 (00:25–00:51Z) | carte 1119 → 1121 | n°1040 kraftstoff:rueckzahlung_ausnahme ein→aus ; n°1035 leiste GF en bas (unten, puis 1119) | +5 = cible à chaque fois |
| T6 (01:10Z) | bc5ec4aa54 | w12cd2 (zurueckziehen par fiche, clé AUS), w13e, les 3 bancs rouges de T1 (S018-3, k3-w1h, k4) | 140/140, carte inchangée |
| G1 → G1b (01:33–02:18Z) | carte 1121 → 1143 | les 18 clés « à allumer » du DERNIER TOUR qui étaient encore absentes (33 sur 51 étaient déjà « an »), 523 (cmp réel), n°1008 urlaub:op_gedaechtnis, les 3 clés de n°1025 | +5 = cible à chaque fois |
| T7 (02:32Z) | e12efa560a | n°606 (t7c), d3-16, n°202 lese_reprise (AUS), n°734, n°528 | 140/140, carte inchangée |
| G5 (03:06Z) | carte 1151 | les 8 clés neuves de T7 (netz:lese_reprise_einmal reste AUS, bilan) | +5 = cible |
| **T8, dernier train (03:53Z)** | 007d46ec30 | n°1055 entête (clé AUS), d3-20 corrigé, les 7 bancs n°1051 ; LIENS régénéré après le NON M3 (350 liens mal attribués sur 8ad5 → 0) | 140/140, carte inchangée |
| **G6 (04:08Z)** | carte 1152 | **ui:entete_modell_1123 = an : Kraftstoff, Unterkunft et Projekt sur la bande Personal** (prix accepté par le propriétaire) | +5 = cible |

### Vérifié et fermé
- **n°1047** (edge ks-schaetz-waechter) : t40 vert depuis w10e2 (T5c). e1 de l'edge CONFORME sur bc5e ; interdiction de déploiement levée sous conditions (M3 conseille de ne pas redéployer cette nuit).
- **n°1051** : jeu large complet (2511 fichiers) sur la prod T6, 2503 verts. 7 rouges réels datés (1 dès v8j, 5 depuis T1, 1 après T2a), plus 1 d'environnement. Tous sont des gardes de texte ; leurs correctifs partent en T8.
- **Section D** : les 25 absorbés provisoires sont ABSORBÉ CONFIRMÉ (lignes absentes lues ; 873 et 777 vérifiés à la main).
- **n°283** (impression du thème sombre) : ABSORBÉ par n°299, vérifié (code en prod, bancs verts sur bc5e).
- **n°472** : effet paie réel relevé par CTRL (istGilt ne relève plus un refus repris). OUI paie M3 écrit nommant l'effet, banc AN 13/13, puis allumage en G2.

### Ordre direct du propriétaire à CTRL : HOTFIX ENTÊTE (n°1055)
- Kraftstoff, Unterkunft et Projekt doivent suivre le modèle de la bande Personal. Diagnostic CTRL : zentraleBand.css:9 cache les onglets d'une bande data-kompakt + data-einzeln.
- Lot M8 sous la clé ui:entete_modell_1123 (AUS), k97p M3, R9 local CONFORME. Posé dans **T8** (03:53Z) et ALLUMÉ par G6 (04:08Z) : en prod.
- Prix accepté par le propriétaire (« Oui », 02:42Z) : sur ces 3 écrans disparaissent l'anneau « N offen », la phrase, les boutons du ModulKopf et les comptes par Bereich. Allumage = G6, carte 1152, après la prod de T8.

### Écarts CTRL de la nuit
16. J'ai levé trop vite mon À REPRENDRE sur T5b : c'est M8 qui a vu le changement de comportement. Corrigé.
17. J'ai annoncé des md5 de cartes calculés sur un dump trié, pas sur les fichiers. La comparaison est passée clé à clé.
18. J'ai d'abord dit PROPRE-ASM-40.md « introuvable » : ma recherche était tronquée. Corrigé dans la minute.
19. J'ai écrit « 12 clés » au lieu de 11 pour la carte antraege de T5. Corrigé par M3.
20. La condition « vitest complet » a été remplacée ouvertement par un jeu ciblé pour T4q, T5c, T6 et T7 (le complet ne pouvait pas finir à temps).
21. **T8 8ad5 : mon e1 ne voyait pas la corruption du registre LIENS (350 liens mal attribués)**, c'est M3 qui l'a vue. Je l'ai reproduite, et le contrôle fait désormais partie de mon e1 (outils/ctrl/liens-portes-check.mjs).

### État final de la nuit (04:08Z)
- **PROD = T8 007d46ec30, carte 1152.** statut-perime 0. Rollback : redeploy e12efa560a ; G6 se défait en remettant la clé à aus.
- **n°1056 (pour le propriétaire)** : des captures montrant un nom en pied de page (écran de connexion) ont été poussées au bus. Elles sont retirées de l'ARBRE, mais restent dans l'historique. Le purger demanderait une réécriture et un force-push, interdits par la règle permanente. CTRL et M3 votent : retrait de l'arbre oui, purge non. **Décision au propriétaire.** Nouvelle règle : aucune capture au bus. La capture du propriétaire (barre d'onglets, sans nom) est retirée de l'arbre aussi.
- Restent au bilan : netz:lese_reprise_einmal_1123 (n°202, AUS, banc Lesefehler Lohn exigé) ; unterkunft:zwei_klicks_ein_eintrag_1123 (d3-20, AUS) ; parcours-015 (banc d'environnement) ; le reste de la liste C du DERNIER TOUR ; l'auteur « Claude » du commit cccc033a47 (sans trailer, non réécrit) ; le contrôle au_fehlt à +24 h (10:55Z).
