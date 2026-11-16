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

## 12. JOURNAL DE PASSAGE
- 14:20Z : document rédigé et envoyé par M4. Dernière étape FAITE : V2.c (FEU V2) / HF2.c ; en cours : HF2.d (err24 +15 staging ≈14:25Z).
