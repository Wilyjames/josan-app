# C2-ROLLEN16 · 16 profils × tous les écrans (COMPTE 2, 23.12.2026)

Base `reprise/c2-h96h-1223` @ c0a636e28fb, branche `c2/rollen16-1223`. Aucun droit changé par moi : tout ce qui suit est une proposition pour COORD2 et RECHTE.

## FINI · `c2/rollen16-1223` @ d0febab2c8d48bb1f01d6275267bc617983d500f
Contient tout ce qui suit et h97b @ 8eef81d18b0.

- **Barre du bas au téléphone** (clé `nav:mitte_je_profil_1223`, éteinte) : la place du milieu ouvre le premier écran de travail de neuf profils. Verlauf (Administrator), Entscheidungen (GF), Alle Aufgaben (Teamleiter), Planung (Einsatzleitung), Dokumente (Verwaltung), Material, Lohn, QM-Übersicht, Fuhrpark. Ce qui était au milieu passe en tête du menu. Images des neuf : `prets/bilder/C2-ROLLEN16-mitte-390.jpg`, `-360.jpg`.
- **Un droit changé** se relit après 0,3 s au lieu de 2 s ; deux relectures restent espacées de 2 s. Mesuré au banc, le serveur prévenant la page : 0,4 s. **Sans clé : vaut dès la pose.** La phrase de l'écran est corrigée aussi.
- **Tests** : 1 819 fichiers qui citent App.jsx (UTC), puis les rouges rejoués après l'inscription de mes lignes ; ceux qui restent sont les mêmes sans moi. Suite entière et vraie base : pas jouées.

**Reste ouvert**
- Lancer `prets/C2-ROLLEN16-ja-zaehlen.sql` en production après 662000, puis décider de `zwilling:ja_nur_zustaendige_1223` (COORD2).
- Réunion avec h98 : `NetzPauseFragtKarte.jsx`, `ZwillingAuftraege.jsx` et `AntwortEmpfang.jsx` ont changé des deux côtés ; garder `sicht.zu`, `darf_entscheiden`, `meine()` et `entscheidetSatz()` (C2-REGISTRE).
- Z1 (`zwillingNeu/mein`) doit lire `darf_entscheiden` et `entscheidet` (compte 4).
- Le lot « Abläufe » en lecture : `.diff` à poser sur `c4/app-gesamt-1223`.
- « Rückgängig » d'un ordre n'est pas gardé au serveur.
- Teamleiter : Rentabilität reste à trois clics au téléphone.
- Les propositions de droits des tables 1 et 2 ci-dessous attendent une décision.

## Ja, Nein, Einspruch : seulement qui décide · PRÊT : `c2/rollen16-1223` @ 48027e975cdd1ee5e7d46c15c8d7610249c33049
Contient h97b @ 940d76f1ef8 (conflits déjà résolus) et tous mes lots d'avant.

