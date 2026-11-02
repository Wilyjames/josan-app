# SIM5-2026-10-21 · PLAN DE JEU — 436 instances, 144 étapes, 29 chapitres

Préparé en lecture seule le 21.10.2026, à partir du contrat `RUN/paket/02-SOLL-144-ETAPES.json` et du code source (`src/modules`, `src/legacy/App.jsx`, `src/lib/navigation`). **Ceci ne juge rien et ne mesure rien** : aucune ligne ci-dessous n'est un PASS ni un écart. C'est une table de préparation, à charge pour chaque ligne de la confirmer à l'écran.

## Comment lire ce fichier

- **Profil** = tiré de `source.entry_exact` et de l'`eligibility_note` de l'instance, jamais l'Administrator par commodité (sauf S143, où System-Health est réellement exclusif à `drole==="master"` dans le code).
- **Compte** = `p-rolle-<role>@josan-test.invalid` (profils bureau) ou `p-sim5-m0x@josan-test.invalid` (salariés, M01=Alice/A, M02=Benoit/A, M03=Cem/B, M04=Daria/B, M05=Elena/C — fixture `03-FIXTURE-5-MA.json`).
- **Ligne** = propriétaire du compte (voir `PERIMETRES-SIM5.md`) : S1 tient master/chefin/teamleiter/einsatzleiter/verwaltung et les cinq salariés ; S2 lohn/lnb/qm ; S3 projektmanager/statistiker/kraftstoff ; S4 fuhrpark/material ; S5 unterkunft/fahrgemeinschaft.
- **Écran** = la vue réelle du code (id interne, jamais le seul libellé de menu), son fichier, et les ancres (`data-anker`, ids) repérées par lecture du code — les mots affichés changent avec la langue du compte, pas ces ancres.
- **Mode attendu / DENY** = `expected_actor_mode` recopié tel quel du contrat ; une ligne `DENY` attend un **refus prouvé**, jamais un rôle ajouté pour la faire réussir.
- **Calendrier** = 🕐 signale une instance qui dépend d'une date pas encore venue au 21.10.2026 (semaine de paie FIN 02–06.11.2026, clôture du mois dès le 30.11.2026) : `BLOCKED_CALENDAR` attendu, pas un échec.
- Les notes en italique sont **mes choix de lecture, pas des faits gravés** : chaque fois qu'un acteur ou un écran n'était pas nommé sans ambiguïté par le contrat, la note dit comment j'ai tranché et quelle alternative reste plausible — à vérifier à l'écran en cas de doute.

## Résumé

- Instances totales : **436**
- Par ligne : S1=293, S2=69, S3=30, S4=20, S5=24
- Instances `DENY` (refus attendu) : **6**
- Instances marquées calendrier (🕐, `BLOCKED_CALENDAR` prévisible) : **33**

## Écrans introuvables dans le code

Aucun, **au niveau de l'écran** (vue) : chacune des entrées de menu du contrat a été retrouvée comme vue réelle du routeur (`NAVG`/`view` côté bureau, `MA_ADRESS_TABS`/`tab` côté Mitarbeiter, dans `src/legacy/App.jsx` et `src/lib/navigation/`).

**Mais** : je n'ai vérifié que l'existence de l'ÉCRAN, pas de chaque sous-action citée par le contrat à l'intérieur de lui (un bouton, un onglet interne précis). Pour quelques instances, la note dit explicitement « à confirmer à l'écran » quand le sous-geste exact (ex. quel volet de la Sakra-Mappe, quel onglet d'Anträge) n'a pas été repéré avec certitude dans le code — ce sont des pistes pour la mesure, pas des conclusions de non-implémentation. Voir la colonne Note de S087, S088, S089, S107, S113, S117, S139, S141, S142, S144.


## Instances DENY (refus attendu — ne jamais faire réussir)

| Instance | Étape | Profil (sujet) | Compte | Écran | Assertions requises |
|---|---|---|---|---|---|
| S079-M02 | S079 ch.16 | Mitarbeiter (M02) | p-sim5-m02@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S079.DENY |
| S079-M04 | S079 ch.16 | Mitarbeiter (M04) | p-sim5-m04@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S079.DENY |
| S089-M01 | S089 ch.18 | Mitarbeiter (M01) | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S089.DENY |
| S089-M02 | S089 ch.18 | Mitarbeiter (M02) | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S089.DENY |
| S089-M04 | S089 ch.18 | Mitarbeiter (M04) | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S089.DENY |
| S089-M05 | S089 ch.18 | Mitarbeiter (M05) | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S089.DENY |

## Instances bloquées calendrier (🕐 BLOCKED_CALENDAR prévisible)

Semaine de paie FIN = 02–06.11.2026 ; clôture du mois dès le 30.11.2026 ; aujourd'hui (préparation) = 21.10.2026. Toutes dépendent de S126 (début du traitement de la semaine FIN) sauf mention contraire.

| Instance | Étape | Note calendrier |
|---|---|---|
| S126-M01 | S126 ch.26 | Traite la semaine de paie FIN (02-06.11.2026), future au 21.10 : BLOCKED_CALENDAR tant que cette semaine n'est pas passee (ou mesure separee en ENGINE/PGLITE, qui ne ferme pas l'ecran). |
| S126-M02 | S126 ch.26 | Traite la semaine de paie FIN (02-06.11.2026), future au 21.10 : BLOCKED_CALENDAR tant que cette semaine n'est pas passee (ou mesure separee en ENGINE/PGLITE, qui ne ferme pas l'ecran). |
| S126-M03 | S126 ch.26 | Traite la semaine de paie FIN (02-06.11.2026), future au 21.10 : BLOCKED_CALENDAR tant que cette semaine n'est pas passee (ou mesure separee en ENGINE/PGLITE, qui ne ferme pas l'ecran). |
| S126-M04 | S126 ch.26 | Traite la semaine de paie FIN (02-06.11.2026), future au 21.10 : BLOCKED_CALENDAR tant que cette semaine n'est pas passee (ou mesure separee en ENGINE/PGLITE, qui ne ferme pas l'ecran). |
| S126-M05 | S126 ch.26 | Traite la semaine de paie FIN (02-06.11.2026), future au 21.10 : BLOCKED_CALENDAR tant que cette semaine n'est pas passee (ou mesure separee en ENGINE/PGLITE, qui ne ferme pas l'ecran). |
| S127-M01 | S127 ch.26 | Meme semaine FIN que S126. |
| S127-M02 | S127 ch.26 | Meme semaine FIN que S126. |
| S127-M03 | S127 ch.26 | Meme semaine FIN que S126. |
| S127-M04 | S127 ch.26 | Meme semaine FIN que S126. |
| S127-M05 | S127 ch.26 | Meme semaine FIN que S126. |
| S128-M01 | S128 ch.26 | Meme semaine FIN que S126. |
| S128-M02 | S128 ch.26 | Meme semaine FIN que S126. |
| S128-M03 | S128 ch.26 | Meme semaine FIN que S126. |
| S128-M04 | S128 ch.26 | Meme semaine FIN que S126. |
| S128-M05 | S128 ch.26 | Meme semaine FIN que S126. |
| S129-M01 | S129 ch.26 | Meme semaine FIN que S126. |
| S129-M02 | S129 ch.26 | Meme semaine FIN que S126. |
| S129-M03 | S129 ch.26 | Meme semaine FIN que S126. |
| S129-M04 | S129 ch.26 | Meme semaine FIN que S126. |
| S129-M05 | S129 ch.26 | Meme semaine FIN que S126. |
| S130-M01 | S130 ch.26 | Meme semaine FIN que S126 ; l'export d'un mois de paie suppose la semaine FIN cloturable. |
| S130-M02 | S130 ch.26 | Meme semaine FIN que S126 ; l'export d'un mois de paie suppose la semaine FIN cloturable. |
| S130-M03 | S130 ch.26 | Meme semaine FIN que S126 ; l'export d'un mois de paie suppose la semaine FIN cloturable. |
| S130-M04 | S130 ch.26 | Meme semaine FIN que S126 ; l'export d'un mois de paie suppose la semaine FIN cloturable. |
| S130-M05 | S130 ch.26 | Meme semaine FIN que S126 ; l'export d'un mois de paie suppose la semaine FIN cloturable. |
| S131-M01 | S131 ch.26 | Depend du bulletin de la semaine FIN (S126-130). |
| S131-M02 | S131 ch.26 | Depend du bulletin de la semaine FIN (S126-130). |
| S131-M03 | S131 ch.26 | Depend du bulletin de la semaine FIN (S126-130). |
| S131-M04 | S131 ch.26 | Depend du bulletin de la semaine FIN (S126-130). |
| S131-M05 | S131 ch.26 | Depend du bulletin de la semaine FIN (S126-130). |
| S137 | S137 ch.28 | Monatsabschluss : le mois 2026-11 n'est cloturable qu'a partir du 30.11.2026, futur au 21.10 -> BLOCKED_CALENDAR. |
| S138 | S138 ch.28 | Depend d'un mois deja clos (S137) -> BLOCKED_CALENDAR tant que S137 ne l'est pas. |
| S139 | S139 ch.28 | Clot les periodes d'usage/sejour/trajet en fin de mois -> lie a la cloture mensuelle (S137). |

## S1 — le fil (master, chefin, teamleiter, einsatzleiter, verwaltung, les cinq salariés)

### S001 (étape 1, chapitre 1 « Nous répartissons les métiers et ouvrons les accès »)

*Source* : « Tous les participants »

*Note* : Pas un profil ni un ecran unique : chacun des 16 comptes ouvre SA PROPRE session (choix du profil post-connexion, src/legacy/App.jsx l.3522 PW_FAMILIEN) ; le compte retenu en tete (Geschaeftsfuehrung) n'est qu'un representant de lecture, PAS l'Administrator par commodite -- verifie la repartition elle-meme, pas un geste d'ecran d'un seul profil.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S001 | COMMUN | Geschaeftsfuehrung _(alt: teamleiter/einsatzleiter/verwaltung/mitarbeiter/master)_ | p-rolle-chefin@josan-test.invalid | _(aucun écran unique — voir note)_ | — | ALLOW | S001.P01, S001.P02, S001.N01 |  |

### S002 (étape 2, chapitre 1 « Nous répartissons les métiers et ouvrons les accès »)

*Source* : « Administrator ou Geschäftsführung → Mein Konto → Team & Rollen »

*Note* : Invitation + assignation de role : modale 'Rollen' dans Mein Konto (l.17793+150).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S002-M01 | M01 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S002.P01, S002.P02, S002.N01, S002.N02 |  |
| S002-M02 | M02 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S002.P01, S002.P02, S002.N01, S002.N02 |  |
| S002-M03 | M03 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S002.P01, S002.P02, S002.N01, S002.N02 |  |
| S002-M04 | M04 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S002.P01, S002.P02, S002.N01, S002.N02 |  |
| S002-M05 | M05 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S002.P01, S002.P02, S002.N01, S002.N02 |  |

### S003 (étape 3, chapitre 1 « Nous répartissons les métiers et ouvrons les accès »)

*Source* : « Administrator, Geschäftsführung ou Teamleiter → Stammdaten → Schreibrechte »

*Note* : Onglet Schreibrechte de Stammdaten (checkbox data-anker='schreibrecht.<domaine>.<role>').

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S003 | COMMUN | Administrator _(alt: chefin/teamleiter)_ | p-rolle-master@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S003.P01, S003.P02, S003.N01, S003.N02 |  |

### S004 (étape 4, chapitre 1 « Nous répartissons les métiers et ouvrons les accès »)

*Source* : « Mitarbeiter → premier démarrage puis Profil »

*Note* : Premier demarrage/onboarding du compte Mitarbeiter, puis onglet Profil.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S004-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S004.P01, S004.P02, S004.N01, S004.N02 |  |
| S004-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S004.P01, S004.P02, S004.N01, S004.N02 |  |
| S004-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S004.P01, S004.P02, S004.N01, S004.N02 |  |
| S004-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S004.P01, S004.P02, S004.N01, S004.N02 |  |
| S004-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S004.P01, S004.P02, S004.N01, S004.N02 |  |

### S005 (étape 5, chapitre 1 « Nous répartissons les métiers et ouvrons les accès »)

*Source* : « Administrator ou Geschäftsführung → Mein Konto → Team & Rollen »

*Note* : Meme ecran que S002 (Team & Rollen).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S005-M01 | M01 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S005.P01, S005.P02, S005.N01, S005.N02 |  |
| S005-M02 | M02 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S005.P01, S005.P02, S005.N01, S005.N02 |  |
| S005-M03 | M03 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S005.P01, S005.P02, S005.N01, S005.N02 |  |
| S005-M04 | M04 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S005.P01, S005.P02, S005.N01, S005.N02 |  |
| S005-M05 | M05 | Administrator _(alt: chefin)_ | p-rolle-master@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche` | — | ALLOW | S005.P01, S005.P02, S005.N01, S005.N02 |  |

### S006 (étape 6, chapitre 2 « Nous préparons les personnes et les règles »)

*Source* : « Verwaltung → Stammdaten → Mitarbeiter »

*Note* : Onglet Mitarbeiter de Stammdaten (recherche data-anker='stammdaten.mitarbeiter-suche').

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S006-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S006.P01, S006.P02, S006.N01, S006.N02 |  |
| S006-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S006.P01, S006.P02, S006.N01, S006.N02 |  |
| S006-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S006.P01, S006.P02, S006.N01, S006.N02 |  |
| S006-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S006.P01, S006.P02, S006.N01, S006.N02 |  |
| S006-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S006.P01, S006.P02, S006.N01, S006.N02 |  |

### S007 (étape 7, chapitre 2 « Nous préparons les personnes et les règles »)

*Source* : « Profil habilité → Stammdaten → Funktionen, Doppelfunktionen et Kombinationen »

*Note* : Profil habilite generique ; resolu en Verwaltung car l'onglet Stammdaten->Kombinationen (data-anker='stammdaten.kombinationen') est du groupe VERWALTUNG du menu (NAVG) et suit directement S006 (Verwaltung) dans le meme chapitre.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S007 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S007.P01, S007.P02, S007.N01, S007.N02 |  |

### S009 (étape 9, chapitre 2 « Nous préparons les personnes et les règles »)

*Source* : « Profil habilité → Stammdaten → Kunden »

*Note* : Profil habilite generique ; resolu en Verwaltung, meme raisonnement que S007. Onglet Kunden (data-anker='stammdaten.kunden', composant KundenStammdaten) ; le lnwTypFuerKunde du client s'y regle (cf. decision LNW du 21.10).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S009 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>` | — | ALLOW | S009.P01, S009.P02, S009.N01, S009.N02 |  |

### S010 (étape 10, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Verwaltung → Dokumente & Scheine → Dokumenttypen Register »

*Note* : Register des Dokumenttypen, dans Dokumente & Scheine.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S010 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S010.P01, S010.P02, S010.N01, S010.N02 |  |

### S011 (étape 11, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Verwaltung → Dokumente & Scheine → dossier du Mitarbeiter »

*Note* : Dossier du Mitarbeiter, meme ecran.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S011-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S011.P01, S011.P02, S011.N01, S011.N02 |  |
| S011-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S011.P01, S011.P02, S011.N01, S011.N02 |  |
| S011-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S011.P01, S011.P02, S011.N01, S011.N02 |  |
| S011-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S011.P01, S011.P02, S011.N01, S011.N02 |  |
| S011-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S011.P01, S011.P02, S011.N01, S011.N02 |  |

### S012 (étape 12, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Mitarbeiter → cloche puis Profil → Meine Nachweise (Sehtest, Tauglichkeit …) »

*Note* : La cloche (notification) mene a Profil -> Meine Nachweise ; la cloche elle-meme n'est pas un onglet distinct.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S012-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S012.P01, S012.P02, S012.N01, S012.N02 |  |
| S012-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S012.P01, S012.P02, S012.N01, S012.N02 |  |
| S012-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S012.P01, S012.P02, S012.N01, S012.N02 |  |
| S012-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S012.P01, S012.P02, S012.N01, S012.N02 |  |
| S012-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S012.P01, S012.P02, S012.N01, S012.N02 |  |

### S013 (étape 13, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Verwaltung → Stammdaten → Nachweise & Zertifikate puis Dokumente & Scheine »

