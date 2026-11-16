# Contre-contrôle indépendant — trains 39 à 42 et interrupteurs du 43

Date : 2026-11-16. Code lu : commit `8b2c35a640` (tête du train 43 + hotfix), par `git show` / `git grep` / `git archive` seulement. Aucune écriture dans le dépôt, aucun accès réseau, aucune requête SQL. Aucun nom de personne dans ce rapport.

Abréviations : « App.jsx » = `src/legacy/App.jsx` ; « mig NNN » = fichier de `supabase/migrations/` dont le numéro commence par `NNN`.

---

## 1) Résumé chiffré

### A. Les 50 points déclarés MANQUANT

| verdict | nombre | points |
|---|---|---|
| CONFIRMÉ MANQUANT | 35 | voir tableau § 2 |
| EN FAIT LIVRÉ (et déjà allumé) | 1 | 42 P4 VW-13 |
| LIVRÉ EN PARTIE | 11 | P1 P54, 41 P3 P44, P47, P57, P58, P78, 41 P4 VW-04, 42 P2 B14, 42 P2 I5, 42 P3 P90, 42 P3 P94 |
| IMPOSSIBLE À DIRE | 3 | 41 P3 P73, 42 P4 SM-09, 42 P4 ST-19 |

### B. Les points déclarés LIVRÉ / LIVRÉ ÉTEINT

- Contrôle automatique des 343 lignes « LIVRÉ… » : chaque ligne cite au moins un commit ou un fichier ; 7 lignes citent un commit qui n'est PAS ancêtre de `8b2c35a640` (6 sont annoncées comme telles par l'équipe ; voir § 3).
- Échantillon tiré au hasard (graine fixe 4343) : 46 points (9 du 39, 8 du 40, 13 du 41, 9 du 42, 7 du P1). 45 preuves tiennent (la ligne citée existe et dit ce que la preuve annonce). 1 est contestable (40 P2 C7).
- Recherche ciblée après l'échantillon : **4 autres faux « LIVRÉ ÉTEINT »** (41 P3 P60, 41 P3 P64, 41 P4 FZ-08, et une part de 41 P4 FZ-09). Cause commune : le code a été posé dans un écran du salarié qui n'est plus affiché (voir § 3, « écran mort »).
- Points du plan sans aucune ligne de preuve : **0** (426 lignes du registre, 426 retrouvées dans les 6 fichiers de preuve).

### C. Les interrupteurs

- Ma liste : 851 clés distinctes examinées (carte prod 540 + vagues 292 + inventaire + mes trouvailles). 551 ont un lecteur écrit en toutes lettres dans le code (412 côté client, 202 côté serveur, 28 dans les Edge Functions ; une clé peut être lue des deux côtés). 300 sont des membres de familles construites (préfixe + variable).
- 352 clés lues par le code sont absentes de la carte prod (annexe § 6).
- Écarts avec l'équipe :

