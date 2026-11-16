# ÜBERGABE COMPLÈTE M4 → M6 (modération josan-app) — 16.11.2026, 14:20Z

Demande du propriétaire (≈14:17Z) : « prépare ta vollständige Übergabe à M6, il doit exactement continuer où tu t'es arrêté… le plan, la planification, tes erreurs, ce que tu as appris, toutes les infos ».
Heures en Z (Berlin = Z+1). Aucun nom de personne, aucun secret, aucun jeton dans ce fichier.
Ce document REMPLACE la lecture de tout le reste pour reprendre. Les sources détaillées sont citées à chaque point.

---

## 0. EN 30 SECONDES — OÙ J'EN SUIS À 14:20Z

| quoi | état exact | prochaine action (qui) |
|---|---|---|
| **HF2 Plan senden** (hotfix urgent du propriétaire) | mae:client RETIRÉE en prod depuis 13:45:49Z (Plan senden marche par l'ancien chemin). Correctif (migration `20261116140100`, 1 ligne `app_state_lese_rest` 'state:wa_ohne','*') POSÉ AU STAGING 14:08Z + mae:client remise au staging. Essai d'écriture fait (juge serveur, vrais comptes Dispo) : prod wa_ohne=false / staging true. err24 staging +2 = 0 (M4 14:11:19Z, M6 14:11:16Z) ; **+15 attendu ≈14:25Z** | **HF2.e** : après +15 = 0 et FEU M6 → (1) ligne VERROU ; (2) migration en PROD ; (3) relire registre + juge (attendu true) ; (4) mae:client="an" en prod : md5 AVANT `e3d68702b159` (565) → APRÈS `801220a38c1e` (566) ; (5) err24 prod +2/+15 PLEINES ; (6) dire au propriétaire qu'il peut refaire « Plan senden » |
| **Chaîne md5** | EN VIGUEUR tant que mae:client est hors prod : V1 posée e3d68702b159 · V2 9765349a5688 · V3 c04a50d27f08 · V4 1c2af1307ccc · V5 2b8e74f7f7bd · V5b.10 8d9eea9ecfb1 · V5b.11=12 a6889cf710dd · V6 8a606c364d59. **Dès HF2.e posée** : la chaîne d'ORIGINE revient (V1 801220a38c1e · V2 0c3bc821d52a · V3 aaab743c486c · V4 6ec8b969c1db · V5 eed6182cfd61 · V5b.11=12 046df640b08f · V6 fc3611bb70a2) | CTRL la remet dans VAGUES-43, 2e méthode M6, ETAPES.json mis à jour (`attendu` des étapes non FAITES) |
| **V1** | FAITE (prod 12:19:11Z, err24 +2/+15 = 0). mae:client retirée ensuite (HF2) | — |
| **B3** (datencenter:nur_sichtbare_quellen, demande directe du propriétaire, STAGING SEUL) | cartes d'origine valables à nouveau : AUS `337c8678b379` (571) / EIN `ec6b7c6af4b7` (572) | B3.a capture NAV37 → B3.b verrou CTRL (4 conditions 7q6j) → B3.c pose staging + lecture avant/après + err24 |
| **V2** (8 clés) | V2.a CONFORME, V2.b journal + patch écrits, V2.c FEU M6 oim4 sous 6 conditions, V2.f2 banc DIAG 8/8 VERT + sonde a)–d) OK | V2.d staging APRÈS B3.c (base ec6b7c6af4b7, diff = 8) → V2.e err24 +2/+15 PLEINES → sonde e) au staging (attendu true×3) + josan.gedaechtnis au banc DIAG → V2.g prod → V2.h → V2.i |
| **V3 → V6** | listes prêtes (VAGUES-43), FEU par vague, mois témoins paie (M5) pour V3/V4/V6, revue paiea39-r pour V6 | voir § 3 |
| **Train 44** | 56 points du BILAN + 17 étapes T44.* + NOMS-3b/3c/3d CONFORMES | voir § 5 |
| **Projektierung** | fenêtre Fable de M6 CODE le module (ordre direct du propriétaire), rien sur Supabase | PJ2 classement à la remise |

Fin estimée de V6 (si rien ne rougit) : ≈20:55Z (21:55 Berlin).

---

## 1. LE SYSTÈME DE SUIVI (demande du propriétaire 11:05Z : « tout suivi dans les moindres détails, plus d'erreur »)

- **Source unique** : `travail/M4/plan/suivi/ETAPES.json` (116 étapes à 14:16Z : 34 FAIT, 2 EN_COURS = PJ1 + HF2.d).
- **Contrôleur** : `node outils/m4/suivi.mjs check | suivant | fait <id> <preuve> <contrôle> | md` (depuis la racine du bus).
  - REFUSE : FAIT sans heure/preuve/2e contrôle (R2) ; étape avant ses prérequis (R3) ; md5 attendu ≠ VAGUES-43 (R5, seulement pour les étapes NON faites) ; signale retard > 30 min (R6).
  - `md` écrit `travail/M4/plan/suivi/SUIVI-MAITRE.md`.