*Note* : Nachweise & Zertifikate (Stammdaten) puis Dokumente & Scheine.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S013-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>`<br>`dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S013.P01, S013.P02, S013.N01, S013.N02 |  |
| S013-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>`<br>`dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S013.P01, S013.P02, S013.N01, S013.N02 |  |
| S013-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>`<br>`dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S013.P01, S013.P02, S013.N01, S013.N02 |  |
| S013-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>`<br>`dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S013.P01, S013.P02, S013.N01, S013.N02 |  |
| S013-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `stamm` « Stammdaten » (office) · src/legacy/App.jsx:6041 (Stammdaten l.18303, legacy ; onglet Kunden -> KundenStammdaten) — ancres: `stammdaten.kombinationen, stammdaten.kunden, stammdaten.mitarbeiter-suche, schreibrecht.<domaine>.<role>`<br>`dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S013.P01, S013.P02, S013.N01, S013.N02 |  |

### S014 (étape 14, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Verwaltung → Dokumente & Scheine → document de la personne »

*Note* : Document de la personne, meme ecran.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S014-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S014.P01, S014.P02, S014.N01, S014.N02 |  |
| S014-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S014.P01, S014.P02, S014.N01, S014.N02 |  |
| S014-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S014.P01, S014.P02, S014.N01, S014.N02 |  |
| S014-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S014.P01, S014.P02, S014.N01, S014.N02 |  |
| S014-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S014.P01, S014.P02, S014.N01, S014.N02 |  |

### S015 (étape 15, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Einsatzleitung → Wochenplan → choix de la personne et de sa fonction »

*Note* : Choix de la personne et de sa fonction dans le Kasten du Wochenplan.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S015-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | — | ALLOW | S015.P01, S015.P02, S015.N01, S015.N02 |  |
| S015-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | — | ALLOW | S015.P01, S015.P02, S015.N01, S015.N02 |  |
| S015-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | — | ALLOW | S015.P01, S015.P02, S015.N01, S015.N02 |  |
| S015-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | — | ALLOW | S015.P01, S015.P02, S015.N01, S015.N02 |  |
| S015-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | — | ALLOW | S015.P01, S015.P02, S015.N01, S015.N02 |  |

### S016 (étape 16, chapitre 3 « Nous réclamons puis contrôlons réellement un document »)

*Source* : « Verwaltung → Datencenter → document de salarié → Prüfen »

*Note* : Document de salarie -> Pruefen, dans Datencenter.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S016-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S016.P01, S016.P02, S016.N01, S016.N02 |  |
| S016-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S016.P01, S016.P02, S016.N01, S016.N02 |  |
| S016-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S016.P01, S016.P02, S016.N01, S016.N02 |  |
| S016-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S016.P01, S016.P02, S016.N01, S016.N02 |  |
| S016-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S016.P01, S016.P02, S016.N01, S016.N02 |  |

### S017 (étape 17, chapitre 4 « Nous organisons les formations et les vêtements »)

*Source* : « Verwaltung → Schulungen → ＋ Schulung »

*Note* : Bouton (+) Schulung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S017-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `schulungen` « Schulungen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S017.P01, S017.P02, S017.P03, S017.N01, S017.N02 |  |
| S017-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `schulungen` « Schulungen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S017.P01, S017.P02, S017.P03, S017.N01, S017.N02 |  |
| S017-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `schulungen` « Schulungen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S017.P01, S017.P02, S017.P03, S017.N01, S017.N02 |  |
| S017-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `schulungen` « Schulungen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S017.P01, S017.P02, S017.P03, S017.N01, S017.N02 |  |
| S017-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `schulungen` « Schulungen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S017.P01, S017.P02, S017.P03, S017.N01, S017.N02 |  |

### S018 (étape 18, chapitre 4 « Nous organisons les formations et les vêtements »)

*Source* : « Mitarbeiter → Profil → Meine Unterweisungen & Schulungen »

*Note* : Meine Unterweisungen & Schulungen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S018-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S018.P01, S018.P02, S018.N01, S018.N02 |  |
| S018-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S018.P01, S018.P02, S018.N01, S018.N02 |  |
| S018-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S018.P01, S018.P02, S018.N01, S018.N02 |  |
| S018-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S018.P01, S018.P02, S018.N01, S018.N02 |  |
| S018-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S018.P01, S018.P02, S018.N01, S018.N02 |  |

### S019 (étape 19, chapitre 4 « Nous organisons les formations et les vêtements »)

*Source* : « Verwaltung → Medizin. Unterlagen »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S019-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `medizinisch` « Medizin. Unterlagen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S019.P01, S019.P02, S019.N01, S019.N02 |  |
| S019-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `medizinisch` « Medizin. Unterlagen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S019.P01, S019.P02, S019.N01, S019.N02 |  |
| S019-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `medizinisch` « Medizin. Unterlagen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S019.P01, S019.P02, S019.N01, S019.N02 |  |
| S019-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `medizinisch` « Medizin. Unterlagen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S019.P01, S019.P02, S019.N01, S019.N02 |  |
| S019-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `medizinisch` « Medizin. Unterlagen » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S019.P01, S019.P02, S019.N01, S019.N02 |  |

### S020 (étape 20, chapitre 4 « Nous organisons les formations et les vêtements »)

*Source* : « Verwaltung → PSA & Kleidung → articles puis Bestellungen »

*Note* : Articles puis Bestellungen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S020 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `psakleidung` « PSA & Kleidung » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S020.P01, S020.P02, S020.N01, S020.N02 |  |

### S021 (étape 21, chapitre 4 « Nous organisons les formations et les vêtements »)

*Source* : « Mitarbeiter → Plan → mission → PSA & Kleidung puis Sicherheit »

*Note* : Detail de la mission dans Plan : volets PSA & Kleidung et Sicherheit (lignes 'btn psa-tgl' / 'sicherheit-tgl').

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S021-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | — | ALLOW | S021.P01, S021.P02, S021.N01, S021.N02 |  |
| S021-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | — | ALLOW | S021.P01, S021.P02, S021.N01, S021.N02 |  |
| S021-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | — | ALLOW | S021.P01, S021.P02, S021.N01, S021.N02 |  |
| S021-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | — | ALLOW | S021.P01, S021.P02, S021.N01, S021.N02 |  |
| S021-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | — | ALLOW | S021.P01, S021.P02, S021.N01, S021.N02 |  |

### S022 (étape 22, chapitre 4 « Nous organisons les formations et les vêtements »)

*Source* : « Verwaltung → liste concernée puis Papierkorb »

*Note* : Liste concernee puis Papierkorb (corbeille), dans le meme perimetre Verwaltung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S022-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S022.P01, S022.P02, S022.N01, S022.N02 |  |
| S022-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S022.P01, S022.P02, S022.N01, S022.N02 |  |
| S022-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S022.P01, S022.P02, S022.N01, S022.N02 |  |
| S022-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S022.P01, S022.P02, S022.N01, S022.N02 |  |
| S022-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `dokumente` « Dokumente & Scheine » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich, src/modules/verwaltung/components/VerwaltungBereich.jsx, prop view) | — | ALLOW | S022.P01, S022.P02, S022.N01, S022.N02 |  |

### S027 (étape 27, chapitre 6 « Nous construisons A B et C dans le planning »)

*Source* : « Einsatzleitung → Wochenplan → semaine de l’exercice »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S027 | COMMUN | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S006, S007, S009, S022 | ALLOW | S027.P01, S027.P02, S027.P03, S027.N01, S027.N02 |  |

### S028 (étape 28, chapitre 6 « Nous construisons A B et C dans le planning »)

*Source* : « Wochenplan → Baustelle → personnes et détail de Schicht »

*Note* : Les 5 declinaisons M01..M05 sont 5 personnes verifiees DANS le Kasten par Einsatzleitung (meme acteur, 5 sujets), pas 5 connexions Mitarbeiter.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S028-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S007, S010, S014, S027 | ALLOW | S028.P01, S028.P02, S028.P03, S028.P04, S028.N01, S028.N02 |  |
| S028-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S007, S010, S014, S027 | ALLOW | S028.P01, S028.P02, S028.P03, S028.P04, S028.N01, S028.N02 |  |
| S028-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S007, S010, S014, S027 | ALLOW | S028.P01, S028.P02, S028.P03, S028.P04, S028.N01, S028.N02 |  |
| S028-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S007, S010, S014, S027 | ALLOW | S028.P01, S028.P02, S028.P03, S028.P04, S028.N01, S028.N02 |  |
| S028-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S007, S010, S014, S027 | ALLOW | S028.P01, S028.P02, S028.P03, S028.P04, S028.N01, S028.N02 |  |

### S029 (étape 29, chapitre 6 « Nous construisons A B et C dans le planning »)

*Source* : « Wochenplan → jour de B → édition de la mission »

*Note* : Edition de la mission d'un jour de B.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S029 | COMMUN | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S027, S028, S032 | ALLOW | S029.P01, S029.P02, S029.P03, S029.P04, S029.N01, S029.N02, S029.N03 |  |

### S030 (étape 30, chapitre 6 « Nous construisons A B et C dans le planning »)

*Source* : « Wochenplan → Planungsassistent et adresses »

*Note* : Planungsassistent (volet du Wochenplan) et adresses.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S030 | COMMUN | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S027, S028 | ALLOW | S030.P01, S030.P02, S030.P03, S030.P04, S030.N01, S030.N02 |  |

### S031 (étape 31, chapitre 6 « Nous construisons A B et C dans le planning »)

*Source* : « Einsatzleitung → parcours d’import → Importvorschau »

*Note* : Import Excel -> ImportVorschau (src/modules/einsatzsteuerung/components/ImportVorschau.jsx), ouvert depuis le Wochenplan.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S031 | COMMUN | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S027 | ALLOW | S031.P01, S031.P02, S031.P03, S031.N01, S031.N02 |  |

### S032 (étape 32, chapitre 7 « Les salariés répondent aux missions »)

*Source* : « Mitarbeiter → Plan → Schicht de A »

*Note* : 'Mitarbeiter A' = M01, Schicht de A.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S032-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | S027, S028 | ALLOW | S032.P01, S032.P02, S032.P03, S032.N01 |  |
| S032-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | S027, S028 | ALLOW | S032.P01, S032.P02, S032.P03, S032.N01 |  |
| S032-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | S027, S028 | ALLOW | S032.P01, S032.P02, S032.P03, S032.N01 |  |
| S032-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | S027, S028 | ALLOW | S032.P01, S032.P02, S032.P03, S032.N01 |  |
| S032-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | S027, S028 | ALLOW | S032.P01, S032.P02, S032.P03, S032.N01 |  |

### S033 (étape 33, chapitre 7 « Les salariés répondent aux missions »)

*Source* : « Mitarbeiter → mission de B puis Einsatzleitung → Bestätigungen »

*Note* : Double acteur : M03 (reponse a la mission de B, tab Plan) PUIS Einsatzleitung (Bestaetigungen). Ligne principale retenue : mitarbeiter (le geste source), Einsatzleitung en second.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S033-M01 | M01 | Mitarbeiter _(alt: einsatzleiter)_ | p-sim5-m01@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028, S032 | ALLOW | S033.P01, S033.P02, S033.P03, S033.P04, S033.N01, S033.N02 |  |
| S033-M02 | M02 | Mitarbeiter _(alt: einsatzleiter)_ | p-sim5-m02@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028, S032 | ALLOW | S033.P01, S033.P02, S033.P03, S033.P04, S033.N01, S033.N02 |  |
| S033-M03 | M03 | Mitarbeiter _(alt: einsatzleiter)_ | p-sim5-m03@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028, S032 | ALLOW | S033.P01, S033.P02, S033.P03, S033.P04, S033.N01, S033.N02 |  |
| S033-M04 | M04 | Mitarbeiter _(alt: einsatzleiter)_ | p-sim5-m04@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028, S032 | ALLOW | S033.P01, S033.P02, S033.P03, S033.P04, S033.N01, S033.N02 |  |
| S033-M05 | M05 | Mitarbeiter _(alt: einsatzleiter)_ | p-sim5-m05@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028, S032 | ALLOW | S033.P01, S033.P02, S033.P03, S033.P04, S033.N01, S033.N02 |  |

### S034 (étape 34, chapitre 7 « Les salariés répondent aux missions »)

*Source* : « Einsatzleitung → Bestätigungen → réponse stellvertretend »

*Note* : Reponse stellvertretend (pour le compte du salarie), dans Bestaetigungen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S034-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028 | ALLOW | S034.P01, S034.P02, S034.P03, S034.N01, S034.N02 |  |
| S034-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028 | ALLOW | S034.P01, S034.P02, S034.P03, S034.N01, S034.N02 |  |
| S034-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028 | ALLOW | S034.P01, S034.P02, S034.P03, S034.N01, S034.N02 |  |
| S034-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028 | ALLOW | S034.P01, S034.P02, S034.P03, S034.N01, S034.N02 |  |
| S034-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `unbest` « Bestaetigungen (Schicht) » (office) · src/legacy/App.jsx:5766 (UnbestaetigtBoard, src/modules/bestaetigung/index.js) | S027, S028 | ALLOW | S034.P01, S034.P02, S034.P03, S034.N01, S034.N02 |  |

### S035 (étape 35, chapitre 7 « Les salariés répondent aux missions »)

*Source* : « Verwaltung → Personal & Kosten → Bestätigungen »

*Note* : Bestaetigungen du groupe Personal & Kosten (document/Schein), distinct de 'unbest' (Schicht).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S035-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `bestaetigungen` « Bestaetigungen (Personal & Kosten) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | S032, S034 | ALLOW | S035.P01, S035.P02, S035.P03, S035.N01, S035.N02 |  |
| S035-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `bestaetigungen` « Bestaetigungen (Personal & Kosten) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | S032, S034 | ALLOW | S035.P01, S035.P02, S035.P03, S035.N01, S035.N02 |  |
| S035-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `bestaetigungen` « Bestaetigungen (Personal & Kosten) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | S032, S034 | ALLOW | S035.P01, S035.P02, S035.P03, S035.N01, S035.N02 |  |
| S035-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `bestaetigungen` « Bestaetigungen (Personal & Kosten) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | S032, S034 | ALLOW | S035.P01, S035.P02, S035.P03, S035.N01, S035.N02 |  |
| S035-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `bestaetigungen` « Bestaetigungen (Personal & Kosten) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | S032, S034 | ALLOW | S035.P01, S035.P02, S035.P03, S035.N01, S035.N02 |  |

### S036 (étape 36, chapitre 7 « Les salariés répondent aux missions »)

*Source* : « Mitarbeiter → Plan → Wecker laden (.ics) »

*Note* : Bouton 'Wecker laden (.ics)' du Plan (classe btn-ics).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S036 | COMMUN | Mitarbeiter | p-sim5-m0x@josan-test.invalid (celui du chemin source) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics` | S027, S032 | ALLOW | S036.P01, S036.P02, S036.P03, S036.N01, S036.N02, S036.N03 |  |

### S037 (étape 37, chapitre 8 « B reçoit une demande de congé »)

*Source* : « Verwaltung → Urlaub »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S037-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `urlaubverw` « Urlaub (bureau) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S037.P01, S037.P02, S037.P03, S037.P04, S037.N01, S037.N02 |  |
| S037-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `urlaubverw` « Urlaub (bureau) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S037.P01, S037.P02, S037.P03, S037.P04, S037.N01, S037.N02 |  |
| S037-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `urlaubverw` « Urlaub (bureau) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S037.P01, S037.P02, S037.P03, S037.P04, S037.N01, S037.N02 |  |
| S037-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `urlaubverw` « Urlaub (bureau) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S037.P01, S037.P02, S037.P03, S037.P04, S037.N01, S037.N02 |  |
| S037-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `urlaubverw` « Urlaub (bureau) » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S037.P01, S037.P02, S037.P03, S037.P04, S037.N01, S037.N02 |  |

### S038 (étape 38, chapitre 8 « B reçoit une demande de congé »)

*Source* : « Mitarbeiter → Anträge → Urlaub »

*Note* : 'Mitarbeiter B' = M03, demande Urlaub.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S038-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S037 | ALLOW | S038.P01, S038.P02, S038.P03, S038.N01, S038.N02 |  |
| S038-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S037 | ALLOW | S038.P01, S038.P02, S038.P03, S038.N01, S038.N02 |  |
| S038-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S037 | ALLOW | S038.P01, S038.P02, S038.P03, S038.N01, S038.N02 |  |
| S038-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S037 | ALLOW | S038.P01, S038.P02, S038.P03, S038.N01, S038.N02 |  |
| S038-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S037 | ALLOW | S038.P01, S038.P02, S038.P03, S038.N01, S038.N02 |  |

