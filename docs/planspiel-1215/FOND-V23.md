# FOND-V23 — où est la vérité dans l'app, et quels chiffres attendre

Pour : les agents qui réécrivent les « lecteurs de données » de la maquette Planspiel contre la vraie app.
Branche : `reprise/planspiel-maquette-1215`. Date : 15.12.2026.

Règle de lecture : pour chaque famille, on donne (1) le fichier de l'app, la fonction et la clé (Schalter),
(2) les chiffres attendus, recalculés ici avec de petits scripts node sur les fichiers du dépôt,
(3) le banc de la maquette qui les contrôle. Un chiffre qui ne colle pas avec la consigne est marqué **ÉCART**.

Les profils sont toujours des clés de rôle (`chefin`, `einsatzleiter`, …). Libellés visibles (app, `src/lib/roles.js#DROLE_LABEL`) :
`master` Administrator · `chefin` Geschäftsführung · `teamleiter` Teamleiter · `einsatzleiter` Einsatzleitung · `statistiker` Statistiker ·
`kraftstoff` Kraftstoff · `fuhrpark` Fuhrpark · `verwaltung` Verwaltung · `lohn` Lohnbuchhaltung · `material` Materialwirtschaft ·
`lnb` LN-Management · `projektmanager` Projektmanager · `unterkunft` Unterkunft · `fahrgemeinschaft` Fahrgemeinschaft · `qm` Qualitätsmanagement.

## 0. Base prod 6346443653

Le commit `6346443653` (« Bancs du train … », 15.12.2026 19:36) est présent dans le dépôt local.
Tous les fichiers cités ci-dessous existent à ce commit (`git cat-file -e 6346443653:<chemin>` : OK), **sauf deux** :

- `src/modules/planspiel1215/werte.js` et `src/modules/planspiel1215/PlanspielTor.jsx` : ils n'existent ni à `6346443653` ni dans l'arbre de travail.
  Ils sont seulement dans `docs/planspiel-1215/prod-patches/0003-…patch` (et 0001). Ce sont les lecteurs à poser dans l'app.

Les fichiers de données clés sont identiques octet pour octet entre l'arbre de travail et `6346443653` :
`profilVerteilungV2.json`, la copie prod `ablaeufe-prod-20261207-nach-v1.json`, `anker.js`, `entscheidungen.js`, `roles.js`,
`drahtVorschlaege.js`, `draht-entscheidungen-20261128.json`, `KATALOG-1213.json`, `netzKern.gen.json`, `meinZwillingProfil.js`,
`stundenKetteLaden.js`, `etape7/stand.js`, `selbst/selbst.js`, `zeitbefundLnRegel1214.js`, `tagesbericht/repository.js`.

## Résumé des écarts trouvés

| # | Consigne | Trouvé | Où |
|---|---|---|---|
| E1 | 252 étapes, source `profilVerteilungV2.json` | Le fichier V2 seul donne **251** étapes (242 avec profil + 9 `nicht_anwendbar`). **252** = la copie prod du 07.12 au soir : la 252e est `neueinstellung#6` « Konto in der App einrichten » → `master`, absente de V2. | §1 |
| E2 | « les 9 étapes Lohn » | 9 étapes sans profil, mais **7** pour motif `lohn` et **2** pour `vier_augen` (`sicherungsplan#1`, `#2`). | §1 |
| E3 | Signaux protégés → profils de l'écran cible | `signale-app.json` donne aussi `teamleiter` pour `lohn_ist_abweichung` et `monat_nicht_abschliessbar` (cible `lohnmonat`). Le code (`roles.js#DISPO_ALLOW`) n'ouvre **pas** `lohnmonat` au Teamleiter : 4 profils, pas 5. Le commentaire de `entscheidungen.js` (vers la ligne 500) le dit aussi. Teamleiter : **4** signaux selon le code, 6 selon le JSON. | §3 |
| E4 | (banc moteur) | `TZ=UTC node scripts/planspiel-1215/motor-pruefen.mjs` finit en **« ÉCHEC : 1 écart »** : « clé AN : 53 Abläufe = listen.json ». Le paquet lit `katalogModelle-1204.gen.json` (251 étapes, 13 Abläufe avec une autre `funktion_id`) ; `listen.json` lit maintenant la copie prod (252 étapes, champs en plus). Le banc compare deux sources différentes. | §1 |
| E5 | — | La maquette met les 9 étapes sans profil chez un profil calculé par `katalogModelle-1204.gen.json#funktionen` (`abteilung`) : c'est la **source interdite**. | §1 |
| E6 | — | `werte.js#werteAus` (patch 0003) accepte `glied:6` et pose `soll.glied.6`. Le Soll de la paie ne doit jamais s'afficher : le lecteur doit l'écarter. | §6, §8 |

