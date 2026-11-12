# VT2609-V10-360 — Réflexion avant de lancer (05.09.2026, soir)

Cahier : `Josan_Vollunternehmenstest_V101.pdf` (28 pages ; texte extrait dans `CAHIER-V101-TEXTE.txt`).
Ordres de le propriétaire : « ce test doit se faire sur l'app » — les actes et les lectures se font À L'ÉCRAN ; « le test doit se faire sur le staging, mais le staging doit être actualisé et avoir l'exacte version de ce qui est online — la dernière version ».
Ce document ne lance rien : il dit ce que le cahier exige, ce que le dépôt permet aujourd'hui, la méthode, et les décisions qui restent avant le premier acte.

## 1. Ce que le cahier exige, en une page

- Un **monde complet vivant 21 jours** (21.09 → 11.10.2026) : 15 Mitarbeiter fictifs (6 langues, 5 Funktionen chacun, 75 couples MA×Funktion **tous travaillés**), 14/14 profils Dispo, 7 Baustellen / 7 Projekte, 8 Fahrzeuge, 4 Unterkünfte, 8+ articles, ≈210 Schichten, 200+ Anträge, 25+ FG, 30+ Kraftstoff, 50+ mouvements Material, 21 cycles LN, 30+ Aufgaben, 20+ Ziele, 15 Klärungen volontaires, jusqu'à 60 Nachweise, 7+ Rechnungen, Monatsabschluss fermer → rouvrir → refermer.
- **Un oracle financier au centime** : Erlös 189.300 €, Kosten 130.830 €, Gewinn 58.470 €, marge 30,89 % ; matrice par Baustelle ; B04 déficitaire ; B07 unvollständig puis rentable. Lohn = Statistik au centime. Le même Ist verrouillé nourrit LN et Lohn.
- **Transversalité** : ≥ 25 événements T4/T5 (7 à 10+ modules, plusieurs profils, impact financier). Exemple T5 : M05 — Fahrer, FG, FZ, Unterkunft, Fuel payé, Material en main — envoie sa Krankmeldung à 05:30 ; vingt maillons doivent réagir.
- **Registre de couverture** : chaque fonction des 191 pages de l'Abbildung reçoit une ligne PASS/FAIL. **Gate Sweep** des 604 portes × 11 contrôles.
- **Le temps comme dimension** : J-60/J-30/J-7, AU J+3/J+7/J+14, TÜV, Frist, Sonntag, Feiertag (03.10), Monatswechsel, date d'effet d'un Lohnsatz.
- **Cleanup sans restauration globale** : manifeste VT2609-*, zéro résidu, Diagnose final.

## 2. Quatre faits du dépôt qui décident de la méthode

| Fait | Mesuré le 05.09 | Conséquence |
|---|---|---|
| **Un staging existe** | `wrangler.staging.jsonc` → `josan-app-staging`, `.env.staging`, `.env.staging.users`, `deploy-guard staging` | Décision prise par le propriétaire : la campagne se joue **sur le staging**, avec **exactement le code en ligne** (le commit déployé en prod). Sur la base réelle, 15 MA fictifs auraient pollué DATEV/Statistik/Lohn du vrai septembre et sonné chez la vraie Chefin et la vraie GF. |
| **Aucune horloge pilotable** | `today0 = new Date()` (`src/lib/dates.js:60`), rien de type Testzeit | En temps compressé, J+3/J+7/J+14, J-60/30/7, Frist, Monatswechsel, TÜV **ne peuvent pas être joués**. Soit 21 jours réels, soit une **Testuhr** gardée (master, build staging seulement, jamais en prod). |
| **11 comptes de rôle** | `p-rolle-*@josan-test.invalid` (`scripts/v10/oeil/rollen-konten.mjs`) | Il en faut 14 Dispo + 15 MA (`vt2609-m01…m15`, 6 langues) + le lien fiche ↔ compte, sur le projet Supabase du staging. |
| **L'oracle n'a pas de partition** | Le cahier donne les TOTAUX (91.500 € Lohn, matrice par Baustelle) mais pas les 210 Schichten qui les produisent | Il faut **écrire le Drehbuch** : le calendrier exact dont le moteur de l'app (berechneLohnMonat, arrondi n°230, Zuschläge lus dans la configuration) rend ces totaux. Sans lui, la campagne n'a rien à quoi se comparer. Le cahier le dit lui-même : « ne hardcode ni 100 % ni 125 % — lit la configuration active ». |

## 3. Le staging « exacte version de ce qui est online »

Deux choses à égaliser, pas une :

1. **Le code** — `npm run build:staging && deploy-guard staging && wrangler deploy --config wrangler.staging.jsonc` depuis le commit déployé en prod (`6e2f4dc8` + phase 6 quand elle est commitée). La garde de déploiement vérifie que le build parle à la base du staging, pas à la vraie.
2. **La base** — un staging vide n'est pas « l'application normale » : le cahier veut un monde où les 15 MA fictifs vivent à côté d'une entreprise réelle (configuration des Zuschläge, Lohnsätze, régime documentaire, Wirtschafts-Regeln, matrice des droits, 66 MA réels en arrière-plan). Méthode : prendre une **photo de la base réelle** (Diagnose → `backup:werksreset:latest`, comme les témoins de mesure), la **restaurer sur le staging**, puis y poser les objets VT2609-* par-dessus. Les 61 migrations doivent être au même niveau sur les deux projets Supabase (`migration-anwenden.mjs` connaît la cible par `.env.staging`).

