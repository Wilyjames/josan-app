# Relecture indépendante de l'intégration C — M40-RC · 04.12.2026

Relecteur : M40-RC (second compte, lancé par M40). Lecture et bancs seulement : aucun code applicatif, aucun commit sur la branche relue.
Tête relue : **`m10/c-integration-1204` @a7d700c21f** (65 commits, 71 fichiers, +5 167 / −56), sur la prod **24e94a47d2**.
Complément M40 de 23:19Z (venu de M10 à 23:05Z) : M3 dit NO-GO pour l'instant. L'ordre de pose est lnb-projekte (M12), puis le
train 18 (M11 03cc8187a4, M12 b97d6436e7, M13 81d89dfe85), puis C. Le tableau du point (c) est au §4.

## 1. Verdict

| | verdict | raison principale |
|---|---|---|
| **Code** | **NON** (à corriger, sans refonte) | R1 : `t12-etat-cible` est **rouge** sur la tête (UTC et Berlin), alors qu'il est vert sur la prod nue : 2 clés lues par les migrations ne sont pas inscrites dans ETAT-CIBLE. R2 : 5 changements de comportement de l'edge `ln-mail` arrivent **sans clé**, contre le cadre de DECISIONS-M10 (« tout comportement neuf arrive sous clé AUS »), sauf si M10 les accepte comme corrections. |
| **Porte visuelle** | **GO avec remarques** | Un seul écran touché (onglet Verlauf du LN-Versand). En clair et en sombre, à 390 et à 1280 : pas de défilement horizontal, champs dans le vocabulaire de M12. Le Message-ID brut à l'écran est voulu par M10 (D-C3-8, ETAT l. 874). |
| **Après le train 18** | **à refaire** | 1 conflit avec M12 (LnVersandSchirm.jsx). Après la fusion, les **8 cas AUS** des empreintes `ln-versand-spur/text` rougissent : à reprendre sur prod + train 18, avec une preuve comme D15 (§4). |

Le reste est conforme :
- les 10 rouges voulus, nommés, sont les mêmes en UTC et à Berlin ;
- `it.fails` inchangés ;
- aucune borne relevée, aucun banc existant modifié ;
- la preuve D15 est rejouée et tient ;
- les inverses font un aller-retour exact ;
- 140 assets, 0 erreur eslint, 0 lookbehind, aucun intouchable touché.

## 2. Remarques numérotées

**R1 — t12-etat-cible rouge (bloquant).**
- Le banc `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` ④ (« ETAT-CIBLE.json couvre exactement chaque garde lue par une migration ») attend 286 gardes et en trouve 284.
- Il manque `read_from|ln:mail_verlauf_1204` (lue par 20261204202010, l. 33) et `read_from|ln:nummer_geburt_rolle_1204` (lue par 20261204202030, dans les deux fonctions).
- Sur la prod nue 24e94a47d2, le banc est vert (6/6).
- Le tableau des bancs de M40-CI (integration.md §3) ne compte pas t12.
- Correction : ajouter les 2 clés à `docs/schalter/ETAT-CIBLE.md` et `.json`, comme les autres clés de C. Aucune assertion à toucher.

**R2 — comportements neufs sans clé dans l'edge `ln-mail` (à trancher par M10).**
Ces 5 commits C3, fusionnés par C5, changent le comportement sous AUS :
- **D-C3-1** @819976d367 : un projet sans zuständige ou Vertretung propre prend celles de « Standard » (`kern.js` `absenderWaehlen`, `index.ts` globalSicht) ;
- **D-C3-2** @e3cb9e5631 : un Termin bloqué (`kein_absender` / `keine_empfaenger`) sonne le LN-Management ;
- **D-C3-3** @7e4cc02ca9 : un échec du jeton Microsoft sonne une cloche ;
- **D-C3-4** @87048e4d1e : le tic ne reprend plus un envoi dont chaque LN est déjà reparti ;
- **D-C3-7** @5d0345dc09 : un Testmail en panne passagère ne rétrograde plus une adresse « ok ».