Tous les autres chiffres demandés tiennent : 53 Abläufe, Kraftstoff 13 étapes / 10 Abläufe, 46 signaux, 160 Drähte décidés et 23 ouverts, 52 règles.

---

## 1. Abläufe et étapes par profil

**Source de vérité (prod).**
- Répartition par étape : `src/modules/tagesbericht/profilVerteilungV2.json` (version `v2-1207`), recopiée au serveur par
  `supabase/migrations/20261207120700_netz_profil_verteilung.sql`. Clé `netz:profil_verteilung_1207` (+ `tagesbericht:netz`).
  Lecture : `src/modules/tagesbericht/profilVerteilung.js#profilVerteilungRepository.lesen()` → RPC `netz_profil_verteilung_lesen`.
- Réception par profil : `src/modules/tagesbericht/profilEmpfang.js`, clé `netz:profil_empfang_1206` (serveur `20261206120500`).
  Une étape avec `profil` devient une tâche du PROFIL (tous les comptes actifs du profil ; sans membre actif → `chefin`).
  Parties parallèles : clé `netz:profil_teile_1206` (serveur `20261207070500`), 2 à 4 parties.
- L'état réel des 53 modèles en prod (après la Verteilung T16 et la v2) : copie
  `src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json`. C'est elle qui donne 252.
- Une v3 existe (`profilVerteilungV3.json`, delta de 20 étapes sur 17 Abläufe, migration `20261208000700`). Si elle est appliquée
  en prod : **nicht gelesen** ici. Le lecteur doit lire le serveur (`netz_profil_verteilung_lesen`, champ `versionen`), pas un fichier.
- **Source interdite** : `src/lib/zwilling/katalogModelle-1204.gen.json#funktionen`. Cet instantané du 04.12 a 251 étapes et
  13 Abläufe ont d'autres `funktion_id` qu'en prod (ex. `fahrzeug#2` : `verwaltung` dans 1204, `lager_fuhrpark` en prod).

**Les 9 étapes sans profil** (liste `nicht_anwendbar` de V2). En prod elles n'ont que leur `funktion_id`. Elles vont au
**porteur de la fonction ce jour-là** (une personne, pas un profil) : `src/modules/tagesbericht/ablauf.js#empfaengerAus`,
réponse du serveur `tagesbericht_ablauf_empfaenger` (règle `tagesbericht_traeger_am`, 0 ou 1 porteur).

| Étape | Fonction (prod) | Motif | Ce que la maquette montre aujourd'hui (source interdite) |
|---|---|---|---|
| abwesenheit_ersatz#1 | verwaltung | lohn | verwaltung |
| austritt#1 | personal_lohn | lohn | lohn |
| austritt#7 | verwaltung | lohn | verwaltung |
| monatsabschluss_lohn#1 | einsatzleitung | lohn | einsatzleiter |
| neueinstellung#2 | verwaltung | lohn | verwaltung |
| projekt_controlling#2 | einsatzleitung | lohn | einsatzleiter |
| sicherungsplan#1 | sicherung | vier_augen | einsatzleiter |
| sicherungsplan#2 | einsatzleitung | vier_augen | einsatzleiter |
| tank_beleg_fehlt#3 | tank_ln | lohn | lnb |

À l'écran, ces 9 étapes doivent dire « Träger der Funktion … » (ou « nicht gelesen »), jamais un profil déduit.

**Chiffres attendus** (recalculés sur la copie prod ; une étape à parties compte une fois par profil distinct) :
53 Abläufe · 252 étapes · 243 avec profil ou parties · 9 sans profil · 29 étapes à parties.