À vérifier avant : que `.env.staging` pointe bien vers un projet Supabase distinct, que `admin-accounts` y est déployée, et que le coffre DPAPI du Schirm sait ouvrir une session sur `josan-app-staging`.

## 4. La méthode — cinq phases, Opus dessine, Sonnet joue

**P0 · Décisions (le propriétaire)** — voir §6. Base : tranchée (staging).

**P1 · Drehbuch (Opus, à blanc, ≈1 jour)**
- `DATENSATZ.json` : les 15 MA (adresse, langue, Vertragsart, Steuerklasse, 5 Funktionen, Lohnkonditionen, Dokumente, Urlaubskonto, Startpunkt, Führerschein), 7 Baustellen/Projekte avec Soll, 8 FZ, 4 Unterkünfte, 8 articles, sources de Kosten.
- `KALENDER.json` : 21 jours × acteurs × actes — les ≈210 Schichten (75/75 couples), les 200+ Anträge avec leur décision voulue, les 15 anomalies de Klärung (M01 Ist … M15 Austritt), les 21 slots LN avec leur état, les 30+ Fuel avec leur cas (exact, inférieur, OCR faux…), les 25 événements T4/T5 nommés maillon par maillon.
- `ORAKEL.json` : **calculé au banc avec les moteurs de l'app** à partir du Drehbuch — Lohn par MA, masse par Baustelle, Kosten par source, Erlös, Gewinn, marge. Si le moteur ne rend pas 91.500,00 avec la configuration réelle, on ajuste le Drehbuch (heures, taux) jusqu'au centime, ou l'on documente l'écart : l'oracle est **dérivé**, jamais posé.
- `ABDECKUNG.csv` : une ligne par fonction des 191 pages (profil, fonction, scénario, input, upstream, downstream, wrong role, Rückweg, mois clos, notification, Verlauf, oracle) — colonne Result vide.
- `MANIFEST.json` : tout objet VT2609-* créé, pour le cleanup.

**P2 · Instrument (Opus, à blanc, ≈1 jour)**
- **Testuhr** : décalage de « heute » gardé (master, drapeau de build staging, refusé en prod), avec bancs.
- **Semis par portes** des Stammdaten seulement (mêmes gardes que l'écran) ; tout le reste se JOUE.
- **Tagesspieler** Schirm : primitives génériques (connecte-toi comme X, va à l'écran Y, remplis, clique, lis la cellule Z) pilotées par `KALENDER.json` — plus une sonde ad hoc par scénario.
- **Gate Sweep** = vitest : 604 portes × 11 contrôles au banc (le cahier : « le Gate Sweep fournit la couverture technique »).
- **Abgleich** : script qui lit l'état du staging et compare à `ORAKEL.json` au centime ; Diagnose aux six moments du cahier.

**P3 · Campagne (Sonnet, à l'écran, 5 voies, 3 actes × 7 jours)**
- Chaque jour : une voie Einsatzleitung, une ou deux voies MA (les 15, 6 langues), deux voies bureau (Lohn, Verwaltung, Material, Fuhrpark, Kraftstoff, Unterkunft, LNB, PM, Statistiker, GF, TL).
- Chaque acte écrit sa ligne dans `ABDECKUNG.csv` avec la cellule lue. Rouge → correcteur Opus à blanc → l'acte est **rejoué à l'écran**, puis le correctif redéployé sur le staging.
- Les 25 T4/T5 sont joués par UNE voie de bout en bout (ils traversent 10+ modules).
- Reprise garantie : registre sur disque, point de contrôle par jour, actes idempotents (la limite de session a tué 50 agents le 05.09 à 10 h 55).

**P4 · Oracle & bilan (Opus)** — Abgleich au centime, Nachweis-Füllgrad ≥ 85 % par MA, 25 T4/T5, 21 LN, cleanup par manifeste, zéro-résidu, Diagnose final, feuille PASS/FAIL de l'annexe B.

## 5. Estimation honnête

Les 100 scénarios terrain = 2 nuits sur 5 voies. Ce cahier, c'est **≈ 10 fois plus d'actes** (1 000 à 1 500 gestes d'écran) **plus un oracle au centime**. Compressé avec Testuhr : Drehbuch 1 j + instrument 1 j + campagne 4–6 j + bilan 1 j ≈ **8 à 10 jours d'agents**. En temps réel : trois semaines de calendrier plus le reste. Et la première réconciliation au centime **échouera quelque part** — c'est le but du test ; il faut budgéter la boucle correction → redéploiement staging → rejeu.

## 6. Ce qui reste à décider avant le premier acte

1. ~~Base~~ — **tranché : staging, même code que la prod** (§3). Reste : la base du staging = photo de la base réelle (recommandé) ou base vide.
2. **Temps** : Testuhr gardée + campagne compressée (recommandé), ou 21 jours réels du 21.09 au 11.10.
3. **Comptes** : 14 Dispo de test + 15 MA de test sur le staging, créés par l'outil, détruits par le cleanup.
4. **Fonctions destructives** : sur le staging, Werksreset et restauration jouables jusqu'au commit (recommandé) ; ou arrêt avant le commit comme le cahier le prévoit pour la prod.
5. **Oracle** : les totaux du cahier sont la cible ; si la configuration réelle ne les atteint pas au centime, on ajuste le Drehbuch (recommandé) ou l'on documente l'écart.