### S039 (étape 39, chapitre 8 « B reçoit une demande de congé »)

*Source* : « Geschäftsführung ou Teamleiter → Anträge → demande de B »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S039-M01 | M01 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S038 | ALLOW | S039.P01, S039.P02, S039.P03, S039.P04, S039.P05, S039.N01, S039.N02 |  |
| S039-M02 | M02 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S038 | ALLOW | S039.P01, S039.P02, S039.P03, S039.P04, S039.P05, S039.N01, S039.N02 |  |
| S039-M03 | M03 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S038 | ALLOW | S039.P01, S039.P02, S039.P03, S039.P04, S039.P05, S039.N01, S039.N02 |  |
| S039-M04 | M04 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S038 | ALLOW | S039.P01, S039.P02, S039.P03, S039.P04, S039.P05, S039.N01, S039.N02 |  |
| S039-M05 | M05 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S038 | ALLOW | S039.P01, S039.P02, S039.P03, S039.P04, S039.P05, S039.N01, S039.N02 |  |

### S040 (étape 40, chapitre 8 « B reçoit une demande de congé »)

*Source* : « Geschäftsführung ou Teamleiter → Anträge, puis Einsatzleitung → Abwesenheiten »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S040-M01 | M01 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx)<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S027, S028, S038, S039 | ALLOW | S040.P01, S040.P02, S040.P03, S040.P04, S040.P05, S040.N01, S040.N02 |  |
| S040-M02 | M02 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx)<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S027, S028, S038, S039 | ALLOW | S040.P01, S040.P02, S040.P03, S040.P04, S040.P05, S040.N01, S040.N02 |  |
| S040-M03 | M03 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx)<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S027, S028, S038, S039 | ALLOW | S040.P01, S040.P02, S040.P03, S040.P04, S040.P05, S040.N01, S040.N02 |  |
| S040-M04 | M04 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx)<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S027, S028, S038, S039 | ALLOW | S040.P01, S040.P02, S040.P03, S040.P04, S040.P05, S040.N01, S040.N02 |  |
| S040-M05 | M05 | Geschaeftsfuehrung _(alt: teamleiter)_ | p-rolle-chefin@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx)<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S027, S028, S038, S039 | ALLOW | S040.P01, S040.P02, S040.P03, S040.P04, S040.P05, S040.N01, S040.N02 |  |

### S041 (étape 41, chapitre 8 « B reçoit une demande de congé »)

*Source* : « Responsable de la demande → Anträge ; Einsatzleitung → Abwesenheiten »

*Note* : 'Responsable de la demande' = celui qui a decide en S039/S040 (GF ou Teamleiter) ; Einsatzleitung relit dans Abwesenheiten.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S041-M01 | M01 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S040 | ALLOW | S041.P01, S041.P02, S041.P03, S041.P04, S041.N01, S041.N02 |  |
| S041-M02 | M02 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S040 | ALLOW | S041.P01, S041.P02, S041.P03, S041.P04, S041.N01, S041.N02 |  |
| S041-M03 | M03 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S040 | ALLOW | S041.P01, S041.P02, S041.P03, S041.P04, S041.N01, S041.N02 |  |
| S041-M04 | M04 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S040 | ALLOW | S041.P01, S041.P02, S041.P03, S041.P04, S041.N01, S041.N02 |  |
| S041-M05 | M05 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S040 | ALLOW | S041.P01, S041.P02, S041.P03, S041.P04, S041.N01, S041.N02 |  |

### S042 (étape 42, chapitre 9 « B reçoit une maladie et un appel au bureau »)

*Source* : « Mitarbeiter → Anträge → Krankmeldung »

*Note* : Krankmeldung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S042-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028 | ALLOW | S042.P01, S042.P02, S042.P03, S042.P04, S042.N01, S042.N02 |  |
| S042-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028 | ALLOW | S042.P01, S042.P02, S042.P03, S042.P04, S042.N01, S042.N02 |  |
| S042-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028 | ALLOW | S042.P01, S042.P02, S042.P03, S042.P04, S042.N01, S042.N02 |  |
| S042-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028 | ALLOW | S042.P01, S042.P02, S042.P03, S042.P04, S042.N01, S042.N02 |  |
| S042-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028 | ALLOW | S042.P01, S042.P02, S042.P03, S042.P04, S042.N01, S042.N02 |  |

### S043 (étape 43, chapitre 9 « B reçoit une maladie et un appel au bureau »)

*Source* : « Verwaltung → Anträge → Telefonisch gemeldet → Abwesenheit erfassen »

*Note* : Telefonisch gemeldet -> Abwesenheit erfassen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S043-M01 | M01 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S006, S027 | ALLOW | S043.P01, S043.P02, S043.P03, S043.N01, S043.N02 |  |
| S043-M02 | M02 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S006, S027 | ALLOW | S043.P01, S043.P02, S043.P03, S043.N01, S043.N02 |  |
| S043-M03 | M03 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S006, S027 | ALLOW | S043.P01, S043.P02, S043.P03, S043.N01, S043.N02 |  |
| S043-M04 | M04 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S006, S027 | ALLOW | S043.P01, S043.P02, S043.P03, S043.N01, S043.N02 |  |
| S043-M05 | M05 | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S006, S027 | ALLOW | S043.P01, S043.P02, S043.P03, S043.N01, S043.N02 |  |

### S044 (étape 44, chapitre 9 « B reçoit une maladie et un appel au bureau »)

*Source* : « Einsatzleitung → Anträge → Abwesenheit erfassen »

*Note* : Abwesenheit erfassen (cote Einsatzleitung).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S044-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S043 | ALLOW | S044.P01, S044.P02, S044.P03, S044.P04, S044.N01, S044.N02 |  |
| S044-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S043 | ALLOW | S044.P01, S044.P02, S044.P03, S044.P04, S044.N01, S044.N02 |  |
| S044-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S043 | ALLOW | S044.P01, S044.P02, S044.P03, S044.P04, S044.N01, S044.N02 |  |
| S044-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S043 | ALLOW | S044.P01, S044.P02, S044.P03, S044.P04, S044.N01, S044.N02 |  |
| S044-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `antr` « Antraege (cote bureau) » (office) · src/legacy/App.jsx:5847 (Antraege l.13197 legacy + SonstigeAntraegeBereich, src/modules/antraege/components/SonstigeAntraegeBereich.jsx) | S043 | ALLOW | S044.P01, S044.P02, S044.P03, S044.P04, S044.N01, S044.N02 |  |

### S045 (étape 45, chapitre 9 « B reçoit une maladie et un appel au bureau »)

*Source* : « Bureau → Abwesenheiten → Krankmeldung ohne AU-Bescheinigung → AU nachreichen »