| type | nombre | clés |
|---|---|---|
| (a) lue par le code, classée nulle part | 3 | `verlauf:ganz`, `rollen:loehne_nur_saetze_lesen`, `notify:id_stabil` |
| (b) valeur d'allumage fausse | 1 | `ln_ma_digital` (« ein » ne fait rien : la clé est un frein, déjà actif) |
| (b') « valeur non prouvée » chez l'équipe, alors que le code la prouve | 8 | 6 freins serveur + `kv.spiegel_fehler_alarm` + `planung:archivierte_woche_gesperrt` |
| (c) en vague, sans lecteur vivant | 2 entières + 1 partielle | `ma:meine_meldungen`, `ma:startpunkt_meldung` ; `fahrgemeinschaft:handfahrten_ma` (la carte seulement) |
| (c') en vague, alors que la fonction n'est livrée qu'à moitié / ordre contraire à la migration | 1 | `ln:sakra_aendern` (V5) avant `ma:schutz_kontoart` (V5b.10) |
| (d) freins (« absent = actif ») à ne PAS poser | 14 clés ou familles | voir § 4 d |
| (e) familles construites | 10 familles | voir § 4 e |

Les valeurs d'allumage des 292 clés des vagues V1 à V6 : je n'ai trouvé **aucune autre** valeur fausse que `ln_ma_digital`.

---

## 2) Les 50 MANQUANT : verdict point par point

Commande type pour refaire un contrôle : `git -C <dépôt> grep -n -E '<motif>' 8b2c35a640 -- src supabase scripts`.

### P1 (3)

| point | verdict | preuve |
|---|---|---|
| P1 P44 (41) absence sur un jour futur confirmé → « abgelehnt » | CONFIRMÉ MANQUANT | `kollision_zukunft_abgelehnt` : 0 fichier dans src et supabase. |
| P1 P54 (42) trois mineurs Lohn | LIVRÉ EN PARTIE | Manque (b) : `urlaub_mindest_teilzeit`, « Mindesturlaub », « Arbeitstage pro Woche » : 0 fichier. Les parts (a) et (c) sont dans le code, éteintes (dit par l'équipe). |
| P1 P56 (42) ZF-06 risques résiduels | CONFIRMÉ MANQUANT | Aucun commit ni banc daté du train ; je n'ai pas pu vérifier plus loin que la recherche de texte. |

### Train 41 (17)

| point | verdict | preuve |
|---|---|---|
| P2 C8 verlaufAkteur d'un compte de bureau porte maId | CONFIRMÉ MANQUANT | App.jsx:1350-1351 : l'objet du compte de bureau n'a pas de champ `maId` (seule la branche salarié, l.1349, en a un). |
| P2 H5 semeurs de démo à la demande ; Plan, Stunden, SchichtDetail par `faul()` | CONFIRMÉ MANQUANT | App.jsx:348 `import SchichtDetail from …` (import direct). |
| P3 P37 Wochenplan : plus de poignée `.wm-resize`, etc. | CONFIRMÉ MANQUANT (pour la poignée ; les autres parts ne sont pas vérifiables par texte) | App.jsx:12168 rend encore `.wm-resize` ; src/styles.js:559-561. |
| P3 P38 « Plan noch nicht gesendet (n) » au téléphone | CONFIRMÉ MANQUANT | Le texte n'existe que dans des bancs d'un autre écran ; 0 dans `src/modules/einsatzsteuerung`. |
| P3 P39 « Planen ist still — senden ist dein Klick » | CONFIRMÉ MANQUANT | 0 occurrence de « Planen ist still » / « senden ist dein ». |
| P3 P44 PlanungsPanel : statusVon, kontoId, maId… | **LIVRÉ EN PARTIE** | Livré : `kontoId` du compte qui demande — App.jsx:11349 (relais du PlanungsPanel) et App.jsx:5971 (arrivé par 41 P2 C9 / SM-12). Manque : `statusVon` n'est pas passé (App.jsx:11322-11326) ; `maId` du compte de bureau (voir C8). L'équipe dit « 0/12 lignes » : la part kontoId est pourtant là. |
| P3 P47 qcm-p1 | LIVRÉ EN PARTIE | Livré : « offen » en orange (dit par l'équipe). Manque : `ErsatzListe.jsx` et `praesenzSchlag.js` existent mais ne sont importés par aucun fichier hors bancs ; `startWahl` : 0 fichier. |
| P3 P48 = P1 P44 | CONFIRMÉ MANQUANT | idem P1 P44. |
| P3 P53 ancres de test | CONFIRMÉ MANQUANT | `konto-passwort`, `ma-profil-foto` : 0 occurrence. |
| P3 P57 profil du salarié | **LIVRÉ EN PARTIE, mais sans effet** | La part A (11 lignes, commit d9c0e7cda9) est posée dans le composant `MaProfil` (App.jsx:21562-21868). Ce composant n'est monté que si `MQ_PROFIL` est faux (App.jsx:20045) ; or `const MQ_PROFIL=true` (App.jsx:654). L'écran affiché est `ProfilMaquette.jsx`, qui n'a pas reçu ces lignes : erreur de mot de passe = texte brut du serveur (`ProfilMaquette.jsx:259`), fichier = un seul message (`:238`), photo = un seul message (`:243-244`). L'équipe écrit « part A livrée » : pour l'utilisateur, rien n'a changé. |
| P3 P58 coque du salarié | LIVRÉ EN PARTIE | Livré éteint : « Heute attend l'écran prêt » (src/lib/maStartVorladen.js:51, clé `perf:ma_heute_wartet`, en V5). Manque : `teilVorab` : 0 fichier ; barre de 7 boutons ≥ 48 px : pas de trace. |
| P3 P65 Arbeitsunfall hors ligne sans photo | CONFIRMÉ MANQUANT | `FOTO_SPAETER_TEXT` défini (src/modules/arbeitsunfall/logic.js:27), lu nulle part. |
| P3 P73 Schwarzes Brett Dispo joignable | IMPOSSIBLE À DIRE | « P047-F1 » : 0 trace. Le composant est monté dans `src/modules/mitteilungen/MsgsView.jsx:145` ; savoir si le profil Dispo l'atteint demande d'exécuter l'app. |
| P3 P78 LN (4 gestes) | LIVRÉ EN PARTIE (déjà tenu avant le train) | La confirmation « Fehlende LN anmahnen? » et le blocage en lecture seule existent (App.jsx:14591-14594), mais ces lignes datent de juillet à octobre (git blame), pas du 41. « Sakra anschreiben » sans garde de lecture seule : App.jsx:14395, 14688, 14708. |
| P4 SM-04 Vorwarnungen dans la bande | CONFIRMÉ MANQUANT | `bandMitVorwarnen` : 0 ; seul le volet Lage existe (App.jsx:5683). |
| P4 VW-04 qcm-pa1 | LIVRÉ EN PARTIE | Volets 1-2 livrés (dit par l'équipe). Le masque « examinateur et note » : `medizin_dokument_maske` : 0 fichier. Le masque existant (src/modules/verwaltung/medizinSicht.js:44-52) ne remplace que le NOM du type. |
| P4 VW-06 Schulung | CONFIRMÉ MANQUANT | src/modules/verwaltung/logic.js:696 : règle du 23.10, inchangée. |

### Train 42, P2/P3 (18)

| point | verdict | preuve |
|---|---|---|
| P2 A23 bancs de droits | CONFIRMÉ MANQUANT | `zz-rv-t5`, `mi-T4`, `mi-T5` : 0 fichier ; aucun chemin `a23`. |
| P2 A24 requête des clés parasites | CONFIRMÉ MANQUANT | aucun fichier `a24*` dans `scripts/`. |
| P2 B9 jetons dans errorLog | CONFIRMÉ MANQUANT | src/modules/diagnose/errorLog.js:117 : `URL_PARAM_RE` exige un schéma `xxx://` (les URL relatives passent) ; aucun masque `eyJ` dans le fichier. |
| P2 B14 documents médicaux | LIVRÉ EN PARTIE | Serveur seul (dit par l'équipe) ; côté écran, voir VW-04. |
| P2 C10 compte sans fiche | CONFIRMÉ MANQUANT | « Profil nicht gefunden. » seul : App.jsx:21616 et src/modules/ma-profil/ProfilMaquette.jsx:170. |
| P2 C11 miroir local marqué par compte | CONFIRMÉ MANQUANT | `spiegel_konto` : 0. `cacheIdentitaet` existe (src/data/queryClient.js:38) ; je ne sais pas s'il couvre le besoin. |
| P2 I1 46 messages par fehlerKlartext | CONFIRMÉ MANQUANT | `fehlerKlartext` : 6 fichiers hors bancs, 12 appels, identique entre 852d1a0f0e, 643d1e3cc2 et 8b2c35a640. |
| P2 I2 `meta.lesefehler` | CONFIRMÉ MANQUANT | `meta.lesefehler` : 0 occurrence. |
| P2 I4 35 états vides | CONFIRMÉ MANQUANT | `LeerOderFehlerSchalter` : 30 fichiers, 135 occurrences, identique sur les trois commits ci-dessus. |
| P2 I5 photo illisible / refus serveur ; erreurs de fichier nommées | **LIVRÉ EN PARTIE, mais sans effet** | Le code existe (App.jsx:21644-21649, commit d9c0e7cda9) mais dans `MaProfil`, écran non monté (voir P57). L'écran affiché ne distingue pas : `ProfilMaquette.jsx:238` et `:243-244`. |
| P2 K2 DiagnoseView `nichtGelesen` | CONFIRMÉ MANQUANT | 0 occurrence dans `src/modules/diagnose`. |
| P2 K3 gate-sweep | CONFIRMÉ MANQUANT (au sens « non touché ») | scripts/v10/gardes/gate-sweep.mjs:247 ; je n'ai pas jugé la regex elle-même. |
| P2 L3 horloge des veilles | CONFIRMÉ MANQUANT | aucune migration `20261113433470` ; aucun `update … waechter_uhr` dans les migrations. |
| P3 P90 D5 restes | LIVRÉ EN PARTIE | Seule la part serveur mi-3 (mig 433650) est là ; bancs `t42-d5*` absents. |
| P3 P92 écart plan-schicht | CONFIRMÉ MANQUANT | `kopieNurEigene` : 0 fichier. |
| P3 P94 Sakra modifie le LN | LIVRÉ EN PARTIE | Serveur (mig 433490) et catalogue (src/lib/rechteKatalog.js:134, 178) présents ; `sakraAendern` côté écran : 0 fichier. Attention : la clé `ln:sakra_aendern` est pourtant en V5 (voir § 4 c'). |
| P3 P103 panneau « Auswirkungen » sur un congé | CONFIRMÉ MANQUANT | « Auswirkungen » seulement dans src/modules/abwesenheit/krankIst.js:62-64 (maladie). |
| P3 P122 une seule lecture par sauvegarde | CONFIRMÉ MANQUANT | `plan:schreiben_eine_lesung` : 0. |

### Train 42, P4 (12)

| point | verdict | preuve |
|---|---|---|
| PN-18 bandeau Nachträge suit la période | CONFIRMÉ MANQUANT | src/modules/statistik/components/StatistikBereich.jsx:922-936 : aucune période ; monté sans props l.1307. |
| PN-20 l'onglet relit après Nachtrag / Ist | CONFIRMÉ MANQUANT | aucun `invalidateQueries` « abschluss » dans `src/modules/projekte` ni `zeitbefund`. |
| ST-16 fixe compté depuis l'entrée | CONFIRMÉ MANQUANT | src/modules/statistik/firmenkosten.js:105-113. |
| KS-03 banc mutant M4 | CONFIRMÉ MANQUANT | aucun « mutant » dans les bancs `rueckzahlung*`. |
| KS-16 11 gabarits de bancs | CONFIRMÉ MANQUANT | aucun commit ni fichier « KS-16 ». |
| FZ-05 tuevNeu sans clientRequestId | CONFIRMÉ MANQUANT | src/modules/fuhrpark/tuevNeu.js:44-45 ; la porte accepte pourtant la clé (src/modules/fuhrpark/repository.js:689). |
| FZ-13 `aktueller_mitarbeiter_id` | CONFIRMÉ MANQUANT | src/modules/fuhrpark/repository.js:1656 (« volontairement absent »). |
| FZ-14 adresses pour l'avenir seulement | CONFIRMÉ MANQUANT | `gueltigAb` / `gilt_ab` : 0 dans `src/modules/fahrgemeinschaft`. |
| **VW-13** 6 550 nœuds de matrices de droits rendus d'office | **EN FAIT LIVRÉ, et déjà allumé** | src/modules/stammdaten/StammdatenSchirm.jsx:130 lit `stamm:rechte_zu` par `schalterAn` (import l.58 → src/data/backendFlag.js:171, valeur « an ») ; l.1066 et l.1086 : les matrices ne sont rendues qu'après le clic « Rechte anzeigen ». La carte prod 07:20Z porte `"stamm:rechte_zu": "an"`. Le travail date d'avant le train (PR-gf-l-04) ; l'équipe a cherché un diff récent et ne l'a pas vu. Réserve : je n'ai pas mesuré le temps de rendu. |
| VW-15 taux « Std. » effacés | CONFIRMÉ MANQUANT | aucune trace. |
| SM-09 3 clés `smart:*` sans code | IMPOSSIBLE À DIRE | le plan ne nomme pas les clés. |
| ST-19 R3.3 sans écran Lohn | IMPOSSIBLE À DIRE | `LohnkostenAblage` est monté (App.jsx:5878) ; le « rouge restant » n'est pas identifiable sans lancer les bancs. |

---

## 3) Faux « livrés » trouvés

### Cause commune : l'« écran mort » du profil salarié

- App.jsx:654 : `const MQ_PROFIL=true`.
- App.jsx:20045 : `{!MQ_PROFIL&&<>{tab==="profil"&&<MaProfil …` → `MaProfil` (App.jsx:21562-21868) n'est jamais monté. Aucun autre fichier ne le monte (`git grep '<MaProfil'`).
- App.jsx:20053 et 20057 : `MaUnterkunftPanel` et `MaFahrgemeinschaftPanel` (App.jsx:20087-20338) sont sous `!MQ_PROFIL` → jamais montés.
- App.jsx:20049 : `MaFahrzeugPanel` reçoit `sichtbar={tab==="profil"&&!MQ_PROFIL}` → toujours faux ; sa section « MEIN FAHRZEUG » est sous `{sichtbar&&…}`.
- L'écran réellement affiché est `src/modules/ma-profil/ProfilMaquette.jsx`.

Commits du train qui ont posé des lignes dans ces zones (git blame) : d9c0e7cda9 (P57-A), 59ee3030b6 (P60), ad71e0d932 (C6), 6e8e11bffe et f62eaafd35 (P64, FZ-08, FZ-09), e66390849e (VW-04, une ligne).

| point | état de l'équipe | ce que dit le code | verdict |
|---|---|---|---|
| 41 P3 P60 — point de départ changé → cloche Kraftstoff et Dispo | LIVRÉ ÉTEINT | Seul lecteur de `ma:startpunkt_meldung` : App.jsx:21750, dans `MaProfil` (mort). `ProfilMaquette.jsx:184` (`saveStart`) n'envoie aucune cloche. | FAUX : allumer la clé ne fera rien. |
| 41 P3 P64 — « Meine Meldungen » en lecture | LIVRÉ ÉTEINT | Lecteurs de `ma:meine_meldungen` : App.jsx:20188 (panneau non monté) et App.jsx:20340 (section jamais visible). Aucune « Meine Meldungen » dans `src/modules/ma-profil`. | FAUX : allumer la clé ne fera rien. |
| 41 P4 FZ-08 — même objet que P64 | LIVRÉ ÉTEINT | idem. | FAUX. |
| 41 P4 FZ-09 — Fahrten à la main ; cloche ; places ≤ sièges | LIVRÉ ÉTEINT | La carte du salarié (App.jsx:20188) est dans le panneau non monté. La cloche (src/modules/fahrgemeinschaft/repository.js:301, 331) et le plafond des places (repository.js:122, 1841) sont vivants. | EN PARTIE : 2 parts sur 3. |
| 40 P2 C7 — erreur de mot de passe en allemand, « une seule source » | LIVRÉ, preuve `src/lib/kontenFehler.js:162` | La fonction citée n'est importée par aucun fichier hors bancs (code mort) ; le commit cité (f11916fdce) dit lui-même l'avoir « retirée ». Il existe 3 sources : `fehlerKlartext` (utilisée par le dialogue du bureau, App.jsx:3606), `kontenFehler.js:162` (morte), `src/ma/profilHilfen.js:16` (utilisée seulement par `MaProfil`, mort). L'écran du salarié montre le texte brut du serveur : `ProfilMaquette.jsx:259` (`toast(error.message …)`). | EN PARTIE : vrai pour le bureau, faux pour le salarié ; la preuve citée ne prouve rien. |
| 41 P3 P57 part A | « livrée, 11/11 lignes » (dans une ligne MANQUANT) | voir § 2. | Sans effet. |

### Commits cités qui ne sont pas ancêtres de `8b2c35a640`

Commande : `git merge-base --is-ancestor <sha> 8b2c35a640`.

| point | sha | remarque |
|---|---|---|
| 41 P4 ST-07 | 75a62f2988 | écrasé (« squash ») dans eb2b317348 ; la ligne citée existe (WirtschaftCockpit.jsx:172). |
| 42 P3 P106 | e37822eac1 | annoncé « hors gel » par l'équipe. |
| 42 P3 P108 | 8e705ef3e3 | banc hors gel ; `dtZielFaden` existe (src/modules/dispoteam/logic.js:800). |
| 42 P3 P91 | 1dffe8317f | annoncé hors gel. |
| 42 P3 P98 | 54c57c417a | banc hors gel ; App.jsx:19879 existe. |
| P1 P20 (part A1) | 15e78c9ba0 | NON annoncé ; mais le code est là (MonatsAbschluss.jsx:352) et le banc aussi. |
| P1 P55 | 3a098f9bf2 | annoncé ; la preuve de remplacement tient (mig 20261111420200:56-72, policies RESTRICTIVE). |

Aucun de ces 7 n'est un faux livré ; seul P1 P20 cite un commit hors gel sans le dire.

---

## 4) Écarts d'interrupteurs

### (a) Clés lues par le code, classées nulle part par l'équipe

| clé | lecteur (fichier:ligne) | valeur | carte prod | remarque |
|---|---|---|---|---|
| `verlauf:ganz` | src/lib/verlaufGanzAus.js:10-14 (`=== "aus"`) ; appels dans src/lib/verlauf.js (l.333, 382, 431, 941, 947, 1018, 1029, 1323, 1562, 1740), src/lib/verlaufArchivTabelle.js:32 et :51, src/lib/verlaufNutzung.js:61 | **« aus » coupe** tout le journal (écriture et lecture) | **« aus »** (posée) | Frein ENGAGÉ en prod par ordre du propriétaire (en-tête du fichier, 15.11). Absente de VAGUES-43, INVENTAIRE-CLES-43 et CLASSEMENT-53. Conséquence : tant qu'elle vaut « aus », les clés du journal des vagues (`verlauf:antraege_wie_bildschirm` V1, `verlauf:austritt_satz_maske` V3, `verlauf.ein_lesen` V5…) n'ont aucun effet visible à l'écran. Ne pas la retirer sans ordre. |
| `rollen:loehne_nur_saetze_lesen` | src/lib/roles.js:570 (`rollenSchalterAn(LOEHNE_NUR_SAETZE_LESEN)`) ; lecteur src/lib/roles.js:966 (`=== "ein"`) | « ein » | absente | Citée une seule fois, en passant, dans VAGUES-43 l.546 (« hors dossier ») ; ni vague, ni HORS, ni inventaire. À « ein », la vue `loehne` disparaît pour qui n'a pas `lohn.saetze_lesen`. |
| `notify:id_stabil` | supabase/functions/notify/index.ts:532 (`=== "ein"`) | « ein » | absente | Fiche présente (docs/schalter/notify-id-stabil.md). Les scanners de l'équipe ne lisent pas `supabase/functions/`. |

Aucune autre clé inconnue de l'équipe n'est sortie de mes quatre balayages (§ 5).

### (b) Valeur d'allumage fausse

| clé | équipe | code | conséquence |
|---|---|---|---|
| `ln_ma_digital` | V5, « ein », preuve mig 20261111306000:47 | La fonction `ln_ma_digital_an()` a été REDÉFINIE par la migration suivante, 20261111306100:24 : `(value ->> 'ln_ma_digital') is distinct from 'aus'`, défaut `true`. Rappel côté client : src/modules/ln/maDigital.js:7. | La fonction est déjà active sans la clé. Poser « ein » ne change rien. C'est un frein : seule la valeur « aus » agit. À retirer de V5. (Je ne peux pas vérifier que 306100 est posée en prod.) |

### (b') « Valeur non prouvée » chez l'équipe (HORS V5), alors que le code la donne

| clé | code (dernière définition) | nature |
|---|---|---|
| `bestaetigung:erinnerung_ep_server` | mig 20261107180100:56 `coalesce(…, 'an') = 'aus'` → arrêt | frein, actif sans clé |
| `dokumente:fristen_server` | mig 20261105040000:313, même forme | frein |
| `ln:unterschrift_server` | mig 20261105040200:57 | frein |
| `push:abo_erinnerung` | mig 20261106150351:121 | frein |
| `unterkunft:fristen_server` | mig 20261113432840:27 | frein |
| `unterweisung:fristen_server` | mig 20261105040100:116 | frein |
| `kv.spiegel_fehler_alarm` | mig 20261113433230:105 `<> 'ein'` → rien | vrai interrupteur, s'allume avec « ein » |
| `planung:archivierte_woche_gesperrt` | mig 20261113432890:35 `= 'an'` | vrai interrupteur, s'allume avec « an » |

Les 6 premières ne sont pas « à trancher » : il n'y a rien à poser. Les lignes `akten`, `dossiers`, `plan_week`, `verwaltung_dokumente` du même tableau ne sont pas des clés : ce sont des noms de domaine passés à `schreib_zeile_an(…)` / `kv_spiegel_an(…)`.

### (c) Clés en vague sans lecteur vivant

| clé | vague | lecteurs | verdict |
|---|---|---|---|
| `ma:meine_meldungen` | V5 « an » | App.jsx:20188 et 20340, tous deux dans l'écran mort (§ 3) | allumage sans effet |
| `ma:startpunkt_meldung` | V5 « an » | App.jsx:21750, écran mort | allumage sans effet |
| `fahrgemeinschaft:handfahrten_ma` | V5 « an » | App.jsx:20188 (mort) ; repository.js:301, 331 (vivants) | effet partiel : la cloche oui, la carte non |

Les 292 clés des vagues apparaissent toutes en toutes lettres dans le code (aucune clé fantôme).

### (c') Ordre contraire à la migration

`ln:sakra_aendern` est en V5 ; `ma:schutz_kontoart` est en V5b.10 (après). L'en-tête de la migration 20261113433490 (l.25-26) demande l'ordre inverse : 1) `ma:schutz_kontoart`, 2) le droit à l'écran des droits, 3) `ln:sakra_aendern`. De plus la part écran de P94 manque (§ 2) : la clé ouvrirait le serveur sans geste côté app.

### (d) Freins (« absent = actif ») : à ne PAS poser

| clé ou famille | valeur qui COUPE | preuve | carte prod |
|---|---|---|---|
| `verlauf:ganz` | « aus » | src/lib/verlaufGanzAus.js:13 | « aus » (voulu) |
| `verlauf_marke` | « aus » | src/lib/verlaufMarke.js:49 | absente |
| `verlauf_nutzung` | « aus » | src/lib/verlaufNutzung.js:61 | absente |
| `dokumente:koepfe` | « aus » | src/lib/dokument/listenLeser.js:42-43 | absente |
| `<domaine>:kv` | « aus » (coupe le KV du domaine) | src/data/backendFlag.js:157 ; `verlauf:kv` l.294 ; mig 20261031161400:55 | `notifications:kv` et `verlauf:kv` = « aus » |
| `<domaine>:blob` | « aus » (supprime le blob) | mig 20261115100400:273-276 | `dokumente:blob` = « nachzug » |
| `ln_ma_digital` | « aus » | mig 20261111306100:24 | absente |
| les 6 `*_server` / `push:abo_erinnerung` du § (b') | « aus » | voir (b') | absentes |
| `bestaetigung:erinnerung_server` | « aus » | mig 20261106150200:257 | « an » (sans effet propre : c'est le défaut) |
| `smart.kein_modell` | sens inversé : « ein » COUPE l'IA | src/modules/smart/kiSchalter.js:38 (`!== "ein"` = IA allumée) ; src/modules/smart/schalter.js:24 | absente (l'équipe l'a vu) |

### (e) Clés construites (préfixe + variable)

| famille | lecteur | valeur qui allume | valeurs possibles de la variable |
|---|---|---|---|
| `schreib_zeile.<domaine>` | src/data/backendFlag.js:318 ; serveur mig 20261031161100:62 | « ein » | Les domaines enregistrés dans `src/lib/umzug/*.js`. Tous ceux que le code enregistre sont déjà « ein » en prod, sauf `eventlog` (src/lib/verlaufTabelle.js:249 ; classée HORS) et `azkeinstellungen` (HORS → 44). |
| `lies_zeile.<domaine>` | backendFlag.js:328 ; mig 20261101570000:72 | « ein », ET `schreib_zeile.<domaine>` = « ein » | idem. En prod : `chatindex`, `fileindex`, `plan_index`, `plan_week` ont schreib sans lies. |
| `<domaine>:kv` | backendFlag.js:157 | « aus » (frein) | seul appel littéral : `notifications` (src/lib/backup.js:2102). |
| `<domaine>:cas` | backendFlag.js:284 ; mig 20261031070100:84 | « eintrag » | `dokumente:cas` = « fiche » en prod ; `lohnsaetze:cas` côté serveur. |
| `dateien_<famille>` | backendFlag.js:256 ; src/lib/dateienSpeicher.js:86 | « kv » / « dual » / « storage » | `foto`, `file` (« dual » en prod). |
| `geld_sicht.<teil>` | src/lib/geldSicht.js:36 ; mig 20261111109100:88 | « ein » | client : `potenzial` (geldSicht.js:49), `doku` (:61), `vorschuss` (src/modules/antraege/logic.js:404) ; serveur : `material`, `vorschuss`. |
| `kvs:<domaine>` | mig 20261030130400:269 ; 20261103176500:687 ; 20261031021000:58 | « dual » ou « tables » | 48 domaines déjà « tables » en prod ; `kvs:dokumente` en V1. |
| `eigen_zeile.<grundschluessel>` + clé maîtresse `eigen_zeile` | mig 20261110120000:77-84 | « ein » | 9 `state:*` en prod ; la maîtresse est en V3. |
| `eigen_eintrag.<clé>` + maîtresse `eigen_eintrag` | mig 20261111102000:96 | « ein » | seulement `state:fuelreq`, `state:antraege`, `state:sonstige_antraege` (les 3 sont en prod). |
| `feld_merge.<domaine>` | mig 20261111104000:49 | « ein » | aucune en prod, aucune classée ; la valeur du domaine vient d'une table (`v_dom.domaene`), je ne peux pas la lister. |

Hors de la carte `read_from` (donc hors des vagues, mais ce sont aussi des interrupteurs) :
- lignes `app_config` à part : `kv_spiegel` (`kv_spiegel.<domaine>` = « an », mig 20261026230000:93), `kollision_spur`, `schreib_quittung` (lues par src/data/backendFlag.js:63) ;
- portes C15 (table `app_state_c15_schalter`, colonne `scharf`) : 14 portes semées par les migrations, 13 avec `false` (e16, e18, e19, e20, e21, e22_14, e16_01, e42_40, e42_42, e42_43, e23, e21_02, e18_01), 1 avec `true` (e22_12). Seule e18_01 est dans le plan de l'équipe (V5b.11). Je ne connais pas leur état en prod.

---

## 5) Méthode et limites

### Méthode (indépendante de l'AST de l'équipe)

1. Tout `src/` et `supabase/` de `8b2c35a640` chargés en mémoire par `git archive` ; fichiers de bancs écartés (`__tests__`, `.test.`) ; commentaires retirés par un petit automate (JS) et par expression régulière (SQL).
2. Quatre balayages client, croisés :
   - appels `xxxAn("…")`, `…Schalter…("…")`, accès `[ "…" ]`, constantes `*SCHALTER*` ;
   - constantes de n'importe quel nom passées à un lecteur (suivi des `import { a as b }`) ;
   - toutes les chaînes en forme de clé (`a:b`, `a.b`) de tout le code, triées à l'œil ;
   - comparaisons à « aus » (freins) et accès par propriété (`readFromKarte().x`).
3. Valeur d'allumage : remontée automatique du lecteur jusqu'à la comparaison (`=== "an"` / `"ein"` / …), fichier par fichier (deux fonctions de même nom dans deux fichiers sont distinguées). Les lecteurs « injectés » (8 cas) ont été relus à la main. Les 67 clés non résolues par l'automate ont été relues une par une.
4. Serveur : pour chaque fonction SQL, seule la DERNIÈRE définition est gardée (c'est ce qui a révélé `ln_ma_digital`) ; lecture de `->> 'clé'`, des fonctions `*_schalter_an('clé')`, des clés construites, du SQL dynamique (`''clé''`) et des spécifications JSON (`"schalter":"clé"`).
5. Edge Functions (`supabase/functions/`) : balayage des accès à la carte.
6. Fiches `docs/schalter/*.md` (456 fichiers, 331 clés extraites des titres) comme univers de recoupement.
7. Classement de l'équipe reconstruit depuis les 16 cartes cibles `read-from-cible-43-apres-*.json` (première carte où la clé apparaît = sa vague), puis le texte de VAGUES-43, INVENTAIRE-CLES-43 et CLASSEMENT-53.
8. Manquants : pour chaque point, recherche du mot-clé, lecture de la ligne citée, `git blame` pour dater, `git log --grep` pour les commits du train.
9. Livrés : contrôle automatique de toutes les preuves (commit ancêtre, fichier présent, ligne dans le fichier), puis lecture des lignes citées pour 46 points tirés au hasard.

### Limites — ce que je n'ai PAS pu vérifier

- Je n'ai rien exécuté : ni l'app, ni les bancs. « Livré » veut dire ici « le code cité existe et dit ce qu'on annonce », pas « ça marche ».
- La carte prod est celle de 07:20Z ; je ne sais pas ce qui a été posé depuis, ni quelles migrations sont réellement posées en prod (cas `ln_ma_digital`, portes C15).
- Le registre coupe les descriptions vers 200 caractères : pour les points à plusieurs parts (P37, P44, P47, P57, P78, P90, FZ-13, VW-04), je n'ai jugé que les parts visibles.
- Sur les 343 points « livrés », 46 ont été relus ligne à ligne ; les 297 autres n'ont eu que le contrôle automatique. L'« écran mort » a été trouvé par hasard en suivant I5 : d'autres zones mortes peuvent exister ailleurs que dans le profil salarié ; je n'ai cherché que les constantes `MQ_*` d'App.jsx (une seule : `MQ_PROFIL`).
- Une clé construite dans une fonction au nom inhabituel, ou lue par une base distante hors des migrations du dépôt, peut m'avoir échappé. Quatre clés de la carte prod n'ont aucun lecteur dans `supabase/` (`kasten_kraftstoff_betrag`, `lo_setzen_nur_schreiber`, `material_tagesnachricht_schreibrecht`, `schreib_ohne_lesen`) : je ne sais pas qui les lit.
- `feld_merge.<domaine>` : valeurs non listables sans lire la base.
- Je n'ai pas vérifié l'ordre interne de V3/V4 (paie) ni les montants.


---

## 6) Annexe — ma liste des clés lues par le code et absentes de la carte prod

Colonnes : clé | côté | valeur lue côté client | comparaison côté serveur | preuve (premier lecteur) | classement de l'équipe. « an (injecté) » = lecteur injecté qui remonte à `schalterAn` (« an »), relu à la main. Une case vide = l'automate n'a pas remonté la valeur ; pour ces clés des vagues, j'ai relu le lecteur à la main (§ 5) et la valeur de l'équipe tient, sauf écarts du § 4. Les clés déjà présentes dans la carte prod ne sont pas reprises ici.

| clé | côté | client | serveur | preuve | équipe |
|---|---|---|---|---|---|
| `abschluss.durchfuehrung_pflicht` | client | an |  | modules/lohn/components/LohnBereich.jsx:553 schalterAn(KONSTAT_PFLICHT_SCHALTER) | V6 "an" |
| `abschluss.erzwungen_mit_notiz` | client | an |  | modules/abschluss/repository.js:450 schalterAn(ERZWUNGEN_NOTIZ_SCHALTER) | V6 "an" |
| `abschluss.laufender_monat_zu` | client | an |  | modules/abschluss/repository.js:462 schalterAn(LAUFENDER_MONAT_ZU_SCHALTER) | INV:HORS |
| `abschluss:lohnkosten_beim_abschluss` | client | an |  | modules/statistik/lohnkosten.js:444 schalterAn(LOHNKOSTEN_BEIM_ABSCHLUSS_SCHALTER) | V6 "an" |
| `abwesenheit:krank_df_zuruecknehmen` | client | an |  | modules/abwesenheit/krankDfSchalter.js:14 schalterAn(KRANK_DF_ZURUECKNEHMEN_SCHALTER) | V6 "an" |
| `abwesenheit:resturlaub_spalte` | client |  |  |  | V3 "an" |
| `abwesenheit:zurueck_ehrlich` | client |  |  |  | V5 "an" |
| `akten` | client+serveur+edge | nom de domaine d'une famille construite, pas une clé |  | ; srv 20261027010400:92 fn:kvs_akten | INV:À TRANCHER |
| `anforderungen.antwort_vor_ort` | client | an |  | modules/anforderungen/fuerDichAnsicht.js:67 schalterAn(ANTWORT_VOR_ORT_SCHALTER) | V5 "an" |
| `anforderungen.austritt_filter` | client | an |  | modules/anforderungen/components/DispoAnforderungen.jsx:50 schalterAn(AUSTRITT_FILTER_SCHALTER) | V5 "an" |
| `anmeldung:speicher_voll_raeumen` | client |  |  |  | V5 "an" |
| `anschlaege:nur_besetzte_rollen` | client | an |  | modules/anschlaege/components/SchwarzesBrett.jsx:32 schalterAn(NUR_BESETZTE_ROLLEN_SCHALTER) | V5b.1 "an" |
| `antraege:gespraech_glocke` | client |  |  |  | V3 "an" |
| `antraege:gespraech_teamleiter` | client | an |  | modules/antraege/logic.js:1110 schalterAn(GESPRAECH_TEAMLEITER_SCHALTER) | V5 "an" |
| `antraege:vorschuss_storno_gleicher_monat` | client | an |  | modules/antraege/schalter.js:5 schalterAn(STORNO_GLEICHER_MONAT) | V5 "an" |
| `app_state.datei_waise_eng` | serveur |  | = ein | ; srv 20261113432750:88 fn:app_state_datei_waise_an | V5 "ein" |
| `app_state.fileindex_dispo_eng` | serveur |  | = ein | ; srv 20261113432770:91 fn:app_state_fileindex_dispo_an | V5 "ein" |
| `arbeitsunfall:foto_nur_verbandbuch` | serveur |  | = an | ; srv 20261113432250:43 fn:arbeitsunfall_foto_urteil | V1 "an" |
| `arbeitsunfall:unfall_ohne_fileindex` | client | an |  | lib/files.js:112 schalterAn(UNFALL_OHNE_INDEX_SCHALTER) | V5 "an" |
| `audit:kennzahlen_schirm` | client | an |  | modules/kennzahlenSchirm/schalter.js:11 schalterAn(KENNZAHLEN_SCHIRM_SCHALTER) | V5 "an" |
| `audit:mappe_pdf` | client | an |  | modules/audit/components/AuditMappe.jsx:520 schalterAn(MAPPE_PDF_SCHALTER) | V5 "an" |
| `audit:parcours_gefuehrt` | client | ein |  | modules/audit/parcours.js:50 index[PARCOURS_SCHALTER] | V1 "ein" |
| `auth:passwort_zehn` | client | an |  | legacy/App.jsx:129 authSchalterAn() | V5b.4 "an" |
| `backfill:nur_leere` | serveur |  | = an | ; srv 20261113433780:99 fn:backfill_nur_leere_an | V5 "an" |
| `bestaetigung:erinnerung_ep_server` | serveur |  | = aus | ; srv 20261107180100:56 fn:bestaetigung_einsatzplanung_erinnern | INV:À TRANCHER |
| `buero:alter_monat_sperre` | serveur |  | = an | ; srv 20261113432280:32 fn:buero_alter_monat_sperre_an | V3 "an" |
| `buero:datev_vermerk_monat` | client | an |  | modules/lohn/bueroExportVermerk.js:26 schalterAn(DATEV_VERMERK_MONAT_SCHALTER) | V3 "an" |
| `buero:monat_uebernehmen_sammel` | client | an |  | modules/lohn/buero.js:1479 p30SchalterAn(BUERO_SAMMEL_SCHALTER) | V3 "an" |
| `chantier:spiegel_lesen_wie_kv` | serveur |  | = an | ; srv 20261111421500:51 fn:chantier_spiegel_lesen_wie_kv_an | V1 "an" |
| `chat:alle_entfernen_leitung` | client+serveur | an | = an | modules/chat/alleEntfernen.js:53 schalterAn(ALLE_ENTFERNEN_SCHALTER) ; srv 20261113433745:62 fn:team_alle_entf | V5 "an" |
| `chat:archiv_verrou` | serveur |  | = an | ; srv 20261113433710:49 hors-fn | INV:HORS |
| `chat:nach_abschluss_tage` | client |  |  |  | mention:VAGUES |
| `chat:teamchat_id_drossel` | client | an |  | modules/chat/gruppen.js:59 schalterAn(TEAMCHAT_ID_SCHALTER) | mention:VAGUES |
| `cockpit:metier` | client | an |  | modules/cockpitMetier/schalter.js:11 schalterAn(COCKPIT_METIER_SCHALTER) | V5 "an" |
| `d8:arbzg_zeilen` | serveur |  | = an | ; srv 20261113433110:44 fn:d8_arbzg_zeilen | INV:HORS |
| `d8:buero_zeilen` | serveur |  | = an | ; srv 20261113433100:32 fn:d8_buero_zeilen | V5 "an" |
| `d8:ohne_zuweisungen` | serveur |  | = an | ; srv 20261113433070:42 fn:d8_ohne_zuweisungen | INV:HORS |
| `d8:zuweisungen_zu` | serveur |  | = an | ; srv 20261113433090:40 fn:d8_zuweisungen_zu | V5 "an" |
| `datei:eigene_mit_rolle` | serveur |  | = an | ; srv 20261113433720:45 fn:app_state_a20_an | V5 "an" |
| `datencenter:fakt_ohne_ids` | client | an |  | modules/datencenter/zurueckstellung.js:77 schalterAn(FAKT_OHNE_IDS_SCHALTER) | V5 "an" |
| `datencenter:nur_sichtbare_quellen` | client | an |  | modules/datencenter/hooks.js:144 schalterAn(DATENCENTER_SICHTBARE_QUELLEN) | V5 "an" |
| `datencenter:plan_erledigt_bleibt` | client | an |  | modules/datencenter/components/DatencenterSituationen.jsx:62 schalterAn(PLAN_ERLEDIGT_SCHALTER) | V5 "an" |
| `db:pflichten` | client+serveur | ein | = ein | modules/ln/rechnungLnPflicht.js:22 index[DB_PFLICHTEN] ; srv 20261112431100:44 fn:db_pflichten_an | V5 "ein" |
| `doku` | client+edge | nom de domaine d'une famille construite, pas une clé |  | lib/geldSicht.js:61 geldSichtAn() | INV:HORS |
| `doku:bautagebuch` | client+serveur | an | = an | modules/bautagebuch/components/BautagebuchBuero.jsx:17 schalterAn(BAUTAGEBUCH_SCHALTER) ; srv 20261113432760:9 | V1 "an" |
| `dokument:freigabe_je_fassung` | client | an (injecté) |  | lib/dokument/lnL2Schalter.js:41 lesen(DOK_FREIGABE_JE_FASSUNG_SCHALTER) | V5 "an" |
| `dokument:unterschrift_nach_freigabe` | client | an (injecté) |  | lib/dokument/lnL2Schalter.js:42 lesen(DOK_UNTERSCHRIFT_NACH_FREIGABE_SCHALTER) | V5 "an" |
| `dokumente` | client+serveur+edge | nom de domaine d'une famille construite, pas une clé |  | legacy/App.jsx:5268 onTutorial(view) ; srv 20260912210000:1549 fn:uebernahme_personalakte | INV:HORS |
| `dokumente:fristen_server` | serveur |  | = aus | ; srv 20261105040000:313 fn:dok_ablauf_ma_glocken | INV:À TRANCHER |
| `dokumente:koepfe` | client | aus |  | lib/dokument/listenLeser.js:43 index[KOEPFE_NOTAUS] | INV:HORS |
| `dokumente:korrektur_feld_recht` | client |  |  |  | V5 "an" |
| `dokumente:ma_beteiligt_schluessel` | serveur |  | = ein | ; srv 20261113432400:37 fn:dokumente_ma_beteiligt_schluessel_an | V1 "ein" |
| `dokumente:schon_unterwegs_streng` | client |  |  |  | V1 "an" |
| `dossiers` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | ; srv 20261026230500:81 fn:kvs_dossiers | INV:À TRANCHER |
| `durchfuehrung.abschluss_pruefung` | client | an |  | modules/durchfuehrung/components/PraesenzKontrolle.jsx:724 schalterAn(ABSCHLUSS_PRUEFUNG_SCHALTER) | V5 "an" |
| `durchfuehrung.befehl_ueberschreibungen` | client | an |  | lib/befehle.metier.js:375 schalterAn(BEFEHL_UEBERSCHREIBUNGEN_SCHALTER) | V5 "an" |
| `durchfuehrung.haken_mit_grund` | client | an |  | modules/durchfuehrung/components/DurchfuehrungBoard.jsx:670 schalterAn(HAKEN_MIT_GRUND_SCHALTER) | V5 "an" |
| `durchfuehrung.kontrolle_cadenas` | client | an |  | modules/durchfuehrung/repository.js:644 schalterAn(KONTROLLE_CADENAS_SCHALTER) | V5 "an" |
| `durchfuehrung.masse_gesehen` | client | an |  | modules/durchfuehrung/repository.js:666 schalterAn(MASSE_GESEHEN_SCHALTER) | V5 "an" |
| `durchfuehrung.wiederoeffnen_mit_grund` | client | an |  | modules/durchfuehrung/kontrolle.js:243 schalterAn(WIEDEROEFFNEN_SCHALTER) | V5 "an" |
| `durchfuehrung:krank_zurueck_melden` | client | an |  | modules/durchfuehrung/krankZurueck.js:16 schalterAn(KRANK_ZURUECK_SCHALTER) | V3 "an" |
| `ecrire:direkt_part` | client | ein |  | supabase.js:1204 index | INV:HORS |
| `eigen_eintrag` | client+serveur |  | = ein | ; srv 20261111102000:96 fn:app_state_eigen_eintrag_an | V3 "ein" |
| `eigen_zeile` | serveur |  | = ein | ; srv 20261110120000:84 fn:app_state_eigen_zeile_an | V3 "ein" |
| `entscheidungen:quelle_label` | client | an |  | modules/koordination/components/Entscheidungsfeld.jsx:720 schalterAn(QUELLE_LABEL_SCHALTER) | V5 "an" |
| `eventlog` | client | nom de domaine d'une famille construite, pas une clé |  | lib/verlauf.js:1019 verlaufListeKv(domaene) | INV:PAS UNE CLÉ ? |
| `fahrgemeinschaft:handfahrten_ma` | client | an (fgSchalter → schalterAn, repository.js:599, relu à la main) |  | legacy/App.jsx:20188 schalterAn() | V5 "an" |
| `fahrgemeinschaft:plaetze_deckel` | client | an (fgSchalter → schalterAn, repository.js:599, relu à la main) |  | modules/fahrgemeinschaft/repository.js:122 fgSchalter(FG_PLAETZE_DECKEL_SCHALTER) | V5 "an" |
| `fahrgemeinschaft_register_recht` | client | an |  | modules/fahrgemeinschaft/repository.js:108 schalterAn(FG_REGISTER_RECHT_SCHALTER) | V5 "an" |
| `flotte:fuelwk_treffpunkt` | client | an |  | lib/geld.js:626 fuelwkSchalterAn(FLOTTE_FUELWK_SCHALTER) | V5 "an" |
| `fuhrpark.fiche_fassung` | client | ein |  | modules/fuhrpark/repository.js:2084 index[FUHRPARK_FASSUNG] | V5 "ein" |
| `fuhrpark:bedarf_glocke` | client | an |  | modules/fuhrpark/planBedarf.js:196 schalterAn(BEDARF_GLOCKE_SCHALTER) | INV:HORS |
| `fuhrpark:bussgeld_abzug` | client | an |  | modules/fuhrpark/bussgeld.js:33 schalterAn(BUSSGELD_ABZUG_SCHALTER) | V6 "an" |
| `fuhrpark:fuehrerschein_nur_lesen` | client | an |  | modules/fuhrpark/components/FuhrparkBereich.jsx:951 schalterAn() | V5 "an" |
| `fuhrpark:fuehrerschein_tl_el` | serveur |  | = an | ; srv 20261113432600:113 fn:fuhrpark_fs_an | V1 "an" |
| `fuhrpark:fz02_fristen_glocken` | client | an |  | modules/fuhrpark/fz02Schalter.js:12 schalterAn(FZ02_SCHALTER) | V5 "an" |
| `fuhrpark:fz04_tuev_grenzen` | client | an |  | modules/fuhrpark/tuevNeu.js:12 schalterAn(FZ04_TUEV_GRENZEN_SCHALTER) | V5 "an" |
| `fuhrpark:gf11_reparatur_freigabe` | client | an |  | modules/fuhrpark/reparaturFreigabe.js:28 schalterAn(GF11_REPARATUR_FREIGABE_SCHALTER) | V5 "an" |
| `fuhrpark:schaden_jedes_fahrzeug` | client+serveur | an | is distinct from an | modules/fuhrpark/schadenMelden.js:45 schalterAn(SCHADEN_SCHALTER) ; srv 20261113432330:59 fn:fuhrpark_schaden_ | V5 "an" |
| `fuhrpark:schaden_nur_eigenes_fahrzeug` | serveur |  | is distinct from an | ; srv 20261113432330:182 fn:app_state_fuhrpark_schaden_garde | INV:À TRANCHER |
| `fuhrpark:team_sicht` | client+serveur | ein | = ein | lib/roles.js:570 rollenSchalterAn(FZ_TEAM_SICHT) ; srv 20261113432740:44 fn:team_fahrzeuge_lesen | V5 "ein" |
| `funktion.code_normalisieren` | serveur |  | = ein | ; srv 20261111429860:62 fn:funktion_code_normalisieren_ein | V2 "ein" |
| `geraet:berechtigungen` | client | an |  | modules/geraet/berechtigungen.js:22 index[GERAET_SCHALTER] | V5 "an" |
| `gf:cockpit_periode` | client | an |  | modules/koordination/gfPeriode.js:25 schalterAn(GF_COCKPIT_PERIODE_SCHALTER) | V2 "an" |
| `gf:kachel_nicht_gemessen` | client | an |  | modules/koordination/components/GfCockpit.jsx:1269 schalterAn(KACHEL_NICHT_GEMESSEN_SCHALTER) | V2 "an" |
| `gf:profil_v2` | client | an |  | lib/roles.js:670 index | V2 "an" |
| `glocke:erinnerung_homonym_refus` | client | an |  | modules/notifications/logic.js:804 schalterAn(ERINNERUNG_HOMONYM_SCHALTER) | V5 "an" |
| `glocke:stichtag_accuse_knopf` | client | an |  | modules/notifications/stichtag.js:45 schalterAn(STICHTAG_ACCUSE_SCHALTER) | V5 "an" |
| `heute:fg_abgefahren_weg` | client | an |  | modules/maHeute/fgAbgefahren.js:9 schalterAn(FG_ABGEFAHREN_SCHALTER) | V5 "an" |
| `josan.antrag_arten` | client | ein |  | modules/assistent/handeln.js:223 index[ANTRAG_ARTEN_SCHALTER] | V1 "ein" |
| `josan.dimensionen` | client |  |  |  | V5 "ein" |
| `josan.gedaechtnis` | client+serveur | ein | = ein | modules/smart/speicher.js:59 index[GEDAECHTNIS_SCHALTER] ; srv 20261112431320:39 fn:josan_gedaechtnis_an | V2 "ein" |
| `kaskade_journal` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | lib/kaskade-journal.js:505 kaskadeZeileAn() ; srv 20261031163320:29 hors-fn | INV:À TRANCHER |
| `ketten.ja_an_ersatz` | client | an |  | lib/ketten/repository.js:1248 schalterAn(JA_AN_ERSATZ_SCHALTER) | V5 "an" |
| `ketten.vorbereitet_nicht_laeuft` | client | an |  | lib/ketten/ketteKompass.js:166 schalterAn(VORBEREITET_NICHT_LAEUFT_SCHALTER) | V5 "an" |
| `komm:abwesenheit_maske` | client | an |  | modules/dispoteam/komm/kommRubriken.js:118 schalterAn(ABWESENHEIT_MASKE_SCHALTER) | V5 "an" |
| `komm:nur_eigene_nachrichten` | client | an |  | modules/mitteilungen/eigeneNachricht.js:18 schalterAn(NUR_EIGENE_NACHRICHTEN) | V1 "an" |
| `komm:tl_ohne_dispo_faden` | client | an |  | modules/chat/schalter.js:5 schalterAn(TL_OHNE_DISPO_FADEN) | V5 "an" |
| `konto.eine_fiche_ein_konto` | serveur+edge |  | = ein | ; srv 20261113433220:61 fn:g38_eine_fiche_ein_konto_ein | V5 "ein" |
| `koordination:befund_wiederkehr` | client | an |  | modules/koordination/logic.js:2390 schalterAn(BEFUND_WIEDERKEHR_SCHALTER) | V5 "an" |
| `koordination:bericht_kennzahlen` | client | an |  | modules/koordination/kachelKennzahlen.js:29 schalterAn(BERICHT_KENNZAHLEN_SCHALTER) | V5 "an" |
| `koordination:frist_pflicht_auftrag` | client | an |  | modules/koordination/logic.js:2364 schalterAn(FRIST_PFLICHT_SCHALTER) | V5 "an" |
| `koordination:loeschen_nur_poseur` | client | an |  | modules/koordination/hooks.js:105 schalterAn(LOESCHEN_NUR_POSEUR) | V5b.3 "an" |
| `kraftstoff:anforderung_schliessen` | client |  |  |  | INV:HORS |
| `kraftstoff:anfrage_korrektur` | client+serveur | ein | <> ein | modules/kraftstoff/anfrageKorrektur.js:39 index[KORREKTUR_SCHALTER] ; srv 20261113432670:105 fn:kraftstoff_sch | V5 "ein" |
| `kraftstoff:lohnabzug_recht_streng` | client | ein |  | modules/kraftstoff/repository.js:3694 index[LOHNABZUG_RECHT_SCHALTER] | V5 "ein" |
| `kraftstoff:ma_nachtraeglich` | client | ein |  | modules/kraftstoff/maNachtraeglich.js:44 index[NACHTRAEGLICH_SCHALTER] | V1 "ein" |
| `kraftstoff:offline_wartet_netz` | client | ein |  | modules/kraftstoff/offlineWartend.js:14 index[OFFLINE_SCHALTER] | V5 "ein" |
| `kraftstoff:pruefung_glocke_immer` | client | ein |  | modules/kraftstoff/repository.js:3691 index[PRUEF_GLOCKE_SCHALTER] | V5 "ein" |
| `kraftstoff:rueckzahlung_ausnahme` | client | ein |  | modules/kraftstoff/rueckzahlungAusnahme.js:62 index[AUSNAHME_SCHALTER] | V5 "ein" |
| `kraftstoff:rueckzahlung_nur_genehmigt` | client+serveur | an |  | modules/kraftstoff/repository.js:3748 index[RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER] ; srv 20261113433800:33 fn:kr | V5 "an" |
| `kraftstoff:wochen_archiv` | client+serveur | an | = an | modules/kraftstoff/wochenArchiv.js:29 index[WOCHEN_ARCHIV_SCHALTER] ; srv 20261112431150:89 fn:kraftstoff_woch | V1 "an" |
| `kv.spiegel_fehler_alarm` | serveur |  | <> ein | ; srv 20261113433230:105 fn:kv_spiegel_fehler_alarm | INV:À TRANCHER |
| `kvs:dokumente` | client+serveur | tables ou dual |  | lib/dokument/useEinDokument.js:44 modusFuer(D2_DOMAENE) ; srv 20261031021000:58 fn:ext28_dokumente_lesemodus | V1 "tables" |
| `kvs:lohnsaetze` | serveur |  | = dual | ; srv 20261103120200:74 hors-fn | INV:HORS |
| `leerstand:eine_regel` | client | an |  | modules/statistik/sammler.js:36 leerSchalterAn(LEERSTAND_EINE_REGEL_SCHALTER) | V5 "an" |
| `lesen:fehler_gnade` | client | an |  | lib/leseFehlerGnade.js:17 schalterAn(GNADE_SCHALTER) | V5 "an" |
| `lesen:team_buendel` | client |  |  |  | INV:HORS |
| `ln:annehmen_nach_zuordnung` | client | an (injecté) |  | lib/dokument/lnL2Schalter.js:40 lesen(LN_ANNEHMEN_NACH_ZUORDNUNG_SCHALTER) | V5 "an" |
| `ln:auf_kommando` | client |  |  |  | V1 "an" |
| `ln:digital_hinweis` | client | an (injecté) |  | lib/dokument/lnL1Schalter.js:29 lesen(LN_DIGITAL_HINWEIS_SCHALTER) | V5 "an" |
| `ln:dossier_monatssperre` | client | ein |  | modules/ln/dossierRepository.js:131 index[LN_DOSSIER_MONATSSPERRE_SCHALTER] | V5 "ein" |
| `ln:folge_ln` | client | an (injecté) |  | lib/dokument/lnL1Schalter.js:26 lesen(LN_FOLGE_LN_SCHALTER) | V5 "an" |
| `ln:foto_pdf` | client | an |  | lib/lnPapier.js:173 schalterAn(LN_FOTO_PDF_SCHALTER) | V5 "an" |
| `ln:kompass_nur_gelesen` | client | an |  | modules/ln/kompassWoche.js:33 schalterAn(LN_KOMPASS_NUR_GELESEN_SCHALTER) | V5 "an" |
| `ln:menage` | client |  |  |  | V1 "an" |
| `ln:papier_pruefen` | client | an (injecté) |  | lib/dokument/lnL2Schalter.js:39 lesen(LN_PAPIER_PRUEFEN_SCHALTER) | V5 "an" |
| `ln:postfach_tafel` | client | an (injecté) |  | lib/dokument/lnL2Schalter.js:38 lesen(LN_POSTFACH_TAFEL_SCHALTER) | V5 "an" |
| `ln:rechnung_rueckweg` | client | an |  | modules/ln/rechnungRepository.js:449 schalterAn(LN_RECHNUNG_RUECKWEG_SCHALTER) | V5 "an" |
| `ln:sakra_aendern` | serveur |  | <> an | ; srv 20261113433490:165 fn:app_state_ma_dokumente | V5 "an" |
| `ln:unterschrift_server` | serveur |  | = aus | ; srv 20261105040200:57 fn:ln_unterschrift_erinnern | INV:À TRANCHER |
| `ln:zeitraum_baustelle` | client | an |  | lib/lnZeitraumSchalter.js:24 schalterAn(SCHALTER_ZEITRAUM_BAUSTELLE) | V5 "an" |
| `ln_ma_digital` | serveur |  | is distinct from aus | ; srv 20261111306100:24 fn:ln_ma_digital_an | V5 "ein" |
| `lohn.abschluss_journal_nur_anfuegen` | serveur |  | = ein | ; srv 20261111429943:50 fn:abschluss_journal_nur_anfuegen_an | V3 "ein" |
| `lohn.aussendienst_monatssperre` | client | ein |  | modules/lohn/components/nachweis/AussendienstKnopf.jsx:28 index[AUSSENDIENST_MONATSSPERRE_SCHALTER] | V6 "ein" |
| `lohn:abrechnung_nur_lohn` | serveur |  | = an | ; srv 20261112431400:60 fn:lohn_abrechnung_nur_lohn_an | V3 "an" |
| `lohn:abzug_verfuegbar_altformat` | client | an |  | modules/lohn/abzugVerfuegbar.js:24 schalterAn(ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER) | V4 "an" |
| `lohn:algo_okt_1114` | client | an |  | lib/lohnSchalter1114.js:23 lohnEntscheidAn(algoOkt) | V3 "an" |
| `lohn:azk_lesefehler_sperre` | client |  |  |  | V6 "an" |
| `lohn:azk_vormonat_grund_folgemonat` | client | an |  | modules/lohn/azkVormonatGrund.js:54 schalterAn(AZK_VORMONAT_FOLGEMONAT_SCHALTER) | V6 "an" |
| `lohn:azk_vormonat_monat_zu` | client | an |  | modules/lohn/components/NachweisTab.jsx:138 ntSchalterAn(AZK_VORMONAT_MONAT_ZU_SCHALTER) | V4 "an" |
| `lohn:bestaetigt_ein_richter` | client | an |  | modules/lohn/bestaetigtRichter.js:33 schalterAn(BESTAETIGT_EIN_RICHTER_SCHALTER) | V3 "an" |
| `lohn:brutto_hinweis` | client | an |  | modules/lohn/bruttoHinweis.js:19 schalterAn(BRUTTO_HINWEIS_SCHALTER) | V3 "an" |
| `lohn:buero_einsatz_rueckfrage_1114` | client | an |  | lib/lohnSchalter1114.js:35 lohnEntscheidAn(bueroEinsatzRueckfrage) | V3 "an" |
| `lohn:buero_fixgehalt_unbezahlt` | client |  |  |  | V4 "an" |
| `lohn:buero_freigabe_tueren` | client |  |  |  | V6 "an" |
| `lohn:buero_kondition_datiert` | client | an |  | modules/lohn/bueroDatiert.js:17 bwSchalterAn(BUERO_KONDITION_DATIERT_SCHALTER) | V4 "an" |
| `lohn:buero_satz_ein_ort` | client | an |  | modules/lohn/bueroExportVermerk.js:28 schalterAn(BUERO_SATZ_EIN_ORT_SCHALTER) | V3 "an" |
| `lohn:buero_ueberlappung_server` | client+serveur | an | = an | lib/lohnSchalter1114.js:32 lohnEntscheidAn(bueroUeberlappung) ; srv 20261113432990:55 fn:app_state_buero_ueber | V3 "an" |
| `lohn:bulletin_bis_heute` | client | an |  | legacy/App.jsx:16143 stammSchalterAn() | V6 "an" |
| `lohn:einstellungen` | client | ein |  | lib/lohnEinstellungenWirkung.js:30 index[LOHN_EINSTELLUNGEN_WIRKUNG_SCHALTER] | V3 "ein" |
| `lohn:entscheide_1111_azk_konto` | client |  |  |  | V4 "an" |
| `lohn:entscheide_1111_beginn_ende` | client |  |  |  | V4 "an" |
| `lohn:entscheide_1111_lohngruppe_vertrag` | client |  |  |  | V4 "an" |
| `lohn:entscheide_1111_nz6h` | client |  |  |  | V4 "an" |
| `lohn:entscheide_1111_uhrzeit` | client |  |  |  | V4 "an" |
| `lohn:entscheide_1111_vma999_okt` | client |  |  |  | V4 "an" |
| `lohn:entscheide_1111_werkstudent_okt` | client |  |  |  | V4 "an" |
| `lohn:export_gesamt_csv` | client | an |  | modules/dateien/lohnexport.js:170 schalterAn(LOHNEXPORT_GESAMT_SCHALTER) | V3 "an" |
| `lohn:feiertag_stundengenau` | client | an |  | lib/lnOptimierung.js:323 fzSchalterAn(FEIERTAG_STUNDENGENAU_SCHALTER) | V3 "an" |
| `lohn:freigabe_sperre_lesefehler` | client | an (injecté) |  | modules/lohn/repository.js:499 schalterIst(FREIGABE_LESEFEHLER_SCHALTER) | V6 "an" |
| `lohn:glocken_nur_lohn` | client |  |  |  | V4 "an" |
| `lohn:grundlohn_je_satz` | client |  |  |  | V4 "an" |
| `lohn:lnw_bis_2400` | client | an (injecté) |  | lib/lnw.js:307 lohnSchalterAn(LNW_BIS_2400) | V4 "an" |
| `lohn:lnw_zuschlaege_wie_paie` | client | an (injecté) |  | lib/lnw.js:352 lohnSchalterAn(LNW_ZUSCHLAEGE_WIE_PAIE) | V4 "an" |
| `lohn:minijob_baustelle_mindest` | client | an |  | modules/lohn/minijobMindest.js:22 schalterAn(MINIJOB_BAUSTELLE_MINDEST_SCHALTER) | V3 "an" |
| `lohn:minuten_seit_basis_berlin` | client | an |  | lib/dates.js:671 datesSchalterAn(MINUTEN_BERLIN) | V4 "an" |
| `lohn:monat_geteilt` | client | an |  | modules/lohn/components/monatGeteilt.js:16 schalterAn(MONAT_GETEILT_SCHALTER) | V3 "an" |
| `lohn:nachweis_eigene_zeilen_1114` | client | an |  | lib/lohnSchalter1114.js:26 lohnEntscheidAn(nachweisEigeneZeilen) | V3 "an" |
| `lohn:nachweis_feiertag_unbezahlte_schicht` | client | an (injecté) |  | modules/lohn/nachweis.js:1225 nwSchalter(NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER) | V4 "an" |
| `lohn:nachweis_feiertag_vertrag_am` | client | an (injecté) |  | modules/lohn/nachweis.js:1219 nwSchalter(NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER) | V4 "an" |
| `lohn:nachweis_pause_gelebt` | client | an (injecté) |  | modules/lohn/nachweis.js:312 nwSchalter(NACHWEIS_PAUSE_GELEBT_SCHALTER) | V4 "an" |
| `lohn:nachweis_pdf_azk_folgemonat` | client | an |  | modules/lohn/nachweisVorlage.js:189 nvSchalterAn(NACHWEIS_PDF_AZK_FOLGEMONAT_SCHALTER) | V4 "an" |
| `lohn:nachweis_verlauf_feiertage_berechnet` | client | an (injecté) |  | modules/lohn/nachweis.js:1277 nwSchalter(NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER) | V4 "an" |
| `lohn:nachweis_zuschlag_vertrag_tag` | client | an (injecté) |  | modules/lohn/nachweis.js:274 nwSchalter(NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER) | V4 "an" |
| `lohn:netminutes_24h_null` | client | an (injecté) |  | lib/lohn.js:1078 lohnSchalterAn(NETMIN_24H_NULL) | V4 "an" |
| `lohn:pruef_vertrag_volumen` | client | an (injecté) |  | modules/lohn/pruefassistent.js:159 paSchalter(PRUEF_VERTRAG_VOLUMEN_SCHALTER) | V6 "an" |
| `lohn:pruefassistent_mineurs` | client |  |  |  | V4 "an" |
| `lohn:rentabilitaet_wie_paie` | client | an (injecté) |  | modules/statistik/logic.js:785 lohnSchalterAn(RENTABILITAET_WIE_PAIE) | V4 "an" |
| `lohn:segment_merken` | client | an |  | modules/lohn/lohnSegmentMerken.js:18 schalterAn(SEGMENT_MERKEN_SCHALTER) | V3 "an" |
| `lohn:sperre_failclosed` | client | an |  | lib/sperrLesung.js:26 schalterAn(SPERRE_FAILCLOSED_SCHALTER) | V3 "an" |
| `lohn:teamleiter_lesen` | client | an |  | lib/roles.js:570 index[TL_LOHN_LESEN] | mention:VAGUES |
| `lohn:uez_je_tag` | client |  |  |  | V4 "an" |
| `lohn:urlaub_kuerzung_ausblenden` | client | an |  | modules/lohn/abwesenheitHinweise.js:29 schalterAn(URLAUB_KUERZUNG_AUSBLENDEN_SCHALTER) | V3 "an" |
| `lohn:urlaub_kuerzung_entscheidung` | client | an |  | lib/rechteKatalog.js:298 schalterAn(URLAUB_KUERZUNG_SCHALTER) | mention:VAGUES |
| `lohn:urlaub_ohne_vertrag_unbezahlt` | client | an |  | lib/vertrag.js:316 uovSchalterAn(URLAUB_OHNE_VERTRAG_SCHALTER) | V3 "an" |
| `lohn:urlaubsentgelt_nur_bezahlt` | client | an |  | modules/lohn/urlaubsentgelt.js:35 schalterAn(URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER) | V4 "an" |
| `lohn:vertrag_verlauf_nachtrag` | client |  |  |  | V4 "an" |
| `lohn:vertragwechsel_rueckwirkend` | client | an (injecté) |  | lib/vertrag.js:112 vertragSchalterAn(VERTRAGWECHSEL_RUECKWIRKEND) | V4 "an" |
| `lohn:vma_regel_geschlossen` | client |  |  |  | V6 "an" |
| `lohn:wartezeit_krank_baustelle` | client |  |  |  | V4 "an" |
| `lohn:wochenstunden_vertrag_am` | client | an |  | modules/lohn/vertragsWochen.js:25 schalterAn(WOCHENSTUNDEN_VERTRAG_AM_SCHALTER) | V4 "an" |
| `lohn_grundlage_ausgleich` | client | ein |  | modules/lohn/grundlageAusgleich.js:34 index[GRUNDLAGE_AUSGLEICH_SCHALTER] | V3 "ein" |
| `lohn_nachweis_festsatz_zeile` | client | an |  | modules/lohn/nachweisFestsatz.js:30 schalterAn(NACHWEIS_FESTSATZ_SCHALTER) | INV:À TRANCHER (paie) |
| `lohnsaetze` | client+serveur+edge | nom de domaine d'une famille construite, pas une clé |  | data/quellenRegister.js:451 serverSpiegelAn(serverSpiegel) ; srv 20261031560100:96 fn:kvs_lohnsaetze | INV:HORS |
| `ma.psa_unterschrift_streng` | client | an |  | modules/ma/MeineUnterschriften.jsx:16 schalterAn(PSA_STRENG_SCHALTER) | V5 "an" |
| `ma:arbeitsunfall` | client+serveur | an | = an | modules/lohn/components/LohnBereich.jsx:2793 t01SchalterAn(ARBEITSUNFALL_SCHALTER) ; srv 20261113432240:106 fn | V1 "an" |
| `ma:heute_karte` | client |  |  |  | V5 "an" |
| `ma:homonym_kein_namensrueckfall` | client+serveur | an | <> an / = an | modules/bestaetigung/homonymSchluessel.js:25 schalterAn(A22_SCHALTER) ; srv 20261113433730:44 fn:app_state_a22 | INV:À TRANCHER |
| `ma:meine_dokumente` | serveur |  | = an | ; srv 20261113433050:57 fn:meine_dokumente | V5 "an" |
| `ma:meine_meldungen` | client | an |  | legacy/App.jsx:20188 schalterAn() | V5 "an" |
| `ma:nur_ansicht_ohne_tuer` | client | an |  | modules/audit/components/MaAbweichungMelden.jsx:177 schalterAn(NUR_ANSICHT_OHNE_TUER) | V5 "an" |
| `ma:schichten_nur_versendet` | serveur |  | = an | ; srv 20261113433655:50 fn:app_state_b6_woche_sichtbar | V5 "an" |
| `ma:schutz_kontoart` | client+serveur | an | = an | lib/rechteMaSpalte.js:18 schalterAn(MA_SCHUTZ_SCHALTER) ; srv 20261113433010:65 fn:app_state_ma_sitzung | V5b.10 "an" |
| `ma:startpunkt_meldung` | client |  |  |  | V5 "an" |
| `ma:wa_ohne_verbergen` | serveur |  | = an | ; srv 20261113433650:25 hors-fn | V5 "an" |
| `mae:client` | client+serveur | an |  | modules/bestaetigung/maeClient.js:12 schalterAn(MAE_CLIENT) ; srv 20261113432950:165 fn:mitarbeiter_umbenennen | V1 "an" |
| `material.ausgabe_lot` | client | ein |  | modules/material/baustellenQr.js:228 index[AUSGABE_LOT] | V5 "ein" |
| `material.fiche_fassung` | client | ein |  | modules/material/repository.js:3726 index[MATERIAL_FASSUNG] | V5 "ein" |
| `material.ma_verlust_melden` | client | ein |  | modules/material/verlustNachtraeglich.js:148 index[VERLUST_MA_SCHALTER] | V5 "ein" |
| `material:bestand_streng` | client | an |  | modules/material/bestandStreng.js:28 schalterAn(BESTAND_STRENG_SCHALTER) | V5b.5 "an" |
| `material:entwurf_veraltet_pruefen` | client | an |  | modules/material/entwurfVeraltet.js:16 schalterAn(ENTWURF_VERALTET_SCHALTER) | V5 "an" |
| `material:fehlschlag_wache_nur_schreiber` | client | an |  | modules/material/fehlschlagWache.js:20 schalterAn(FEHLSCHLAG_WACHE_SCHALTER) | V5 "an" |
| `material:miete_formular_zeigen` | client | an |  | modules/material/mieteFormularZeigen.js:18 schalterAn(MIETE_FORMULAR_ZEIGEN_SCHALTER) | V5 "an" |
| `material:miete_menge_spalte` | client | an |  | modules/material/mieteMengeSpalte.js:15 schalterAn(MIETE_MENGE_SPALTE_SCHALTER) | V5 "an" |
| `material:transfer_grau_mit_grund` | client | an |  | modules/material/transferGrau.js:18 schalterAn(TRANSFER_GRAU_SCHALTER) | V5 "an" |
| `material:uebergabe_nur_empfaenger` | client | an |  | modules/material/repository.js:1268 schalterAn(UEBERGABE_NUR_EMPFAENGER) | V5 "an" |
| `material_inventarfeld_recht` | client | an |  | modules/material/repository.js:3741 schalterAn(INVENTARFELD_RECHT_SCHALTER) | V5 "an" |
| `material_teilannahme_fehlt` | client | an |  | modules/material/repository.js:3749 schalterAn(TEILANNAHME_FEHLT_SCHALTER) | V5 "an" |
| `monatsabschluss` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | lib/umzug/d9.js:162 zeileSchreibenAn(domaene) ; srv 20261029190000:102 fn:kvs_monatsabschluss | INV:HORS |
| `nk:keine_doppel_massnahme` | client | an |  | lib/audit/nichtkonformitaeten.js:59 schalterAn(NK_KEINE_DOPPEL_SCHALTER) | V5 "an" |
| `nk:zweite_meldung` | serveur |  | = an | ; srv 20261113432270:80 fn:nk_zweite_meldung_an | V1 "an" |
| `notation:abzug_nach_grund` | client | an |  | modules/durchfuehrung/repository.js:44 schalterAn(ABZUG_NACH_GRUND_SCHALTER) | V5 "an" |
| `notation:bewertet_schliesst` | client | an |  | modules/notation/repository.js:1226 schalterAn(BEWERTET_SCHLIESST_SCHALTER) | V5 "an" |
| `notation:bitte_zur_karte` | client | an |  | modules/notation/repository.js:1217 schalterAn(BITTE_ZUR_KARTE_SCHALTER) | V5 "an" |
| `notation:dispo_ohne_stellungnahme` | serveur |  | = an | ; srv 20261113433620:113 fn:b15_notation_stellungnahme_folgen | V5 "an" |
| `notation:dispo_zusammenfassung` | serveur |  | = an | ; srv 20261113432970:135 fn:e7_notation_dispo_schalter_folgen | V5 "an" |
| `notation:hilfe_objektiv` | client | an |  | modules/notation/components/StellungnahmeBereich.jsx:901 schalterAn() | V5 "an" |
| `notation:note_korrigieren_server` | serveur |  | = an | ; srv 20261113432980:41 fn:app_state_notation_korrektur_recht | INV:HORS |
| `notation:objektiv_mit_punkten` | client | an |  | modules/notation/logic.js:597 schalterAn(OBJEKTIV_MIT_PUNKTEN_SCHALTER) | V5 "an" |
| `notation:relecture_attendue` | client | an |  | modules/notation/hooks.js:30 schalterAn(RELECTURE_SCHALTER) | V5 "an" |
| `notifications:postfach_ohne_ziel_kein_plan` | client | an |  | modules/notifications/logic.js:743 schalterAn(POSTFACH_OHNE_ZIEL_SCHALTER) | V5 "an" |
| `notifv2` | client+serveur+edge | nom de domaine d'une famille construite, pas une clé |  | modules/notifications/repository.js:2604 notifZeileAn() ; srv 20261031163340:34 hors-fn | INV:À TRANCHER |
| `notify:id_stabil` | edge |  |  |  | ABSENTE |
| `offline:ausstand_verfall` | client |  |  |  | INV:HORS |
| `offline_leiste:halt_online` | client | an |  | components/OfflineLeiste.jsx:46 schalterAn(HALT_ONLINE_SCHALTER) | INV:HORS |
| `perf:akte_nur_mit_recht` | client | an (injecté) |  | modules/verwaltung/akteNoetig.js:37 perfSchalterAn(PERF_AKTE_RECHT_SCHALTER) | V5 "an" |
| `perf:ma_heute_wartet` | client | an (injecté) |  | lib/maStartVorladen.js:51 perfSchalterAn(MA_HEUTE_SCHALTER) | V5 "an" |
| `perf:profil_merken_5min` | client | an (injecté) |  | lib/eigene-unterweisungen.js:82 perfSchalterAn(PERF_PROFIL_MERKEN_SCHALTER) | V5 "an" |
| `perf:start_nach_laden` | client | an (injecté) |  | lib/imLeerlauf.js:85 perfSchalterAn(PERF_START_SCHALTER) | V5 "an" |
| `plan.sperre_serveur` | client+serveur |  | = ein | ; srv 20261111429900:70 fn:plan_sperre_serveur_ein | V2 "ein" |
| `plan:kandidat_lohn_nur_recht` | client | an |  | legacy/App.jsx:10454 stammSchalterAn() | V5 "an" |
| `plan:sicht_pro_zelle` | serveur |  | = an | ; srv 20261113433810:46 fn:plan_sicht_pro_zelle_an | V5 "an" |
| `plan:storno_grund_pflicht` | client | an |  | legacy/App.jsx:9357 index | V1 "an" |
| `plan:treffpunkt_nur_uk_kraft` | client | an |  | lib/treffpunktRecht.js:22 schalterAn(TREFFPUNKT_SCHALTER) | V5 "an" |
| `plan:woche_jahr_garde` | client | ein |  | legacy/App.jsx:2601 index | INV:HORS |
| `plan_index` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | lib/umzug/d6Anmelden.js:80 zeileSchreibenAn(domaene) ; srv 20261031510000:124 fn:kvs_plan_index | INV:À TRANCHER |
| `plan_week` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | data/repositories/planung.js:1559 _d9SchreibZeile() ; srv 20261031540300:153 fn:plan_woche_schreiben_zeile | INV:À TRANCHER |
| `plansperre.je_funktion` | client+serveur | ein | = ein | modules/verwaltung/plansperreFunktion.js:56 index[PLANSPERRE_SCHALTER] ; srv 20261111429900:100 fn:plansperre_ | V2 "ein" |
| `planung:arbzg_ausnahme_gf` | client | an (injecté) |  | lib/arbzgSchreiben.js:141 schalter(ARBZG_AUSNAHME_GF) | INV:HORS |
| `planung:arbzg_nacht` | client | an |  | modules/assistent/arbzgZelle.js:68 schalterAn(ARBZG_NACHT) | INV:À TRANCHER |
| `planung:archivierte_woche_gesperrt` | serveur |  | = an | ; srv 20261113432890:35 hors-fn | INV:À TRANCHER |
| `planung:duplikat_neu_zuordnen` | client | an |  | legacy/App.jsx:8538 stammSchalterAn(DUPLIKAT_NEU_ZUORDNEN) | V1 "an" |
| `planung:edit_monat_zu` | client | an |  | legacy/App.jsx:7917 stammSchalterAn() | V5 "an" |
| `planung:globale_demo_kv` | client | an |  | data/repositories/planung.js:2056 g13SchalterAn(G13_DEMO_KV_SCHALTER) | V5 "an" |
| `planung:globale_demo_sperre` | client | an |  | modules/demo/global.js:1090 g13SchalterAn(G13_SPERRE_SCHALTER) | V5 "an" |
| `planung:kaskade_foto_h3` | client |  |  |  | INV:À TRANCHER |
| `planung:lokaler_flag_nur_ohne_team` | client | ein |  | data/repositories/planung.js:2009 index | V5 "ein" |
| `planung:nur_schreiben_plan` | serveur |  | = an | ; srv 20261113433610:58 fn:plan_nur_schreiben_plan_an | V5 "an" |
| `postfach:lohn` | client | an |  | modules/lohn/lohnPostfach.js:23 index[LOHN_POSTFACH_SCHALTER] | V5 "an" |
| `postfach:unterkunft` | client | an |  | modules/unterkunft/unterkunftPostfach.js:19 index[UK_POSTFACH_SCHALTER] | V5 "an" |
| `potenzial` | client | nom de domaine d'une famille construite, pas une clé |  | lib/geldSicht.js:49 geldSichtAn() | INV:À TRANCHER |
| `praesenz` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | data/repositories/planung.js:1682 zeileSchreibenAn() ; srv 20261026230200:100 fn:kvs_praesenz | INV:HORS |
| `projekte:ist_korrektur_perioden` | client | an |  | modules/projekte/logic.js:289 schalterAn(PN19_SCHALTER) | V1 "an" |
| `projekte:nachtrag_storno` | client | an |  | modules/projekte/nachtrag.js:151 karteSchalterAn(NACHTRAG_STORNO_SCHALTER) | V1 "an" |
| `projekte:nachtrag_tracker` | client | an |  | modules/projekte/components/EinsatzProjektChip.jsx:12 schalterAn(NACHTRAG_TRACKER_SCHALTER) | V1 "an" |
| `projekte:nachtrag_zahlung` | client | an |  | modules/projekte/components/ProjekteBereich.jsx:1130 schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) | V1 "an" |
| `push:abo_erinnerung` | serveur |  | = aus | ; srv 20261106150351:121 fn:push_abo_erinnern | INV:À TRANCHER |
| `qm:kontrolle_je_besuch` | client | an |  | modules/phasec/PhaseCSchirme.jsx:563 schalterAn(KONTROLLE_JE_BESUCH_SCHALTER) | V5 "an" |
| `qm:nk_bewertung_offen` | client | an |  | lib/audit/nichtkonformitaeten.js:59 schalterAn() | V5 "an" |
| `qm:nk_eigene_glocke` | client | an |  | lib/audit/nichtkonformitaeten.js:59 schalterAn(NK_EIGENE_GLOCKE_SCHALTER) | V5 "an" |
| `rechte.je_konto` | client+serveur | ein | = ein | lib/rechte.js:254 index[JE_KONTO_SCHALTER] ; srv 20261113432720:127 fn:rechte_je_konto_an | V5b.8 "ein" |
| `rechte:menue_erst_nach_tabelle` | client |  |  |  | V5b.9 "an" |
| `rechte:modul_kein_gemeinsam` | client | an |  | modules/rechte/ModuleJeProfil.jsx:53 schalterAn(MODUL_KEIN_GEMEINSAM_SCHALTER) | V5b.7 "an" |
| `rechte:verdienst_eigen_leer` | client | an |  | lib/rechteKatalog.js:292 schalterAn(VERDIENST_EIGEN_LEER_SCHALTER) | V5b.2 "an" |
| `rollen:loehne_nur_saetze_lesen` | client | ein |  | lib/roles.js:570 rollenSchalterAn(LOEHNE_NUR_SAETZE_LESEN) | mention:VAGUES |
| `schreib_zeile.eventlog` | client+serveur | ein | = ein | lib/verlauf.js:483 index ; srv 20261031161400:54 fn:eventlog_schreib_zeile_an | INV:HORS |
| `smart.auftragsbuch_server` | client+serveur | ein | = ein | modules/smart/speicher.js:33 index[AUFTRAGSBUCH_SCHALTER] ; srv 20261112420100:37 fn:smart_auftragsbuch_server | V2 "ein" |
| `smart.band_sieben` | client | ein |  | modules/smart/bandSieben.js:45 index[SMART_BAND_SIEBEN] | V5 "ein" |
| `smart.erfahrung_verbunden` | client | ein |  | modules/erfahrung/verbundenLehren.js:37 index[SMART_ERFAHRUNG_VERBUNDEN] | V5 "ein" |
| `smart.kein_modell` | client | « ein » COUPE l'IA (sens inversé) |  | modules/smart/kiSchalter.js:38 index[KEIN_MODELL] | mention:VAGUES |
| `smart.ki_knopf` | client+serveur | ein | <> ein | modules/smart/kiSchalter.js:32 index[KI_KNOPF] ; srv 20261113432960:71 fn:smart_ki_setzen | V5 "ein" |
| `smart.verbunden_alle` | client | ein |  | modules/smart/verbundenSchalter.js:20 index[SMART_VERBUNDEN_ALLE] | V5 "ein" |
| `smart:bilanz_luecke` | client |  |  |  | V5 "ein" |
| `smart:dossier_link_sicht` | client | ein |  | modules/smart/components/DossierSchirm.jsx:559 index[DOSSIER_LINK_SCHALTER] | mention:VAGUES |
| `smart:radar_oeffnen_recht` | client | ein |  | modules/smart/components/Lage.jsx:572 index[RADAR_OEFFNEN_SCHALTER] | mention:VAGUES |
| `stammdaten:start_suche` | client | an |  | modules/koordination/stammZiel.js:32 schalterAn(STAMM_START_SUCHE_SCHALTER) | V5 "an" |
| `start_wache_netz_tot` | client | an |  | components/StartWache.jsx:17 schalterAnGemerkt() | INV:HORS |
| `statistik.aktion_wartet_relesen` | client | an |  | modules/statistik/hooks.js:288 schalterAn(AKTION_WARTET_SCHALTER) | V5 "an" |
| `statistik.befund_nach_abschluss` | client | an |  | modules/statistik/befunde.js:84 schalterAn(BEFUND_NACH_ABSCHLUSS_SCHALTER) | V5 "an" |
| `statistik.entscheidung_frist_pflicht` | client | an |  | modules/statistik/wirtschaft.js:366 wirtSchalterAn(ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER) | V5 "an" |
| `statistik.ergebnis_gemerkt` | client | an |  | modules/statistik/useFirmenErgebnisse.js:65 schalterAn(ERGEBNIS_GEMERKT_SCHALTER) | V5 "an" |
| `statistik.korrektur_nur_geaendert` | client | an |  | modules/statistik/entscheidungen.js:449 schalterAn(KORREKTUR_NUR_GEAENDERT_SCHALTER) | V5 "an" |
| `statistik.lohn_unbekannt_export` | client | an |  | modules/statistik/logic.js:1799 statSchalterAn(LOHN_UNBEKANNT_EXPORT_SCHALTER) | V5 "an" |
| `statistik.perioden_berlin_tag` | client | an |  | modules/statistik/logic.js:113 statSchalterAn(PERIODEN_BERLIN_TAG_SCHALTER) | V5 "an" |
| `statistik:eingang_gedeckelt` | client | an |  | modules/statistik/wirtschaft.js:1418 eingSchalterAn(EINGANG_GEDECKELT_SCHALTER) | V5 "an" |
| `statistik:lohnkosten_server` | client+serveur | an | = an | modules/statistik/lohnkosten.js:381 schalterAn(LOHNKOSTEN_SERVER_SCHALTER) ; srv 20261113433299:48 fn:lohnkost | V5 "an" |
| `stunden_ohne_plan_write` | serveur |  | <> ein / = ein | ; srv 20261111111960:48 fn:app_state_dispo_schreib_urteil | V3 "ein" |
| `suche:antraege_recht` | client | an |  | lib/globalSuche.js:37 schalterAn(ANTRAEGE_RECHT_SCHALTER) | V5 "an" |
| `suche:rechnungen_nur_recht` | client | an |  | lib/globalSuche.js:384 schalterAn(RECHNUNGEN_NUR_RECHT_SCHALTER) | V5 "an" |
| `team:entwurf_je_person` | client | an |  | modules/maTeamB1/entwurfPerson.js:8 schalterAn(ENTWURF_PERSON_SCHALTER) | V5 "an" |
| `todo:fremde_abteilung_sperre` | client | an |  | modules/todo/aufgabe.js:622 schalterAn(FREMDE_ABTEILUNG_SCHALTER) | V5 "an" |
| `todo:frist_erinnerung` | client | an |  | modules/todo/erinnerungsWaechter.js:51 schalterAn(FRIST_ERINNERUNG_SCHALTER) | V5 "an" |
| `todo:team_person_allein` | client | an |  | modules/todo/logic.js:615 schalterAn(TEAM_PERSON_ALLEIN_SCHALTER) | V5 "an" |
| `tuer_nachtschicht_ende` | client | an |  | modules/einsatzsteuerung/logic.js:441 schalterAn(NACHTSCHICHT_ENDE_SCHALTER) | V5 "an" |
| `ui:barrierefrei` | client | an |  | modules/gemeinsam/barrierefrei.js:25 schalterAn(BARRIEREFREI_SCHALTER) | V1 "an" |
| `ui:bereich_pastille_ziel` | client | an |  | modules/gemeinsam/modulBereiche.js:85 schalterAn(BEREICH_ZIEL_SCHALTER) | V5 "an" |
| `ui:fehlerzustand` | client | an |  | modules/gemeinsam/FehlerZustand.jsx:24 schalterAn(FEHLERZUSTAND_SCHALTER) | V5 "an" |
| `ui:plan_leer_neu_laden` | client | an |  | components/planLeerTuer.js:29 schalterAn(PLAN_LEER_SCHALTER) | INV:HORS |
| `ui:responsive_gesamt` | client | an |  | styles/responsiveGesamtSchalter.js:30 schalterAn(R311_SCHALTER) | V5 "an" |
| `ui:toast_rueckgaengig` | client | an |  | modules/rueckgaengig/angebot.js:38 schalterAn(TOAST_RUECKGAENGIG_SCHALTER) | V5 "an" |
| `ui:zentrale_kopf` | client | an |  | modules/gemeinsam/zentraleKopf.js:21 schalterAn(ZENTRALE_KOPF_SCHALTER) | V1 "an" |
| `unterkunft:austritt_monat_zu` | client | an |  | modules/unterkunft/repository.js:69 schalterAn(AUSTRITT_MONAT_ZU_SCHALTER) | V5 "an" |
| `unterkunft:fristen_server` | serveur |  | = aus | ; srv 20261113432840:27 fn:uk_fristen_glocken | INV:À TRANCHER |
| `unterkunft:kaution_schluessel` | client | an |  | modules/unterkunft/kautionSchluessel.js:36 schalterAn(UK_KS_SCHALTER) | V5 "an" |
| `unterkunft:meldung_status` | client | an |  | modules/unterkunft/problemFall.js:10 schalterAn(UK_PROBLEM_SCHALTER) | V5 "an" |
| `unterkunft:miete_anteilig` | client | an |  | modules/unterkunft/logic.js:661 schalterAn(MIETE_ANTEILIG_SCHALTER) | INV:HORS |
| `unterkunft:problem_keine_dublette` | client | an |  | modules/unterkunft/repository.js:2562 schalterAn(PROBLEM_KEINE_DUBLETTE_SCHALTER) | INV:HORS |
| `unterkunft:schreibrechte` | client | an |  | modules/unterkunft/ukSchreibRechte.js:31 schalterAn(UK_SCHREIBRECHTE_SCHALTER) | V5b.6 "an" |
| `unterkunft:zahlung_monat_fallback` | client | an |  | modules/unterkunft/repository.js:120 schalterAn(ZAHLUNG_MONAT_FALLBACK_SCHALTER) | INV:HORS |
| `unterweisung:fristen_server` | serveur |  | = aus | ; srv 20261105040100:116 fn:uw_faellig_glocken | INV:À TRANCHER |
| `unterweisung:nur_eigene` | client | an |  | lib/unterweisungSchalter.js:6 schalterAn(UW_NUR_EIGENE_SCHALTER) | V5 "an" |
| `urlaub:jahreswechsel_18h` | client |  |  |  | V3 "an" |
| `urlaub:kontojahr_anzeige` | client |  |  |  | V3 "an" |
| `urlaub:op_id_einmal` | client |  |  |  | V3 "an" |
| `urlaub:uebertrag_verfall_waechter` | client |  |  |  | V3 "an" |
| `verlauf.ein_lesen` | client | an |  | lib/verlaufTabelle.js:343 schalterAn() | V5 "an" |
| `verlauf:antraege_wie_bildschirm` | serveur |  | = an | ; srv 20261112418650:68 fn:verlauf_antraege_an | V1 "an" |
| `verlauf:archiv_tabelle` | client+serveur | an | = an | lib/verlaufArchivTabelle.js:25 index[ARCHIV_TABELLE_SCHALTER] ; srv 20261112402120:111 fn:eventlog_kv_tage_aus | V5 "an" |
| `verlauf:austritt_satz_maske` | serveur |  | = an | ; srv 20261113432360:25 fn:verlauf_austritt_satz_maske_an | V3 "an" |
| `verlauf_nutzung` | client |  |  |  | mention:INVENTAIRE,contre |
| `verwaltung:ablauf_j7_hoch` | client | an |  | modules/verwaltung/ablaufPrioritaet.js:21 schalterAn(ABLAUF_J7_HOCH_SCHALTER) | V5 "an" |
| `verwaltung:av02_bestandsschutz_erneuerung` | client | ein |  | modules/verwaltung/bestandsschutzErneuerung.js:30 index[AV02_SCHALTER] | V5 "ein" |
| `verwaltung:av17_schulung_monat_zu` | client | ein |  | modules/verwaltung/schulungMonatZu.js:22 index[AV17_SCHALTER] | V5 "ein" |
| `verwaltung:kosten_archiviert` | client | an |  | modules/verwaltung/kostenArchiv.js:19 schalterAn(KOSTEN_ARCHIV_SCHALTER) | V5 "an" |
| `verwaltung:medizin_name_bewahren` | client | an |  | modules/verwaltung/medizinOriginal.js:22 schalterAn(MEDIZIN_NAME_BEWAHREN_SCHALTER) | V5 "an" |
| `verwaltung:papierkorb_spur` | client | an |  | modules/verwaltung/papierkorbSpur.js:19 schalterAn(PAPIERKORB_SPUR_SCHALTER) | V5 "an" |
| `verwaltung:pflicht_freigabe_glocke` | client | an |  | modules/verwaltung/freigabeMelden.js:21 schalterAn(PFLICHT_FREIGABE_GLOCKE_SCHALTER) | V5 "an" |
| `verwaltung:psa_zweite_lieferung` | client | an |  | modules/verwaltung/psaZweiteLieferung.js:20 schalterAn(PSA_ZWEITE_LIEFERUNG_SCHALTER) | V5 "an" |
| `verwaltung:urlaub_saisie_fest` | client | ein |  | modules/verwaltung/urlaubSaisieFest.js:31 index[URLAUB_SAISIE_FEST_SCHALTER] | V5 "ein" |
| `verwaltung_dokumente` | client+serveur | nom de domaine d'une famille construite, pas une clé |  | ; srv 20261111400100:331 fn:kvs_verwaltung | INV:À TRANCHER |
| `vorschuss` | client+serveur+edge | nom de domaine d'une famille construite, pas une clé |  | legacy/App.jsx:21527 setBereich() ; srv 20261111109100:138 fn:geld_sicht_abgleichen | INV:À TRANCHER |
| `waechter:glocke_nur_mit_recht` | serveur |  | = an | ; srv 20261113433298:61 fn:notifications_waechter_schutz | V5 "an" |
| `waechter:glocken_recht` | serveur |  | = an | ; srv 20261113433630:65 hors-fn | V5 "an" |
| `zeit:ist_hinweis_strikt` | client | an |  | modules/zeitbefund/maIstHinweis.js:29 schalterAn(IST_HINWEIS_STRIKT_SCHALTER) | V3 "an" |
| `zeit:ist_person_zuordnen` | client+serveur | an | <> an | modules/zeitbefund/istOhnePerson.js:40 index[ZUORDNEN_SCHALTER] ; srv 20261113433120:96 fn:ist_person_zuordnen | V3 "an" |
| `zeit:nachmeldung_reklamation` | client | an |  | modules/zeitMeldung/logic.js:32 schalterAn(ZEIT_MELDUNG_SCHALTER) | V3 "an" |
| `zeit:schicht_fahrt_nachtrag` | client | an |  | modules/zeitbefund/schichtFahrtNachtrag.js:9 schalterAn(SCHICHT_FAHRT_NACHTRAG_SCHALTER) | V3 "an" |
| `zeit:zf_mineurs` | client | an |  | lib/lohnSchalter1114.js:29 lohnEntscheidAn(zfMineurs) | mention:VAGUES |
| `zeitbefund:abrechnung_ohne_sid` | client | an |  | modules/zeitbefund/adapter.js:604 zbSchalterAn(ABRECHNUNG_OHNE_SID_SCHALTER) | V4 "an" |
| `zeitbefund:ist_folgt_person` | client | an |  | modules/zeitbefund/adapter.js:586 zbSchalterAn(IST_FOLGT_PERSON_SCHALTER) | V4 "an" |
| `zeiten:ist_offen_bis_antwort` | client | an |  | modules/maDesign2/plan/istOffen.js:8 schalterAn(IST_OFFEN_SCHALTER) | V5 "an" |