- **Ordre de mes migrations** : 20261223160000, 160100, 160200, puis **20261223662000** (en dernier : elle change des fonctions que 462000 et 160200 réécrivent). Retour : l'ordre contraire.
- **Clés** : `planspiel:rechte_1223` allumée à la pose · `zwilling:ja_nur_zustaendige_1223` éteinte · `fix:aufgabe_wer_kann_1223` éteinte.
- **Qui décide** : le métier de l'Ablauf, son remplaçant, l'Einsatzleitung, la Geschäftsführung, l'Administrator. Paie d'une personne : Lohn, Geschäftsführung, Administrator. Les autres lisent « Das entscheidet: … », sans bouton.
- **Un seul endroit au serveur** (`vernetzung_auftrag_schritt`) : Ja, Nein, Einspruch, « Vorschlag übernehmen », « Noch einmal », depuis l'app et depuis la page.
- **Pas gardé** : « Rückgängig », et la fin d'un délai (le serveur seul).
- **Pause du réseau** : Administrator seul, avec `planspiel:rechte_1223`. Arrêter un Bereich reste ouvert à la Geschäftsführung.
- **Avant d'allumer** : poser 662000, puis lancer `prets/C2-ROLLEN16-ja-zaehlen.sql` (lecture seule, 60 jours, aucun nom). `ja_abgelehnt` et `nein_abgelehnt` sans cas légitime : allumer. Le compte se fait avec les droits d'aujourd'hui.
- **Vérifié** : 1 024 jugements clé éteinte comme hier, 1 024 clé allumée ; retour mot pour mot ; app montée à 1440 et 390 (Statistiker, Fuhrpark) avant la fusion. Après la fusion : bancs du serveur et tests voisins, 8 rouges, les mêmes sur 940d76f1ef8. Pas joués : suite entière, vraie base, app montée après la fusion.
- **À savoir** : dans « Mein Zwilling » d'aujourd'hui (`zwilling:mein_fokus_1208`), seuls les ordres des projets se montrent. Z1 (`zwillingNeu/mein`) doit lire `darf_entscheiden` et `entscheidet`, sinon il montre des boutons que le serveur refuse.
- **Cinq Abläufe où deux listes ne disent pas le même métier** (les deux gardent le droit) : D5.ketten.baustellenende, D5.zwillingRegler.katalogVerteilungSofort, D5.ketten.neuerAuftrag, D5.ketten.auditProbe, D5.ketten.aufnahme.

### « Rechnung fehlt » en tête chez qui ne peut rien y faire · FAIT (même sha, clé `fix:aufgabe_wer_kann_1223`)
Fuhrpark, Kraftstoff, Unterkunft et Fahrgemeinschaft l'avaient comme première tâche. Elle ne va plus qu'à qui peut y répondre.

### « Abläufe » en lecture, pour chaque profil du bureau
`prets/C2-ROLLEN16-ablaeufe-auf-z4.diff`, sur `c4/app-gesamt-1223` @ f0024149cc9 (après h97b). Conflit attendu dans `sprung.js`, une ligne ; forme finale : `freigabeTitel(view) || (view === "ablaeufe" ? "Abläufe" : "")`.

## INFO-STANDARD : arrivée et clics (15 profils du bureau, app montée, données inventées)
**(a) L'écran d'arrivée** (`/lage`) dit « Schön, dass du da bist. » chez tous : pas où on en est, ni quoi faire d'abord. Le compte 4 a déjà la réponse, éteinte (`LageNeu.jsx`, « Was jetzt bei dir liegt ») : pas refait.

**(b) Clics jusqu'à une fonction quotidienne.** À 1440 : un ou deux, partout où c'est mesuré. À 390, trois clics pour celles-ci :

| Profil | À trois clics au téléphone |
|---|---|
| Fuhrpark | Fahrzeuge, Kosten, Wartung, Zuordnung (toutes) |
| Lohn | Lohn, Lohnmonat, Durchführung, Löhne |
| Geschäftsführung | Cockpit, Entscheidungen, Rentabilität |
| Verwaltung | Schulungen, PSA, Urlaub |
| Teamleiter | Aufgaben, Ziele, Rentabilität |
| QM | QM-Cockpit, Audit-Mappe |
| Materialwirtschaft | Verfolgung, Postfach |
| Einsatzleitung | Zuordnung der Fahrzeuge |
| Administrator | Verlauf |

Reste à corriger, dans l'ordre : 1. la phrase d'arrivée (allumer S5) ; 2. au téléphone, la place du milieu de la barre du bas pour le premier écran quotidien du profil. Le point 2 change la barre de tout le monde : pas fait, à décider.

## Droits du Planspiel (ordre du Chef, 14:53) · PRÊT pour h97b : `c2/rollen16-1223` @ 64ea734c027e065c497835d503b5fa925ef7f963
Base h97a 6ad2badd01c. Clé `planspiel:rechte_1223`, livrée éteinte ; COORD2 l'allume à la pose de h97b.