| Profil | Libellé | Abläufe | Étapes | dont parties |
|---|---|---|---|---|
| einsatzleiter | Einsatzleitung | 32 | 43 | 15 |
| verwaltung | Verwaltung | 25 | 36 | 3 |
| fuhrpark | Fuhrpark | 16 | 26 | 7 |
| projektmanager | Projektmanager | 12 | 25 | 6 |
| master | Administrator | 22 | 24 | 1 |
| lnb | LN-Management | 10 | 23 | 10 |
| qm | Qualitätsmanagement | 12 | 22 | 2 |
| unterkunft | Unterkunft | 10 | 18 | 2 |
| material | Materialwirtschaft | 8 | 17 | 2 |
| lohn | Lohnbuchhaltung | 13 | 15 | 0 |
| kraftstoff | Kraftstoff | 10 | 13 | 3 |
| fahrgemeinschaft | Fahrgemeinschaft | 4 | 4 | 4 |
| statistiker | Statistiker | 3 | 4 | 1 |
| teamleiter | Teamleiter | 3 | 4 | 4 |
| chefin | Geschäftsführung | 0 | 0 | 0 (GF n'exécute aucune partie) |

Somme des cases profil × étape : 274 (une étape à parties compte plusieurs fois).
Avec le fichier V2 seul, la seule différence est `master` : 21 Abläufe, 23 étapes (sans `neueinstellung#6`).
Kraftstoff : **13 étapes sur 10 Abläufe** — conforme. (`tank_beleg_fehlt#3`, fonction `tank_ln`, n'est pas comptée : elle va au porteur.)

**Contrôle dans la maquette.**
- `scripts/planspiel-1215/extraire.mjs` → `docs/planspiel-1215/listen.json` (`zaehler.ablaeufe` 53, `ablaeufe[].schritte` avec `p`, `ps`, `teile`, `quelle`, `offen`).
- `scripts/planspiel-1215/stadt-pruefen.cjs` → `stadt/PRUEFUNG.md` (compte « 53 Abläufe »).
- `scripts/planspiel-1215/motor-pruefen.mjs` : « clé AN : 53 Abläufe = listen.json » — **en échec aujourd'hui** (E4).
- `scripts/planspiel-1215/plan-pruefen.cjs` → `plan/PRUEFUNG.md` : 53 histoires `abl` jouées ; Lohn jamais joué.
- Banc de l'app qui fige V2 contre la migration : `src/modules/tagesbericht/__tests__/netz-profil-verteilung-1207-pglite.test.js`.

## 2. « Du bist dran »

**Source de vérité (prod).**
- `src/modules/zwillingRegler/q2/meinZwillingProfil.js#meinZwillingProfilLesen(repo)` : lit la file servie par profil,
  RPC `zwilling_mein_zwilling_profil_lesen` (migration `20261213731000_q2_mein_zwilling_profil.sql`), après le miroir
  `zwilling_mein_zwilling_spiegeln`. Clés : `zwilling:q2_konzept_1213` ET `zwilling:ein_zustand_1213`
  (`src/modules/zwillingRegler/q2/useSchlange.js#schlangeSchirmeAn`). Refus `55000`, `42883`, `PGRST202` → retombe sur la lecture d'hier.
- Lecture d'hier : `src/modules/tagesbericht/repository.js#tagesberichtRepository.meinZwillingLesen()` → RPC
  `tagesbericht_mein_zwilling_lesen`, clé `zwilling:mein_zwilling_1205`. Démo : non lue.
- Choix entre les deux : `src/modules/tagesbericht/components/MeinZwilling.jsx` (ligne 74).
- Le lecteur de la maquette (patch 0003, `PlanspielTor.jsx#meineSchritteLesen`) prend `r.schritte` et garde
  `{ name, nr, anzahl, titel, frist }`. Si `schritte_gelesen === false`, erreur ou réponse illisible : `null` = « Nicht gelesen. »
  Jamais une liste inventée.
- Côté Mitarbeiter-App : « Dein Stand » sur Heute, `src/modules/zwillingRegler/raccord7/MaZwilling.jsx` (clé `ma:zwilling_einfach_1213`).

**Chiffres attendus.** Aucun chiffre fixe : c'est la liste de la personne connectée, filtrée au serveur.
La forme est fixe : chaque étape a `name` (nom de l'Ablauf), `nr`, `anzahl`, `titel`, `frist` (AAAA-MM-JJ ou rien).
Les étapes Lohn et Geld ne s'affichent pas dans « Meine Schritte ». Référence chiffrée voisine (Fokus, monde d'exercice) :
`Z-MZ-01` du `zahlen-register.json` : « 4 offen · 1 überfällig · 1 heute · 2 diese Woche » (`meinZwillingFokus.js#fokusEintraege`).

**Contrôle dans la maquette.** `docs/planspiel-1215/plan/p4-blatt.js#dran` (section « Deine offenen Schritte · aus der App »,
puis « Du bist dran ») ; les trains d'exercice viennent de `plan/p5-spiel.js#anstehend` (dossiers erfunden).
Bancs de l'app (dans le patch 0003) : `src/modules/planspiel1215/__tests__/planspiel-1215.test.jsx` et `planspiel-1215-browser.test.js`.

## 3. Signaux

**Source de vérité (prod).**
- Les 46 règles : `src/lib/entscheidungen.js` (`ENTSCHEIDUNG_REGELN` etc.), chacune ancrée à une ligne du catalogue par
  `src/modules/zwillingRegler/anker.js#REGEL_ANKER` (46 clés).
- Destinataires : `src/lib/entscheidungen.js#entscheidungenNachKatalog` (appelée par `entscheidungenFuer`) :
  règle → `REGEL_ANKER` → ligne du catalogue → profils (`src/modules/zwillingRegler/stand.js#katalogProfileFuerRegel`,
  qui lit la Verteilung vivante `zwilling_katalog_verteilung` ; la proposition est `docs/ZWILLING-1213/KATALOG-1213.json`, champ `v`).
  Clés : `zwilling:katalog_verteilung_1213`, et `zwilling:alt_rueckbau_1213` (Etappe 8 : le catalogue seul décide).
- Les 4 signaux protégés (`ZWILLING_GESCHUETZT`, `entscheidungen.js:1414`) : `abwesenheit_offen`, `lohn_ist_abweichung`,
  `lohn_abrechnung_ungesehen`, `monat_nicht_abschliessbar`. Le catalogue ne les ouvre jamais : ils vont aux profils dont le menu
  ouvre l'écran cible (`zielFuer` + `roles.js#DISPO_ALLOW`, ou la table vivante `role_permissions`), et pour
  `lohn_abrechnung_ungesehen` seulement à `nurFuer` = chefin, teamleiter, master (droit `sonder.korrektur_gesehen`).
- Serveur : `zwilling_fakten_lesen` (migration `20261213121300_zwilling_nur_hauptprofil.sql`).
- `docs/planspiel-1215/stadt/signale-app.json` n'est produit par **aucun script** : c'est un relevé écrit à la main d'après le code
  (prod `68cdb3a561`, commit `cbbf6162f1`). Le vrai lecteur doit appeler le code de l'app, pas ce JSON.

**Chiffres attendus** (recalculés depuis `signale-app.json`, puis contrôlés contre le code) :
46 signaux · 42 « le catalogue nomme le destinataire » · 4 protégés · aucun signal sans destinataire.
Les 42 lignes catalogue : **42/42 identiques** à `REGEL_ANKER` → `KATALOG-1213.json#v`.

| Profil | Libellé | Par le catalogue | Protégés | Total (JSON) | Total selon le code |
|---|---|---|---|---|---|
| einsatzleiter | Einsatzleitung | 15 | 1 | 16 | 16 |
| master | Administrator | 7 | 4 | 11 | 11 |
| qm | Qualitätsmanagement | 6 | 3 | 9 | 9 |
| lnb | LN-Management | 9 | 0 | 9 | 9 |
| lohn | Lohnbuchhaltung | 6 | 3 | 9 | 9 |
| chefin | Geschäftsführung | 3 | 4 | 7 | 7 |
| teamleiter | Teamleiter | 2 | 4 | 6 | **4** (E3) |
| material | Materialwirtschaft | 5 | 0 | 5 | 5 |
| verwaltung | Verwaltung | 3 | 1 | 4 | 4 |
| fuhrpark | Fuhrpark | 3 | 0 | 3 | 3 |
| kraftstoff | Kraftstoff | 2 | 0 | 2 | 2 |
| unterkunft | Unterkunft | 1 | 1 | 2 | 2 |
| fahrgemeinschaft | Fahrgemeinschaft | 1 | 1 | 2 | 2 |
| projektmanager | Projektmanager | 1 | 0 | 1 | 1 |
| statistiker | Statistiker | 0 | 0 | 0 | 0 |

Protégés, selon le code : `abwesenheit_offen` (cible `abwesenheiten`) → master, chefin, teamleiter, einsatzleiter, unterkunft,
fahrgemeinschaft, verwaltung, lohn, qm (9, = JSON) · `lohn_abrechnung_ungesehen` (cible `durchfuehrung`, `nurFuer`) → master, chefin,
teamleiter (3, = JSON) · `lohn_ist_abweichung` et `monat_nicht_abschliessbar` (cible `lohnmonat`) → master, chefin, lohn, qm
(4 ; le JSON en donne 5 avec teamleiter : **E3**, sauf si la table vivante `role_permissions` l'ouvre — non lue ici).

Registre du Netz (autre lecture, `src/lib/zwilling/netzKern.gen.json#register`) : 46 = 33 zugeordnet · 5 ohne_aufgabe ·
4 ohne_funktion · 4 paie. Ce registre dit la fonction du Tagesbericht ; il ne dit plus le destinataire.

**Contrôle dans la maquette.** `plan-bauen.mjs` met `signale-app.json` dans `window.PL_GEN.signale` ; `stadt/schicht-netz.js`
(fiche `sig.*`, vers la ligne 1112) l'affiche. Bancs : `stadt-pruefen.cjs` (« Signale sig.* 46 »), `motor-pruefen.mjs`
(« 46 signaux = listen.json » : ok), `plan-pruefen.cjs` (46 histoires `sig`).

## 4. Événements (Ereignisse)

**Source de vérité (prod).**
- Destinataires : `public.zwilling_ereignis_profile(p_art)` (migration `20261213170000_zwilling_concept_reste.sql:84-116`).
  Etappe 8 (`zwilling:alt_rueckbau_1213` an, et `zwilling_ueberall_an()`) : la ligne du catalogue seule
  (`anker.js#EREIGNIS_ANKER` → `zwilling_katalog.profile`, filtrée aux profils du bureau). Sans ligne : la liste fixe d'hier.
- Ce qui est démarré : `public.n3_ereignis_start_ziel(p_art)` (migration `20261213661000_n3_ereignis_start.sql:79-90`),
  clé `n3:q2_reste_1213`. Les événements naissent dans `src/modules/zwillingZustand/n3Emittenten1213.js`
  (`projektEreignis`, `baustelleEreignis`, `ficheEreignis`, `nachweisEreignisse`).
- Krankmeldung → « Ausfall » : `supabase/migrations/20261213731400_n3_krank_ausfall.sql` (le mot « krank » n'est écrit nulle part,
  ni motif, ni nom) et `20261213110500_zwilling_ausfall.sql`. La porte refuse `krankmeldung` et `arbeitsunfall` (42501).

**Chiffres attendus** (lignes du catalogue vérifiées dans `KATALOG-1213.json`) :

| Événement (maquette) | Art serveur | Destinataires | D'où | Démarre |
|---|---|---|---|---|
| Ausfall (aus Krankmeldung) | ausfall | chefin, einsatzleiter | liste fixe (absence : jamais le catalogue) | `abwesenheit_ersatz` (étape 1) |
| Planänderung | planaenderung | unterkunft, material, fahrgemeinschaft, fuhrpark, projektmanager | liste fixe, aucune ligne | **rien** |
| Neuer Auftrag | neuer_auftrag | statistiker, fuhrpark, projektmanager | ligne `570320b9c1` | `neue_baustelle` |
| Baustellenende | baustellenende | einsatzleiter, fuhrpark | ligne `2e2d73e535` | `baustellenende` |
| Neue Person | aufnahme | lohn, material | ligne `b04164a44b` | `neueinstellung` |
| Nachweis läuft ab | nachweis_ablauf | verwaltung | ligne `8665c2bfd6` | `nachweis_ablauf` |
| LN abgelehnt | ln_abgelehnt | lnb | ligne `7ed277c4b4` | **rien** : il *meldet* l'étape 4 de `ln_anforderung` |
| Arbeitsunfall | — (refusé) | chefin, fuhrpark, verwaltung, einsatzleiter, qm | Glocke (`src/modules/arbeitsunfall/logic.js:61-88`), alarme GF | aucun par la porte ; le Draht S07 propose `arbeitsunfall` |

Un même événement ne lance jamais deux fois la même chaîne (table `n3_ereignis_start`). Étape de paie : niveau 0, jamais automatique.
Note : dans la maquette, `EV_ABL.unfall = ["arbeitsunfall"]` (`stadt/schicht-netz.js:52`) vient du Draht S07, pas de la porte.

**Contrôle dans la maquette.** `scripts/planspiel-1215/stadt-daten.mjs` écrit `stadt.json#konzept.ereignisse` (8 lignes, avec `quelle`) ;
`stadt/schicht-netz.js` `EV_ABL` et `evZiele`. Banc : `plan-pruefen.cjs` (8 histoires `ev`, une Krankmeldung de 18 pas).
Bancs de l'app : `src/__tests__/n3-q2-1213/7-ereignis-start-pglite.test.js`, `7-ereignis-start-file.test.js`.

## 5. Escalade, Drähte, 52 règles, démarreurs Lohn

### 5.1 Escalade
- Source : `src/modules/tagesbericht/eskalationKette.js` (chaîne par étape, 1 à 4 paliers, 1–60 Werktage, croissants),
  défauts `src/lib/zwilling/reglerSimulation.js#STANDARD.paliers` = **Erinnerung 1 · Vertretung 2 · Leitung 3 · Geschäftsführung 5** Werktage.
  Serveur : moteur `20261204100050` (phase ⓕ), lecture `netz_eskalation_lesen`. Clé `zwilling:eskalation_1204`.
- Règles : l'escalade ne fait que sonner (geste « erinnern ») ; elle ne déplace aucun porteur et n'exécute rien.
  Étape protégée (Lohn, Geld, Kunde, non « frei ») : seulement Erinnerung et Leitung (`KETTE_SCHUTZ_ERLAUBT`), sinon refus 22023.
  Changer une chaîne : Geschäftsführung seule (« Nur die Geschäftsführung ändert Eskalationsketten. »).
- Maquette : `stadt/schicht-netz.js` `ESK` (J+1, J+2, J+3, J+5), scénario `netz.eskalation`.

### 5.2 Drähte
- Sources : `src/lib/zwilling/drahtVorschlaege.js` (`DRAHT_VORSCHLAEGE` 162, + QE 5, + T45 3, + liens posés par la fonction edge
  `netz-vorschlaege` sous leurs clés) ; décisions de la propriétaire : `src/lib/zwilling/draht-entscheidungen-20261128.json`
  (table `tagesbericht_draht_entscheidungen`) ; niveau effectif : `src/lib/zwilling/verdrahtungKern.js#stufeVon`.
- Chiffres (recalculés avec le vrai moteur `stadt/motor-echt.gen.js`, `ZS_ECHT.netz.draehte()`) :
  toutes clés AUS **162** ; toutes clés AN **183** = 134 startet · 41 meldet · 8 beendet.
  Décidés **160** = 149 « ja / Stufe 1 » + 11 « ja / Stufe 0 » (Lohn) — conforme.
  Ouverts **23** — conforme : S96, S97, S98, S99, F22, F23, F24, S100–S112, R39, R40, R41.
  Les 11 au niveau 0 : S05, S06, S08, S09, S47, F01, F02, F19, R37, R38, B05.
- Plafonds (`SCHUTZ`) : paie 0 · person 2 · geld 1 · kunde 1 · unumkehrbar 1 ; `STUFE_FREIGEGEBEN` = 1 (tout lien réglé à 2 ou 3 retombe à 1).
- Maquette : 182 histoires `dr` jouées (plan/PRUEFUNG.md) pour 183 Drähte ; aucun lien « paie » joué.

### 5.3 Les 52 règles du Kompass
- Source : `src/lib/entscheidungen.js`. Compte vérifié : `ENTSCHEIDUNG_REGELN` 33 + `SCHALTER_REGELN` 2 + `C2_REGELN` 11 +
  `N3_REGELN` 4 + `Q2_REGELN` 1 + `ZB_LN_REGELN` 1 (`src/modules/ln/zeitbefundLnRegel1214.js`, clé `concept:zeitbefund_ln_1214`) = **52**.
  Les 19 règles hors liste ne comptent que si leur clé est « an » (`entscheidungen.js:1653`). « 52 an en prod » vient de la carte
  prod lue le 15.12 ; non relu ici.
- Plus 2 signaux calculés par le serveur. Le Kompass écrit au plus une fois par minute (`zwilling_fakten_melden`).
- Maquette : `stadt/schicht-kern.js:259` (fiche « Kompass »).

### 5.4 Démarreurs Lohn
- Source : `src/lib/zwilling/netzKern.gen.json#starter` (8 démarreurs vus du serveur, `drahtVorschlaege.js` T2).
- 8 démarreurs : S08 → `urlaub_antrag` (paie) · S05 → `abwesenheit_ersatz` (paie) · S09 → `vorschuss` (geld) ·
  S10 → `mitarbeitergespraech` (person) · B05 → beendet `urlaub_antrag` (paie) · S12 → `neueinstellung` (person) ·
  S17 → `nachweis_ablauf` · S02 → `schicht_tausch`.
- **3 démarreurs Lohn** dans la table : S05, S08, B05. Le Draht lui-même ne porte plus « paie » depuis le 30.11 (seuls S06 et F19
  le portent) ; mais la décision de la propriétaire les tient au niveau 0. Chacun ne fait qu'une proposition, niveau 1 au plus.
- Maquette : fiche `start.*` (`stadt/schicht-netz.js`, vers la ligne 1119). Banc : `motor-pruefen.mjs` (8 démarreurs, une proposition chacun), `stadt-pruefen.cjs` (« Starter start.* 8 »).

## 6. Regelkreis, Soll / Ziele, Fristen, Selbstständigkeit

Les trois lectures de l'hôte (patch 0003, `src/modules/planspiel1215/werte.js#werteLesen`) :

| Lecture | Fichier · fonction | RPC | Clé | Ce que la maquette en fait |
|---|---|---|---|---|
| Soll | `src/modules/zwillingRegler/stundenKetteLaden.js#sollLesen` | `zwilling_soll_lesen` | `zwilling:stundenkette_1213` | `soll.gesamt`, `soll.glied.N` (en %), `soll.bedingung.X` (Std.) |
| Regler | `src/modules/zwillingRegler/etape7/stand.js#reglerPorten().lesen` | `zwilling_regler_lesen` | `zwilling:regler_1213` | `frist.<art>.<element>`, portée « firma » seulement |
| Selbstständigkeit | `src/modules/zwillingRegler/selbst/selbst.js#selbstPorten().lesen` | `zwilling_selbststaendigkeit_lesen` | `zwilling:autopilot_1214` | `selbst.global`, `selbst.bereich.<bereich>` |

Une lecture en échec : la clé n'apparaît pas (la ville garde « Stand im Code »), jamais un 0 inventé.

**Droits d'écriture (serveur).**
- Soll : `zwilling_soll_setzen` — `zwilling_darf_regeln` → `chefin` ou `master`, sinon 42501
  « Nur Geschäftsführung oder Administrator ». (`20261213060000_zwilling_soll.sql`, `20261213740200_zwilling_q1_soll_garde.sql`.)
- **Soll sur une Bedingung : refusé** (23514 « Diese Bedingung wird nicht gemessen », clé `zwilling:q1_konzept_1213` an ;
  `20261213740200…sql:38-40`). Seul « zuruecksetzen » passe. Un Glied non mesuré depuis 5 semaines : refusé aussi.
- Fristen et Soll du Regler : `zwilling_regler_leitung` → `chefin` ou `master` (`20261213090000_zwilling_regler.sql:127-130, 379-380`).
- Autonomie et Selbstständigkeit : **`chefin` seule** (42501 « Nur die Geschäftsführung stellt die Selbstständigkeit ein »,
  `20261214120200_autopilot_autonomie.sql:148, 295`). Stufe 5 : refus 0A000 « Stufe 5 gibt es noch nicht ».

**Chiffres attendus** (vérifiés avec `ZS_ECHT`) :
- Kette : 7 Glieder (1 beauftragt `projektmanager` · 2 geplant, 3 bestätigt, 4 durchgeführt `einsatzleiter` · 5 nachgewiesen `lnb` ·
  6 freigegeben `lohn` · 7 bilanz `projektmanager`) ; 8 Bedingungen (person_regel, einweisung, fahrzeug, fahrt, unterkunft, material,
  kraftstoff, system) ; 6 sources du Soll (Leitung, Vertrag, Fristen, Gesamt-Soll, Historie, Startwert) ;
  `STARTWERTE` = { 2: 1, 3: 0,97, 4: 0,97, 5: 0,95, 6: 0,95, 7: 0,95 }.
- Fristen connues : **11** (clés AUS) · **26** avec `zwilling:f2b_fristen_1213` · **29** avec en plus `zwilling:q1_konzept_1213`.
  Une Frist réglée n'agit qu'avec `zwilling:fristen_wirken_1213`.
- Selbstständigkeit : 5 Stufen, 10 Bereiche, 8 domaines (`netz, plan, terrain, ln, geld, res, verw, komm`) ; Lohn toujours Stufe 1.
  Phrase d'aperçu `Z-REG-01` : « 661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn »
  (avec `hotfix:lesbar_1215`) ; 765 = 661 + 104 (`Z-REG-02`). Le calcul est au serveur (`zwilling_selbst_vorschau`).
- Regelkreis : `src/modules/zwillingRegler/q1Konzept/regelschleife.js` (clé `zwilling:q1_konzept_1213`), états
  ruhig · vorschlag · laeuft · wirkt · wirkt_nicht · geschlossen · ohne_hebel.
- Monde d'exercice (relancé ici, `TZ=UTC node scripts/planspiel-1215/motor-pruefen.mjs`) : Soll du Glied 3 de 0,97 à 0,90 →
  Soll de l'Einsatzleitung **272,1 → 252,5 Std.**, sous le Soll **60,6 → 41 Std.**, perte permise du Glied 3 8,4 → 28 Std.
  Monde des bancs prod (`zahlen-register.json`) : `Z-REG-04` « Durchgeführt liegt 107,2 h unter seinem Soll », `Z-REG-05` « Lücke 107,2 → 50 Std. ».

**Contrôle dans la maquette.** `plan/p2-motor.js` (`BED_SOLL_SATZ` ferme `soll.bedingung.*` ; `PL_APP.werte` remplace la valeur du code) ;
`plan-pruefen.cjs` : « Droits : un autre profil se voit refuser le Ziel ; la Geschäftsführung peut », « Un Ziel réglé (Bahnhof 3 : 97 → 90 %) :
le vrai moteur recalcule », « Les 5 crans … paie : cran 1 » ; `motor-pruefen.mjs` (Soll, Fristen, Selbstständigkeit).
**À corriger (E6)** : `werteAus` accepte `glied:6` ; le lecteur doit ignorer `soll.glied.6`.

## 7. Mitarbeiter (hors étape 1)

En bref, pour plus tard. Source : `docs/planspiel-1215/stadt/mitarbeiter-app.json` (relevé écrit à la main, prod `68cdb3a561`) :
25 choses qui partent du Mitarbeiter (`vom`), 14 qui vont à lui (`an`), 8 points Sakra / Teamleiter, 15 canaux.
Chaque ligne cite son fichier (ex. `src/modules/notifications/logic.js`, `src/lib/sakraMaId.js`, `src/modules/ln/kanal.js`).
Clés côté Mitarbeiter-App : `ma:zwilling_einfach_1213`, `ma:mein_zwilling_sichtbar_1214`, `zwilling:mein_zwilling_ma_1205`,
`zwilling:ma_erweitert_1208`. Pas à brancher dans l'étape 1.

## 8. Interdits

- **Machbarkeit** (`src/lib/zwilling/machbarkeit.js`, existe à `6346443653`) : jamais jouée, jamais empaquetée.
  `motor-bauen.mjs` échoue si `machbarkeit.js`, `paar1215.js`, `variante.js`, `anker.js` (sous `src/lib/zwilling/`) ou un chemin
  « machbar » entre dans le paquet. Il reste des NOMS (étape `machbarkeit_entscheiden`, Draht S20 `glocke:machbarkeit_angenommen`) :
  ne pas les proposer comme geste. Banc : `plan-pruefen.cjs` « Moteur de faisabilité : aucune référence » = 0, « aucune histoire Machbarkeit » = 0,
  95 choix fermés.
- **Paie grise** : bâtiment gris, 114 maisons grises, 28 éléments et 86 lignes sans geste, Lohn jamais joué (`plan/PRUEFUNG.md`).
  Le moteur la protège : `SCHUTZ.paie = 0`, `simNetz` écarte les liens « paie », `selbst.domaeneAn("lohn")` toujours faux,
  Stufe Lohn = 1. Les étapes sans profil pour motif `lohn` (§1) vont au porteur de la fonction, jamais à un profil déduit.
- **Le Soll de la paie ne s'affiche jamais** : `soll.glied.6` (Freigegeben, profil `lohn`) est une `sperre` fermée
  (« Lohn bleibt außen: grau, kein Link »). Dans la maquette, « Soll » s'écrit « Ziel » (`stadt-daten.mjs#ohneSoll`).
  Le lecteur `werte.js` doit écarter `glied:6` (E6).