*Note* : 'Bureau habilite' generique ; resolu en Einsatzleitung par continuite avec S044 (meme dossier d'absence) ; alternative plausible : Verwaltung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S045-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S042, S043, S044 | ALLOW | S045.P01, S045.P02, S045.P03, S045.P04, S045.N01, S045.N02, S045.N03 |  |
| S045-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S042, S043, S044 | ALLOW | S045.P01, S045.P02, S045.P03, S045.P04, S045.N01, S045.N02, S045.N03 |  |
| S045-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S042, S043, S044 | ALLOW | S045.P01, S045.P02, S045.P03, S045.P04, S045.N01, S045.N02, S045.N03 |  |
| S045-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S042, S043, S044 | ALLOW | S045.P01, S045.P02, S045.P03, S045.P04, S045.N01, S045.N02, S045.N03 |  |
| S045-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S042, S043, S044 | ALLOW | S045.P01, S045.P02, S045.P03, S045.P04, S045.N01, S045.N02, S045.N03 |  |

### S046 (étape 46, chapitre 9 « B reçoit une maladie et un appel au bureau »)

*Source* : « Mitarbeiter → Plan → disponibilité ; bureau → Abwesenheiten »

*Note* : Mitarbeiter declare 'kann nicht' dans Plan ; le bureau le relit dans Abwesenheiten.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S046-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S037, S040, S042 | ALLOW | S046.P01, S046.P02, S046.P03, S046.P04, S046.N01, S046.N02, S046.N03 |  |
| S046-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S037, S040, S042 | ALLOW | S046.P01, S046.P02, S046.P03, S046.P04, S046.N01, S046.N02, S046.N03 |  |
| S046-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S037, S040, S042 | ALLOW | S046.P01, S046.P02, S046.P03, S046.P04, S046.N01, S046.N02, S046.N03 |  |
| S046-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S037, S040, S042 | ALLOW | S046.P01, S046.P02, S046.P03, S046.P04, S046.N01, S046.N02, S046.N03 |  |
| S046-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `plan` « Plan » (ma) · src/legacy/App.jsx:20068 (MaPlan, l.20554, legacy ; PSA & Kleidung, Sicherheit, bouton .ics) — ancres: `btn-ics`<br>`abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S037, S040, S042 | ALLOW | S046.P01, S046.P02, S046.P03, S046.P04, S046.N01, S046.N02, S046.N03 |  |

### S047 (étape 47, chapitre 9 « B reçoit une maladie et un appel au bureau »)

*Source* : « Einsatzleitung → Wochenplan → personne signalée absente → Ersatz vorbereiten »

*Note* : Ersatz vorbereiten, dans le Kasten du Wochenplan.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S047-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S028, S040, S042, S046 | ALLOW | S047.P01, S047.P02, S047.P03, S047.P04, S047.P05, S047.N01, S047.N02, S047.N03 |  |
| S047-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S028, S040, S042, S046 | ALLOW | S047.P01, S047.P02, S047.P03, S047.P04, S047.P05, S047.N01, S047.N02, S047.N03 |  |
| S047-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S028, S040, S042, S046 | ALLOW | S047.P01, S047.P02, S047.P03, S047.P04, S047.P05, S047.N01, S047.N02, S047.N03 |  |
| S047-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S028, S040, S042, S046 | ALLOW | S047.P01, S047.P02, S047.P03, S047.P04, S047.P05, S047.N01, S047.N02, S047.N03 |  |
| S047-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | S028, S040, S042, S046 | ALLOW | S047.P01, S047.P02, S047.P03, S047.P04, S047.P05, S047.N01, S047.N02, S047.N03 |  |

### S048 (étape 48, chapitre 10 « Les autres demandes et le Check in circulent »)

*Source* : « Mitarbeiter → Anträge → Schicht-Tausch »

*Note* : 'Mitarbeiter demandeur' = celui qui propose le Schicht-Tausch.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S048-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S048.P01, S048.P02, S048.P03, S048.P04, S048.P05, S048.N01, S048.N02 |  |
| S048-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S048.P01, S048.P02, S048.P03, S048.P04, S048.P05, S048.N01, S048.N02 |  |
| S048-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S048.P01, S048.P02, S048.P03, S048.P04, S048.P05, S048.N01, S048.N02 |  |
| S048-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S048.P01, S048.P02, S048.P03, S048.P04, S048.P05, S048.N01, S048.N02 |  |
| S048-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S048.P01, S048.P02, S048.P03, S048.P04, S048.P05, S048.N01, S048.N02 |  |

### S049 (étape 49, chapitre 10 « Les autres demandes et le Check in circulent »)

*Source* : « Mitarbeiter → Anträge → Vorschuss »

*Note* : Demande de Vorschuss.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S049-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S049.P01, S049.P02, S049.P03, S049.P04, S049.N01, S049.N02 |  |
| S049-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S049.P01, S049.P02, S049.P03, S049.P04, S049.N01, S049.N02 |  |
| S049-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S049.P01, S049.P02, S049.P03, S049.P04, S049.N01, S049.N02 |  |
| S049-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S049.P01, S049.P02, S049.P03, S049.P04, S049.N01, S049.N02 |  |
| S049-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S049.P01, S049.P02, S049.P03, S049.P04, S049.N01, S049.N02 |  |

### S050 (étape 50, chapitre 10 « Les autres demandes et le Check in circulent »)

*Source* : « Mitarbeiter → Anträge → Gespräch ou Sonstiger Antrag »

*Note* : Gespraech ou Sonstiger Antrag.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S050-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S050.P01, S050.P02, S050.P03, S050.P04, S050.N01, S050.N02 |  |
| S050-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S050.P01, S050.P02, S050.P03, S050.P04, S050.N01, S050.N02 |  |
| S050-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S050.P01, S050.P02, S050.P03, S050.P04, S050.N01, S050.N02 |  |
| S050-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S050.P01, S050.P02, S050.P03, S050.P04, S050.N01, S050.N02 |  |
| S050-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | — | ALLOW | S050.P01, S050.P02, S050.P03, S050.P04, S050.N01, S050.N02 |  |

### S051 (étape 51, chapitre 10 « Les autres demandes et le Check in circulent »)

*Source* : « Mitarbeiter → Anträge → Check-in »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S051-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S051.P01, S051.P02, S051.P03, S051.P04, S051.N01, S051.N02, S051.N03 |  |
| S051-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S051.P01, S051.P02, S051.P03, S051.P04, S051.N01, S051.N02, S051.N03 |  |
| S051-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S051.P01, S051.P02, S051.P03, S051.P04, S051.N01, S051.N02, S051.N03 |  |
| S051-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S051.P01, S051.P02, S051.P03, S051.P04, S051.N01, S051.N02, S051.N03 |  |
| S051-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032 | ALLOW | S051.P01, S051.P02, S051.P03, S051.P04, S051.N01, S051.N02, S051.N03 |  |

### S056 (étape 56, chapitre 11 « Fuhrpark prépare puis reprend les véhicules »)

*Source* : « Salarié → parcours véhicule → signalement ; Fuhrpark → Ereignisse »

*Note* : 'Conducteur B' = M03 (driver=true, site B) signale ; Fuhrpark reprend dans Ereignisse.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S056-M01 | M01 | Mitarbeiter _(alt: fuhrpark)_ | p-sim5-m01@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fzereignis` « Ereignisse » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052, S053, S054 | ALLOW | S056.P01, S056.P02, S056.P03, S056.P04, S056.N01, S056.N02 |  |
| S056-M02 | M02 | Mitarbeiter _(alt: fuhrpark)_ | p-sim5-m02@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fzereignis` « Ereignisse » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052, S053, S054 | ALLOW | S056.P01, S056.P02, S056.P03, S056.P04, S056.N01, S056.N02 |  |
| S056-M03 | M03 | Mitarbeiter _(alt: fuhrpark)_ | p-sim5-m03@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fzereignis` « Ereignisse » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052, S053, S054 | ALLOW | S056.P01, S056.P02, S056.P03, S056.P04, S056.N01, S056.N02 |  |
| S056-M04 | M04 | Mitarbeiter _(alt: fuhrpark)_ | p-sim5-m04@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fzereignis` « Ereignisse » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052, S053, S054 | ALLOW | S056.P01, S056.P02, S056.P03, S056.P04, S056.N01, S056.N02 |  |
| S056-M05 | M05 | Mitarbeiter _(alt: fuhrpark)_ | p-sim5-m05@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fzereignis` « Ereignisse » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052, S053, S054 | ALLOW | S056.P01, S056.P02, S056.P03, S056.P04, S056.N01, S056.N02 |  |

### S063 (étape 63, chapitre 12 « Unterkunft organise les séjours »)

*Source* : « Mitarbeiter → Profil → Meine Unterkunft → Problem in der Unterkunft melden »

*Note* : 'Mitarbeiter loge B' = l'occupant du logement de B ; Meine Unterkunft -> Problem melden (MaUnterkunftPanel).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S063-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S059 | ALLOW | S063.P01, S063.P02, S063.P03, S063.P04, S063.N01, S063.N02 |  |
| S063-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S059 | ALLOW | S063.P01, S063.P02, S063.P03, S063.P04, S063.N01, S063.N02 |  |
| S063-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S059 | ALLOW | S063.P01, S063.P02, S063.P03, S063.P04, S063.N01, S063.N02 |  |
| S063-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S059 | ALLOW | S063.P01, S063.P02, S063.P03, S063.P04, S063.N01, S063.N02 |  |
| S063-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S059 | ALLOW | S063.P01, S063.P02, S063.P03, S063.P04, S063.N01, S063.N02 |  |

### S066 (étape 66, chapitre 13 « Fahrgemeinschaft organise puis adapte les trajets »)

*Source* : « Mitarbeiter → trajet concerné ; Fahrgemeinschaft → Probleme puis trajet »

*Note* : 'Conducteur B' = M03 signale sur son trajet (MaFahrgemeinschaftPanel) ; Fahrgemeinschaft reprend dans Probleme.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S066-M01 | M01 | Mitarbeiter _(alt: fahrgemeinschaft)_ | p-sim5-m01@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S047, S052, S053, S065 | ALLOW | S066.P01, S066.P02, S066.P03, S066.P04, S066.P05, S066.N01, S066.N02 |  |
| S066-M02 | M02 | Mitarbeiter _(alt: fahrgemeinschaft)_ | p-sim5-m02@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S047, S052, S053, S065 | ALLOW | S066.P01, S066.P02, S066.P03, S066.P04, S066.P05, S066.N01, S066.N02 |  |
| S066-M03 | M03 | Mitarbeiter _(alt: fahrgemeinschaft)_ | p-sim5-m03@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S047, S052, S053, S065 | ALLOW | S066.P01, S066.P02, S066.P03, S066.P04, S066.P05, S066.N01, S066.N02 |  |
| S066-M04 | M04 | Mitarbeiter _(alt: fahrgemeinschaft)_ | p-sim5-m04@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S047, S052, S053, S065 | ALLOW | S066.P01, S066.P02, S066.P03, S066.P04, S066.P05, S066.N01, S066.N02 |  |
| S066-M05 | M05 | Mitarbeiter _(alt: fahrgemeinschaft)_ | p-sim5-m05@josan-test.invalid (compte S1 seule) | `profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy)<br>`fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S047, S052, S053, S065 | ALLOW | S066.P01, S066.P02, S066.P03, S066.P04, S066.P05, S066.N01, S066.N02 |  |

### S070 (étape 70, chapitre 14 « Materialwirtschaft équipe les chantiers et récupère le matériel »)

*Source* : « Mitarbeiter → Material → Übergabe am Einsatzort bestätigen »

*Note* : 'Mitarbeiter destinataire B' = qui recoit B ; Uebergabe am Einsatzort bestaetigen (MaterialMaBereich).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S070-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S070.P01, S070.P02, S070.P03, S070.P04, S070.P05, S070.N01, S070.N02 |  |
| S070-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S070.P01, S070.P02, S070.P03, S070.P04, S070.P05, S070.N01, S070.N02 |  |
| S070-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S070.P01, S070.P02, S070.P03, S070.P04, S070.P05, S070.N01, S070.N02 |  |
| S070-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S070.P01, S070.P02, S070.P03, S070.P04, S070.P05, S070.N01, S070.N02 |  |
| S070-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S070.P01, S070.P02, S070.P03, S070.P04, S070.P05, S070.N01, S070.N02 |  |

### S071 (étape 71, chapitre 14 « Materialwirtschaft équipe les chantiers et récupère le matériel »)

*Source* : « Mitarbeiter → Material → QR ou article → Mitnehmen puis Rückgabe »

*Note* : QR ou article -> Mitnehmen puis Rueckgabe.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S071-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S071.P01, S071.P02, S071.P03, S071.P04, S071.P05, S071.N01, S071.N02 |  |
| S071-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S071.P01, S071.P02, S071.P03, S071.P04, S071.P05, S071.N01, S071.N02 |  |
| S071-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S071.P01, S071.P02, S071.P03, S071.P04, S071.P05, S071.N01, S071.N02 |  |
| S071-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S071.P01, S071.P02, S071.P03, S071.P04, S071.P05, S071.N01, S071.N02 |  |
| S071-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `material` « Material » (ma) · src/legacy/App.jsx:20105 (MaterialMaBereich, src/modules/material/components/MaterialMaBereich.jsx) | S068, S069 | ALLOW | S071.P01, S071.P02, S071.P03, S071.P04, S071.P05, S071.N01, S071.N02 |  |

### S073 (étape 73, chapitre 15 « Kraftstoff traite une demande jusqu’au justificatif »)

*Source* : « Mitarbeiter → Anträge → Kraftstoff → Neue Anfrage »

*Note* : Neue Anfrage Kraftstoff, depuis Antraege.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S073-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032, S052, S053, S059 | ALLOW | S073.P01, S073.P02, S073.P03, S073.P04, S073.P05, S073.N01, S073.N02 |  |
| S073-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032, S052, S053, S059 | ALLOW | S073.P01, S073.P02, S073.P03, S073.P04, S073.P05, S073.N01, S073.N02 |  |
| S073-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032, S052, S053, S059 | ALLOW | S073.P01, S073.P02, S073.P03, S073.P04, S073.P05, S073.N01, S073.N02 |  |
| S073-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032, S052, S053, S059 | ALLOW | S073.P01, S073.P02, S073.P03, S073.P04, S073.P05, S073.N01, S073.N02 |  |
| S073-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S027, S028, S032, S052, S053, S059 | ALLOW | S073.P01, S073.P02, S073.P03, S073.P04, S073.P05, S073.N01, S073.N02 |  |

### S078 (étape 78, chapitre 16 « Nous constatons le travail et saisissons les heures »)

*Source* : « Einsatzleitung → Durchführung → Zeiterfassung »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S078-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028 | ALLOW | S078.P01, S078.P02, S078.P03, S078.P04, S078.P05, S078.N01, S078.N02 |  |
| S078-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028 | ALLOW | S078.P01, S078.P02, S078.P03, S078.P04, S078.P05, S078.N01, S078.N02 |  |
| S078-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028 | ALLOW | S078.P01, S078.P02, S078.P03, S078.P04, S078.P05, S078.N01, S078.N02 |  |
| S078-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028 | ALLOW | S078.P01, S078.P02, S078.P03, S078.P04, S078.P05, S078.N01, S078.N02 |  |
| S078-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028 | ALLOW | S078.P01, S078.P02, S078.P03, S078.P04, S078.P05, S078.N01, S078.N02 |  |

### S079 (étape 79, chapitre 16 « Nous constatons le travail et saisissons les heures »)

*Source* : « Mitarbeiter exerçant la fonction Sakra → mission du jour → Zeiterfassung de son équipe »

*Note* : Sakra (M01/A, M03/B, M05/C) ; Zeiterfassung de son equipe depuis la Sakra-Mappe (tab Heute).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S079-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S027, S028, S032, S078 | ALLOW | S079.P01, S079.P02, S079.P03, S079.N01, S079.N02 |  |
| S079-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S027, S028, S032, S078 | DENY | S079.DENY |  |
| S079-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S027, S028, S032, S078 | ALLOW | S079.P01, S079.P02, S079.P03, S079.N01, S079.N02 |  |
| S079-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S027, S028, S032, S078 | DENY | S079.DENY |  |
| S079-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S027, S028, S032, S078 | ALLOW | S079.P01, S079.P02, S079.P03, S079.N01, S079.N02 |  |

### S080 (étape 80, chapitre 16 « Nous constatons le travail et saisissons les heures »)

*Source* : « Profil habilité → Durchführung → Zeiterfassung → ligne de la personne »

*Note* : 'Profil habilite' generique ; resolu en Einsatzleitung par continuite avec S078 (meme ecran Durchfuehrung/Zeiterfassung).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S080-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028, S051, S078 | ALLOW | S080.P01, S080.P02, S080.P03, S080.P04, S080.P05, S080.N01, S080.N02, S080.N03 |  |
| S080-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028, S051, S078 | ALLOW | S080.P01, S080.P02, S080.P03, S080.P04, S080.P05, S080.N01, S080.N02, S080.N03 |  |
| S080-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028, S051, S078 | ALLOW | S080.P01, S080.P02, S080.P03, S080.P04, S080.P05, S080.N01, S080.N02, S080.N03 |  |
| S080-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028, S051, S078 | ALLOW | S080.P01, S080.P02, S080.P03, S080.P04, S080.P05, S080.N01, S080.N02, S080.N03 |  |
| S080-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S027, S028, S051, S078 | ALLOW | S080.P01, S080.P02, S080.P03, S080.P04, S080.P05, S080.N01, S080.N02, S080.N03 |  |

### S083 (étape 83, chapitre 16 « Nous constatons le travail et saisissons les heures »)

*Source* : « Profil autorisé → Abwesenheiten → Zeiterfassung → Abwesenheit über einen Zeitraum »

*Note* : 'Profil autorise bureau' generique ; resolu en Einsatzleitung (meme chaine Durchfuehrung/Zeiterfassung, volet Abwesenheit sur periode).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S083-M01 | M01 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S078 | ALLOW | S083.P01, S083.P02, S083.P03, S083.P04, S083.N01, S083.N02 |  |
| S083-M02 | M02 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S078 | ALLOW | S083.P01, S083.P02, S083.P03, S083.P04, S083.N01, S083.N02 |  |
| S083-M03 | M03 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S078 | ALLOW | S083.P01, S083.P02, S083.P03, S083.P04, S083.N01, S083.N02 |  |
| S083-M04 | M04 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S078 | ALLOW | S083.P01, S083.P02, S083.P03, S083.P04, S083.N01, S083.N02 |  |
| S083-M05 | M05 | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `abwesenheiten` « Abwesenheiten » (office) · src/legacy/App.jsx:5861 (AbwesenheitenView, src/modules/abwesenheit/components/AbwesenheitenView.jsx ; volet Zeiterfassung sicht='lohn') — ancres: `abw-volet, abw-volet-uebersicht, abw-volet-zeit` | S078 | ALLOW | S083.P01, S083.P02, S083.P03, S083.P04, S083.N01, S083.N02 |  |

### S087 (étape 87, chapitre 17 « Le LN de A est préparé et signé dans l’application »)

*Source* : « Appareil de la Sakra → document → geste Bauüberwacher »

*Note* : Sakra sur son appareil = Sakra du chantier A (chapitre 17 'Le LN de A'), soit M01 ; geste Bauueberwacher (signature document LNW), rattache a la Sakra-Mappe (tab Heute) a confirmer a l'ecran.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S087 | COMMUN | Mitarbeiter | p-sim5-m0x@josan-test.invalid (celui du chemin source) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S028, S085, S086 | ALLOW | S087.P01, S087.P02, S087.P03, S087.P04, S087.N01, S087.N02, S087.N03 |  |

### S088 (étape 88, chapitre 17 « Le LN de A est préparé et signé dans l’application »)

*Source* : « Document signé → An den LN-Manager zurück »

*Note* : 'Salarie' = la meme Sakra que S087 (M01, chantier A), document signe -> An den LN-Manager zurueck.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S088 | COMMUN | Mitarbeiter | p-sim5-m0x@josan-test.invalid (celui du chemin source) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | S084, S085, S086, S087 | ALLOW | S088.P01, S088.P02, S088.P03, S088.P04, S088.N01, S088.N02 |  |

### S089 (étape 89, chapitre 18 « B utilise le papier et C demande une correction »)

*Source* : « Mitarbeiter → Anträge → Leistungsnachweise »

*Note* : B : seul M03 est responsable LN ; Anträge -> Leistungsnachweise (volet MaStellungnahme/MaNkErklaerungen a confirmer a l'ecran selon le sous-cas).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S089-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S028, S084 | DENY | S089.DENY |  |
| S089-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S028, S084 | DENY | S089.DENY |  |
| S089-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S028, S084 | ALLOW | S089.P01, S089.P02, S089.P03, S089.P04, S089.P05, S089.N01, S089.N02, S089.N03 |  |
| S089-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S028, S084 | DENY | S089.DENY |  |
| S089-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S028, S084 | DENY | S089.DENY |  |

### S091 (étape 91, chapitre 18 « B utilise le papier et C demande une correction »)

*Source* : « Document LNW → Angaben stimmen nicht »

*Note* : 'Salarie terrain C' = M05 (Sakra chantier C), Angaben stimmen nicht.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S091 | COMMUN | Mitarbeiter | p-sim5-m0x@josan-test.invalid (celui du chemin source) | `antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S084, S085, S086 | ALLOW | S091.P01, S091.P02, S091.P03, S091.P04, S091.P05, S091.N01, S091.N02, S091.N03 |  |

### S098 (étape 98, chapitre 20 « Nous retrouvons le dossier commun et le Datencenter »)

*Source* : « Chaque profil de bureau → Baustellen-Postfach → A puis B et C »

*Note* : 'Chaque profil de bureau' generique ; representant retenu : Geschaeftsfuehrung (vue transverse des 3 chantiers), mais tout profil ayant acces au Baustellen-Postfach convient.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S098 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `postfach` « Baustellen-Postfach » (office) · src/legacy/App.jsx:5957 (BaustellenPostfach, src/modules/dateien/components/BaustellenPostfach.jsx) | — | ALLOW | S098.P01, S098.P02, S098.P03, S098.N01 |  |

### S099 (étape 99, chapitre 20 « Nous retrouvons le dossier commun et le Datencenter »)

*Source* : « Datencenter → Dokumente → recherche, Ansehen et Details »

*Note* : 'Datencenter' = continuite de S016 (Verwaltung y depose/controle deja) ; recherche, Ansehen et Details.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S099 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S099.P01, S099.P02, S099.P03, S099.N01, S099.N02 |  |

### S100 (étape 100, chapitre 20 « Nous retrouvons le dossier commun et le Datencenter »)

*Source* : « Datencenter → Dossiers puis Zu klären »

*Note* : Dossiers puis Zu klaeren.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S100 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S100.P01, S100.P02, S100.P03, S100.N01, S100.N02 |  |

### S101 (étape 101, chapitre 20 « Nous retrouvons le dossier commun et le Datencenter »)

*Source* : « Datencenter → document → Prüfen »

*Note* : Document -> Pruefen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S101 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S101.P01, S101.P02, S101.P03, S101.N01, S101.N02 |  |

### S102 (étape 102, chapitre 20 « Nous retrouvons le dossier commun et le Datencenter »)

*Source* : « Datencenter → Nachweis-Paket »

*Note* : Nachweis-Paket.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S102 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `datencenter` « Datencenter » (office) · src/legacy/App.jsx:5953 (DatencenterView, src/modules/datencenter/components/DatencenterView.jsx) | — | ALLOW | S102.P01, S102.P02, S102.P03, S102.N01, S102.N02 |  |

### S103 (étape 103, chapitre 21 « Nous préparons la checklist et le contrôle chantier »)

*Source* : « Einsatzleitung → Schicht ou Baustellen-Postfach → Checkliste »

*Note* : Checkliste accessible depuis la Schicht ou le Baustellen-Postfach.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S103 | COMMUN | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling`<br>`postfach` « Baustellen-Postfach » (office) · src/legacy/App.jsx:5957 (BaustellenPostfach, src/modules/dateien/components/BaustellenPostfach.jsx) | — | ALLOW | S103.P01, S103.P02, S103.P03, S103.N01, S103.N02 |  |

### S104 (étape 104, chapitre 21 « Nous préparons la checklist et le contrôle chantier »)

*Source* : « Checklist → Neue Version aus dem aktuellen Plan erzeugen »

*Note* : Checklist -> Neue Version aus dem aktuellen Plan erzeugen (continuite S103).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S104 | COMMUN | Einsatzleitung | p-rolle-einsatzleiter@josan-test.invalid | `plan` « Wochenplan » (office) · src/legacy/App.jsx:5746 (PlanEdit, legacy, le 'Kasten') — ancres: `kasten.soll, kasten.werkzeug, kasten.tag-uebertragen, kasten.zwilling` | — | ALLOW | S104.P01, S104.P02, S104.P03, S104.N01, S104.N02 |  |

### S108 (étape 108, chapitre 22 « Le QM traite un écart et sa mesure »)

*Source* : « Mitarbeiter → mission → Abweichung melden »

*Note* : Abweichung melden (MaAbweichungMelden, tab Heute).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S108-M01 | M01 | Mitarbeiter | p-sim5-m01@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | — | ALLOW | S108.P01, S108.P02, S108.P03, S108.N01, S108.N02 |  |
| S108-M02 | M02 | Mitarbeiter | p-sim5-m02@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | — | ALLOW | S108.P01, S108.P02, S108.P03, S108.N01, S108.N02 |  |
| S108-M03 | M03 | Mitarbeiter | p-sim5-m03@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | — | ALLOW | S108.P01, S108.P02, S108.P03, S108.N01, S108.N02 |  |
| S108-M04 | M04 | Mitarbeiter | p-sim5-m04@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | — | ALLOW | S108.P01, S108.P02, S108.P03, S108.N01, S108.N02 |  |
| S108-M05 | M05 | Mitarbeiter | p-sim5-m05@josan-test.invalid (compte S1 seule) | `heute` « Heute / Sakra-Mappe » (ma) · src/legacy/App.jsx:20023-20066 (LageMitarbeiter smart/index.js ; SakraMappe, src/components/SakraMappe.jsx, lazy ; AssistentFrage ; MaAbweichungMelden, src/modules/audit/components/MaAbweichungMelden.jsx) — ancres: `lage-ma.tor, heute.abweichung.tor, ma-dokument-tor` | — | ALLOW | S108.P01, S108.P02, S108.P03, S108.N01, S108.N02 |  |

### S112 (étape 112, chapitre 23 « Les collègues communiquent et se passent le travail »)

*Source* : « Mitarbeiter → Chat ; bureau → Mitteilungen »

*Note* : Chat cote salarie ; Mitteilungen cote bureau.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S112-M01 | M01 | Mitarbeiter _(alt: teamleiter)_ | p-sim5-m01@josan-test.invalid (compte S1 seule) | `chat` « Chat » (ma) · src/legacy/App.jsx:20074 (MaChat, l.21447, legacy ; MaAnschlaege, src/modules/anschlaege/components/MaAnschlaege.jsx)<br>`msgs` « Mitteilungen » (office) · src/legacy/App.jsx:5832/5841/5846 (DispoChatFaeden + DispoPosteingang, src/modules/chat/ ; MsgsView l.13685 legacy ; SchwarzesBrett l.13800, src/modules/anschlaege/components/SchwarzesBrett.jsx) | — | ALLOW | S112.P01, S112.P02, S112.P03, S112.N01 |  |
| S112-M02 | M02 | Mitarbeiter _(alt: teamleiter)_ | p-sim5-m02@josan-test.invalid (compte S1 seule) | `chat` « Chat » (ma) · src/legacy/App.jsx:20074 (MaChat, l.21447, legacy ; MaAnschlaege, src/modules/anschlaege/components/MaAnschlaege.jsx)<br>`msgs` « Mitteilungen » (office) · src/legacy/App.jsx:5832/5841/5846 (DispoChatFaeden + DispoPosteingang, src/modules/chat/ ; MsgsView l.13685 legacy ; SchwarzesBrett l.13800, src/modules/anschlaege/components/SchwarzesBrett.jsx) | — | ALLOW | S112.P01, S112.P02, S112.P03, S112.N01 |  |
| S112-M03 | M03 | Mitarbeiter _(alt: teamleiter)_ | p-sim5-m03@josan-test.invalid (compte S1 seule) | `chat` « Chat » (ma) · src/legacy/App.jsx:20074 (MaChat, l.21447, legacy ; MaAnschlaege, src/modules/anschlaege/components/MaAnschlaege.jsx)<br>`msgs` « Mitteilungen » (office) · src/legacy/App.jsx:5832/5841/5846 (DispoChatFaeden + DispoPosteingang, src/modules/chat/ ; MsgsView l.13685 legacy ; SchwarzesBrett l.13800, src/modules/anschlaege/components/SchwarzesBrett.jsx) | — | ALLOW | S112.P01, S112.P02, S112.P03, S112.N01 |  |
| S112-M04 | M04 | Mitarbeiter _(alt: teamleiter)_ | p-sim5-m04@josan-test.invalid (compte S1 seule) | `chat` « Chat » (ma) · src/legacy/App.jsx:20074 (MaChat, l.21447, legacy ; MaAnschlaege, src/modules/anschlaege/components/MaAnschlaege.jsx)<br>`msgs` « Mitteilungen » (office) · src/legacy/App.jsx:5832/5841/5846 (DispoChatFaeden + DispoPosteingang, src/modules/chat/ ; MsgsView l.13685 legacy ; SchwarzesBrett l.13800, src/modules/anschlaege/components/SchwarzesBrett.jsx) | — | ALLOW | S112.P01, S112.P02, S112.P03, S112.N01 |  |
| S112-M05 | M05 | Mitarbeiter _(alt: teamleiter)_ | p-sim5-m05@josan-test.invalid (compte S1 seule) | `chat` « Chat » (ma) · src/legacy/App.jsx:20074 (MaChat, l.21447, legacy ; MaAnschlaege, src/modules/anschlaege/components/MaAnschlaege.jsx)<br>`msgs` « Mitteilungen » (office) · src/legacy/App.jsx:5832/5841/5846 (DispoChatFaeden + DispoPosteingang, src/modules/chat/ ; MsgsView l.13685 legacy ; SchwarzesBrett l.13800, src/modules/anschlaege/components/SchwarzesBrett.jsx) | — | ALLOW | S112.P01, S112.P02, S112.P03, S112.N01 |  |

### S113 (étape 113, chapitre 23 « Les collègues communiquent et se passent le travail »)

*Source* : « Profil habilité → Schwarzes Brett ; salarié → affiche de la mission »

*Note* : Schwarzes Brett (office, src/modules/anschlaege/components/SchwarzesBrett.jsx, rendu dans Mitteilungen) ; affiche de la mission cote salarie = MaAnschlaege, DANS l'onglet Chat (pas un onglet separe). Role office resolu en Teamleiter (coordination des consignes collectives) ; alternative plausible Verwaltung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S113 | COMMUN | Teamleiter _(alt: mitarbeiter)_ | p-rolle-teamleiter@josan-test.invalid | `msgs` « Mitteilungen » (office) · src/legacy/App.jsx:5832/5841/5846 (DispoChatFaeden + DispoPosteingang, src/modules/chat/ ; MsgsView l.13685 legacy ; SchwarzesBrett l.13800, src/modules/anschlaege/components/SchwarzesBrett.jsx)<br>`chat` « Chat » (ma) · src/legacy/App.jsx:20074 (MaChat, l.21447, legacy ; MaAnschlaege, src/modules/anschlaege/components/MaAnschlaege.jsx) | — | ALLOW | S113.P01, S113.P02, S113.P03, S113.N01 |  |

### S114 (étape 114, chapitre 23 « Les collègues communiquent et se passent le travail »)

*Source* : « Teamleiter → Koordination ou Alle Aufgaben → Zuweisen »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S114 | COMMUN | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `koord` « Koordination » (office) · src/legacy/App.jsx:6097 (TeamleiterBereich, src/modules/koordination/components/TeamleiterBereich.jsx)<br>`todosall` « Alle Aufgaben » (office) · src/legacy/App.jsx:6097 (TeamleiterBereich, src/modules/koordination/components/TeamleiterBereich.jsx) | — | ALLOW | S114.P01, S114.P02, S114.P03, S114.N01 |  |

### S115 (étape 115, chapitre 23 « Les collègues communiquent et se passent le travail »)

*Source* : « Tâche → Prüfen ou Abschließen (geprüft), puis Zur Nachbesserung ou Unzureichend »

*Note* : Pruefen/Abschliessen/Zur Nachbesserung/Unzureichend (continuite S114).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S115 | COMMUN | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `koord` « Koordination » (office) · src/legacy/App.jsx:6097 (TeamleiterBereich, src/modules/koordination/components/TeamleiterBereich.jsx) | — | ALLOW | S115.P01, S115.P02, S115.P03, S115.N01, S115.N02 |  |

### S116 (étape 116, chapitre 23 « Les collègues communiquent et se passent le travail »)

*Source* : « Teamleiter → Ziele et Überwachung ; service → rapport ; direction → Berichte »

*Note* : Service (tout profil) remonte un rapport ; direction lit Berichte.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S116 | COMMUN | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `ziele` « Ziele » (office) · src/legacy/App.jsx:6097 (TeamleiterBereich, src/modules/koordination/components/TeamleiterBereich.jsx)<br>`ueberwachung` « Ueberwachung » (office) · src/legacy/App.jsx:6097 (TeamleiterBereich, src/modules/koordination/components/TeamleiterBereich.jsx)<br>`berichte` « Berichte » (office) · src/legacy/App.jsx:6123 (GfCockpit, src/modules/koordination/components/GfCockpit.jsx) | — | ALLOW | S116.P01, S116.P02, S116.P03, S116.N01, S116.N02 |  |

### S117 (étape 117, chapitre 23 « Les collègues communiquent et se passent le travail »)

*Source* : « Tous les profils de bureau → Showroom ; profil habilité → WhatsApp »

*Note* : 'Tous les profils de bureau' (Showroom, commun) ; 'profil habilite' (WhatsApp) resolu en reprenant un role de coordination (Einsatzleitung/Teamleiter) a confirmer a l'ecran.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S117 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `showroom` « Showroom » (office) · src/legacy/App.jsx:6158 (ShowroomView l.18175, legacy)<br>`wa` « WhatsApp » (office) · src/legacy/App.jsx:5761 (WhatsAppExport l.12821, legacy) | — | ALLOW | S117.P01, S117.P02, S117.P03, S117.N01, S117.N02 |  |

### S118 (étape 118, chapitre 24 « Nous demandons une Stellungnahme et examinons les faits »)

*Source* : « Profil habilité → Notation & Stellungnahme → Erfassen »

*Note* : 'Profil habilite' generique ; resolu en Teamleiter (coordination detecte/ouvre le dossier).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S118-M01 | M01 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S118.P01, S118.P02, S118.P03, S118.N01, S118.N02 |  |
| S118-M02 | M02 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S118.P01, S118.P02, S118.P03, S118.N01, S118.N02 |  |
| S118-M03 | M03 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S118.P01, S118.P02, S118.P03, S118.N01, S118.N02 |  |
| S118-M04 | M04 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S118.P01, S118.P02, S118.P03, S118.N01, S118.N02 |  |
| S118-M05 | M05 | Teamleiter | p-rolle-teamleiter@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S118.P01, S118.P02, S118.P03, S118.N01, S118.N02 |  |

### S119 (étape 119, chapitre 24 « Nous demandons une Stellungnahme et examinons les faits »)

*Source* : « Notation & Stellungnahme → dossier → Schuldfrage entscheiden »

*Note* : Schuldfrage entscheiden = decision de direction ; resolu en Geschaeftsfuehrung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S119 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S119.P01, S119.P02, S119.P03, S119.N01, S119.N02 |  |

### S120 (étape 120, chapitre 24 « Nous demandons une Stellungnahme et examinons les faits »)

*Source* : « Direction ou profil habilité → Noten-Übersicht → correction de la ligne »

*Note* : 'Direction ou profil habilite', correction de la ligne -> Geschaeftsfuehrung retenu.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S120 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `notation` « Notation & Stellungnahme » (office) · src/legacy/App.jsx:6152 (StellungnahmeBereich, src/modules/notation/components/StellungnahmeBereich.jsx) | — | ALLOW | S120.P01, S120.P02, S120.P03, S120.N01, S120.N02 |  |

### S121 (étape 121, chapitre 25 « Nous saisissons tous les coûts nécessaires »)

*Source* : « Verwaltung → Kosten → nouvelle Kostenposition »

*Note* : Nouvelle Kostenposition.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S121 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `kosten` « Kosten » (office) · src/legacy/App.jsx:6084 (VerwaltungBereich) | — | ALLOW | S121.P01, S121.P02, S121.P03, S121.N01 |  |

### S132 (étape 132, chapitre 27 « Nous utilisons Lage Josan et les décisions »)

*Source* : « Chaque profil de bureau → Lage »

*Note* : 'Chaque profil de bureau' generique ; Lage est commun a tous (ecran d'arrivee SMART), Geschaeftsfuehrung retenue comme representant.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S132 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S132.P01, S132.P02, S132.P03, S132.N01, S132.N02 |  |

### S133 (étape 133, chapitre 27 « Nous utilisons Lage Josan et les décisions »)

*Source* : « Lage → Deine Dossiers → Offen ou Aufgeschoben »

*Note* : Deine Dossiers -> Offen ou Aufgeschoben (continuite S132).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S133 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S133.P01, S133.P02, S133.P03, S133.N01 |  |

### S134 (étape 134, chapitre 27 « Nous utilisons Lage Josan et les décisions »)

*Source* : « Chaque profil → Josan-Assistent ou point d’entrée Josan »

*Note* : 'Chaque profil' generique, meme traitement que S132.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S134 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `assistent` « Josan-Assistent » (office) · src/legacy/App.jsx:5991 (AssistentFrage, src/modules/assistent/components/AssistentFrage.jsx) ; katalog l.6028 ; woerterbuch l.6029 (master seul) — ancres: `assistent.tor, katalog.tor, woerterbuch.tor` | — | ALLOW | S134.P01, S134.P02, S134.P03, S134.N01, S134.N02 |  |

### S135 (étape 135, chapitre 27 « Nous utilisons Lage Josan et les décisions »)

*Source* : « Geschäftsführung → Entscheidungen ; Teamleiter → radar Koordination ou cockpit autorisé »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S135 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `entscheidungen` « Entscheidungen » (office) · src/legacy/App.jsx:6123 (GfCockpit, src/modules/koordination/components/GfCockpit.jsx)<br>`koord` « Koordination » (office) · src/legacy/App.jsx:6097 (TeamleiterBereich, src/modules/koordination/components/TeamleiterBereich.jsx) | — | ALLOW | S135.P01, S135.P02, S135.P03, S135.N01, S135.N02 |  |

### S136 (étape 136, chapitre 28 « Nous terminons la semaine puis le mois »)

*Source* : « Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S136 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `quartal` « Wochen-Uebersicht » (office) · src/legacy/App.jsx:5753 (QuartalView l.12702, legacy)<br>`bilanz` « Wochenbilanz » (office) · src/legacy/App.jsx:5755 (Bilanz, src/modules/smart/components/BilanzSchirm.jsx)<br>`cockpit` « Cockpit » (office) · src/legacy/App.jsx:5741 (Cockpit, legacy, non extrait en module)<br>`monat` « Monat & Statistik » (office) · src/legacy/App.jsx (meme bloc Cockpit que 'cockpit', prop view='monat') | — | ALLOW | S136.P01, S136.P02, S136.P03, S136.N01, S136.N02 |  |

### S139 (étape 139, chapitre 28 « Nous terminons la semaine puis le mois »)

*Source* : « Responsables de A B et C → leurs modules »

*Note* : 'Responsables de A B et C' : transversal, chaque metier (Unterkunft, Fahrgemeinschaft, Fuhrpark, Material, Kraftstoff, LN-Management) revoit ses propres soldes/obligations ouverts pour A/B/C -- pas un profil unique. Verwaltung retenue comme fil (ferme les dossiers documentaires), chaque autre ligne verifie son propre perimetre.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S139 | COMMUN | Verwaltung | p-rolle-verwaltung@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx)<br>`fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx)<br>`fzliste` « Fahrzeugliste » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich, src/modules/fuhrpark/components/FuhrparkBereich.jsx, prop view)<br>`material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy)<br>`fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | — | ALLOW | S139.P01, S139.P02, S139.P03, S139.N01, S139.N02 | 🕐 |

### S140 (étape 140, chapitre 28 « Nous terminons la semaine puis le mois »)

*Source* : « Chaque profil de bureau → Dokumentation ; direction ou profil autorisé → Verlauf »

*Note* : 'Chaque profil de bureau' (Dokumentation, commun) ; 'direction ou profil autorise' (Verlauf, reserve Admin/GF/Teamleiter) -> Geschaeftsfuehrung retenue.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S140 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `dokumentation` « Dokumentation » (office) · src/legacy/App.jsx:5976 (DokumentationBereich, src/modules/dokumentation/components/DokumentationBereich.jsx)<br>`verlauf` « Verlauf (wer hat was getan) » (office) · src/legacy/App.jsx:5970 (VerlaufView, src/modules/verlauf/components/VerlaufView.jsx) | — | ALLOW | S140.P01, S140.P02, S140.P03, S140.N01, S140.N02 |  |

### S141 (étape 141, chapitre 29 « Nous faisons le dernier passage avec tous les profils »)

*Source* : « Tous les profils → menu, recherche, favoris et liens »

*Note* : 'Tous les profils' : verifie menu/recherche/favoris/liens sur chaque compte ; representant bureau = Geschaeftsfuehrung, plus un passage Mitarbeiter. Recoupe le crosscut X16 (langues/375px) que joue S5 sur ses propres comptes.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S141-M01 | M01 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S141.P01, S141.P02, S141.P03, S141.N01, S141.N02 |  |
| S141-M02 | M02 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S141.P01, S141.P02, S141.P03, S141.N01, S141.N02 |  |
| S141-M03 | M03 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S141.P01, S141.P02, S141.P03, S141.N01, S141.N02 |  |
| S141-M04 | M04 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S141.P01, S141.P02, S141.P03, S141.N01, S141.N02 |  |
| S141-M05 | M05 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S141.P01, S141.P02, S141.P03, S141.N01, S141.N02 |  |

### S142 (étape 142, chapitre 29 « Nous faisons le dernier passage avec tous les profils »)

*Source* : « Chaque compte → cloche et paramètres de notification »

*Note* : Cloche et parametres de notification : sur chaque compte (bureau -> Mein Konto, Mitarbeiter -> Profil).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S142-M01 | M01 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche`<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S142.P01, S142.P02, S142.P03, S142.P04, S142.N01, S142.N02 |  |
| S142-M02 | M02 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche`<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S142.P01, S142.P02, S142.P03, S142.P04, S142.N01, S142.N02 |  |
| S142-M03 | M03 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche`<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S142.P01, S142.P02, S142.P03, S142.P04, S142.N01, S142.N02 |  |
| S142-M04 | M04 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche`<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S142.P01, S142.P02, S142.P03, S142.P04, S142.N01, S142.N02 |  |
| S142-M05 | M05 | Geschaeftsfuehrung _(alt: mitarbeiter)_ | p-rolle-chefin@josan-test.invalid | `konto` « Mein Konto » (office) · src/legacy/App.jsx:6154 (KontoView l.17793, legacy ; modale Rollen l.17793+150) — ancres: `konto-eigene-akte, konto.zugang-suche`<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | — | ALLOW | S142.P01, S142.P02, S142.P03, S142.P04, S142.N01, S142.N02 |  |

### S143 (étape 143, chapitre 29 « Nous faisons le dernier passage avec tous les profils »)

*Source* : « Administrator → System-Health ; profils autorisés → Speicher »

*Note* : System-Health EST exclusif a l'Administrator dans le code (drole==='master', App.jsx l.5967) : ce n'est pas l'Administrator 'par commodite', c'est la seule porte. Speicher ouvert aux profils autorises.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S143 | COMMUN | Administrator | p-rolle-master@josan-test.invalid | `diagnose` « System-Health » (office) · src/legacy/App.jsx:5967 (DiagnoseView, src/modules/diagnose/components/DiagnoseView.jsx ; exclusif drole==master)<br>`speicher` « Speicher » (office) · src/legacy/App.jsx:5954 (SpeicherView l.14874, legacy) | — | ALLOW | S143.P01, S143.P02, S143.P03, S143.N01, S143.N02 |  |

### S144 (étape 144, chapitre 29 « Nous faisons le dernier passage avec tous les profils »)

*Source* : « Tous les collègues autour de A B et C »

*Note* : Clotures narrative/transverse de fin de campagne ; pas d'ecran unique nouveau -- retour sur Lage comme synthese. A confirmer/affiner a l'ecran.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S144 | COMMUN | Geschaeftsfuehrung | p-rolle-chefin@josan-test.invalid | `lage` « Lage » (office) · src/legacy/App.jsx:5705 (LageSchirm, src/modules/smart/index.js) — ancres: `lage.tor` | — | ALLOW | S144.P01, S144.P02, S144.P03, S144.N01, S144.N02 |  |

## S2 — contre-épreuve (lohn, lnb, qm)

### S008 (étape 8, chapitre 2 « Nous préparons les personnes et les règles »)

*Source* : « Lohnbuchhaltung → Stundenlöhne puis Lohn (automatisch) → Konditionen »

*Note* : Stundenloehne puis Lohn (automatisch) -> Konditionen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S008-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `loehne` « Stundenloehne » (office) · src/legacy/App.jsx:5902 (LohnSaetzeView l.14281, legacy) — ancres: `barem.satz, barem.feinjustierung`<br>`lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S008.P01, S008.P02, S008.P03, S008.N01, S008.N02 |  |
| S008-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `loehne` « Stundenloehne » (office) · src/legacy/App.jsx:5902 (LohnSaetzeView l.14281, legacy) — ancres: `barem.satz, barem.feinjustierung`<br>`lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S008.P01, S008.P02, S008.P03, S008.N01, S008.N02 |  |
| S008-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `loehne` « Stundenloehne » (office) · src/legacy/App.jsx:5902 (LohnSaetzeView l.14281, legacy) — ancres: `barem.satz, barem.feinjustierung`<br>`lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S008.P01, S008.P02, S008.P03, S008.N01, S008.N02 |  |
| S008-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `loehne` « Stundenloehne » (office) · src/legacy/App.jsx:5902 (LohnSaetzeView l.14281, legacy) — ancres: `barem.satz, barem.feinjustierung`<br>`lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S008.P01, S008.P02, S008.P03, S008.N01, S008.N02 |  |
| S008-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `loehne` « Stundenloehne » (office) · src/legacy/App.jsx:5902 (LohnSaetzeView l.14281, legacy) — ancres: `barem.satz, barem.feinjustierung`<br>`lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S008.P01, S008.P02, S008.P03, S008.N01, S008.N02 |  |

### S081 (étape 81, chapitre 16 « Nous constatons le travail et saisissons les heures »)

*Source* : « Lohnbuchhaltung, LN-Management ou direction habilitée → Zeiterfassung → Freigeben »

*Note* : Freigeben ; role explicitement partage Lohnbuchhaltung/LN-Management/direction habilitee, primaire retenu : Lohnbuchhaltung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S081-M01 | M01 | Lohnbuchhaltung _(alt: lnb)_ | p-rolle-lohn@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080 | ALLOW | S081.P01, S081.P02, S081.P03, S081.P04, S081.P05, S081.N01, S081.N02 |  |
| S081-M02 | M02 | Lohnbuchhaltung _(alt: lnb)_ | p-rolle-lohn@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080 | ALLOW | S081.P01, S081.P02, S081.P03, S081.P04, S081.P05, S081.N01, S081.N02 |  |
| S081-M03 | M03 | Lohnbuchhaltung _(alt: lnb)_ | p-rolle-lohn@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080 | ALLOW | S081.P01, S081.P02, S081.P03, S081.P04, S081.P05, S081.N01, S081.N02 |  |
| S081-M04 | M04 | Lohnbuchhaltung _(alt: lnb)_ | p-rolle-lohn@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080 | ALLOW | S081.P01, S081.P02, S081.P03, S081.P04, S081.P05, S081.N01, S081.N02 |  |
| S081-M05 | M05 | Lohnbuchhaltung _(alt: lnb)_ | p-rolle-lohn@josan-test.invalid | `durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080 | ALLOW | S081.P01, S081.P02, S081.P03, S081.P04, S081.P05, S081.N01, S081.N02 |  |

### S082 (étape 82, chapitre 16 « Nous constatons le travail et saisissons les heures »)

*Source* : « Lohnbuchhaltung → Lohn-Monat → Zeiterfassung, ou la porte Zeiterfassung disponible »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S082-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy)<br>`durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080, S081 | ALLOW | S082.P01, S082.P02, S082.P03, S082.P04, S082.P05, S082.N01, S082.N02 |  |
| S082-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy)<br>`durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080, S081 | ALLOW | S082.P01, S082.P02, S082.P03, S082.P04, S082.P05, S082.N01, S082.N02 |  |
| S082-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy)<br>`durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080, S081 | ALLOW | S082.P01, S082.P02, S082.P03, S082.P04, S082.P05, S082.N01, S082.N02 |  |
| S082-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy)<br>`durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080, S081 | ALLOW | S082.P01, S082.P02, S082.P03, S082.P04, S082.P05, S082.N01, S082.N02 |  |
| S082-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy)<br>`durchfuehrung` « Durchfuehrung » (office) · src/legacy/App.jsx:5780 (Zeiterfassung sicht='durchfuehrung', src/modules/zeitbefund/components/Zeiterfassung.jsx) — ancres: `df-volet, df-volet-board, df-volet-zeit` | S080, S081 | ALLOW | S082.P01, S082.P02, S082.P03, S082.P04, S082.P05, S082.N01, S082.N02 |  |

### S084 (étape 84, chapitre 17 « Le LN de A est préparé et signé dans l’application »)

*Source* : « LN-Management → Leistungsnachweise → LNW-Vorbereitung »

*Note* : LNW-Vorbereitung.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S084 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S009, S027, S028, S080, S081 | ALLOW | S084.P01, S084.P02, S084.P03, S084.P04, S084.N01, S084.N02 |  |

### S085 (étape 85, chapitre 17 « Le LN de A est préparé et signé dans l’application »)

*Source* : « Document LNW ouvert → Bearbeiten »

*Note* : Document LNW ouvert -> Bearbeiten (continuite S084).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S085 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S084 | ALLOW | S085.P01, S085.P02, S085.P03, S085.P04, S085.P05, S085.N01, S085.N02 |  |

### S086 (étape 86, chapitre 17 « Le LN de A est préparé et signé dans l’application »)

*Source* : « LNW-Vorbereitung → An den Sakra senden, ou document → In der App senden »

*Note* : An den Sakra senden / In der App senden (continuite S084-085).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S086 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S028, S032, S084, S085 | ALLOW | S086.P01, S086.P02, S086.P03, S086.P04, S086.P05, S086.N01, S086.N02 |  |

### S090 (étape 90, chapitre 18 « B utilise le papier et C demande une correction »)

*Source* : « LN-Management → Leistungsnachweise → Nach Tag ou dossier concerné »

*Note* : Ohne LN (Zeitraum) puis Zuordnen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S090-M01 | M01 | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S089 | ALLOW | S090.P01, S090.P02, S090.P03, S090.P04, S090.P05, S090.N01, S090.N02, S090.N03 |  |
| S090-M02 | M02 | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S089 | ALLOW | S090.P01, S090.P02, S090.P03, S090.P04, S090.P05, S090.N01, S090.N02, S090.N03 |  |
| S090-M03 | M03 | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S089 | ALLOW | S090.P01, S090.P02, S090.P03, S090.P04, S090.P05, S090.N01, S090.N02, S090.N03 |  |
| S090-M04 | M04 | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S089 | ALLOW | S090.P01, S090.P02, S090.P03, S090.P04, S090.P05, S090.N01, S090.N02, S090.N03 |  |
| S090-M05 | M05 | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S089 | ALLOW | S090.P01, S090.P02, S090.P03, S090.P04, S090.P05, S090.N01, S090.N02, S090.N03 |  |

### S092 (étape 92, chapitre 18 « B utilise le papier et C demande une correction »)

*Source* : « LN-Management → Ohne LN (Zeitraum), puis Zuordnen »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S092 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | S027, S084, S089 | ALLOW | S092.P01, S092.P02, S092.P03, S092.P04, S092.N01, S092.N02, S092.N03 |  |

### S093 (étape 93, chapitre 18 « B utilise le papier et C demande une correction »)

*Source* : « Leistungsnachweise → Postfach, Dossier, Sakra-Kanal, Sakra-Qualität, Dateien et Verlauf »

*Note* : Postfach, Dossier, Sakra-Kanal, Sakra-Qualitaet, Dateien et Verlauf : onglets internes de LnManagementView.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S093 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | — | ALLOW | S093.P01, S093.P02, S093.P03, S093.N01, S093.N02 |  |

### S094 (étape 94, chapitre 19 « Nous rapprochons les factures et le Nachtrag de C »)

*Source* : « Profil autorisé → Baustellen-Postfach → Rechnung, puis LN-Management → Rechnungen »

*Note* : 'Profil autorise' generique pour le depot (Postfach, commun) ; LN-Management explicitement nomme pour Rechnungen -> retenu comme acteur principal.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S094 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `postfach` « Baustellen-Postfach » (office) · src/legacy/App.jsx:5957 (BaustellenPostfach, src/modules/dateien/components/BaustellenPostfach.jsx)<br>`ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | — | ALLOW | S094.P01, S094.P02, S094.P03, S094.N01, S094.N02, S094.N03 |  |