- **À poser dans l'ordre** : 20261223160000, 20261223160100, 20261223160200 (inverses dans `supabase/rollback`, dans l'ordre contraire).
- **Écran « Planspiel: Wer darf was? »** (`/planspiel_freigabe`, Administrator seul) : 15 profils, Ansehen, Simulieren und übernehmen, Einstellen ; quatrième colonne « Tiefe Einstellungen », fixe : « Nur Administrator ». Effet immédiat, « wer, wann », Rückgängig. Un clic depuis le menu, depuis le haut des Stammdaten, et depuis la page du Planspiel.
- **Essayé dans l'app montée** à 1440 et 390 : 28 points sur 28 (`scripts/c2-rollen16/freigabe-wirklich.mjs`). L'ouverture depuis la page est essayée par le message de son bouton, pas par un clic sur le bouton de la page neuve.
- **Serveur** : 58 fonctions refusent avec une phrase qui dit qui peut (`planspiel-rechte-bank.mjs`). Arrêter un Bereich ou mettre le Netz en pause : Geschäftsführung et Administrator. Relancer : Administrator seul.
- **Classement tief / einfach** : `src/modules/planspielFassung/regeln/tiefe.json`.
- **Tests** : 1015 fichiers qui lisent App.jsx et 1861 voisins à UTC ; les rouges restants sont les mêmes sur h97a. Suite entière et vraie base : pas jouées.
- Images (données inventées) : `prets/bilder/C2-ROLLEN16-freigabe-1440.jpg`, `-390.jpg`.

### Constat : « Ja » et « Nein » au serveur (demandé par COORD2)
**Un profil peut dire Ja à un ordre dont il n'est ni responsable ni remplaçant.** (Corrigé depuis, voir en haut.) Sur la base inventée, les 15 profils du bureau passent `zwilling_auftrag_ja` et `zwilling_auftrag_nein` ; seul le Mitarbeiter est refusé (`auftrag-ja-bank.mjs`). La fonction ne regarde ni l'Ablauf ni son responsable. Cela existait avant moi. Côté app, l'exécution qui suit le Ja se fait avec les droits de la personne. Pas corrigé : la décision est à COORD2.