Sur ces points :
- Ce sont des corrections de défauts prouvés, chacune avec son banc rouge avant et vert après.
- DECISIONS-M10 l. 2 dit pourtant « tout comportement neuf arrive sous clé AUS ». integration.md §5 rappelle que D5 et D6b ont été repassés sous clé pour cette raison, mais ces cinq-là ne l'ont pas été.
- Le banc « AUS = l'envoi d'hier » (c5-antworten) ne les voit pas : son décor a une zuständige par projet et un Graph en bonne santé.
- Risque réel faible aujourd'hui : aucune adresse d'envoi n'est encore enregistrée en prod (fiche propriétaire).
- **M10 doit dire : corrections admises sans clé, ou passage sous clé.**

**R3 — 202030 n'est pas « corps de 000100 à l'octet + lignes ajoutées ».**
- Le corps est bien celui de 20261204000100, à l'octet en dehors de la garde : le diff contre l'inverse se limite aux 2 gardes.
- Mais dans `ln_nummer_ziehen` et `ln_nummer_zuordnen`, la ligne `if not coalesce(public.hat_recht('schreiben.ln'), false) then` est **remplacée** par une condition élargie sur 3 lignes, et non complétée.
- Ces lignes sont précédées de 2 commentaires « M10-C5 D-C2-1 », mais elles ne portent pas de marque « -- lot » ligne par ligne.
- Sous AUS, la sémantique est identique : la clé doit valoir exactement « an ».
- Forme acceptable à mon avis, mais la règle demandée n'est pas suivie à la lettre : à acter par M3.

**R4 — inverses sans refus 55000 sous la clé.**
- 202010 et 202020 font un simple `drop function if exists` ; 202030 rejoue l'ancien corps.
- Aucun ne refuse si sa clé est encore AN, alors que les lots A le font (T6a-bis par exemple).
- La consigne est écrite en tête de chaque inverse (« clé à AUS d'abord »). Remarque, non bloquant.

**R5 — aller-retour des inverses : aucun banc C ne le joue ; je l'ai joué.**
- Sonde PGlite hors dépôt, effacée ensuite, sur `basisAufbauen` :
  1. monde sans 202010/020/030 ;
  2. monde complet ;
  3. inverses 202030 → 202010 ;
  4. migrations à nouveau.
- On compare le md5 de `prosrc`, `prosecdef` et l'ACL de `ln_mail_verlauf_eintragen`, `ln_mail_buero_signiert`, `ln_nummer_ziehen` et `ln_nummer_zuordnen`.
- Contre-épreuve : le corps de `ln_nummer_ziehen` diffère bien entre les deux mondes.
- Après les inverses on retrouve exactement le monde sans les 3 migrations, et après les migrations exactement le monde complet. **Vert en UTC et à Berlin.**

**R6 — preuve D15 (empreintes reprises par M40-CI) : rejouée, elle tient.**
- Sur la prod nue 24e94a47d2, j'ai copié le banc `ln-versand-spur-1204-aus` et son empreinte : les 4 formes d'AUS sont égales au md5 de la base, et seuls les 2 cas AN échouent (attendu).
- `ln-versand-text-1204-aus` importe `lnVersandText.js`, absent de la prod. J'ai joué une sonde : le même banc sans cet import ni les cas AN.
- Résultat : 5/5, les 4 formes d'AUS ont le md5 de la base. **UTC et Berlin.**

**R7 — après le train 18, les empreintes AUS doivent être reprises une troisième fois.**
- Fusion d'essai locale, jamais poussée : tête C + M11 + M13 sans conflit, puis M12 avec 1 conflit résolu (§4).
- Sur cet arbre, `ln-versand-spur-1204-aus` et `ln-versand-text-1204-aus` passent au **rouge sur les 8 cas AUS**. M12 change le rendu de la carte (`lnv-meldung`, hint du Grund) ; l'assertion, elle, est juste.
- Les 2 rouges D-C3-8 restent les rouges voulus.
- Quand C sera posé après le train 18, il faudra reprendre les empreintes sur prod + train 18, avec la même preuve qu'en D15 (rendu AUS de la tête = rendu de la base nue).

**R8 — le comportement de C4-D2, D3a/b et D4 dépend de la clé existante `projekte:nachtrag_modell_1203` et de la case du projet.**
- integration.md §2 le dit, et c'est exact : hors modèle, c'est le comportement d'hier.
- Mais si la clé est AN en prod, un projet dont la case est cochée change de Cockpit et d'Alarm-Zentrale, et son PDF NT porte un autre numéro (`nachtragNr` de l'écran), sans clé neuve.
- La fiche propriétaire demande de cocher la case sur les 4 projets avant le 14.12 : ce changement s'appliquera donc dès la saisie. À dire à M3 (fait de prod).