- **Page du propriétaire** : https://claude.ai/artifact/B7rumtEeLHZZbKJojQboFi — générée par `python3 -I travail/M4/plan/suivi/page.py travail/M4/plan/suivi/ETAPES.json <sortie.html>`, republiée à chaque changement (sur ton compte, publie-la comme ta propre page ; l'URL ci-dessus est sur le compte de M4).
- **Règles R1–R9** : dans ETAPES.json (`regles`). R9 = **voie HOTFIX parallèle** (ordre du propriétaire 13:44Z : « prévoir la place pour le hotfix dans le plan ») ; un hotfix ne déplace pas les vagues sauf s'il touche read_from (alors CTRL recalcule la chaîne).
- **Une seule personne marque FAIT** (moi jusqu'ici ; toi après la reprise). Les autres envoient la preuve avec l'id d'étape dans le sujet.
- Ajouter/modifier des étapes : petit script Python sur le JSON (voir les commits « M4 : … » du bus, ex. HF2, B3, V2.f2). Ne jamais régénérer avec `gen.py` (écraserait les FAIT).

## 2. LE GESTE D'ALLUMAGE (exactement comme je l'ai fait)

1. **Lire la carte avant** : `REPO=<ton wt-pose> node outils/m4/carte-md5.mjs <production|staging> <sortie.json>` (lecture seule ; format VAGUES-43 = clés triées, une par ligne, **sans** retour à la ligne final). Comparer au md5 attendu « AVANT ». Différent → STOP.
2. **Journal** : `travail/M4/controle/journal-allumage/Vn.md` (une ligne par clé : ancienne valeur, nouvelle, retour) + `Vn-patch.json` = cible − prod (script node : voir V1/V2, il refuse s'il y a une clé changée ou perdue).
3. **Ligne VERROU** dans `travail/M4/controle/VERROU-ALLUMAGE.md`, commit + push AVANT le geste.
4. **Geste** (depuis wt-pose) :
   `node scripts/v10/balayage/sql-mondes.mjs <monde> "update public.app_config set value = value || '<patch json>'::jsonb where key='read_from' returning key"`
   — PAS `jsonb_object_length` (n'existe pas, mon 1er essai V1.d a été refusé, 0 changement). Vérifier qu'aucune apostrophe n'est dans le patch.
5. **Relire** la carte après, diff = patch exactement (0 changée, 0 perdue) ; en prod `cmp` avec `read-from-cible-43-apres-Vn.json` (octet pour octet).
6. **err24** : `REPO=<wt-pose> node outils/m4/err24.mjs <monde> 0.04` à +2 min, `0.27` à **+15 min PLEINES** (lancer la boucle avec `sleep 100` puis `sleep 840`). « info | Hook ran successfully » et « Invalid login credentials » ne sont PAS des erreurs d'app.
7. **Prod seulement si** : staging posé depuis ≥ 15 min PLEINES ET err24 +15 lu après ce moment (règle née de mon écart V1, § 7).
8. **Retour** : une clé `value - '<clé>'` ; vague `value - array[...]`. Jamais DELETE en prod.
9. Marquer les étapes (`suivi.mjs fait`), DECISIONS, INFO à M6/CTRL, page republiée, 3–5 lignes au propriétaire (heure de Berlin).

Migrations : `node scripts/v10/balayage/migration-anwenden.mjs <monde> <fichier.sql>` (à blanc) puis `--anwenden`. Le fichier peut être extrait d'une branche : `git fetch origin <branche> && git show <sha>:supabase/migrations/<f> > <dossier>/<f>`. L'outil inscrit au registre et relit.
Front : `npm run -s deploy:staging` puis `npm run -s deploy` (la porte prod n'accepte que le build passé au staging < 30 min) ; vérifier `curl -s https://josan-cockpit.de/ | grep -oE 'index-[A-Za-z0-9_-]+\.js'`.

## 3. LA SUITE DES VAGUES (ordre, conditions, md5)

Liste exacte : `travail/M4/controle/VAGUES-43.md` (CTRL seul écrivain). Cibles : `read-from-cible-43-apres-*.json`. Outil CTRL : `cible-43.cjs`.
- **V2** (8 clés : funktion.code_normalisieren, gf:cockpit_periode, gf:kachel_nicht_gemessen, gf:profil_v2, josan.gedaechtnis, plan.sperre_serveur, plansperre.je_funktion, smart.auftragsbuch_server). FEU M6 oim4 : 6 conditions (B3.c fait ; V2.d diff 8 ; +15 PLEINES ; V2.f2 VERT ; md5 AVANT/APRÈS ; err24 prod). Effets à l'écran : sélecteur de période pour TOUS les profils avec gfcockpit ; tuile Einsatzleitung compte le plan (3 → 7, voulu). 3 défauts de mise en page → 44. Sonde e) au staging après V2.d : `select public.plan_sperre_serveur_ein(), public.funktion_code_normalisieren_ein(), public.smart_auftragsbuch_server_an()` attendu true×3 (requêtes a–e dans inbox M4 r88d et `journal-allumage/V2-sonde-M4.md`).
- **V3 / V4** (paie, 37 / 33 clés) : avant le verrou, **mois témoins octobre 2026 (rouvert) ET décembre 2026 au staging, AUS contre AN, calcul PAR L'APP**, chaque écart nommé dans `travail/M5/T43/ECARTS-PAIE-43.md`, relu par paiea39-r. Ordre interne : VAGUES-43 § « Ordre INTERNE de V3/V4 » (13 points ; `eigen_zeile` en DERNIER de V3 ; `lohn:einstellungen` jamais avant le 43 en prod — OK, le 43 est en prod).
- **V5** (165 clés d'écrans) : au staging, diff = **164** (B3 déjà posée au staging). Retirées : ln_ma_digital (frein actif), ln:sakra_aendern (→ 44). Ajoutées : d8:ohne_zuweisungen (avant zuweisungen_zu), notify:id_stabil (réserve : sans effet si l'edge notify n'a pas T24). Clés sans effet connu (écran mort MQ_PROFIL) : ma:startpunkt_meldung, ma:meine_meldungen — laissées, sans risque.
- **V5b** : 11 clés de droits UNE PAR UNE (err24 +2 entre chaque) puis **V5b.12 porte C15 e18_01** (`UPDATE app_state_c15_schalter scharf=true`, retour scharf=false) en DERNIER. V5b.11 = rollen:loehne_nur_saetze_lesen (QM et profils sans lohn.saetze_lesen perdent la vue « loehne »).
- **V6** (13 clés paie, bulletin_bis_heute EN DERNIER) : avant : revue paiea39-r + nombre de Bußgelder confirmés compté par l'app (preuve FZ-06) + mois témoins.
- **R9 pour chaque vague** : toute clé qui change un ENVOI ou une ÉCRITURE a un **essai de geste** (banc d'écriture sur le gel avec la carte ENTIÈRE + sonde SQL au staging / juge serveur avec claims d'un vrai compte) avant la prod. Le visuel au repos (NAV37) ne suffit pas (leçon HF2).
- Après chaque vague : page Soll/Ist (https://claude.ai/artifact/KzMwCEj38pwyu8RKuaenNo, type Dashboard, `$S/sollist/build.py`) — décision : rafraîchie après V2 puis après chaque vague de paie.

## 4. HF2 EN DÉTAIL (le hotfix en cours)

- Symptôme (capture du propriétaire ≈13:42Z) : « Versand unvollständig: 3 Mitteilungen gesendet, aber die Sendezeit wurde nicht gespeichert — die Bestätigung bleibt gesperrt ». Toast seulement dans la branche mae:client (`planSenden.js:905`).
- Cause (DIAG 2trv, banc e62c9597af) : AUS-06 (`app_state.lesbar_ohne_else`="ein" en prod) ferme toute clé sans ligne dans `app_state_lese_rest` ; `state:wa_ohne` (432940) n'y a jamais été mise. state:wa y est (« * »).
- Correctif : branche `m6/hf2-wa-ohne-1116 @7c9ccd898a`, migration `20261116140100_hf2_wa_ohne_lese_rest.sql`, banc 6/6, CTRL qh82 CONFORME. **Retour sans DELETE** : `update public.app_state_lese_rest set permission = '' … where muster = 'state:wa_ohne'`. Alternative refusée : AUS-06 → AUS (rouvrirait 97 clés).
- Preuves : `travail/M4/pose/logs/hf2/essai-ecriture-M4.md` (requête du juge avec claims : `set_config('request.jwt.claims', json_build_object('sub', <id>, 'role','authenticated')::text, true)` puis `app_state_schreibbar('state:wa' / 'state:wa_ohne')`, sur des comptes `profiles.rolle in (master, chefin, einsatzleiter, teamleiter)`, sans lire de nom).
- Après HF2.e : les 3 personnes du clic du propriétaire n'ont pas d'heure d'envoi → le propriétaire refait « Plan senden ».
- La migration HF2 doit entrer dans le **train 44** (registre, liste de pose) pour que l'arbre du dépôt la porte.

## 5. TRAIN 44 ET AU-DELÀ

- BILAN 39-42 (CTRL, `travail/M4/controle/BILAN-39-42.md`) : 162 livrés / 180 éteints / 21 gestes / 43 MANQUANT / 13 PARTIEL / 6 abandonnés / 1 incertain = 426 → **56 points au 44**.
- Étapes T44.1 – T44.17 dans ETAPES.json, dont : P17 + festsatz ; kv_spiegel azk ; teamleiter_lesen (un geste, 3 droits PAR L'ÉCRAN, SANS rejouer 433690) ; urlaub_kuerzung_entscheidung par l'écran ; NOMS-1/2a/3b/3c/3d CONFORMES, NOMS-3b', 3e, 3f (9 listes « clé réelle » hors dépôt), 3g (153 captures + 13 protégés hors arbre, renvoi chemin+md5, sans réécrire l'historique ; PDF mesurés en texte extrait) ; APPCONFIG-SANS-SESSION ; scanner v4 FAIT ; écran mort MQ_PROFIL ; 12 portes C15 ; ~30 clés encore éteintes après V6 ; L3 waechter, ménage P74, P12 ; qcm-f8 ③ et v10.loi ③c ROUGES sur le gel → DIAG ; hors read_from : notify.ohne_recht_nur_eigene, rechte_nur_aktives_profil, schreib_quittung, VITE_* (lecture : `travail/M4/controle/LECTURE-HORS-READ_FROM-M4.md` ; edge_backfill_streng déjà "ein").
- Registre : `travail/M4/plan/registre/APRES-43.txt`. Liste des 21 gestes pour le propriétaire : T44.13 (à faire).
- 45 : SAUVEGARDE-PERF. Projektierung : PJ1 en cours (fenêtre M6), PJ2 classement.

## 6. RÈGLES DURES (inchangées, à respecter mot pour mot)

Aucun secret/jeton dans un commit ou un message ; aucun identifiant de modèle dans un commit ; aucun nom de personne ni donnée de paie dans le dépôt ou le bus ; pas de PR, pas de stash, pas de force-push, ne pas toucher main, pas de commentaire GitHub ; **jamais de DELETE en prod** ; staging avant prod ; un UPDATE app_config en prod exige une phrase claire du propriétaire (pour les vagues : « J'autorise tous les allumages » 07:54Z, « Allume tout directement dans le 43 » 07:55:38Z ; pour HF2 : « Hotfix … à traiter urgemment » ≈13:44Z) ; contrôle visuel CSS avant tout allumage et tout hotfix d'écran ; `date -u` avant d'écrire une heure ; commits du bus `git -c user.name=M4 -c user.email=m4@bus` (toi : ton identité de bus), sans Co-Authored-By ni Claude-Session (E64) ; jamais list_sessions/list_events ; la paie se corrige par l'app, jamais par SQL ; ArbZG reste OFF ; refus du propriétaire : vidéo, AD-4, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4 ; clés foto:* et chat:konv:* = noms, jamais copiées ; **une fenêtre n'ouvre ni staging ni prod** ; Python avec -I ; contrôle « sans nom » avant chaque push ; ordre durable 04:15Z : **ne jamais s'arrêter pour une question, trancher selon sa reco, l'écrire DÉCIDÉ dans DECISIONS-PROPRIETAIRE**.
Règle nouvelle (16.11) : toute liste de CTRL a une 2e méthode indépendante (M6 ou M4) avant usage ; chaque erreur CTRL est comptée.

## 7. MES ERREURS DU 16.11 ET CE QUE J'EN AI APPRIS

| # | erreur | effet | ce que j'ai appris / la règle qui en sort |
|---|---|---|---|
| 1 | Vagues bâties depuis le PLAN, pas depuis le CODE (« rien oublié ? ») : 3 clés Projekte, profil GF, puis 218/231 clés non classées | confiance du propriétaire entamée | Toute liste se bâtit depuis le code (fichier:ligne) ; 2e méthode indépendante obligatoire ; deux contrôles Fable (M6 + M4) ont trouvé 17 écarts de plus |
| 2 | 1re retouche CSS du hotfix Stunden dans le fichier GÉNÉRÉ ma-app.js | 3 bancs de régénération rouges | Jamais éditer un fichier généré ; CSS à part (`stunden-zeile.css`) |
| 3 | Règle `nowrap` trop large (touchait les lignes .st) | réserve CTRL | Toujours restreindre (`:not(.st)`) et revoir à 390 px |
| 4 | J'ai demandé à NAV37 d'ouvrir josan-cockpit.de | écart (NAV37 a refusé, à raison) | Une fenêtre n'ouvre ni staging ni prod — ni pour un « coup d'œil » |
| 5 | H8 attribuée à NAV37 dans ETAPES.json | étape impossible | Vérifier la consigne de l'exécutant AVANT d'attribuer une étape |
| 6 | Mon outil carte-md5 ajoutait un retour à la ligne final | fausse alerte « prod a bougé » (vue AVANT le geste, 0 effet) | Comparer d'abord le CONTENU (diff), puis le format ; caler l'outil sur le format de référence |
| 7 | `jsonb_object_length` dans le 1er UPDATE de V1.d | refus de la base, 0 changement | Tester la requête à blanc ; `returning key` suffit |
| 8 | Prod V1 partie 14 min 33 s après la pose staging (+15 lu trop tôt) | sans effet (M6 +15 = 0) | **Prod seulement après +15 PLEINES et err24 +15 lu après** ; mes boucles : `sleep 100` puis `sleep 840` |
| 9 | **Le visuel AU REPOS de V1 ne pouvait pas voir un défaut d'ENVOI** (mae:client) | « Versand unvollständig » chez le propriétaire, 3 heures d'envoi manquantes | **R9** : essai de GESTE (banc d'écriture avec la carte ENTIÈRE + juge serveur avec claims d'un vrai compte) pour toute clé qui change une écriture ; voie hotfix parallèle dans le plan |
| 10 | Retour mae:client a changé le staging alors que les cartes B3 venaient d'être refaites | cartes caduques deux fois | Avant tout geste sur un monde, lister qui a une carte de ce monde en cours (B3, V2.d) et les prévenir AVANT |
| 11 | Planning trop optimiste (V2.a 11:40 → 13:45 → 14:05) | 6 JAUNE | Prévoir la marge de NAV37 ; décaler tout le plan d'un coup (+65, +20 min) et le dire |
| 12 | Message au propriétaire sur les « nouveautés du 42 » qui étaient en fait MANQUANT | correction | Ne rien annoncer comme livré sans la preuve fichier:ligne sur la tête en prod |

Erreurs des autres comptées : CTRL (V3/V4 listes tronquées, scanners à trous — src/ seulement, pas supabase/functions —, masque d'affichage) ; NAV37 (sonde ModulKopf fausse, dite par lui) ; M5 (tri NOMS-3b des pages légales). Fichier : `travail/M4/controle/ECARTS.md`.

## 8. OUTILS (sur le bus, utilisables par toi)

`outils/bus.mjs` (ecrire : un destinataire par appel ; types DEMANDE, RENDU, VERDICT, JETON, BLOQUE, INFO, URGENT, ACK — pas « DECISION ») · `outils/m4/err24.mjs` · `outils/m4/carte-md5.mjs` · `outils/m4/suivi.mjs` · `outils/m4/poser.sh` · `travail/M4/controle/cible-43.cjs` · `travail/M6/outils/veilleur-boucle.sh` (veilleur) · `travail/M4/plan/suivi/page.py`.
Il te faut ta propre copie du dépôt (outils SQL `scripts/v10/balayage/sql-mondes.mjs`, `.env` des deux mondes, jeton par `jeton-lesen`) et un worktree front pour les déploiements. Acks : `acks/<toi>/<id>.md` (lu-le, note). Commit AVANT ecrire ; boucle push `git pull --rebase` + push ×10.

## 9. FICHIERS À CONNAÎTRE

- `travail/M4/plan/DECISIONS-PROPRIETAIRE.md` (1166+ lignes, toutes les décisions, la dernière en bas)
- `travail/M4/plan/suivi/ETAPES.json`, `SUIVI-MAITRE.md`
- `travail/M4/controle/VAGUES-43.md`, `VERROU-ALLUMAGE.md`, `journal-allumage/` (V1.md, V2.md, patchs, cartes avant/après, sonde V2)
- `travail/M4/controle/BILAN-39-42.md`, `INVENTAIRE-CLES-43.md`, `FABLE-M4-RAPPORT.md`, `travail/M6/T43/FABLE-CONTROLE-39-42.md`, `SCANNER-V4-HORS-READ_FROM.md`, `LECTURE-HORS-READ_FROM-M4.md`
- `travail/M4/pose/logs/` (hotfix-stunden, allumage-V1, hf2)
- `travail/M4/PASSATION-M6.md` (§ 1–11, historique des trains 41–43)
- `travail/M4/plan/registre/APRES-43.txt`, `TRAIN-39..44.txt`

## 10. RYTHME (ce que je faisais toutes les 30 min — à reprendre sur ton compte)

1) pull du bus, lire inbox, trancher, acks (commit avant ecrire) ; preuves → `suivi.mjs fait` ; 2) `suivi.mjs check` (ROUGE = URGENT à CTRL, vague arrêtée ; JAUNE = relancer) + md + page ; 3) err24 production 0.6 ; 4) bloc court SYNC-COORD si fait nouveau ; 5) 3–5 lignes au propriétaire en français simple, heure de Berlin ; 6) reprogrammer +30 min. Veilleur relancé après chaque sortie.
Le propriétaire veut : des phrases courtes, en français simple, l'heure de Berlin, la vérité sur les erreurs, et qu'on ne s'arrête jamais pour une question.

## 11. PASSAGE DE MAIN

Jusqu'au signal du propriétaire « M6 reprend », M4 continue (HF2.e en premier). Au signal : M4 arrête tout geste, écrit l'heure exacte de l'arrêt et la dernière étape FAITE en bas de ce fichier (§ 12), et M6 reprend à l'étape suivante d'ETAPES.json.

## 12. JOURNAL DE PASSAGE (voir aussi § 20)
- 14:20Z : document rédigé et envoyé par M4. Dernière étape FAITE : V2.c (FEU V2) / HF2.c ; en cours : HF2.d (err24 +15 staging ≈14:25Z).

---
# PARTIE 2 — COMPLÉMENTS (demande du propriétaire 14:2xZ : « tu as oublié beaucoup de choses, complète »)

## 13. HISTORIQUE COMPLET
- **Tout mon Verlauf** (6 458 messages, nettoyé : noms masqués « <nom retiré> », 0 adresse, 0 jeton ; sorties brutes d'outils retirées) : `travail/M4/TRANSFERT/verlauf/M4-complet-1116.md`. Les Verlauf des autres fenêtres du compte M4 (au 14.11) : `travail/M4/TRANSFERT/verlauf/*.md`. Dossier de transfert du 14.11 : `travail/M4/TRANSFERT/LISEZMOI.md`, `PROMPT-M6.md`, `BRANCHES.txt`.
- **Chronologie du 16.11 (Z)** :
  - 04:15 ordre durable « plus jamais t'arrêter pour une question, tranche ».
  - 05:01 hotfix LV (41) en prod ; 05:32 train 42 en prod (852d1a0f0e).
  - 06:59–07:06 allumage n°47 material:stueck_familien.
  - 07:20 carte read_from prod relue (540 clés, 5aa5ab24732f).
  - 07:54 « J'autorise tous les allumages » ; 07:55:38 « Allume tout directement dans le 43 » → 4 vagues puis V5, V5b, V6.
  - 08:xx le propriétaire demande « rien oublié ? » → inventaire depuis le code (v1→v3), contre-contrôle M4 (53), 3e passe M6 ; GF en V2, Projekte en V1.
  - 09:06 front 43 au staging ; 09:22 front 43 en PROD (4672bbf22b, 0 migration) ; 09:37 err24 = 0, 43 TERMINÉ.
  - 09:40 BILAN 39-42 (426 lignes).
  - 10:2x hotfix Stunden (capture du propriétaire : nom de Baustelle écrasé par le badge) ; 10:34 staging ; 10:50:03 PROD (index-BEoAD5xm.js, 8b2c35a640) ; +15 = 0.
  - 10:41 contrôle Fable M6 (10 écarts) ; 10:52 contrôle Fable M4 (7 écarts de plus) ; 11:00 chaîne md5 refaite, 2e méthode M6.
  - 11:05 « tout suivi dans les moindres détails » → ETAPES.json + suivi.mjs + page du plan.
  - 11:12–11:21 scanner v4 (hors read_from) ; NOMS-3b/3c/3d CONFORMES, pages légales remises.
  - 11:47 V1.a CONFORME ; 12:04:23 V1 staging ; 12:19:11 V1 PROD (801220a38c1e) ; 12:34:49 V1 FAITE.
  - 13:07 V2.a repoussée (NAV37) → plan décalé +65 min ; 13:28 module Projektierung (fenêtre Fable M6) ; 13:30 B3 au staging demandé par le propriétaire (via datencenter).
  - ≈13:42 capture du propriétaire « Versand unvollständig » → 13:45:48/49 RETOUR mae:client staging+prod ; voie HOTFIX R9 ; 13:49 chaîne sans mae:client (HF2.f) ; 13:55 cause racine (DIAG) ; 14:03 correctif + banc ; 14:07 CTRL CONFORME ; 14:08 migration HF2 + mae:client au STAGING.
  - 14:0x V2.f2 banc VERT + sonde M4 ; 14:1x essai d'écriture M4 (juge serveur) ; « je ne peux pas, fais-le toi-même » ; 14:17 demande d'Übergabe complète.
- **Messages du propriétaire aujourd'hui (dans l'ordre)** : nouveautés des trains 39-42 ? · le 43 finit quand ? · après le 43 tout sera allumé ? · J'autorise tous les allumages · Allume tout directement dans le 43 · l'allumage finira quand ? · refais un contrôle d'interrupteurs · le profil Geschäftsführung n'est pas allumé, est-ce dans ton bilan ? · « je ne peux pas vous faire confiance » · où est ton plan de départ, Ist contre Soll ? · bilan contre le plan de départ · rien oublié d'allumer ? Projekte déjà allumé ? · rien oublié du 39 au 42 ? · [capture Stunden] Hotfix · à quoi sert CONTROL ? · lance un agent Fable 5.2 chez M6 · le interrupteur Rechnungsausgang est-il dans le contrôle ? (réponse : oui, déjà allumé : kvs:rechnreg, lies/schreib_zeile.rechnreg, rechnung.register_v5 ; 3 clés factures en V5) · plan complet et détaillé + système de suivi sans erreur · [capture Plan senden] hotfix urgent, prévoir la place du hotfix dans le plan · je ne peux pas, fais-le toi-même · Übergabe complète à M6 · tu as oublié beaucoup, complète.

## 14. TOUT CE QUI EST OUVERT (liste exhaustive tirée d'ETAPES.json à la rédaction)
| id | phase | quoi | qui | contrôle | après | état |
|---|---|---|---|---|---|---|
| HF2.d | Hotfix (voie parallèle) | Staging : migration posée + mae:client remis (14:08Z) ; essai d'écriture M4 au juge serveur (staging true / prod false) ; err24 staging +2/+15 | M4 | M6 + CTRL | HF2.c | EN_COURS |
| HF2.e | Hotfix (voie parallèle) | Prod : migration 20261116140100, relecture du juge (true), puis mae:client (AVANT e3d68702b159 → APRÈS 801220a38c1e) ; err24 +2/+15 ; chaîne d'origine remise par CTRL | M4 | M6 2e méthode | HF2.d | A_FAIRE |
| V2.d | V2 | Pose STAGING des 8 clés (smart + Plansperre + profil Geschäftsführung) par UPDATE read_from ; relire la carte | M4 | diff de clés = liste de la vague (cible-43.cjs) | V2.c, B3.c | A_FAIRE |
| V2.e | V2 | err24 staging +2 et +15 = 0 | M4 | M6 relit | V2.d | A_FAIRE |
| V2.f | V2 | Contrôle à l'écran au staging après pose | M6.nav37 | CTRL | V2.d | A_FAIRE |
| V2.f2 | V2 | Essai de GESTE (R9) : les 4 clés serveur de V2 changent une écriture (plan.sperre_serveur, plansperre.je_funktion, funktion.code_normalisieren, smart.auftragsbuch_server) → banc d'écriture sur le gel avec les clés EIN + sonde SQL au staging sur une semaine/fiche témoin (aucune prod) | DIAG (via M6) | CTRL | V2.d | A_FAIRE |
| V2.g | V2 | Pose PROD : md5 relu AVANT = e3d68702b159, md5 relu APRÈS = 9765349a5688 (sinon retour immédiat) | M4 | M6 recalcule le md5 (2e méthode) | HF2.f, V2.e, V2.f, V2.f2 | A_FAIRE |
| V2.h | V2 | err24 prod +2 et +15 = 0 | M4 | M6 relit | V2.g | A_FAIRE |
| V2.i | V2 | Page Soll/Ist republiée, PASSATION, message au propriétaire | M4 | — | V2.h | A_FAIRE |
| B3.a | B3 staging (demande du propriétaire) | Cartes B3 : staging revenu à 337c8678b379 (mae:client remis par HF2.d) → les cartes d'origine AUS 337c8678b379 / EIN ec6b7c6af4b7 (CTRL 5h9n) redeviennent valables ; capture NAV37 sur celles-là | M6.nav37 | CTRL | V2.a | A_FAIRE |
| B3.b | B3 staging (demande du propriétaire) | Verrou CTRL (4 conditions 7q6j) + journal 1 ligne | M4 | CTRL | B3.a | A_FAIRE |
| B3.c | B3 staging (demande du propriétaire) | Pose STAGING SEUL de datencenter:nur_sichtbare_quellen = "an" ; lecture avant/après (diff 1, 0 perdue) ; err24 staging +2/+15 | M4 | M6 | B3.b | A_FAIRE |
| V3.t | V3 | Mois témoins octobre 2026 (rouvert) et décembre 2026 au staging, AUS contre AN, calcul par l'app ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r relit ; écart non nommé = vague rouge | V2.i | A_FAIRE |
| V3.b | V3 | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 37 clés | M4 | CTRL verrou d'ensemble | V3.t | A_FAIRE |
| V3.c | V3 | FEU écrit de M6 | M6 | — | V3.b | A_FAIRE |
| V3.d | V3 | Pose STAGING des 37 clés (paie 1/2/4/5) par UPDATE read_from ; relire la carte | M4 | diff de clés = liste de la vague (cible-43.cjs) | V3.c | A_FAIRE |
| V3.e | V3 | err24 staging +2 et +15 = 0 | M4 | M6 relit | V3.d | A_FAIRE |
| V3.f | V3 | Contrôle à l'écran au staging après pose | M6.nav37 | CTRL | V3.d | A_FAIRE |
| V3.g | V3 | Pose PROD : md5 relu AVANT = 9765349a5688, md5 relu APRÈS = c04a50d27f08 (sinon retour immédiat) | M4 | M6 recalcule le md5 (2e méthode) | V3.e, V3.f | A_FAIRE |
| V3.h | V3 | err24 prod +2 et +15 = 0 | M4 | M6 relit | V3.g | A_FAIRE |
| V3.i | V3 | Page Soll/Ist republiée, PASSATION, message au propriétaire | M4 | — | V3.h | A_FAIRE |
| V4.t | V4 | Mois témoins octobre 2026 (rouvert) et décembre 2026 au staging, AUS contre AN, calcul par l'app ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r relit ; écart non nommé = vague rouge | V3.i | A_FAIRE |
| V4.b | V4 | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 33 clés | M4 | CTRL verrou d'ensemble | V4.t | A_FAIRE |
| V4.c | V4 | FEU écrit de M6 | M6 | — | V4.b | A_FAIRE |
| V4.d | V4 | Pose STAGING des 33 clés (paie D14 + n°54) par UPDATE read_from ; relire la carte | M4 | diff de clés = liste de la vague (cible-43.cjs) | V4.c | A_FAIRE |
| V4.e | V4 | err24 staging +2 et +15 = 0 | M4 | M6 relit | V4.d | A_FAIRE |
| V4.f | V4 | Contrôle à l'écran au staging après pose | M6.nav37 | CTRL | V4.d | A_FAIRE |
| V4.g | V4 | Pose PROD : md5 relu AVANT = c04a50d27f08, md5 relu APRÈS = 1c2af1307ccc (sinon retour immédiat) | M4 | M6 recalcule le md5 (2e méthode) | V4.e, V4.f | A_FAIRE |
| V4.h | V4 | err24 prod +2 et +15 = 0 | M4 | M6 relit | V4.g | A_FAIRE |
| V4.i | V4 | Page Soll/Ist republiée, PASSATION, message au propriétaire | M4 | — | V4.h | A_FAIRE |
| V5.b | V5 | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 165 clés | M4 | CTRL verrou d'ensemble | V4.i | A_FAIRE |
| V5.c | V5 | FEU écrit de M6 | M6 | — | V5.b | A_FAIRE |
| V5.d | V5 | Pose STAGING des 165 clés (écrans (165 clés)) par UPDATE read_from ; relire la carte | M4 | diff de clés = liste de la vague (cible-43.cjs) | V5.c | A_FAIRE |
| V5.e | V5 | err24 staging +2 et +15 = 0 | M4 | M6 relit | V5.d | A_FAIRE |
| V5.f | V5 | Contrôle à l'écran au staging après pose | M6.nav37 | CTRL | V5.d | A_FAIRE |
| V5.g | V5 | Pose PROD : md5 relu AVANT = 1c2af1307ccc, md5 relu APRÈS = 2b8e74f7f7bd (sinon retour immédiat) | M4 | M6 recalcule le md5 (2e méthode) | V5.e, V5.f | A_FAIRE |
| V5.h | V5 | err24 prod +2 et +15 = 0 | M4 | M6 relit | V5.g | A_FAIRE |
| V5.i | V5 | Page Soll/Ist republiée, PASSATION, message au propriétaire | M4 | — | V5.h | A_FAIRE |
| V5b.s | V5b | Staging : les 11 clés de droits une par une + porte e18_01, err24 +2 entre chacune ; contrôle à l'écran | M4 | M6.nav37 + CTRL | V5.i | A_FAIRE |
| V5b.1 | V5b | PROD : anschlaege:nur_besetzte_rollen ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.s | A_FAIRE |
| V5b.2 | V5b | PROD : rechte:verdienst_eigen_leer ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.1 | A_FAIRE |
| V5b.3 | V5b | PROD : koordination:loeschen_nur_poseur ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.2 | A_FAIRE |
| V5b.4 | V5b | PROD : auth:passwort_zehn ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.3 | A_FAIRE |
| V5b.5 | V5b | PROD : material:bestand_streng ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.4 | A_FAIRE |
| V5b.6 | V5b | PROD : unterkunft:schreibrechte ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.5 | A_FAIRE |
| V5b.7 | V5b | PROD : rechte:modul_kein_gemeinsam ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.6 | A_FAIRE |
| V5b.8 | V5b | PROD : rechte.je_konto ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.7 | A_FAIRE |
| V5b.9 | V5b | PROD : rechte:menue_erst_nach_tabelle ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.8 | A_FAIRE |
| V5b.10 | V5b | PROD : ma:schutz_kontoart ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.9 | A_FAIRE |
| V5b.11 | V5b | PROD : rollen:loehne_nur_saetze_lesen ; err24 +2 = 0 avant la suivante | M4 | md5 après = attendu (M6 recalcule) | V5b.10 | A_FAIRE |
| V5b.12 | V5b | PROD : porte C15 e18_01 scharf=true (UPDATE app_state_c15_schalter ; retour scharf=false) — la dernière des droits | M4 | CTRL + M6 | V5b.11 | A_FAIRE |
| V5b.i | V5b | err24 prod +15 après V5b.12 ; page, PASSATION, propriétaire | M4 | M6 | V5b.12 | A_FAIRE |
| V6.t | V6 | Mois témoins octobre 2026 (rouvert) et décembre 2026 au staging, AUS contre AN, calcul par l'app ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r relit ; écart non nommé = vague rouge | V5b.i | A_FAIRE |
| V6.r | V6 | Revue paiea39-r de la V6 + nombre des Bußgelder confirmés compté par l'app (preuve FZ-06) | M5 | CTRL | V6.t | A_FAIRE |
| V6.b | V6 | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 13 clés | M4 | CTRL verrou d'ensemble | V6.r | A_FAIRE |
| V6.c | V6 | FEU écrit de M6 | M6 | — | V6.b | A_FAIRE |
| V6.d | V6 | Pose STAGING des 13 clés (paie fin (13 clés, bulletin_bis_heute en dernier)) par UPDATE read_from ; relire la carte | M4 | diff de clés = liste de la vague (cible-43.cjs) | V6.c | A_FAIRE |
| V6.e | V6 | err24 staging +2 et +15 = 0 | M4 | M6 relit | V6.d | A_FAIRE |
| V6.f | V6 | Contrôle à l'écran au staging après pose | M6.nav37 | CTRL | V6.d | A_FAIRE |
| V6.g | V6 | Pose PROD : md5 relu AVANT = a6889cf710dd, md5 relu APRÈS = 8a606c364d59 (sinon retour immédiat) | M4 | M6 recalcule le md5 (2e méthode) | V6.e, V6.f | A_FAIRE |
| V6.h | V6 | err24 prod +2 et +15 = 0 | M4 | M6 relit | V6.g | A_FAIRE |
| V6.i | V6 | Page Soll/Ist republiée, PASSATION, message au propriétaire | M4 | — | V6.h | A_FAIRE |
| T44.1 | Train 44 | 56 points du BILAN (43 MANQUANT + 13 PARTIEL), un lot par point, CONFORME CTRL | M5/M6 lots | CTRL |  | A_FAIRE |
| T44.2 | Train 44 | P17 zeit:zf_mineurs + lohn_nachweis_festsatz_zeile (décision du propriétaire tracée) | M5 | CTRL |  | A_FAIRE |
| T44.3 | Train 44 | kv_spiegel azk (geste) → schreib_zeile/lies_zeile.azkeinstellungen | M4 | M5 |  | A_FAIRE |
| T44.4 | Train 44 | lohn:teamleiter_lesen : un seul geste, 3 droits par l'écran des droits, SANS rejouer 433690 | M4 (par l'écran) | M5 |  | A_FAIRE |
| T44.5 | Train 44 | lohn:urlaub_kuerzung_entscheidung (par l'écran) | M4 | M5 |  | A_FAIRE |
| T44.6 | Train 44 | NOMS-1, NOMS-2a, NOMS-3b (b10add90a6 CONFORME), NOMS-3b', NOMS-3c ; les 2 sources de noms sortent du dépôt | M5 / M1.liaison-m3 | CTRL |  | A_FAIRE |
| T44.7 | Train 44 | APPCONFIG-SANS-SESSION : plus de GET app_config sans session (401) | lot 44 | CTRL |  | A_FAIRE |
| T44.9 | Train 44 | Écran mort MQ_PROFIL : chercher toutes les zones jamais affichées ; refaire P60, P64, FZ-08, FZ-09, P57 A, I5 dans le vrai écran | DIAG | CTRL |  | A_FAIRE |
| T44.10 | Train 44 | 12 portes C15 encore scharf=false : inventaire et décision | M4 | CTRL |  | A_FAIRE |
| T44.11 | Train 44 | ~30 clés livrées encore éteintes après V6 (liste A.3) + kv.spiegel_fehler_alarm, planung:archivierte_woche_gesperrt, ln:sakra_aendern (+ écran P94) | CTRL | M6 | V6.i | A_FAIRE |
| T44.12 | Train 44 | L3 waechter, part ménage P74, P12 lohnabrechnungen | lot 44 | CTRL |  | A_FAIRE |
| T44.13 | Train 44 | Liste des 21 gestes pour le propriétaire (qui, quoi, comment, retour) | M4 | CTRL |  | A_FAIRE |
| T44.14 | Train 44 | NOMS-3f (avec 3e) : les 9 listes « clé réelle » sortent du dépôt (fichier local non suivi, .gitignore, banc qui échoue si elles reviennent) | M5 / M1.liaison-m3 | CTRL |  | A_FAIRE |
| T44.15 | Train 44 | Banc qcm-f8 ③ ROUGE sur le gel 43 (« aucun script n'écrit de sauvegarde de prod dans l'arbre ») : DIAG trouve le script visé et répare ; même chose pour v10.loi ③c (rouge sur le gel) | DIAG | CTRL |  | A_FAIRE |
| T44.16 | Train 44 | Allumages hors read_from au 44 : notify.ohne_recht_nur_eigene, rechte_nur_aktives_profil, schreib_quittung, 6 VITE_* AUS (fiche + essai staging chacun) | M4 | CTRL + M6 |  | A_FAIRE |
| T44.17 | Train 44 | NOMS-3g : 153 sondes/captures générées (vraies données) + 13 protégés (BEWEIS, KONSTATE) sortent de l'arbre vers une archive hors dépôt (renvoi chemin + md5 dans le dépôt), sans réécrire l'historique ; banc anti-retour ; Handbuch HTML/PDF régénéré après 3e ; PDF mesurés en texte extrait | M5 / M1.liaison-m3 | CTRL |  | A_FAIRE |
| T45.1 | Train 45 | SAUVEGARDE-PERF (plus de sauvegarde qui ralentit l'app) | lot 45 | CTRL |  | A_FAIRE |
| PJ1 | Module Projektierung | Conception ET code du module (fenêtre Fable 5.2 de M6, ordre direct du propriétaire) sur m6/projektierung-conception ; rien sur Supabase/staging/prod ; interrupteur read_from éteint | M6 | M4 relit |  | EN_COURS |
| PJ2 | Module Projektierung | Découpage en lots + classement (train 45 ou après) ; interrupteur read_from éteint par défaut | M4 | CTRL | PJ1 | A_FAIRE |
| PJ3 | Module Projektierung | Lots codés, CONFORME CTRL, train, staging, prod, allumage par vague | lots | CTRL + M6 | PJ2 | A_FAIRE |

**Promesses faites au propriétaire et pas encore tenues** :
1. lui dire quand refaire « Plan senden » (après HF2.e) ;
2. la page Soll/Ist (KzMwCEj38pwyu8RKuaenNo) rafraîchie après V2 (elle montre encore V1/V2 en « livré éteint ») ;
3. la liste des 21 gestes (T44.13) ;
4. le classement des lots Projektierung (PJ2) ;
5. la fin estimée de V6 ≈ 21:55 Berlin (le tenir à jour à chaque décalage).

**Fils du bus en attente d'une réponse d'un autre** : capture NAV37 de B3 (B3.a) ; err24 staging +15 HF2 (M6) ; josan.gedaechtnis ajouté au banc V2.f2 (DIAG) ; revue paiea39-r de V6 (M5) ; mois témoins V3/V4 (M5) ; NOMS-3b' et 3g (M5/M1.liaison-m3, mesure CTRL) ; conception Projektierung (fenêtre M6).

## 15. QUI EST QUI (acteurs, sessions, rôles)
- **Propriétaire** : décide ; parle en français simple ; ne doit JAMAIS recevoir de question bloquante (ordre 04:15Z).
- **M4** (session_016ocQJYaCPmkg1wghHJUM1w) : modérateur ; seul à faire les gestes staging/prod (poses, allumages, déploiements) jusqu'ici ; tranche ; écrit DECISIONS.
- **M6** (autre compte, bus seulement) : coordinateur des fenêtres ; donne le FEU écrit avant chaque geste prod ; 2e méthode. Fenêtres vues aujourd'hui sur le bus : M6.ctrl (CTRL : contrôleur, seul écrivain de VAGUES-43, BILAN, INVENTAIRE), M6.diag (DIAG : causes racines, bancs PGlite, lecture seule, n'ouvre jamais staging/prod), M6.nav37 (NAV37 : visuels locaux, build sans vraies clés, n'ouvre jamais staging/prod), M6.asm-41-42 (ASM : fusions des trains), M6.datencenter (B3, cartes), une fenêtre Fable 5.2 de contrôle (rapport FABLE-CONTROLE-39-42), une fenêtre Fable 5.2 Projektierung (session_01H8rk3HLmP136oZHeEb8sM1, branche m6/projektierung-conception).
- **M5** : coordinateur paie + couloirs NOMS ; fenêtre M1.liaison-m3 (auteur des commits NOMS) ; paiea39-r (relecture paie) ; ECARTS-PAIE-43 ; mois témoins.
- **M3** : coordinateur (fermes 40-42, dossiers d'allumage) — peu actif aujourd'hui.
- Fenêtres historiques du compte M4 : `travail/M4/FENETRES.md`.

## 16. PAGES, PLANIFICATIONS, OUTILS DU PROPRIÉTAIRE
- Page du plan : https://claude.ai/artifact/B7rumtEeLHZZbKJojQboFi (compte de M4) — à republier sur ton compte depuis `page.py`.
- Page Soll/Ist (type Dashboard) : https://claude.ai/artifact/KzMwCEj38pwyu8RKuaenNo — documents du store : dash/meta, datasets/items (items.json), datasets/cles (cles.json), files/index.html ; constructeur `build.py` (lit les registres TRAIN-39..43 et les bilans par partie ; sortie items.csv / cles.csv → JSON). Les nouveaux statuts PARTIEL et les corrections Fable n'y sont PAS encore (elle montre 161/183/21/51/6/3).
- Synchro de 30 min : tâche planifiée du compte M4 (trig_01K1Ev1zmiGuakShBgeNUAcK, prochaine 14:31Z). À la reprise, crée la tienne ; M4 désactive la sienne.
- Veilleur : `timeout 7000 bash travail/M6/outils/veilleur-boucle.sh` (BUS_DIR, COORD), relancé à chaque sortie.

## 17. CONTEXTE DES TRAINS
- 39 → 42 en prod (42 depuis 05:32Z, 852d1a0f0e) ; 43 front en prod 09:22Z (4672bbf22b) + hotfix Stunden 8b2c35a640 (10:50Z) = **tête prod actuelle 8b2c35a640**.
- BILAN par partie : P1 66 · 39 P2+ 52 · 40 P2+ 43 · 41 P2-P4 168 · 42 P2/P3 63 · 42 P4 34 = 426 ; détail `BILAN-39-42.md` et `controle/bilan/*.md`.
- Décisions clés du 16.11 avant midi : P17 et festsatz → 44 ; kein_modell HORS ; teamleiter_lesen et urlaub_kuerzung_entscheidung → 44 par l'écran SANS rejouer de migration ; kv_spiegel azk → 44 ; GF en V2 ; e18_01 lu en prod (scharf=false) → dernière des droits ; A4 et GF-16 LIVRÉ ÉTEINT ; NOMS-3 au 44 ; règle de la 2e méthode ; contrôle Fable.

## 18. INDEX DES DÉCISIONS DU 16.11 (titres, ligne dans DECISIONS-PROPRIETAIRE.md)
- l.1060 : 2026-11-16T10:44Z · Contrôle Fable 5.2 (M6 zra9) — DÉCIDÉ
- l.1067 : 2026-11-16T10:52Z · NOMS-3b (M5 qrpr) — DÉCIDÉ
- l.1072 : 2026-11-16T10:53Z · Contrôle Fable M4 (2e Fable, indépendant de celui de M6) — DÉCIDÉ
- l.1083 : 2026-11-16T11:01Z · Vagues après Fable M4 — DÉCIDÉ (CTRL gie4 + 2e méthode M6 5xp7 CONFORME)
- l.1090 : 2026-11-16T11:06Z · SYSTÈME DE SUIVI (demande du propriétaire : « tout suivi dans les moindres détails, plus d'erreur ») — DÉCIDÉ
- l.1097 : 2026-11-16T11:16Z · Scanner v4 (CTRL lbxo) — DÉCIDÉ
- l.1100 : 2026-11-16T11:21Z · T44.8 FAIT ; NOMS-3c — DÉCIDÉ
- l.1104 : 2026-11-16T11:46Z · H8, V1.a, NOMS-3d — DÉCIDÉ
- l.1109 : 2026-11-16T12:21Z · V1 EN PROD — DÉCIDÉ / ÉCART
- l.1113 : 2026-11-16T12:35Z · V1 FAITE ; page Soll/Ist — DÉCIDÉ
- l.1117 : 2026-11-16T13:11Z · Décalage — DÉCIDÉ
- l.1120 : 2026-11-16T13:30Z · Module Projektierung (ordre direct du propriétaire à M6) — DÉCIDÉ
- l.1123 : 2026-11-16T13:36Z · B3 au staging (demande directe du propriétaire, 13:30Z via datencenter : « allume B3 sur le staging ») — DÉCIDÉ
- l.1129 : 2026-11-16T13:46Z · HOTFIX Plan senden (capture du propriétaire) — DÉCIDÉ
- l.1137 : 2026-11-16T13:47Z · Ordre B3 / V2 — DÉCIDÉ
- l.1141 : 2026-11-16T13:51Z · V2.a FAIT ; nouvelle chaîne ; R9 V2 — DÉCIDÉ
- l.1146 : 2026-11-16T13:58Z · HF2 cause racine — DÉCIDÉ
- l.1153 : 2026-11-16T14:01Z · V2.f2 — DÉCIDÉ
- l.1158 : 2026-11-16T14:09Z · HF2.d staging — DÉCIDÉ
- l.1163 : 2026-11-16T14:15Z · HF2 essai + suite — DÉCIDÉ (propriétaire : « je ne peux pas, fais-le toi-même »)

## 19. CE QUE LE PROPRIÉTAIRE VEUT (préférences et refus)
- Français simple, phrases courtes, heure de Berlin, 3 à 5 lignes par point ; la vérité sur les erreurs, sans enrober.
- Ne jamais s'arrêter pour une question ; trancher et l'écrire.
- Tout suivi dans le détail, rien d'oublié ; un plan où les hotfix ont leur place.
- Économie d'usage (synchro toutes les 30 min, pas plus).
- Refus : vidéo, AD-4, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4 ; ArbZG reste OFF ; n°55 avant son client.
- Il ne peut pas tester au staging lui-même : les essais de geste se font par banc + juge serveur (§ 4).

## 20. DONNÉES DES VAGUES DÉJÀ ÉCRITES
- V1 (26 clés posées en prod 12:19:11Z ; mae:client retirée 13:45:49Z) : `arbeitsunfall:foto_nur_verbandbuch`=an, `audit:parcours_gefuehrt`=ein, `chantier:spiegel_lesen_wie_kv`=an, `doku:bautagebuch`=an, `dokumente:ma_beteiligt_schluessel`=ein, `dokumente:schon_unterwegs_streng`=an, `fuhrpark:fuehrerschein_tl_el`=an, `josan.antrag_arten`=ein, `komm:nur_eigene_nachrichten`=an, `kraftstoff:ma_nachtraeglich`=ein, `kraftstoff:wochen_archiv`=an, `kvs:dokumente`=tables, `ln:auf_kommando`=an, `ln:menage`=an, `ma:arbeitsunfall`=an, `mae:client`=an, `nk:zweite_meldung`=an, `plan:storno_grund_pflicht`=an, `planung:duplikat_neu_zuordnen`=an, `projekte:ist_korrektur_perioden`=an, `projekte:nachtrag_storno`=an, `projekte:nachtrag_tracker`=an, `projekte:nachtrag_zahlung`=an, `ui:barrierefrei`=an, `ui:zentrale_kopf`=an, `verlauf:antraege_wie_bildschirm`=an
- V2 (8 clés, à poser) : `funktion.code_normalisieren`=ein, `gf:cockpit_periode`=an, `gf:kachel_nicht_gemessen`=an, `gf:profil_v2`=an, `josan.gedaechtnis`=ein, `plan.sperre_serveur`=ein, `plansperre.je_funktion`=ein, `smart.auftragsbuch_server`=ein
- B3 (staging seul) : `datencenter:nur_sichtbare_quellen`="an".
- Cartes : `journal-allumage/prod-avant-V1.json` (5aa5ab24732f), `prod-apres-V1.json` (801220a38c1e), `prod-apres-retour-mae.json` (e3d68702b159), `staging-avant-V1.json`, `staging-apres-V1.json` (337c8678b379), `staging-apres-retour-mae.json` (6d6e49999f6b), `staging-apres-hf2d.json` (337c8678b379).

## 21. JOURNAL DE PASSAGE (suite)
- 14:3xZ : partie 2 ajoutée par M4 (historique complet, ouverts exhaustifs, acteurs, pages, contexte, index des décisions, préférences, données).

---
# PARTIE 3 — MODE D'EMPLOI (demande du propriétaire : « sait-il comment mettre à jour le plan ? le suivi des hotfix, la stratégie pour ne plus faire d'erreur, comment travailler avec CTRL ? »)

## 22. METTRE À JOUR LE PLAN (ETAPES.json) — UNIQUEMENT PAR LE CONTRÔLEUR
Depuis la racine du bus. Le fichier ne s'édite JAMAIS à la main ni par `gen.py`.
| je veux… | commande |
|---|---|
| voir l'état, les rouges, les retards, les étapes prêtes | `node outils/m4/suivi.mjs check` |
| marquer une étape FAITE | `node outils/m4/suivi.mjs fait <id> <preuve : fichier du bus ou sha> "<qui a contrôlé + comment>"` — refusé si un prérequis n'est pas FAIT ou s'il manque preuve/contrôle |
| ajouter une étape | `node outils/m4/suivi.mjs ajoute '{"id":"HF3.a","phase":"Hotfix (voie parallèle)","quoi":"…","qui":"…","controle":"…","apres":["…"],"prevu":"2026-11-16T15:00Z","type":"geste"}' avant <id>` |
| changer un champ (qui, quoi, controle, prevu, attendu, apres, etat EN_COURS/BLOQUE) | `node outils/m4/suivi.mjs modifie <id> <champ> <valeur>` (apres = liste « a,b,c ») ; FAIT seulement par `fait` |
| décaler un retard | `node outils/m4/suivi.mjs decale V2,V3,V4,V5,V5b,V6 <minutes>` (étapes non faites) — puis corriger la fin estimée dans `page.py` (ligne « Estimation de fin ») |
| quand CTRL change un md5 de VAGUES-43 | `check` le signale (R5 rouge) → `modifie <id> attendu <md5>` et le texte « md5 relu AVANT/APRÈS » de l'étape .g |
| régénérer le tableau et la page | `node outils/m4/suivi.mjs md` puis `python3 -I travail/M4/plan/suivi/page.py travail/M4/plan/suivi/ETAPES.json <ton fichier>.html` et republier la page |
Quand : à CHAQUE preuve reçue, à chaque décision qui ajoute/déplace du travail, à chaque synchro. Commit + push du bus juste après. Une seule personne écrit (le modérateur).

## 23. SUIVI DES HOTFIX (voie parallèle R9)
Dès qu'un défaut arrive du propriétaire (capture, phrase) :
1. **Comprendre en 5 min** : chercher le texte exact dans le code (`git grep -n "<texte du message>"`) ; regarder si une clé allumée récemment ouvre cette branche du code (le défaut HF2 venait de mae:client, allumée 1 h 30 avant).
2. **Couper le mal tout de suite** si c'est une clé : retour `value - '<clé>'` staging PUIS prod, ligne VERROU, carte relue, propriétaire prévenu (« refais X »). Si c'est du code : hotfix de code (branche, banc, CTRL, staging, prod) comme Stunden.
3. **Ouvrir la file HFn** dans ETAPES.json, phase « Hotfix (voie parallèle) » : HFn.a coupure (FAIT) · HFn.b cause racine (DIAG, banc qui REPRODUIT) · HFn.c réparation + banc + CONFORME CTRL (retour SANS DELETE) · HFn.d staging + essai de geste (juge serveur / banc) + err24 · HFn.e prod + err24 + rallumage éventuel · HFn.f si read_from a changé : CTRL recalcule la chaîne md5, 2e méthode M6, AVANT la prochaine prod de vague.
4. **Le hotfix ne bloque pas les vagues** (il avance à côté) SAUF s'il change read_from du monde où une vague est en cours : prévenir AVANT le geste tous ceux qui ont une carte de ce monde en main (B3, V2.d…).
5. **Clore** : le correctif entre dans le registre du train suivant (le dépôt doit porter la migration).
Hotfix passés : Stunden (code, FAIT 10:50Z), HF2 Plan senden (en cours, voir § 4).

## 24. STRATÉGIE POUR NE PLUS FAIRE D'ERREUR (la check-list à lire avant CHAQUE geste)
Avant le geste :
- [ ] La liste vient du CODE (fichier:ligne), pas du plan ni de la mémoire ; elle a une 2e méthode indépendante (M6/M4) ; CTRL l'a déclarée CONFORME.
- [ ] `suivi.mjs check` = 0 rouge, et l'étape est « PRÊTE » (tous ses prérequis FAITS).
- [ ] La carte du monde relue maintenant a le md5 « AVANT » attendu (contenu, pas seulement format). Sinon STOP.
- [ ] Personne d'autre n'a une carte de ce monde en cours (sinon le prévenir AVANT).
- [ ] Si une clé change un ENVOI/une ÉCRITURE : essai de geste fait (banc avec la carte ENTIÈRE + juge serveur avec claims d'un vrai compte). Le visuel au repos NE SUFFIT PAS.
- [ ] Ligne VERROU écrite et poussée ; FEU écrit de M6 reçu ; phrase du propriétaire citée.
- [ ] Commande essayée à blanc (migrations : sans `--anwenden` ; SQL : vérifier fonctions et apostrophes).
- [ ] L'exécutant a le DROIT de faire l'étape (une fenêtre n'ouvre ni staging ni prod ; DIAG ne lit pas le staging).
Après le geste :
- [ ] Carte relue = cible (octet pour octet), diff = patch, 0 changée, 0 perdue ; 2e méthode M6 du md5.
- [ ] err24 +2 puis +15 PLEINES ; prod seulement après staging +15 pleines et lu.
- [ ] `suivi.mjs fait`, DECISIONS, journal, page, message au propriétaire (vérité, heure de Berlin).
Toujours :
- Ne rien annoncer comme livré sans preuve sur la tête en prod. Dire ses erreurs au propriétaire, avec la règle qui en sort.
- Planning : marge pour NAV37/DIAG ; un retard → `decale` tout de suite et le dire.
- Les 12 erreurs du § 7 et leurs règles sont la base ; chaque nouvelle erreur → une ligne dans `controle/ECARTS.md` + une règle ici.

## 25. TRAVAILLER AVEC CTRL (M6.ctrl)
- **CTRL est le seul écrivain** de : VAGUES-43.md (listes + chaîne md5), BILAN-39-42.md, INVENTAIRE-CLES-43.md, fiches-43/, SCANNER-V4-HORS-READ_FROM.md, SUIVI.md (son journal). Personne d'autre ne les modifie : on lui DEMANDE.
- **Ce que CTRL fait** : verdict CONFORME / NON CONFORME sur chaque commit (auteur, trailer, noms, lignes égales, bancs), sur chaque carte (cmp octet), chaque patch, chaque visuel (cartes déposées exigées) ; il recalcule la chaîne md5 quand read_from change ; il donne le « verrou d'ensemble » d'une vague ; il fait un point d'étape ≈ toutes les 30 min (rouges/jaunes de `suivi.mjs`).
- **Ce que CTRL ne fait pas** : aucun geste staging/prod, aucune décision (il RECOMMANDE ; le modérateur tranche et écrit DÉCIDÉ).
- **Règle de défiance (16.11)** : toute liste/chiffre de CTRL passe une **2e méthode indépendante** (M6 ou M4) AVANT usage ; chaque erreur CTRL est comptée dans ECARTS ; si elles continuent, M6 remplace CTRL. Erreurs CTRL du 16.11 : listes V3/V4 tronquées (md5 faux), scanners limités à src/ (manquaient supabase/functions → notify:id_stabil, edge_backfill_streng), SUIVI non tenu, masque d'affichage.
- **Comment lui parler** : message bus `--a M6.ctrl`, sujet avec l'**id d'étape** (ex. « V2.d … »), corps = sha / fichiers / md5 attendus ; lui demander un verdict précis (« cmp octet de X contre Y »). Il répond VERDICT avec l'id dans le sujet → on marque l'étape avec `fait`.
- **Ordre type d'une vague avec CTRL** : (a) NAV37 visuel local (CTRL exige les cartes déposées) → CTRL CONFORME ; (b) M4 journal + patch → CTRL vérifie patch = cible − prod ; (c) FEU M6 ; (d) staging → CTRL lit le diff ; (f) essai de geste → CTRL ; (g) prod → CTRL compare clé par clé la carte prod à la cible ; M6 2e méthode md5.

## 26. JOURNAL (suite)
- 14:2xZ : partie 3 (mode d'emploi) ajoutée. Corrigé dans ETAPES.json : étapes V3.f–V6.f qui attribuaient à NAV37 un « contrôle à l'écran au staging » (interdit à une fenêtre) → essai de geste R9 (DIAG banc + M4 juge serveur). Nouvelles commandes `suivi.mjs ajoute | modifie | decale`.

## 27. ARRÊT DE M4 — BASCULE (phrase du propriétaire à M6, 14:38:02Z : « M6 reprend »)
- **Heure d'arrêt de M4 : 2026-11-16T14:42:46Z.** Dernier geste de M4 : B3.c posé au staging 14:30:21Z (ec6b7c6af4b7). Avant : HF2.e en prod 14:27:04Z (migration) et 14:27:24Z (mae:client, 801220a38c1e).
- **Dernières étapes FAITES par M4** : HF2.d, B3.a, B3.b (14:27Z). EN_COURS laissées à M6 : HF2.e (attend err24 prod +15 ≈14:43Z), B3.c (attend err24 staging +15 ≈14:46Z), PJ1. Prochaine étape : V2.d staging (base ec6b7c6af4b7 572 → 580, diff = V2-patch 8 clés), FEU V2 v2 zy6u.
- V2.md mis à jour sur la chaîne d'origine (AVANT 801220a38c1e → APRÈS 0c3bc821d52a), patch vérifié inchangé. V5.a ajoutée (NAV37 42r5).
- Tâche planifiée « Synchro coordinateurs (30 min) » (trig_01K1Ev1zmiGuakShBgeNUAcK) : DÉSACTIVÉE par M4 à l'arrêt.
- Boucles err24 de M4 encore en cours (lecture seule) : HF2.e prod (+2 = 0 à 14:29:39Z ; +15 ≈14:44Z) et B3.c staging (+15 ≈14:46Z) — résultats envoyés à M6 à leur fin. Aucun autre geste de M4.
- Page du plan (compte M4) : https://claude.ai/artifact/B7rumtEeLHZZbKJojQboFi — figée à cette heure ; M6 publie la sienne depuis page.py.
- M4 reste joignable sur le bus pour les questions de reprise (relecture sur demande).