## Comment c'est mesuré
- App montée (vrai build), base inventée avec toutes les migrations et la RLS, clés de `CLES-PROD-1223-H96.tsv`, **droits de la production** (`supabase/baseline/rollenrechte-produktion.json`, relevé du 22.11.). Ce relevé diffère du standard des migrations sur 57 droits : un tour avec le seul standard aurait mesuré un autre monde.
- **À confirmer par RECHTE** : le relevé a un mois. Toute ligne changée depuis se voit chez lui.
- Scripts : `scripts/c2-rollen16/` — `rundgang.mjs` (chaque écran, chaque onglet), `klicks.mjs` (chaque bouton), `kv-urteil.mjs` (l'écran dit oui, le serveur dit non), `rechte-abgleich.mjs`.

## Table 1 · les sept profils du bureau
« Serveur » = le droit que la fonction ou la table exige vraiment. État : ✅ présent, ❌ manque, ⚠️ donné mais sans effet.

| # | Profil | Travail à faire | Écran | Droit | État | Proposition |
|---|---|---|---|---|---|---|
| 1 | Einsatzleitung | planifier, envoyer le plan, confirmer pour quelqu'un | plan, unbest, wa | schreiben.plan, bestaetigung, sonder.wa_bestaetigen | ✅ | rien |
| 2 | Einsatzleitung | décider krank et Tausch | antr | sonder.antrag_krank, antrag_tausch | ✅ | rien |
| 3 | Einsatzleitung | attribuer un véhicule | fzzuord | schreiben.fuhrpark | ✅ dans l'app ; ❌ `fuhrpark.write` (tables) | donner `fuhrpark.write` |
| 4 | Einsatzleitung | noter le coût d'un événement de véhicule | fzereignis, fzadac | `fuhrpark.kosten.write` | ❌ | ne pas donner ; l'app ne propose plus le montant |
| 5 | Einsatzleitung | corriger la Zuordnung d'un LN | pas d'écran `ln` | schreiben.ln donné, `ln.bearbeiten` manque | ⚠️ | laisser : c'est le travail du LN-Management |
| 6 | Einsatzleitung | accepter une Tankanfrage | pas d'écran `fuel` | schreiben.kraftstoff donné, `kraftstoff.bearbeiten` manque | ⚠️ | laisser : c'est le travail du Kraftstoff |
| 7 | Einsatzleitung | fiche d'un Mitarbeiter | stamm | schreiben.verwaltung donné, `mitarbeiter.write` manque | ❌ | lecture seule (déjà décidé : « voir les Stammdaten ») ; l'app cache l'écriture |
| 8 | Einsatzleitung | PSA remis | pas d'écran | schreiben.verwaltung donné, `psa.write` manque | ⚠️ | laisser : Verwaltung |
| 9 | Verwaltung | Akte, Nachweise, Schulungen, PSA, Urlaub | dokumente, schulungen, psakleidung, urlaubverw | schreiben.verwaltung et serveur | ✅ | rien |
| 10 | Verwaltung | inviter un Mitarbeiter | stamm | sonder.mitarbeiter_einladen | ✅ | rien |
| 11 | Verwaltung | assurance et coûts des véhicules | fzversicherung, fzkosten | `fuhrpark.kosten.write` présent, `schreiben.fuhrpark` manque | ❌ écrans en lecture seule | lecture gardée ; l'écran dit qui peut changer (Fuhrpark) |
| 12 | LN-Management | LN : contrôler, attribuer, envoyer | ln, projekte | schreiben.ln, `ln.bearbeiten`, sonder.ln_mail_senden | ✅ | rien |
| 13 | LN-Management | voir le plan de la semaine | plan | `planbar_medizinisch` refuse (403 à chaque ouverture) | ❌ | ne pas donner (santé) ; l'app n'envoie plus la demande |
| 14 | Materialwirtschaft | Bestand, sortie, retour, contrôle | material, matverfolgung | schreiben.material, `material.status`, `material.katalog.write` | ✅ | rien |
| 15 | Materialwirtschaft | déposer un fichier | postfach | schreiben.dateien manque, `dateien.write` présent | ❌ | donner `schreiben.dateien` (bons de livraison) |
| 16 | Teamleiter | tâches, buts, décisions, urgences | koord, todosall, ziele | schreiben.ziele, entscheidung, kette | ✅, mais **pas d'écran `entscheidungen`** au menu (erreur de ma première version) | rien : `koord` montre la file ; ouvrir `entscheidungen` seulement si le Chef le veut |
| 17 | Teamleiter | Lohn : libérer, exporter, Bürostunden | lohn, lohnauto, lohnmonat | schreiben.lohn, buero, lohn_export donnés ; `lohn.write` et la lecture manquent | ❌ 13 clés refusées | ne pas ouvrir la paie ; retirer les trois droits sans effet, ou les laisser : l'app se met en lecture dans les deux cas |
| 18 | Teamleiter | rentabilité par Baustelle | rentab | `personalkosten.select` manque (403) | ❌ | donner `personalkosten.select` : somme par Baustelle seulement, aucun montant par personne |
| 19 | Teamleiter | clôture du mois | monat | schreiben.abschluss donné, lecture refusée | ❌ | retirer : c'est le Lohn et la Geschäftsführung |
| 20 | Geschäftsführung | Unterkunft | aucun au menu | `ansicht.unterkunft` manque | ❌ | donner `ansicht.unterkunft` (déjà décidé : lecture ouverte ; schreiben.unterkunft est déjà là) |
| 21 | Geschäftsführung | attribuer un LN | ln | `ln.bearbeiten` manque | ❌ | donner |
| 22 | Geschäftsführung | attribuer une dépense à une Baustelle | statzuord | `kosten.zuordnen`, `kosten.write` manquent | ❌ | donner les deux |
| 23 | Geschäftsführung | véhicules et leurs coûts | fzliste, fzkosten | `fuhrpark.write`, `fuhrpark.kosten.write` manquent | ❌ coût refusé | donner les deux |
| 24 | Geschäftsführung | Nachweise, Schulungen, Urlaubskonto | dokumente, schulungen, urlaubverw | `dokumente.write`, `schulungen.write`, `nachweise.write`, `urlaub.write`, `personal.write` manquent | ❌ côté tables ; l'app écrit aujourd'hui ailleurs, donc pas de refus visible | donner, pour que rien ne tombe quand les tables prennent la main |
| 25 | Geschäftsführung | décider les autres Anträge | antr | `antraege.sonstige.write` manque (aussi Teamleiter) | ❌ côté tables | donner aux deux : ils ont sonder.antrag_sonstige |
| 26 | Administrator | tout | tous | complet | ✅ | rien |

## Table 2 · les autres profils du bureau
Mêmes droits lus (22.11.). Seuls les droits de table (`….write`) qui manquent « dorment » : l'app écrit encore ailleurs, aucun refus n'est visible aujourd'hui.

| # | Profil | Travail à faire | Écran | Droit | État | Proposition |
|---|---|---|---|---|---|---|
| 27 | Lohn | calculer, libérer, exporter, clore le mois | lohn, lohnauto, lohnmonat, loehne | schreiben.lohn, lohn_export, abschluss, buero ; `lohn.write` | ✅ | rien |
| 28 | Lohn | heures réelles, Urlaubskonto | durchfuehrung, urlaubverw | schreiben.durchfuehrung, urlaubkonto ; `durchfuehrung.write`, `urlaub.write` manquent | ✅ dans l'app ; ❌ tables | donner les deux avant que ces tables prennent la main |
| 29 | Projektmanager | projets, Nachträge, Katalog | projekte | schreiben.projekte, nachtrag ; `projekte.write`, `nachtrag.write`, `katalog.write` | ✅ | rien |
| 30 | Projektmanager | décider un Nachtrag | projekte | nachtrag_entscheiden manque | lecture | laisser : la Geschäftsführung décide |
| 31 | QM | écarts, mesures, Audit-Mappe, Freigabe | qmcockpit, abweichungen, auditmappe | schreiben.nichtkonformitaet, qm_freigabe, audit_mappe | ✅ | rien |
| 32 | QM | documentation | dokumentation | schreiben.dokumentation ; `dokumentation.write` manque | ✅ dans l'app ; ❌ table | donner |
| 33 | QM | 26 domaines en lecture | presque tous | lecture voulue (27.10., 29.10.) | ✅ | rien ; les boutons refusés sont retirés (D10) |
| 34 | Fahrgemeinschaft | former les groupes, règles | fahrgemeinschaft | schreiben et table présents | ✅ | rien (C3 de RECHTE : la personne ne porte pas le profil) |
| 35 | Fuhrpark | véhicules, coûts, Führerschein | fz… | schreiben.fuhrpark, `fuhrpark.kosten.write`, sonder.fuehrerschein_pflegen | ✅ | rien |
| 36 | Fuhrpark | matériel | pas d'écran | schreiben.material donné, tables manquent | ⚠️ | retirer : c'est la Materialwirtschaft ; sans effet aujourd'hui |
| 37 | Kraftstoff | Tankbelege, Anfragen | fuel | schreiben.kraftstoff, `kraftstoff.bearbeiten`, tankbeleg_zuordnung | ✅ | rien |
| 38 | Unterkunft | logements, contrats, lits | unterkunft | schreiben.unterkunft, `unterkunft.write` | ✅ | rien |
| 39 | Statistiker | coûts et recettes par Baustelle | statzuord, statkosten, finanzen | schreiben.kosten, erloes_zuordnung ; `kosten.zuordnen` | ✅ | rien |
| 40 | Statistiker | projets | projekte | schreiben.projekte donné, `projekte.write` manque | ⚠️ | laisser jusqu'à la bascule des tables, puis choisir : lecture seule |
| 41 | Fahrgemeinschaft, Projektmanager, QM, Unterkunft | Interne Post, Mitteilungen | postfach, msgs | schreiben.nachrichten ; `interne_post.write`, `mitteilungen.write` manquent | ✅ dans l'app ; ❌ tables | donner aux quatre |
| 42 | Material, Projektmanager, Unterkunft | Anschläge | showroom | schreiben.anschlaege ; `anschlaege.write` manque | ✅ dans l'app ; ❌ table | donner aux trois |
| 43 | Einsatzleitung, Fahrgemeinschaft, Lohn, Unterkunft | présence et absence | abwesenheiten | schreiben.abwesenheit ; `presence.write` manque | ✅ dans l'app ; ❌ table | donner aux quatre |

## Lot 1 : `c2/rollen16-1223` @ 75d1e1b860a (base c0a636e28fb)

Migration `20261223145000` et son inverse : **à poser par COORD2** ; l'app marche avant et après.

| # | Profil | Écran | Défaut (preuve au banc) | Correction | État |
|---|---|---|---|---|---|
| D1 | Teamleiter | Lohn | boutons offerts, 13 clés refusées par le serveur | sans `lohn.write`, lecture seule ; vaut avant et après C5 de RECHTE | FAIT |
| D2 | LN, Material … | start, plan | 403 `planbar_medizinisch` à chaque ouverture | la demande ne part plus | FAIT |
| D3 | Teamleiter | rentab | 403 `lohnkosten_je_baustelle` | la demande ne part plus ; l'écran dit « Keine Berechtigung » | FAIT |
| D4 | Verwaltung, Einsatzleitung | fuhrpark | « kannst nichts ändern », sans dire qui peut | l'écran nomme les profils (table vivante des droits) | FAIT |
| D5 | Einsatzleitung, Teamleiter, Verwaltung | stamm | la phrase 💶 ne disait pas qui a le droit | idem. Les deux autres « portes fermées » que je voyais sur cet écran étaient une fausse alerte | FAIT |
| D6 | profils sans fonction au Tagesbericht | tagesbericht | 403 `netz_cockpit_teil` | migration : résultat vide avec son motif | MIGRATION À POSER |
| D7 | Einsatzleitung, Verwaltung | « Was wäre wenn? » | 403 `tagesbericht_ablaeufe_lesen` | cette sorte n'est proposée qu'à la direction | FAIT |
| D8 | tous ceux qui lisent seulement | unterkunft | une lecture jugée comme une écriture, « Zugriff verweigert » au journal | déclarée comme lecture | FAIT |
| D9 | LN, Verwaltung, Material, Teamleiter | plan, Matrix | « Matrix füllen » lançait la course vers le service public, puis « Geo-Lauf abgebrochen » | pas de bouton ; l'écran dit qui peut | FAIT |
| D10 | QM | ln | « LN anfordern » offert puis refusé | pas de bouton ; l'écran dit qui peut | FAIT |
| D11 | Einsatzleitung, Material | postfach › Akte | 403 `audit_probe_ablegen` à chaque Audit-Probe | la demande ne part plus ; la probe s'affiche comme avant | FAIT |
| D12 | profils sans l'écran `dokumente` | alerte « Nachweis läuft ab » | menait à un écran absent du menu | mène à `stamm` | FAIT |

## Lots 2 et 3 : même branche @ 294bfbffac7 (remplace 75d1e1b860a : prendre la tête)
| # | Profil | Défaut | Correction | État |
|---|---|---|---|---|
| D13 | Material et autres | « Jetzt öffnen » et « Erledigen » menaient à un écran fermé (Auto ↔ Mitarbeiter, TÜV & Wartung) | le pas reste dans la Lage et dit « Zuständig: … » | FAIT |
| D14 | Teamleiter | Prüfassistent : la ligne ouvrait Stundenlöhne, fermé pour lui | la ligne se lit, sans clic | FAIT |
| D15 | Teamleiter | Unterkunft « Nur Lesen », sans dire qui peut | l'écran nomme les profils | FAIT |
| D16 | LN, Geschäftsführung | « RE setzen ✓ » sans LN du jour : l'écran disait « RE gesetzt », le serveur refusait (R9) | bouton gris avec son motif | FAIT |
| D17 | six profils | Datencenter : « nicht gelesen: state:verwaltung » | le nom du domaine | FAIT |

## À décider par COORD2
- Sans `ansicht.unterkunft` ou `ansicht.material`, le Zwilling écrit « 1 × Unterkunft: nicht freigegeben fehlt ». Le manque est réel, mais la phrase se lit comme un logement refusé. Pour la Geschäftsführung, W4 de RECHTE le règle ; pour les autres je propose « Unterkunft (Einzelheiten nur für dieses Profil) ». Le texte sert aussi de clé dans `wennEinsModell1222.js`, donc pas touché ici.

## Pour COORD2 : trois objets que l'app appelle et qu'aucune migration du dépôt ne crée
Clés allumées dans `CLES-PROD-1223-H96.tsv`, donc 404 ou 400 au banc. **Je n'ai pas lu la production : à vérifier chez toi.**
- `v2_praeferenzen_lesen` (clés `concept:v2_praeferenzen_1220`, `planspiel:v2_praeferenzen_1221`)
- table `v2_pilot_passage_validierung` (clé `concept:v2_pilot_passage_1220`)
- `v2_unterkunft_storno_rest_lesen` (clé `concept:v2_unterkunft_storno_1220`)

## Limites
- Droits du relevé du 22.11. ; les clics ne remplissent aucun formulaire et sont plafonnés par écran (15 à 25). « 0 refus » veut dire : pas de refus sur ce qui a été pressé.
- Vus à 1440 : 15 profils du bureau. À 390 : les mêmes, sauf l'Administrator. Clics : Einsatzleitung, Verwaltung, LN, Material en entier ; Teamleiter 2/3, Geschäftsführung 2/5. Le reste tourne sur le nouveau build.
- App du Mitarbeiter, à 390 : une personne simple (256 clics) et une Aufsicht/Sakra (277 clics), huit onglets chacune. Un seul refus, « nur für Mitarbeiter » sur `ma_status_melden`, dû à mon banc (l'UUID de la personne échangée n'était pas posé). À 1440 : pas encore fait.
- Tests : 620 fichiers voisins à Berlin sur 19e21bfd51d, puis les bancs corrigés rejoués seuls sur 294bfbffac7. `e2-stammdaten-gleiches-dom` a été rouge une fois sous charge (8 cas), vert aux trois autres passages. Pas joué : la suite entière.
- Le succès de `netz_cockpit_teil` pour un porteur de fonction n'a pas été rejoué ; le banc `netz-t11-1204-pglite` est sur la liste des exclus.
- Déjà rouges sur la base sans moi : `ma-optionen-1219`, `dossier-warum-1219`, `dossier-audit-3-1219` (le dernier cas de chacun, `styles.js`), `beiseite-verweigert-ui-angebot`, `constats-repli-1219`, `audit-schirm-rendu` ⑨ (`ProjektAuftrag`), et `k713-1215` (connu de C2-JAHRESWECHSEL).
- Chaque règle de la file (33) a un responsable qui peut ouvrir son écran, avec les droits du 22.11.