**R9 — porte visuelle : remarques hors lot.**
- `Fehler 403:ErrorAccessDenied`, texte brut, et les onglets coupés à 390 (`.lnv-reiter`) existent déjà sous AUS, donc en prod. Ils relèvent de M12 (revue M3 n° 23 et 24, déjà transmis).
- La carte montre 3 graisses (400/600/700) dès l'AUS ; les éléments de C n'utilisent que 400 et 600.
- Les captures C2 (54) montrent les écrans de prod rejoués par le banc C2 : ce ne sont pas des écrans de C. Leurs défauts V-C2-1…6 sont transmis à M3 (pt 58).

## 3. Contrôles statiques

| contrôle | résultat |
|---|---|
| Fichiers du delta | 71 = la liste de C5. Auteurs : M10-C1…C5 et M40-CI. **0 ligne d'attribution.** |
| Bancs existants modifiés | 0 (les 28 fichiers de banc du delta sont tous ajoutés) |
| Intouchables (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS communes, Istzeit) | non touchés |
| Lookbehind ajouté dans src | 0 |
| Secrets, noms de personnes, paie | 0. Seule clé `service_role` vue : la clé de banc inventée sur `http://banc.invalid`. |
| Numéros 202010 / 202020 / 202030 | uniques sur tous les `origin/m10/*` et `origin/m3/*` ; minute 20 → %15 = 5 (∉ {0,1,14}) |
| Manifeste | `ausstehend` 202010, 202020 présents. 202030 redéfinit 2 fonctions sans changer leur signature ni leurs droits (pas d'entrée, logique). `db-manifest vergleich` : **0 écart** (2 551 acceptés). |
| `it.fails` | inchangés : les fichiers offenbach-circuit C1/C2 sont identiques à leurs branches. 5 (C1 : D1, D2, D3, D4, D6) + 14 (C2 : 7 × 2 largeurs). |
| eslint (46 fichiers JS/JSX/MJS ajoutés ou modifiés) | 0 erreur |
| Build (adresses factices) | sortie 0, **140 assets** (MAX_ASSETS 140, borne non relevée) |

## 4. Point (c) — ce que C change chez M11, M12 et M13, et la rencontre avec le train 18

Méthode :
- Diff stat contre la prod 24e94a47d2, sur les fichiers **existants** modifiés par C (les 54 autres fichiers sont neufs).
- Poste : celui qui signe les commits du fichier sur la prod. « T51 » = lots du tracker antérieurs aux postes (domaine actuel M11).
- Rencontre avec le train 18 : `git merge-tree --write-tree` de la tête C contre chaque tête.
- Les 3 têtes du train partent de 6e93260ea5, et non de la prod. M11 touche 2 fichiers, M12 14 et M13 2 : M11 et M13 ne rencontrent aucun fichier de C.

| fichier | poste | lignes (+/−) | ce que fait C | clé | train 18 |
|---|---|---|---|---|---|
| `src/modules/projekte/lnVersand/LnVersandSchirm.jsx` | M12 | +7 / −2 | champ « Text für diesen Versand », ligne « von … · Message-ID … » | `ln:versand_text_1204`, `ln:versand_spur_1204` | **M12 b97d6436e7 : CONFLIT** (1 bloc, l. 332, ligne d'erreur). Résolution : garder les 2 lignes de M12 (hint du Grund + `lnv-meldung`), puis le `<label>` de C. Ensuite, empreintes AUS à reprendre (R7). |
| `src/modules/projekte/lnVersand/lnVersandDaten.js` | M12 | +1 / −1 | lit `internet_message_id` dans `ln_mail_versand` | (lecture ; affichage sous `ln:versand_spur_1204`) | M12 : même fichier, **fusion automatique sans conflit** |
| `supabase/functions/ln-mail/index.ts` | M12 | +70 / −21 | Verlauf (D-C3-10), refus sans signature (C1-D2), règles 1204 transmises au noyau ; **sans clé** : D-C3-1, -2, -3, -4, -7 (R2) | `ln:mail_verlauf_1204`, `ln:mail_signatur_pflicht_1204`, `ln:mail_nummer_pflicht_1204`, `ln:mail_baustelle_1204` ; R2 sans clé | non touché |
| `supabase/functions/ln-mail/kern.js` | M12 | +18 / −4 | refus sans numéro et sans signature ; {Baustelle} de l'Einsatzleiter ; texte sans « (, …) » ; **sans clé** : zuständige de Standard (D-C3-1) | `ln:mail_nummer_pflicht_1204`, `ln:mail_signatur_pflicht_1204`, `ln:mail_baustelle_1204` ; D-C3-1 sans clé | non touché |
| `supabase/baseline/manifest-abweichungen.json` | commun (M12, M11, …) | +8 / −0 | `ausstehend` 202010, 202020 | — | non touché |
| `src/modules/projekte/components/LvLosePanel.jsx` | M11 | +3 / −2 | en-tête « Alle Lose » = montants du Tracker (C4-D2b) | `projekte:lv_summe_tracker_1204` | non touché |
| `src/modules/projekte/components/TrackerAntrag.jsx` | M11 | +3 / −2 | le PDF NT porte le n° de l'écran (C4-D4) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/nachtragModell.js` | M11 | +7 / −5 | une facture pour plusieurs LN n'est pas un doublon (pt 33) ; budget commandé = référence (pt 34) | `projekte:rechnung_mehrere_ln_1204`, `projekte:budget_bestellt_referenz_1204` | non touché |
| `src/modules/projekte/repository.js` | M11 (dernier commit), historique commun | +3 / −2 | accord partiel : montant = Σ prix × quantité accordée (C4-D5) | `projekte:nachtrag_teilbetrag_1204` | non touché |
| `src/modules/projekte/alarmZentrale.js` | T51 (domaine M11) | +5 / −1 | un projet du modèle sonne depuis les blocs du modèle (C4-D3) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/lvCockpit.js` | T51 (domaine M11) | +13 / −0 | Cockpit d'un projet du modèle lu dans le modèle (C4-D2) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/ntAntrag.js` | T51 (domaine M11) | +3 / −2 | n° du modèle d'abord (C4-D4) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/tracker.js` | T51 (domaine M11) | +3 / −3 | facture pour plusieurs LN ≠ doublon (pt 33) | `projekte:rechnung_mehrere_ln_1204` | non touché |
| `src/modules/projekte/trackerDaten.js` | T51 (domaine M11) | +16 / −2 | corriger ou retirer une ligne LN, quantités ≥ 0 (C4-D6a, couche données) | `projekte:ln_zeile_korrigieren_1204` | non touché |
| `src/modules/projekte/eingabe.js` | T51 (domaine M11) | +3 / −3 | quantité LN négative refusée (C4-D6b) | `projekte:ln_menge_ab_null_1204` | non touché |
| `src/lib/dokument/objekt.js` | M9 (OF-1) ; domaine du gabarit LN = M13 | +8 / −4 | en-tête « lnNr » vide = numéro F/K/L/M (pt 53) | `ln:nummer_kopf_1204` | non touché |
| `src/modules/ln/projektBuero.js` | M9 (OF-1) ; domaine M13 | +3 / −2 | un LN né du plan (lnProjekt) est un LN Büro à la Freigabe (D-C2-5) | `ln:freigabe_buero_lnprojekt_1204` | non touché |

Résumé :
- **M11** 03cc8187a4 (`src/styles/projektFormat.js` + 1 banc) : aucun fichier commun, fusion propre.
- **M13** 81d89dfe85 (`src/styles/lnModul.js` + 1 banc) : aucun fichier commun, fusion propre.
- **M12** b97d6436e7 : 2 fichiers communs, 1 conflit (LnVersandSchirm.jsx, résolution ci-dessus) et 1 fusion automatique (lnVersandDaten.js).
- Sur l'arbre d'essai (C + train 18, conflit résolu), il y a 10 rouges dans les 4 bancs LN-Versand :
  - les 2 rouges D-C3-8 voulus ;
  - les **8 cas AUS** des empreintes (R7).
- M13 ne change aucun fichier que C touche. C ne touche aucun fichier signé M13.

## 5. Bancs (tête a7d700c21f ; `--maxWorkers=1`, un groupe à la fois sous `flock /tmp/banc.lock`)

| groupe | UTC | Berlin |
|---|---|---|
| `src/modules/projekte` entier (152 fichiers, PGlite compris) | 1 247 verts, **10 rouges VOULUS** | 1 247 verts, 10 rouges voulus, **mêmes noms** |
| Offenbach hors projekte : OF-1/OF-3 (19 fichiers), `ln-freigabe-buero-lnprojekt`, offenbach-circuit C1 PGlite, sakra-gsmr (2) — 23 fichiers | 237 verts + 5 `it.fails` attendus | 237 + 5 |
| `src/lib/dokument` (72) | 587/587 | 587/587 |
| Chromium C2 `offenbach-circuit-1204-browser` (app construite, 390 et 1280) | 28 verts + 14 `it.fails` attendus | 28 + 14 |
| `audit-schirm-rendu` + `design.*` (13 fichiers) | 682/682 | 682/682 |
| **`t12-etat-cible`** | **1 rouge / 6 (R1)** ; prod nue : 6/6 | **1 rouge / 6** (même cas) |
| Aller-retour des inverses (sonde, R5) | vert | vert |
| D15 sur la prod nue (spur + sonde text, R6) | AUS = base (spur 5 verts + 2 AN attendus en échec ; text 5/5) | idem |
| `db-manifest vergleich` | 0 écart | — |
| Build | 140 assets | — |
| eslint (46 fichiers) | 0 erreur | — |

Les 10 rouges voulus, nommés dans la sortie (UTC = Berlin) :
- C4 : D1, D2b, D5, D6a, D6b ;
- C3 : D-C3-5, D-C3-6, D-C3-8 ×2, D-C3-10.

**Aucun autre rouge** dans ces groupes.

## 6. Ce qu'il faut pour passer le code à GO
1. R1 : inscrire `ln:mail_verlauf_1204` et `ln:nummer_geburt_rolle_1204` dans ETAT-CIBLE.md et .json. Rejouer t12 en UTC et à Berlin.
2. R2 : décision de M10, corrections admises sans clé ou passage sous clé.
3. À la pose après le train 18 : résoudre le conflit M12 comme au §4, puis reprendre les empreintes AUS spur et text avec une preuve D15 (R7).
4. Pour M3 : R3 (forme de 202030), R4 (inverses sans 55000), R8 (case du modèle = comportement dès la saisie).