### S095 (étape 95, chapitre 19 « Nous rapprochons les factures et le Nachtrag de C »)

*Source* : « LN-Management → Rechnungen → Bestätigen & RE setzen »

*Note* : Rechnungen -> Bestaetigen & RE setzen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S095 | COMMUN | LN-Management | p-rolle-lnb@josan-test.invalid | `ln` « Leistungsnachweise » (office) · src/legacy/App.jsx:5945 (LnManagementView, src/modules/ln/components/LnManagementView.jsx ; LnDossierMontage + LNView klassisch) | — | ALLOW | S095.P01, S095.P02, S095.P03, S095.N01, S095.N02 |  |

### S105 (étape 105, chapitre 21 « Nous préparons la checklist et le contrôle chantier »)

*Source* : « Profil habilité dont Qualitätsmanagement → Kontrolle vorbereiten → QM-Freigabe »

*Note* : Qualitaetsmanagement explicitement inclus dans 'Profil habilite dont...'.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S105 | COMMUN | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `qmcockpit` « QM-Uebersicht » (office) · src/legacy/App.jsx:5731 (QmUebersicht, src/modules/audit/components/QmUebersicht.jsx) — ancres: `qmcockpit.tor` | — | ALLOW | S105.P01, S105.P02, S105.P03, S105.N01 |  |

### S106 (étape 106, chapitre 21 « Nous préparons la checklist et le contrôle chantier »)

*Source* : « Kontrolle vorbereiten → Umfang der Kontrolle → choix des jours → Kontrollbogen vorbereiten »

*Note* : Kontrolle vorbereiten -> Umfang -> choix des jours -> Kontrollbogen (continuite S105).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S106 | COMMUN | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `qmcockpit` « QM-Uebersicht » (office) · src/legacy/App.jsx:5731 (QmUebersicht, src/modules/audit/components/QmUebersicht.jsx) — ancres: `qmcockpit.tor` | — | ALLOW | S106.P01, S106.P02, S106.P03, S106.N01, S106.N02 |  |

### S107 (étape 107, chapitre 21 « Nous préparons la checklist et le contrôle chantier »)

*Source* : « Document de contrôle → retour papier signé ; QM → dossier du chantier »

*Note* : Retour papier signe = geste externe (pas de compte Josan) ; QM reprend ensuite dans le dossier du chantier.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S107 | COMMUN | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `qmcockpit` « QM-Uebersicht » (office) · src/legacy/App.jsx:5731 (QmUebersicht, src/modules/audit/components/QmUebersicht.jsx) — ancres: `qmcockpit.tor`<br>`abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S107.P01, S107.P02, S107.P03, S107.N01, S107.N02, S107.N03 |  |

### S109 (étape 109, chapitre 22 « Le QM traite un écart et sa mesure »)

*Source* : « Qualitätsmanagement → Abweichungen & Maßnahmen → dossier »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S109-M01 | M01 | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S109.P01, S109.P02, S109.P03, S109.N01, S109.N02 |  |
| S109-M02 | M02 | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S109.P01, S109.P02, S109.P03, S109.N01, S109.N02 |  |
| S109-M03 | M03 | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S109.P01, S109.P02, S109.P03, S109.N01, S109.N02 |  |
| S109-M04 | M04 | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S109.P01, S109.P02, S109.P03, S109.N01, S109.N02 |  |
| S109-M05 | M05 | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S109.P01, S109.P02, S109.P03, S109.N01, S109.N02 |  |

### S110 (étape 110, chapitre 22 « Le QM traite un écart et sa mesure »)

*Source* : « Dossier qualité → Maßnahme hinzufügen puis Korrektur melden et Wirksamkeit prüfen »

*Note* : Massnahme hinzufuegen puis Korrektur melden et Wirksamkeit pruefen (continuite S109).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S110 | COMMUN | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor` | — | ALLOW | S110.P01, S110.P02, S110.P03, S110.P04, S110.N01, S110.N02 |  |

### S111 (étape 111, chapitre 22 « Le QM traite un écart et sa mesure »)

*Source* : « Profil habilité → Wieder öffnen ; QM → Audit-Mappe »

*Note* : Wieder oeffnen (Abweichungen) ; Audit-Mappe.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S111 | COMMUN | Qualitaetsmanagement | p-rolle-qm@josan-test.invalid | `abweichungen` « Abweichungen & Massnahmen » (office) · src/legacy/App.jsx:6033 (NkRegister, src/modules/audit/components/NkRegister.jsx) — ancres: `abweichungen.tor`<br>`auditmappe` « Audit-Mappe » (office) · src/legacy/App.jsx:5733 (AuditMappe, src/modules/audit/components/AuditMappe.jsx) — ancres: `auditmappe.tor` | — | ALLOW | S111.P01, S111.P02, S111.P03, S111.N01, S111.N02 |  |

### S126 (étape 126, chapitre 26 « La paie reprend les heures et les absences »)

*Source* : « Lohnbuchhaltung → Lohn (automatisch) → Lohn-Monat »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S126-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S126.P01, S126.P02, S126.P03, S126.N01, S126.N02 | 🕐 |
| S126-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S126.P01, S126.P02, S126.P03, S126.N01, S126.N02 | 🕐 |
| S126-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S126.P01, S126.P02, S126.P03, S126.N01, S126.N02 | 🕐 |
| S126-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S126.P01, S126.P02, S126.P03, S126.N01, S126.N02 | 🕐 |
| S126-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S126.P01, S126.P02, S126.P03, S126.N01, S126.N02 | 🕐 |

### S127 (étape 127, chapitre 26 « La paie reprend les heures et les absences »)

*Source* : « Lohn (automatisch) → Nachweis et Mitarbeiter-Verlauf »

*Note* : Nachweis et Mitarbeiter-Verlauf (continuite S126).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S127-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S127.P01, S127.P02, S127.P03, S127.N01, S127.N02 | 🕐 |
| S127-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S127.P01, S127.P02, S127.P03, S127.N01, S127.N02 | 🕐 |
| S127-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S127.P01, S127.P02, S127.P03, S127.N01, S127.N02 | 🕐 |
| S127-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S127.P01, S127.P02, S127.P03, S127.N01, S127.N02 | 🕐 |
| S127-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S127.P01, S127.P02, S127.P03, S127.N01, S127.N02 | 🕐 |

### S128 (étape 128, chapitre 26 « La paie reprend les heures et les absences »)

*Source* : « Lohnbuchhaltung → Lohn (automatisch) → Büro »

*Note* : Buero (continuite chapitre paie).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S128-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S128.P01, S128.P02, S128.P03, S128.N01, S128.N02 | 🕐 |
| S128-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S128.P01, S128.P02, S128.P03, S128.N01, S128.N02 | 🕐 |
| S128-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S128.P01, S128.P02, S128.P03, S128.N01, S128.N02 | 🕐 |
| S128-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S128.P01, S128.P02, S128.P03, S128.N01, S128.N02 | 🕐 |
| S128-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S128.P01, S128.P02, S128.P03, S128.N01, S128.N02 | 🕐 |

### S129 (étape 129, chapitre 26 « La paie reprend les heures et les absences »)

*Source* : « Lohn (automatisch) → Abzüge »

*Note* : Abzuege (continuite).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S129-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S129.P01, S129.P02, S129.P03, S129.N01, S129.N02 | 🕐 |
| S129-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S129.P01, S129.P02, S129.P03, S129.N01, S129.N02 | 🕐 |
| S129-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S129.P01, S129.P02, S129.P03, S129.N01, S129.N02 | 🕐 |
| S129-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S129.P01, S129.P02, S129.P03, S129.N01, S129.N02 | 🕐 |
| S129-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnauto` « Lohn (automatisch) » (office) · src/legacy/App.jsx:5913 (LohnBereich, src/modules/lohn/components/LohnBereich.jsx) | — | ALLOW | S129.P01, S129.P02, S129.P03, S129.N01, S129.N02 | 🕐 |

### S130 (étape 130, chapitre 26 « La paie reprend les heures et les absences »)

*Source* : « Lohn (automatisch) → Lohn-Monat → Freigeben puis export »

*Note* : Freigeben puis export.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S130-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S130.P01, S130.P02, S130.P03, S130.N01, S130.N02 | 🕐 |
| S130-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S130.P01, S130.P02, S130.P03, S130.N01, S130.N02 | 🕐 |
| S130-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S130.P01, S130.P02, S130.P03, S130.N01, S130.N02 | 🕐 |
| S130-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S130.P01, S130.P02, S130.P03, S130.N01, S130.N02 | 🕐 |
| S130-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S130.P01, S130.P02, S130.P03, S130.N01, S130.N02 | 🕐 |

### S131 (étape 131, chapitre 26 « La paie reprend les heures et les absences »)

*Source* : « Lohnbuchhaltung → Lohnabrechnungen ; salarié → Profil → Meine Lohnabrechnungen »

*Note* : Lohnabrechnungen (bureau) ; salarie -> Profil -> Meine Lohnabrechnungen (MaProfil).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S131-M01 | M01 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohn` « Lohnabrechnungen » (office) · src/legacy/App.jsx:5892 (LohnView l.13883, legacy) | — | ALLOW | S131.P01, S131.P02, S131.P03, S131.N01 | 🕐 |
| S131-M02 | M02 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohn` « Lohnabrechnungen » (office) · src/legacy/App.jsx:5892 (LohnView l.13883, legacy) | — | ALLOW | S131.P01, S131.P02, S131.P03, S131.N01 | 🕐 |
| S131-M03 | M03 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohn` « Lohnabrechnungen » (office) · src/legacy/App.jsx:5892 (LohnView l.13883, legacy) | — | ALLOW | S131.P01, S131.P02, S131.P03, S131.N01 | 🕐 |
| S131-M04 | M04 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohn` « Lohnabrechnungen » (office) · src/legacy/App.jsx:5892 (LohnView l.13883, legacy) | — | ALLOW | S131.P01, S131.P02, S131.P03, S131.N01 | 🕐 |
| S131-M05 | M05 | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohn` « Lohnabrechnungen » (office) · src/legacy/App.jsx:5892 (LohnView l.13883, legacy) | — | ALLOW | S131.P01, S131.P02, S131.P03, S131.N01 | 🕐 |

### S137 (étape 137, chapitre 28 « Nous terminons la semaine puis le mois »)

*Source* : « Lohnbuchhaltung ou direction habilitée → Lohn-Monat → Monatsabschluss »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S137 | COMMUN | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S137.P01, S137.P02, S137.P03, S137.N01, S137.N02 | 🕐 |

### S138 (étape 138, chapitre 28 « Nous terminons la semaine puis le mois »)

*Source* : « Profil habilité → mois clos → réouverture ou Nachtrag de décompte »

*Note* : Reouverture ou Nachtrag de decompte apres cloture (continuite S137).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S138 | COMMUN | Lohnbuchhaltung | p-rolle-lohn@josan-test.invalid | `lohnmonat` « Lohn-Monat » (office) · src/legacy/App.jsx:5900 (LohnMonatView l.16248, legacy) | — | ALLOW | S138.P01, S138.P02, S138.P03, S138.N01, S138.N02 | 🕐 |

## S3 — droits (projektmanager, statistiker, kraftstoff)

### S023 (étape 23, chapitre 5 « Nous ouvrons les projets et examinons la commande »)

*Source* : « Projektmanager → Projekte & Nachträge → création du projet »

*Note* : Creation du projet.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S023 | COMMUN | Projektmanager | p-rolle-projektmanager@josan-test.invalid | `projekte` « Projekte & Nachtraege » (office) · src/legacy/App.jsx:6038 (ProjekteBereich, src/modules/projekte/components/ProjekteBereich.jsx) | — | ALLOW | S023.P01, S023.P02, S023.N01, S023.N02 |  |

### S024 (étape 24, chapitre 5 « Nous ouvrons les projets et examinons la commande »)

*Source* : « Projektmanager → Projekte & Nachträge → Kundenkatalog »

*Note* : Onglet/volet Kundenkatalog de Projekte & Nachtraege.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S024 | COMMUN | Projektmanager | p-rolle-projektmanager@josan-test.invalid | `projekte` « Projekte & Nachtraege » (office) · src/legacy/App.jsx:6038 (ProjekteBereich, src/modules/projekte/components/ProjekteBereich.jsx) | — | ALLOW | S024.P01, S024.P02, S024.N01, S024.N02 |  |

### S025 (étape 25, chapitre 5 « Nous ouvrons les projets et examinons la commande »)

*Source* : « Projektmanager → projet C → Machbarkeit prüfen »

*Note* : Projet C -> Machbarkeit pruefen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S025 | COMMUN | Projektmanager | p-rolle-projektmanager@josan-test.invalid | `projekte` « Projekte & Nachtraege » (office) · src/legacy/App.jsx:6038 (ProjekteBereich, src/modules/projekte/components/ProjekteBereich.jsx) | — | ALLOW | S025.P01, S025.P02, S025.N01, S025.N02 |  |

### S026 (étape 26, chapitre 5 « Nous ouvrons les projets et examinons la commande »)

*Source* : « Projet C → Soll puis Nachtrag-Kandidaten »

*Note* : Continuation directe de S023-025 (acteur note 'Projet C' = objet, pas un role nouveau).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S026 | COMMUN | Projektmanager | p-rolle-projektmanager@josan-test.invalid | `projekte` « Projekte & Nachtraege » (office) · src/legacy/App.jsx:6038 (ProjekteBereich, src/modules/projekte/components/ProjekteBereich.jsx) | — | ALLOW | S026.P01, S026.P02, S026.N01, S026.N02 |  |

### S074 (étape 74, chapitre 15 « Kraftstoff traite une demande jusqu’au justificatif »)

*Source* : « Kraftstoff → Anfragen »

*Note* : Anfragen, ecran Leitstand Kraftstoff.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S074-M01 | M01 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S073 | ALLOW | S074.P01, S074.P02, S074.P03, S074.P04, S074.N01, S074.N02 |  |
| S074-M02 | M02 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S073 | ALLOW | S074.P01, S074.P02, S074.P03, S074.P04, S074.N01, S074.N02 |  |
| S074-M03 | M03 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S073 | ALLOW | S074.P01, S074.P02, S074.P03, S074.P04, S074.N01, S074.N02 |  |
| S074-M04 | M04 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S073 | ALLOW | S074.P01, S074.P02, S074.P03, S074.P04, S074.N01, S074.N02 |  |
| S074-M05 | M05 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S073 | ALLOW | S074.P01, S074.P02, S074.P03, S074.P04, S074.N01, S074.N02 |  |

### S075 (étape 75, chapitre 15 « Kraftstoff traite une demande jusqu’au justificatif »)

*Source* : « Kraftstoff → demande ; salarié → Meine Anfragen → dépôt du justificatif »

*Note* : Kraftstoff traite la demande ; le salarie depose son justificatif via Meine Anfragen (Antraege).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S075-M01 | M01 | Kraftstoff _(alt: mitarbeiter)_ | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand`<br>`antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S073, S074 | ALLOW | S075.P01, S075.P02, S075.P03, S075.P04, S075.N01, S075.N02 |  |
| S075-M02 | M02 | Kraftstoff _(alt: mitarbeiter)_ | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand`<br>`antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S073, S074 | ALLOW | S075.P01, S075.P02, S075.P03, S075.P04, S075.N01, S075.N02 |  |
| S075-M03 | M03 | Kraftstoff _(alt: mitarbeiter)_ | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand`<br>`antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S073, S074 | ALLOW | S075.P01, S075.P02, S075.P03, S075.P04, S075.N01, S075.N02 |  |
| S075-M04 | M04 | Kraftstoff _(alt: mitarbeiter)_ | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand`<br>`antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S073, S074 | ALLOW | S075.P01, S075.P02, S075.P03, S075.P04, S075.N01, S075.N02 |  |
| S075-M05 | M05 | Kraftstoff _(alt: mitarbeiter)_ | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand`<br>`antr` « Antraege (cote Mitarbeiter) » (ma) · src/legacy/App.jsx:20085-20104 (MaAntraege, l.21529, legacy ; MaStellungnahme, src/modules/notation/components/MaStellungnahme.jsx ; MaNkErklaerungen, src/modules/audit/components/MaNkErklaerungen.jsx) | S073, S074 | ALLOW | S075.P01, S075.P02, S075.P03, S075.P04, S075.N01, S075.N02 |  |

### S076 (étape 76, chapitre 15 « Kraftstoff traite une demande jusqu’au justificatif »)

*Source* : « Kraftstoff → Belege & Konten »

*Note* : Belege & Konten.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S076-M01 | M01 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075 | ALLOW | S076.P01, S076.P02, S076.P03, S076.P04, S076.P05, S076.N01, S076.N02, S076.N03 |  |
| S076-M02 | M02 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075 | ALLOW | S076.P01, S076.P02, S076.P03, S076.P04, S076.P05, S076.N01, S076.N02, S076.N03 |  |
| S076-M03 | M03 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075 | ALLOW | S076.P01, S076.P02, S076.P03, S076.P04, S076.P05, S076.N01, S076.N02, S076.N03 |  |
| S076-M04 | M04 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075 | ALLOW | S076.P01, S076.P02, S076.P03, S076.P04, S076.P05, S076.N01, S076.N02, S076.N03 |  |
| S076-M05 | M05 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075 | ALLOW | S076.P01, S076.P02, S076.P03, S076.P04, S076.P05, S076.N01, S076.N02, S076.N03 |  |

### S077 (étape 77, chapitre 15 « Kraftstoff traite une demande jusqu’au justificatif »)

*Source* : « Kraftstoff → Zuordnung, Rückzahlungen, Verbrauch et Bericht »

*Note* : Zuordnung, Rueckzahlungen, Verbrauch et Bericht.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S077-M01 | M01 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075, S076 | ALLOW | S077.P01, S077.P02, S077.P03, S077.P04, S077.P05, S077.N01, S077.N02 |  |
| S077-M02 | M02 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075, S076 | ALLOW | S077.P01, S077.P02, S077.P03, S077.P04, S077.P05, S077.N01, S077.N02 |  |
| S077-M03 | M03 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075, S076 | ALLOW | S077.P01, S077.P02, S077.P03, S077.P04, S077.P05, S077.N01, S077.N02 |  |
| S077-M04 | M04 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075, S076 | ALLOW | S077.P01, S077.P02, S077.P03, S077.P04, S077.P05, S077.N01, S077.N02 |  |
| S077-M05 | M05 | Kraftstoff | p-rolle-kraftstoff@josan-test.invalid | `fuel` « Kraftstoff » (office) · src/legacy/App.jsx:5756 (KraftstoffFuelView l.15018, legacy) — ancres: `kraftstoff.leitstand` | S075, S076 | ALLOW | S077.P01, S077.P02, S077.P03, S077.P04, S077.P05, S077.N01, S077.N02 |  |

### S096 (étape 96, chapitre 19 « Nous rapprochons les factures et le Nachtrag de C »)

*Source* : « Projektmanager → projet C → Nachtrag-Kandidaten ou Nachtrag frei erfassen »

*Note* : Nachtrag-Kandidaten ou Nachtrag frei erfassen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S096 | COMMUN | Projektmanager | p-rolle-projektmanager@josan-test.invalid | `projekte` « Projekte & Nachtraege » (office) · src/legacy/App.jsx:6038 (ProjekteBereich, src/modules/projekte/components/ProjekteBereich.jsx) | — | ALLOW | S096.P01, S096.P02, S096.P03, S096.N01, S096.N02 |  |

### S097 (étape 97, chapitre 19 « Nous rapprochons les factures et le Nachtrag de C »)

*Source* : « Projet C → Nachträge puis Statistiker → Rentabilität je Baustelle »

*Note* : Nachtraege (Projektmanager) puis Rentabilitaet je Baustelle (Statistiker) ; primaire retenu Statistiker (ecran final nomme).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S097 | COMMUN | Statistiker _(alt: projektmanager)_ | p-rolle-statistiker@josan-test.invalid | `rentab` « Rentabilitaet je Baustelle » (office) · src/legacy/App.jsx:5934 (StatistikBereich, src/modules/statistik/components/StatistikBereich.jsx)<br>`projekte` « Projekte & Nachtraege » (office) · src/legacy/App.jsx:6038 (ProjekteBereich, src/modules/projekte/components/ProjekteBereich.jsx) | — | ALLOW | S097.P01, S097.P02, S097.P03, S097.N01, S097.N02 |  |

### S122 (étape 122, chapitre 25 « Nous saisissons tous les coûts nécessaires »)

*Source* : « Statistiker → Kostenmodell → Eigene Kosten erfassen »

*Note* : Eigene Kosten erfassen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S122 | COMMUN | Statistiker | p-rolle-statistiker@josan-test.invalid | `statkosten` « Kostenmodell » (office) · src/legacy/App.jsx:5934 (StatistikBereich) | — | ALLOW | S122.P01, S122.P02, S122.P03, S122.N01, S122.N02 |  |

### S123 (étape 123, chapitre 25 « Nous saisissons tous les coûts nécessaires »)

*Source* : « Statistiker → Kosten-Zuordnung »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S123 | COMMUN | Statistiker | p-rolle-statistiker@josan-test.invalid | `statzuord` « Kosten-Zuordnung » (office) · src/legacy/App.jsx:5934 (StatistikBereich) | — | ALLOW | S123.P01, S123.P02, S123.P03, S123.N01, S123.N02 |  |

### S124 (étape 124, chapitre 25 « Nous saisissons tous les coûts nécessaires »)

*Source* : « Services concernés puis Statistiker → Kosten-Inventar et Kostenmodell »

*Note* : 'Services concernes' alimentent, Statistiker tient l'ecran Kosten-Inventar et Kostenmodell.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S124 | COMMUN | Statistiker | p-rolle-statistiker@josan-test.invalid | `statkosten` « Kostenmodell » (office) · src/legacy/App.jsx:5934 (StatistikBereich) | — | ALLOW | S124.P01, S124.P02, S124.P03, S124.N01, S124.N02 |  |

### S125 (étape 125, chapitre 25 « Nous saisissons tous les coûts nécessaires »)

*Source* : « Statistiker → Rentabilität je Baustelle puis Wirtschaft »

*Note* : Rentabilitaet je Baustelle puis Wirtschaft.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S125 | COMMUN | Statistiker | p-rolle-statistiker@josan-test.invalid | `rentab` « Rentabilitaet je Baustelle » (office) · src/legacy/App.jsx:5934 (StatistikBereich, src/modules/statistik/components/StatistikBereich.jsx)<br>`defizit` « Wirtschaft » (office) · src/legacy/App.jsx:5934 (StatistikBereich) | — | ALLOW | S125.P01, S125.P02, S125.P03, S125.N01, S125.N02 |  |

## S4 — chiffres (fuhrpark, material)

### S052 (étape 52, chapitre 11 « Fuhrpark prépare puis reprend les véhicules »)

*Source* : « Fuhrpark → Fahrzeugliste puis Führerscheine »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S052 | COMMUN | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzliste` « Fahrzeugliste » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich, src/modules/fuhrpark/components/FuhrparkBereich.jsx, prop view)<br>`fzfuehrerschein` « Fuehrerscheine » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S028 | ALLOW | S052.P01, S052.P02, S052.P03, S052.P04, S052.N01, S052.N02 |  |

### S053 (étape 53, chapitre 11 « Fuhrpark prépare puis reprend les véhicules »)

*Source* : « Fuhrpark → Auto ↔ Mitarbeiter »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S053-M01 | M01 | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzzuord` « Auto <-> Mitarbeiter » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052 | ALLOW | S053.P01, S053.P02, S053.P03, S053.N01, S053.N02 |  |
| S053-M02 | M02 | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzzuord` « Auto <-> Mitarbeiter » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052 | ALLOW | S053.P01, S053.P02, S053.P03, S053.N01, S053.N02 |  |
| S053-M03 | M03 | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzzuord` « Auto <-> Mitarbeiter » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052 | ALLOW | S053.P01, S053.P02, S053.P03, S053.N01, S053.N02 |  |
| S053-M04 | M04 | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzzuord` « Auto <-> Mitarbeiter » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052 | ALLOW | S053.P01, S053.P02, S053.P03, S053.N01, S053.N02 |  |
| S053-M05 | M05 | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzzuord` « Auto <-> Mitarbeiter » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052 | ALLOW | S053.P01, S053.P02, S053.P03, S053.N01, S053.N02 |  |

### S054 (étape 54, chapitre 11 « Fuhrpark prépare puis reprend les véhicules »)

*Source* : « Fuhrpark → Übergabe-Protokolle ; salarié → parcours véhicule ou QR »

*Note* : Fuhrpark tient le protocole ; le salarie conducteur (driver=true : M01/M03/M05) fait son parcours vehicule/QR depuis Profil (MaFahrzeugPanel).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S054-M01 | M01 | Fuhrpark _(alt: mitarbeiter)_ | p-rolle-fuhrpark@josan-test.invalid | `fzprotokoll` « Uebergabe-Protokolle » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S052, S053 | ALLOW | S054.P01, S054.P02, S054.P03, S054.P04, S054.P05, S054.N01, S054.N02 |  |
| S054-M02 | M02 | Fuhrpark _(alt: mitarbeiter)_ | p-rolle-fuhrpark@josan-test.invalid | `fzprotokoll` « Uebergabe-Protokolle » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S052, S053 | ALLOW | S054.P01, S054.P02, S054.P03, S054.P04, S054.P05, S054.N01, S054.N02 |  |
| S054-M03 | M03 | Fuhrpark _(alt: mitarbeiter)_ | p-rolle-fuhrpark@josan-test.invalid | `fzprotokoll` « Uebergabe-Protokolle » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S052, S053 | ALLOW | S054.P01, S054.P02, S054.P03, S054.P04, S054.P05, S054.N01, S054.N02 |  |
| S054-M04 | M04 | Fuhrpark _(alt: mitarbeiter)_ | p-rolle-fuhrpark@josan-test.invalid | `fzprotokoll` « Uebergabe-Protokolle » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S052, S053 | ALLOW | S054.P01, S054.P02, S054.P03, S054.P04, S054.P05, S054.N01, S054.N02 |  |
| S054-M05 | M05 | Fuhrpark _(alt: mitarbeiter)_ | p-rolle-fuhrpark@josan-test.invalid | `fzprotokoll` « Uebergabe-Protokolle » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`profil` « Profil » (ma) · src/legacy/App.jsx:20107-20119 (MaProfil l.21624 ; MaFahrzeugPanel l.20401 ; MaUnterkunftPanel l.20149 ; MaFahrgemeinschaftPanel l.20246 ; tous legacy) | S052, S053 | ALLOW | S054.P01, S054.P02, S054.P03, S054.P04, S054.P05, S054.N01, S054.N02 |  |

### S055 (étape 55, chapitre 11 « Fuhrpark prépare puis reprend les véhicules »)

*Source* : « Fuhrpark → Fahrzeugpostfach, ADAC et TÜV & Wartung »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S055 | COMMUN | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzpostfach` « Fahrzeugpostfach » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`fzadac` « ADAC » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`fzwartung` « TUEV & Wartung » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052 | ALLOW | S055.P01, S055.P02, S055.P03, S055.P04, S055.N01, S055.N02 |  |

### S057 (étape 57, chapitre 11 « Fuhrpark prépare puis reprend les véhicules »)

*Source* : « Fuhrpark → Versicherung, Kfz-Kosten et Fahrten je Fahrzeug »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S057 | COMMUN | Fuhrpark | p-rolle-fuhrpark@josan-test.invalid | `fzversicherung` « Versicherung » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`fzkosten` « Kfz-Kosten » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich)<br>`fzfahrten` « Fahrten je Fahrzeug » (office) · src/legacy/App.jsx:6057 (FuhrparkBereich) | S052, S056 | ALLOW | S057.P01, S057.P02, S057.P03, S057.P04, S057.P05, S057.N01, S057.N02 |  |

### S068 (étape 68, chapitre 14 « Materialwirtschaft équipe les chantiers et récupère le matériel »)

*Source* : « Materialwirtschaft → Material puis Material-QR »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S068 | COMMUN | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy)<br>`matverfolgung` « Material-QR » (office) · src/legacy/App.jsx:5759 (MatVerfolgungStandalone l.15430, legacy) | — | ALLOW | S068.P01, S068.P02, S068.P03, S068.P04, S068.N01, S068.N02 |  |

### S069 (étape 69, chapitre 14 « Materialwirtschaft équipe les chantiers et récupère le matériel »)

*Source* : « Materialwirtschaft → article → Ausgabe »

*Note* : Article -> Ausgabe.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S069-M01 | M01 | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy) | S027, S028, S068 | ALLOW | S069.P01, S069.P02, S069.P03, S069.P04, S069.N01, S069.N02 |  |
| S069-M02 | M02 | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy) | S027, S028, S068 | ALLOW | S069.P01, S069.P02, S069.P03, S069.P04, S069.N01, S069.N02 |  |
| S069-M03 | M03 | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy) | S027, S028, S068 | ALLOW | S069.P01, S069.P02, S069.P03, S069.P04, S069.N01, S069.N02 |  |
| S069-M04 | M04 | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy) | S027, S028, S068 | ALLOW | S069.P01, S069.P02, S069.P03, S069.P04, S069.N01, S069.N02 |  |
| S069-M05 | M05 | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy) | S027, S028, S068 | ALLOW | S069.P01, S069.P02, S069.P03, S069.P04, S069.N01, S069.N02 |  |

### S072 (étape 72, chapitre 14 « Materialwirtschaft équipe les chantiers et récupère le matériel »)

*Source* : « Materialwirtschaft → Material → besoins, mouvements et Vorschläge des Radars »

*Note* : Besoins, mouvements et Vorschlaege des Radars.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S072 | COMMUN | Materialwirtschaft | p-rolle-material@josan-test.invalid | `material` « Material » (office) · src/legacy/App.jsx:5757 (MaterialView l.15446, legacy) | S027, S028, S068, S069, S070, S071 | ALLOW | S072.P01, S072.P02, S072.P03, S072.P04, S072.N01, S072.N02 |  |

## S5 — formes (unterkunft, fahrgemeinschaft)

### S058 (étape 58, chapitre 12 « Unterkunft organise les séjours »)

*Source* : « Unterkunft → Unterkünfte »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S058 | COMMUN | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S027 | ALLOW | S058.P01, S058.P02, S058.P03, S058.N01 |  |

### S059 (étape 59, chapitre 12 « Unterkunft organise les séjours »)

*Source* : « Unterkunft → Baustellen puis Unterkünfte → Einquartieren »

*Note* : Baustellen puis Unterkuenfte -> Einquartieren.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S059-M01 | M01 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S027, S028, S058 | ALLOW | S059.P01, S059.P02, S059.P03, S059.P04, S059.N01, S059.N02 |  |
| S059-M02 | M02 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S027, S028, S058 | ALLOW | S059.P01, S059.P02, S059.P03, S059.P04, S059.N01, S059.N02 |  |
| S059-M03 | M03 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S027, S028, S058 | ALLOW | S059.P01, S059.P02, S059.P03, S059.P04, S059.N01, S059.N02 |  |
| S059-M04 | M04 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S027, S028, S058 | ALLOW | S059.P01, S059.P02, S059.P03, S059.P04, S059.N01, S059.N02 |  |
| S059-M05 | M05 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S027, S028, S058 | ALLOW | S059.P01, S059.P02, S059.P03, S059.P04, S059.N01, S059.N02 |  |

### S060 (étape 60, chapitre 12 « Unterkunft organise les séjours »)

*Source* : « Unterkunft → Verträge & Zahlungen »

*Note* : Vertraege & Zahlungen.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S060 | COMMUN | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S058, S059 | ALLOW | S060.P01, S060.P02, S060.P03, S060.P04, S060.P05, S060.N01, S060.N02 |  |

### S061 (étape 61, chapitre 12 « Unterkunft organise les séjours »)

*Source* : « Unterkunft → Übersicht, Baustellen puis logement concerné »

*Note* : Uebersicht, Baustellen puis logement concerne.

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S061-M01 | M01 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S040, S042, S047, S059, S060 | ALLOW | S061.P01, S061.P02, S061.P03, S061.P04, S061.N01, S061.N02 |  |
| S061-M02 | M02 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S040, S042, S047, S059, S060 | ALLOW | S061.P01, S061.P02, S061.P03, S061.P04, S061.N01, S061.N02 |  |
| S061-M03 | M03 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S040, S042, S047, S059, S060 | ALLOW | S061.P01, S061.P02, S061.P03, S061.P04, S061.N01, S061.N02 |  |
| S061-M04 | M04 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S040, S042, S047, S059, S060 | ALLOW | S061.P01, S061.P02, S061.P03, S061.P04, S061.N01, S061.N02 |  |
| S061-M05 | M05 | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S040, S042, S047, S059, S060 | ALLOW | S061.P01, S061.P02, S061.P03, S061.P04, S061.N01, S061.N02 |  |

### S062 (étape 62, chapitre 12 « Unterkunft organise les séjours »)

*Source* : « Unterkunft → Entscheidung »

*Note* : Ecran Unterkunft, volet Entscheidung (anchor 'unterkunft-entscheidung', vu aussi depuis l'Assistant l.6020).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S062 | COMMUN | Unterkunft | p-rolle-unterkunft@josan-test.invalid | `unterkunft` « Unterkunft » (office) · src/legacy/App.jsx:6060 (UnterkunftBereich, src/modules/unterkunft/components/UnterkunftBereich.jsx) | S058, S059, S060 | ALLOW | S062.P01, S062.P02, S062.P03, S062.P04, S062.P05, S062.N01, S062.N02 |  |

### S064 (étape 64, chapitre 13 « Fahrgemeinschaft organise puis adapte les trajets »)

*Source* : « Fahrgemeinschaft → Vorschläge »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S064 | COMMUN | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S028, S052, S053, S059 | ALLOW | S064.P01, S064.P02, S064.P03, S064.P04, S064.P05, S064.N01, S064.N02 |  |

### S065 (étape 65, chapitre 13 « Fahrgemeinschaft organise puis adapte les trajets »)

*Source* : « Fahrgemeinschaft → Fahrten »

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S065-M01 | M01 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S027, S028, S052, S053, S064 | ALLOW | S065.P01, S065.P02, S065.P03, S065.P04, S065.N01, S065.N02 |  |
| S065-M02 | M02 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S027, S028, S052, S053, S064 | ALLOW | S065.P01, S065.P02, S065.P03, S065.P04, S065.N01, S065.N02 |  |
| S065-M03 | M03 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S027, S028, S052, S053, S064 | ALLOW | S065.P01, S065.P02, S065.P03, S065.P04, S065.N01, S065.N02 |  |
| S065-M04 | M04 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S027, S028, S052, S053, S064 | ALLOW | S065.P01, S065.P02, S065.P03, S065.P04, S065.N01, S065.N02 |  |
| S065-M05 | M05 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S027, S028, S052, S053, S064 | ALLOW | S065.P01, S065.P02, S065.P03, S065.P04, S065.N01, S065.N02 |  |

### S067 (étape 67, chapitre 13 « Fahrgemeinschaft organise puis adapte les trajets »)

*Source* : « Fahrgemeinschaft → trajets décidés puis Statistik »

*Note* : Trajets decides puis Statistik (meme ecran, volet statistique).

| Instance | Sujet | Profil | Compte | Écran | Dépend de | Mode | Assertions requises | 🕐 |
|---|---|---|---|---|---|---|---|---|
| S067-M01 | M01 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S065, S066 | ALLOW | S067.P01, S067.P02, S067.P03, S067.P04, S067.N01, S067.N02 |  |
| S067-M02 | M02 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S065, S066 | ALLOW | S067.P01, S067.P02, S067.P03, S067.P04, S067.N01, S067.N02 |  |
| S067-M03 | M03 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S065, S066 | ALLOW | S067.P01, S067.P02, S067.P03, S067.P04, S067.N01, S067.N02 |  |
| S067-M04 | M04 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S065, S066 | ALLOW | S067.P01, S067.P02, S067.P03, S067.P04, S067.N01, S067.N02 |  |
| S067-M05 | M05 | Fahrgemeinschaft | p-rolle-fahrgemeinschaft@josan-test.invalid | `fahrgemeinschaft` « Fahrgemeinschaft » (office) · src/legacy/App.jsx:6064 (FahrgemeinschaftBereich, src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx) | S065, S066 | ALLOW | S067.P01, S067.P02, S067.P03, S067.P04, S067.N01, S067.N02 |  |
