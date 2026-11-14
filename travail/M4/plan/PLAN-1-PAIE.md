# PLAN 1 — PAIE et heures (Lohn, Urlaub, Krank/AU, Zeiterfassung, verrou de mois, exports)

Lecture seule, 14.11. PROD = origin/coord/train-ecrans-5 @86cba9abef. 39 = origin/a/train39b-1113 @536a7f2678.
Méthode : les 9 sources de la consigne, puis `git merge-tree --write-tree` de chaque branche du domaine contre la PROD, contre le 39 et contre la tête D14 (la future tête d'après-39 pour la paie). « conflit » = un fichier d'app en CONFLICT (les registres générés LIENS/ANKER/WORTLAUT/manifest ne comptent pas : ils se régénèrent au gel).

## Faits vérifiés qui changent le plan
- **D14 contient tout le gros de la paie.** `m4/r-paie-d14-39-1113 @649e5ef7a2` a pour ancêtres D13 (`m3/paie-39-d13-1113 @4a470c5e4e`), Lohn A–G (`m2/lohn-entscheide-1111`), ba-03 (`m1/ba-03-paie-1111`), s-lohn04-paie (avec É1), paie 3 (`m3/paie-38-rouges-1113`). Le contenu de D1 y est aussi ; seul le dernier commit de `m3/d1-lohn-mineurs-39-1113 @734d02c181` (schalterKarte.js, 7 fichiers) s'ajoute, sans conflit.
- D14 fusionne **proprement** sur la PROD et sur le 39. Il ne touche **aucun** fichier à jeton et n'apporte **aucune** migration.
- `lohn:urlaub_anteilig` (refusé) : 0 occurrence dans D14 et D1. Le refus est respecté. Vérifier encore au gel.
- Les 5 clés C6 et `lohn:abrechnung_nur_lohn`, `buero:alter_monat_sperre`, `lohn.abzug_folgemonat` ont **déjà leur code en prod** : il ne reste que l'allumage.
- `a/l-refus-9b-1111` (pas d'Urlaub payé sans Vertragsart) est déjà en prod (vertrag.js:226). Il ne reste que la clé C6 #212.
- D10 (Stunden v5) est couvert par MA-DESIGN-2 : un banc de couverture est déjà au 39.
- L-M17 (solde AZK à la sortie) et L-M7 sont déjà traités en prod (azkFolgemonat.js:89, lohnMonatQuelle.js:172). De D2, il reste L-M12.
- Numéros : 432360, 432990, 433000, 433060, 433120, 429943, 428600 sont plus petits que 433080 (déjà posée en base). On les **renumérote tous à partir de 433200** (bloc proposé pour la paie : 433300–433349, à confirmer au recollage des 4 plans).

## Tableau des items

| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 | Ce que le 39 apporte déjà à la paie : D15 droits par compte + fzteam (432720/730/740), D9 (Kosten je Mitarbeiterstunde sur les heures du Lohn), D10 couvert par banc. C6 (preuve des 5 clés) est déjà en prod par le 38 | a/train39b-1113 @536a7f2678 (wagons dbc99a6f66, 85c4d70bba, 974e2ca0ca) | non | rechte, statistik/wirtschaft.js, bancs | déjà passé (App.jsx n°9) | oui : 432720/730/740 (dans le 39) | — | Droits › Einzelne Personen (contrôle) | — | 39 | — | M |
| P02 | D15 rendu final : bon bouton actif et bonne taille de texte dans « Einzelne Personen » | m3/paie-39-d15-1113 @bff1f868d8 | non (propre P et 39) | RechteMatrix.jsx, RechteJeKonto.jsx | non | non | — | Droits › Einzelne Personen (CSS) | P01 | 39 (ajout) | — | P |
| P03 | **Paquet paie D14** en un wagon (P03a–P03e), toutes les règles derrière des clés AUS | m4/r-paie-d14-39-1113 @649e5ef7a2 + dernier commit de m3/d1-lohn-mineurs-39-1113 @734d02c181 | non (propre P et 39) | src/lib (lohn, geld, vertrag, lnw, lnOptimierung, dates, lohnMineurs, schalterKarte), modules/lohn, zeitbefund/adapter, statistik (lecture) — 60 fichiers | non | non | ≈ 35 clés, toutes AUS (voir Allumages) | Lohn-Monat, Nachweis, Büro, Klärung, Konditionen, AZK (contrôle CSS au 43) | — | 39 (ajout ; sinon tête du 40 si le banc n'est pas vert au gel) | — | G |
| P03a | Décisions Lohn A–G : NZ 6 h max, AZK au compte, heure d'horloge au changement d'heure, VMA 999, Werkstudent sans Zulagen, Lohngruppe du contrat, Büro « Beginn = Ende » refusé (+ message clair) | m2/lohn-entscheide-1111 @f430fb0cae (dans D14) ; D13 | non par D14 (oui seule) | lib/lohn.js, lnOptimierung, backendFlag, buero.js | non | non | 7 × `lohn:entscheide_1111_*` AUS | Lohn › Büro (message) | P03 | 39 | — | M |
| P03b | lohn-mineurs D1 : Wartezeit EFZG au Krank chantier, ÜZ 25 % par jour civil, Fixgehalt Büro sans jours non payés (et Feiertag dans un Unbezahlt), une ligne Grundlohn par taux, cloches de paie au seul profil Lohn, vertragVerlauf reconstruit, Prüfassistent mineurs. Sans le prorata (refusé) | m3/d1-lohn-mineurs-39-1113 @734d02c181 (remplace coord/lohn-mineurs @14af4c53ce et coord/lohn-ouverts @cfc21c8bb1) | non par D14 | lib, modules/lohn | non | non (155100/190100 : couvertes par P04) | `lohn:wartezeit_krank_baustelle`, `lohn:uez_je_tag`, `lohn:buero_fixgehalt_unbezahlt`, `lohn:grundlohn_je_satz`, `lohn:glocken_nur_lohn`, `lohn:vertrag_verlauf_nachtrag`, `lohn:pruefassistent_mineurs` AUS | Nachweis (2 taux : écran = PDF) | P03 | 39 | — | M |
| P03c | ba-03 / ba-03b + s-lohn04-paie : L04 Kondition Büro datée, L05 date Büro réelle, L07/L08 Klärung, L09 pause Excel Büro, L10 Speicher freigeben, L11 + AF-15 Vorschuss ancien format, L12 Statistik sans plancher 8 h, L13, L14/L15 Zuschläge au contrat du jour, L16 PDF AZK Folgemonat, L17 Urlaubsentgelt sur le payé, L18 Soll au contrat de la semaine, L19 pause imprimée, L21 relire après écriture, L23/L24 AZK Vormonat mois clos, L25 Ist suit la personne, L29 rouvrir Büro confirmé, L30 pastille Vorschuss, AB-ZB1/ZB2, AB-122, É1 porte du planning, boutons grisés avec raison dans un mois clos (Zeiterfassung, Freigabe, Klärung, Konditionen, LN RE), BA06-B5 texte Urlaub sans compte, ba04-8 Krank-df storniert | m1/ba-03-paie-1111 @b1283eea7a, m2/s-lohn04-paie-1113 @60fd119355, a/ba11-e1-1111 @f64f2b9738 (dans D14) | non par D14 (oui seules) | modules/lohn, abwesenheit, ln, zeitbefund, verwaltung | non | non | `lohn:nachweis_*` (4), `lohn:urlaubsentgelt_nur_bezahlt`, `lohn:wochenstunden_vertrag_am`, `lohn:azk_vormonat_monat_zu`, `lohn:buero_kondition_datiert`, `lohn:abzug_verfuegbar_altformat`, `zeitbefund:abrechnung_ohne_sid`, `zeitbefund:ist_folgt_person`, `lohn:bestaetigt_ein_richter` (code en prod) AUS | Lohn-Monat, Zeiterfassung mois clos, Klärung, Konditionen | P03 | 39 | — | G |
| P03d | Audit Lohn lots 1/2/3 (D14) : L01 LN avec toutes les Stammdaten, L02 Schicht 00–24 = 0, L03 « 24:00 », L20 contrat rétroactif au Verlauf, ⑦ minutes à l'heure de Berlin, ⑩ Rentabilität arrondie comme la paie + « inkl. VMA » + colonne CSV | m4/r-paie-d14-39-1113 @649e5ef7a2 (remplace a/l-audit-lohn-1111 @bdba06a317, -2 @22c04da55e, -3 @1128782475) | non | lib/lnw, lohn, dates, vertrag, statistik | non | non | `lohn:lnw_zuschlaege_wie_paie`, `lohn:netminutes_24h_null`, `lohn:lnw_bis_2400`, `lohn:vertragwechsel_rueckwirkend`, `lohn:minuten_seit_basis_berlin`, `lohn:rentabilitaet_wie_paie` AUS | Statistik › Rentabilität (CSV) | P03 | 39 | — | M |
| P03e | Paie 3 : boucle entre modules de calcul cassée, ligne du dépôt des justificatifs carburant | m3/paie-38-rouges-1113 @5617f5c754 (dans D14) | non par D14 (oui seule) | lib, modules/lohn | non | non | — | — | P03 | 39 | — | P |
| P04 | L-D7 v2 : le Brutto libéré n'est lu qu'avec le droit `lohn.freigabe_brutto_lesen` (donné aux porteurs de lohn.select à la pose) | m4/r-paie-ld7-39-1113 @11e86fb780 | non (propre P, 39, D14) | kvEigen.js, migration | non | oui : 433000 → renuméroter ≥433200 ; couvre 155100 + 190100 (à confirmer par écrit) | droit, forme AUS | Lohn (profil EL : montant caché) | P03 | 40 | — | P |
| P05 | Le Stundenlohn d'un MA retiré se tait au serveur pour qui n'a pas lohn.betraege_lesen | m2/a2-droits-verlauf-1113 @7c8cb15515 = m1/rendu-38-austritt-1113 @b076ce644b | non | migration | non | oui : 432360 → renuméroter | clé propre à la migration, AUS | Verlauf (contrôle) | — | 40 | — | P |
| P06 | Journaux de clôture en ajout seul (monatsabschluss_verlauf, buero_abschluss_verlauf) | m2/zero-abschluss-journal-1111 @2f371a28de | non | migration | non | oui : 429943 → renuméroter | `lohn.abschluss_journal_nur_anfuegen` AUS | — | — | 40 | — | P |
| P07 | Le Disponent qui a une fiche est jugé comme un Mitarbeiter sur les 6 clés d'heures | m2/zero-ein-fix-stunden-1111 @a000822ffa | non | migration | non | oui : 428600 → renuméroter (après 111950, posée) | `stunden_ohne_plan_write` (AUS en prod) | — | — | 40 | — | P |
| P08 | W1D.1 : le serveur refuse deux lignes Büro qui se chevauchent (même personne, même jour). Partie paie de la branche E7 | m1/e7-qcm-1113 @b6f33ab042 (= feat/qcm-los-b2 migration 142900) | non | migration (+ 4 migrations d'autres domaines sur la même branche) | non | oui : 432990 → renuméroter | — | Lohn › Büro (refus lisible) | — ; 433100 (D8) vient après | 40 | — | P |
| P09 | c-lohn2 : Nachweis en état « fehler » si une source manque (L-1), Sammelfreigabe compte les Freigaben périmées (L-2), calendrier Büro avec jours fériés (L-3) | m1/c-lohn2-1111 @d0e30ea774 | non (propre P, 39, D14) | modules/lohn | non | non | — | Nachweis (bandeau d'erreur) | P03 | 40 | — | P |
| P10 | Le chemin Lohn ne redéplie plus le plan à chaque appel (cache) | m2/zero-lohn-l-01-1112 @cac6f0c1a8 | non | modules/lohn | non | non | — | — | P03 | 40 | — | P |
| P11 | Export Lohn : « Gesamt » rangé en CSV ; un type hors liste ne disparaît plus en silence (toast) | m2/fix-lohnexport-typ-1111 @3ced1f26d4 | non | modules/lohn/export | non | non | — | Lohn-Monat › exports | — | 40 | — | P |
| P12 | Lohnabrechnungen groupées par maId et nom de fiche (fonction pure ; l'appel App.jsx reste) | m2/zero-p098-3-lohn-gruppe-1111 @a3f63c7349 | non | modules/lohn/lohnabrechnungen.js | App.jsx (1 ligne, file des jetons) | non | — | Lohnabrechnungen (contrôle) | — | 40 (+ jeton au 41) | — | P |
| P13 | Champ nombre partagé ZahlFeld (AZK-Einstellungen, AZK-Monatsentscheid, Büro-Personal, Nachweis, Zuschlag-Sätze, Kraftstoff…) | m1/ba-10-transversal-1111 @fbf5a8f5f9 | non | components partagés | non | non | — | les 8 écrans cités (contrôle CSS) | — | 40 | — | P |
| P14 | Nachweis-Paket : période réellement couverte + « alle Wochen dieser Baustelle » ; porte `urlaubVerbuchen` rend `kontoNeu` | m1/ba-06-buero-1111 @507bf01d02 | non | datencenter, verwaltung/repository | non | non | — | Datencenter › Nachweis-Paket | — | 40 | — | P |
| P15 | T05 : le MA déclare un jour non planifié (« Tag nachmelden »), réclame une heure (« Reklamieren »), conteste une Ist (« Zeiten bestreiten »), « Meine Meldungen » ; décision au bureau | m1/ba-21-T05-37-1113 @2fc7d0d5d7 (remplace m1/ba-13-t05-1112 @edf999fc08) | non pour l'app (seul LIENS, généré) | maDesign2/stunden, zeitMeldung | App.jsx (cloche au Sakra, patch de ba-13) | non | — | MA › Stunden, bureau (Lohn/Dispo) : contrôle CSS 390 px | P03 | 40 (+ jeton au 41) | — | M |
| P16 | T25 : la restauration d'une sauvegarde demande un OUI si elle change les verrous de paie | m2/t25-monat-zu-1112 @38488fad31 (fini : à confirmer, absent de M5-FINI) | non | diagnose | backup.js (patch p_sperren_bestaetigt) | non | — | Diagnose › Wiederherstellung | — | 40 (+ jeton au 41) | — | P |
| P17 | ZF-mineurs : chevauchement d'absences par personne, Krank un samedi/dimanche planifié payé, pause prise reportée au LN si Ist vérifiée, Krank repris prévient l'Einsatzleitung | coord/zf-mineurs @ed58004a48 | oui (abwesenheit/logic.js, lohn/nachweis.js, Zeiterfassung.jsx ; idem sur D14) | zeitbefund, abwesenheit, lohn/nachweis | non | NE PAS poser 157500 (couverte par 420200 S-PAIE-07) | à créer AUS | Zeiterfassung | P03 | 41 | LZ | M |
| P18 | D6 « Stunden ohne Person » : rattacher par l'app les cases `state:ist` sans maId (ordre du propriétaire 14.11) ; avec A-2 (relire la fiche avant d'écrire un maId) et A-3 (`lc_ctype` vérifié) | m2/a2-droits-d6app-1114 @ede743d3c6 (arrêté à la halte) | non sur P et 39 ; oui sur D14 (Zeiterfassung.jsx) | zeitbefund (istOhnePerson.js, IstOhnePerson.jsx), migration | non | oui : 433120 → renuméroter | à créer AUS | Zeiterfassung › bouton + fenêtre (écran à contrôler) | P03 | 41 | LZ | M |
| P19 | Zeitbefund : un état de trajet n'est plus pris pour une présence (branche `fahrt`, lue par la comparaison LN) ; un Nachtrag d'Abrechnung identique ne se double pas | l4c-d1, l4c-d1-b (DECOUPE lot 10) | oui (base ancienne, à réécrire) | zeitbefund, ln/klaerung | non | non | — | Cockpit, LN-Klärung | P03 | 41 | LZ | M |
| P20 | ba-04 (part paie) : le Lohnbuch ne prête plus les heures Büro ni la Freigabe d'un homonyme (L1) ; Krank corrigé en Durchführung prévient la Verwaltung (H3) ; « Öffnen in Lohn-Monat » ouvre le bon mois (A1) | m1/ba-04-chantier-1111 @0e9e7fe4dd (branche mixte : le reste est Projekte) | oui (projekte/*, pas la part paie) | abschluss, durchfuehrung/krankZurueck, dokumentation/lohn | non | non | — | Monatsabschluss | P03 | 41 | LZ | P |
| P21 | lohn-algo-okt : heures Büro avec la règle de pause du jour, Schulung d'un jour le week-end compte, Feiertag hors contrat non compté, règle Stundenzettel réglable + Prüfung | m1/lohn-algo-okt-1111 @d549498862 | non sur P ; oui sur D14 (buero.js, nachweis.js) | modules/lohn | non | non | à créer si la règle change la paie | Lohn › Büro, Nachweis | P03 | 41 | LM | M |
| P22 | Nachweis : heures Urlaub/Krank/UP/Feiertag sur leur propre ligne ; somme des lignes = total | fix/r34-lohn-g1 (DECOUPE lot 06) | oui | modules/lohn/nachweis | non | non | à créer AUS | Nachweis | P03, P21 | 41 | LM | M |
| P23 | Büro : refus d'une saisie qui chevauche (écran + porte, au lieu d'une question) ; question « déjà planifié sur un chantier ce jour-là » | feat/qcm-los-b2 (DECOUPE lot 03) | oui | bueroPlausi.js, buero.js, BueroTab.jsx | non | non (serveur = P08) | — | Lohn › Büro | P08 | 41 | LM | P |
| P24 | Phrase fixe « Brutto calculé : base interne, pas une fiche de paie » sous le total et dans les exports | feat/qcm-los-b2 (DECOUPE lot 03) | oui | lohn/bruttoHinweis.js (neuf), LohnBereich.jsx, lohn/export.js | non | non | — | Lohn-Monat, PDF/Excel | P11 | 41 | LE | P |
| P25 | Retrait du miroir mort `app_config.lohn_konfig` | t10-lohn-miroir-migrationsordnung (DECOUPE lot 08) | oui | src/lib/storage.js (partagé) | non | non | — | — | — | 41 | LM | P |
| P26 | Réglages AZK : copie serveur en lignes (`kvs_azkeinstellungen`) et écriture ligne par ligne. Seulement la partie ② (sans « Blob aus ») | feat/r3638-zeile-d (DECOUPE lot 02) | oui | src/data (kvLeseQuellen, kvSpiegelKv4), lib/umzug/zeileA.js, migration | non | oui : kvs_azkeinstellungen (numéro neuf) | `kv_spiegel.azkeinstellungen`, `schreib_zeile.azkeinstellungen` AUS | Lohn › AZK-Einstellungen | — | 41 | LM | M |
| P27 | Verrou de mois « fail-closed » : une lecture du verrou qui échoue n'ouvre plus le mois (Monatsabschluss, Büro-Abschluss, Lohn-Freigabe) | fix/k3-sperre-failclosed (DECOUPE lot 05) | oui | src/lib/storage.js, sperrLesung.js (neuf) | non | non | à créer AUS | Lohn (mois illisible) | P03 | 41 | LE | M |
| P28 | Un seul mois partagé entre les onglets Monat / Nachweis / Büro / Klärung (16-M1) | fix/k3-sperre-failclosed | oui | modules/lohn/components | non | non | — | Lohn (onglets) | — | 41 | LE | P |
| P29 | Export DATEV (Büro) : le vermerk dit l'état du mois Büro et demande confirmation s'il est ouvert (16-M2) | fix/k3-sperre-failclosed | oui | abschluss/logic.js | non | non | — | Büro › DATEV | — | 41 | LE | P |
| P30 | « Monat übernehmen » en un seul envoi (16-M6) | fix/k3-sperre-failclosed | oui | modules/lohn | non | non | — | Lohn-Monat | P27 | 41 | LE | M |
| P31 | Taux horaire Büro réglé à un seul endroit (Büro-Personal) ; la carte Konditionen l'affiche seulement (16-K2) | fix/k3-sperre-failclosed | oui | modules/lohn | non | non | — | Konditionen, Büro-Personal | — | 41 | LE | P |
| P32 | Dernier segment Lohn mémorisé par appareil (16-K4) | fix/k3-sperre-failclosed | oui | modules/lohn (localStorage try/catch) | non | non | — | Lohn | — | 41 | LE | P |
| P33 | A4 : à la clôture du mois de paie, le coût salarial par chantier est archivé tout seul | feat/qcm-los-a1 (DECOUPE lot 02) | oui | statistik/lohnkosten.js, abschluss/MonatsAbschluss.jsx, LohnBereich.jsx | non | non | — | Lohn › Monatsabschluss, Statistik › Lohnkosten | P03 | 41 | LE | M |
| P34 | A7 : avertissement quand on clôture le mois en cours | feat/qcm-los-a1 | oui | abschluss/logic.js, MonatsAbschluss.jsx | non | non | — | Monatsabschluss | — | 41 | LE | P |
| P35 | Un Befund et sa tâche peuvent naître dans un mois clos (sans changer ses chiffres) | feat/qcm-los-a1 (K0304.11b) | oui | statistik/befunde.js | non | non | — | Statistik › Befunde | — | 41 | LE | P |
| P36 | B5 : écran pour décider à la main la réduction du droit annuel à l'Urlaub (étape 1) ; + variante « masquer la réduction » | m3/b5-entscheidung-39-1113 @704907f1ed ; m3/wip-b5-kuerzung-1113 @3e4916fc11 (WIP) | non sur P et 39 ; oui sur D14 (verlauf/aktionen.js) | modules/lohn (urlaubKuerzung*, UrlaubKuerzungEntscheidung.jsx), verlauf | backup.js (state:urlaubkuerzung, l.320) | oui : 433060 → renuméroter | `lohn:urlaub_kuerzung_entscheidung`, `lohn:urlaub_kuerzung_ausblenden` AUS | Lohn › écran de décision B5 (à contrôler) | P03 ; décision D1 du propriétaire | 41 | LE | M |
| P37 | Passage d'année des comptes de congés : report = reste au 31.12, compte sans « poche » passe aussi ; bandeau « Jahreswechsel für alle buchen » avec aperçu ; report entier, déchéance au 01.04 seulement après avertissement inscrit (QCM U1/U2) | fix/k1-urlaub-jahreswechsel (DECOUPE lot 04) | oui | abwesenheit, App.jsx | App.jsx | non | à créer AUS | Urlaub › bandeau Jahreswechsel (à contrôler) | — | 41 | LU | G |
| P38 | Colonne « Kontojahr » + date de déchéance (18-K1) ; « Genommen laut Register : n » à côté du champ libre (18-M5) | fix/k3-abwesenheit-rest (DECOUPE lot 04) | oui | abwesenheit/components | non | non | — | Urlaubskonto | P37 | 41 | LU | P |
| P39 | Déchéance du report au 01.04 tracée même sans ouvrir l'écran (veilleur, 18-K4) ; cloches d'un nouvel Antrag en un lot (02-M6) | fix/k3-abwesenheit-rest | oui | App.jsx, abwesenheit | App.jsx | non | — | — | P37 | 41 | LU | P |
| P40 | Colonne « Resturlaub » dans la liste des absences (profil avec urlaubverw) ; Krank compté en jours calendaires | feat/qcm-los-u1 (DECOUPE lot 03) | oui | abwesenheit/resturlaub.js (neuf), logic.js, AbwesenheitenView.jsx | non (roles.js lu seulement) | non | — | Abwesenheiten | — | 41 | LU | P |
| P41 | Le MA dépose lui-même l'AU de sa Krankmeldung après coup (« AU nachreichen ») avec Verlauf et cloche | fix/k3-ma-antraege + fix/ma-au (DECOUPE lots 04/05) | oui | App.jsx, lib/files.js (lecture) | App.jsx | non | — | MA › Krank (à contrôler) | — | 41 | LU | M |
| P42 | Antrag MA : retirer une demande ouverte (02-M1), lire le motif d'un refus / Rückfrage (02-M2), « Bis » jamais avant « Von » (02-K2), formulaire Urlaub imprimable téléchargé en WebView (02-K4) | fix/k3-ma-antraege (DECOUPE lot 04) | oui | App.jsx, styles.js | App.jsx, styles.js | non (serveur à vérifier pour 02-M1) | — | MA › Anträge (CSS) | P41 | 41 | LU | M |
| P43 | Urlaubskonto : la même saisie rejouée ne s'applique pas deux fois (`urlaubOpId`) ; refus si compte ou liste absents | l4c-d3 (DECOUPE lot 10) | oui | verwaltung (Urlaubskonto) | non | non | — | — | — | 41 | LU | M |
| P44 | Absence sur un jour futur confirmé : la mission passe « abgelehnt » (au lieu de « pendeln ») | feat/qcm-m1 (DECOUPE lot 03) | oui | bestaetigung/absenz.js, repository.js (frontière Plan) | non | non | — | Bestätigung | — | 41 | LU | M |
| P45 | Le MA voit ses jours de bureau confirmés (date seule) | feat/qcm-m1 | oui | verwaltung/bueroTageEigene.js (neuf), App.jsx | App.jsx | non | — | Espace MA (CSS) | — | 41 | LU | P |
| P46 | T06 reste : MaUrlaubAenderung (motif du bouton désactivé) ; vérifier d'abord s'il est couvert par T06 du 38 en prod | m1/ba-13-t06-37-1113 @94e6a0b13a | oui (add/add MaUrlaubAenderung.jsx) | abwesenheit/components | non | non (432320 déjà posée) | — | MA › Urlaub ändern | — | 41 | LU | P |
| P47 | Teamleiter : accès à toute la paie et écriture (4 vues lohn + 5 domaines) | t11-decisions (DECOUPE lot 08) — migration jamais écrite | — | migration (role_permissions + app_state_bereich), roles.js probable | roles.js (probable) | oui : droits Teamleiter paie | — | Lohn avec profil Teamleiter | décision D6 du propriétaire | 42 | LD | M |
| P48 | Geschäftsführung dans le droit Urlaub (ordre du propriétaire 14.11) | jamais écrit (paiea39 arrêté) | — | migration role_permissions, rechteKatalog | non | oui : droit urlaub GF | — | Urlaub avec profil GF | — | 42 | LD | P |
| P49 | **Écran Lohn-Einstellungen** : un seul panneau (Zuschläge / ÜZ / VMA / « zusätzlicher Lohn »), aperçu avant écriture, confirmation, versions datées, Verlauf | m3/lohnein-t1-40-1114 @6295d9404d (T1 seul, arrêté à la halte) ; idées de feat/lohn-einstellungen-panel ; inventaire + concept (7 points) | oui sur D14 (LohnBereich.jsx) | modules/lohn/einstellungen/*, LohnBereich.jsx, styles.js (.zs-lesend) | styles.js (1 ligne) | oui probable : droit `lohn.einstellungen_pflegen` au catalogue | `lohn:einstellungen` AUS | Lohn › Einstellungen (À FABRIQUER puis contrôle CSS) | P03 ; décision D4 du propriétaire | 42 | LE | G |
| P50 | E4 : tableau paie prod contre documents (Lohnnachweise) par personne, puis réalignement des PARAMÈTRES par l'app | jamais exécuté (« prêt, non joué » selon M4) | — | script lecture seule + gestes par l'app | non | non | — | rapport (pas d'écran) | P03 allumé | 42 (rapport) puis 43 (gestes) | — | M |
| P51 | « Lohn ohne Pause » reste : marquer « P0 » les 2 Main KORIDOR de la KW47 (ordre « fais-le ») | jamais fait (compte signataire inconnu) | — | geste par l'app | non | non | `lohn:ohne_pause_schicht` (déjà AN) | — | — | 42 (geste) | — | P |
| P52 | R5-15 : le Lohn-Manager revoit les pointages de la semaine dupliquée d'octobre | jamais fait | — | geste | non | non | — | — | — | 42 (geste) | — | P |
| P53 | Écrire au Wortlaut la règle n°560 (ÜZ 25 % au-delà de 8 h, par jour civil ; cloches Lohn + master ; Wartezeit EFZG) = E6 / L-M5 | jamais écrit | — | docs/ANFORDERUNGEN-WORTLAUT.md | non | non | — | — | — | 42 | — | P |
| P54 | 3 mineurs de l'audit Lohn jamais écrits : bandeau « Lohn ≈ » et Statistik qui estiment l'ÜZ par Schicht ; plancher légal des congés Teilzeit ; BueroTab détaille les jours retirés du Fixgehalt | jamais écrit (AUDIT-lohn.md 153–155) | — | modules/lohn, statistik | non | non | à créer AUS | Lohn › Büro | P03 | 42 | LM | M |
| P55 | `ist_zeiten_leitung` écrit encore en direct : le fermer comme ZF-m4 | jamais écrit (audit Zeiterfassung l.279) | — | migration (policies) | non | oui : policies ist_zeiten_leitung | — | — | P17 | 42 | LZ | P |
| P56 | ZF-06 risques résiduels : case sans ligne miroir ; plan non écrit en 10 s | jamais écrit | — | zeitbefund | non | non | — | — | P17 | 42 | LZ | M |
| P57 | Seuil « > » de l'Ist détecté à toute minute (pas seulement à l'heure pleine) | jamais écrit (maIstHinweis.js:35) | — | zeitbefund/maIstHinweis.js | non | non | — | MA › Heute | — | 42 | LZ | P |
| P58 | fn-retours : sur un refus non nommé, la porte ne rend plus `antrag: neu` alors que rien n'est écrit | jamais écrit (abwesenheit/repository.js:244) | — | abwesenheit/repository.js | non | non | — | — | — | 42 | LU | P |
| P59 | PJ-04 : la correction manuelle de l'Ist change aussi les tableaux KW / Monat / Jahr | jamais écrit (audit GF-Cockpit) | — | zeitbefund, koordination | non | non | — | GF-Cockpit | P03 | 42 | LZ | M |
| P60 | D2 reste : L-M12 (Statistik ≠ paie, FinanzenView) ; banc rouge R3.3 lohnkosten_ablage sans écran Lohn | AUDIT-lohn « toujours ouvert » ; AUDIT-droits l.174 | — | statistik (frontière) | non | non | — | Statistik › Finanzen | P03 (⑩ couvre une part) | 42 | LM | P |
| P61 | Vorschuss : la feuille C2Vorschuss n'est pas atteinte, jamais testée en vrai | jamais écrit (preuve ma-c2) | — | MA › Vorschuss | non | non | — | MA › Vorschuss (à contrôler) | — | 42 | LU | P |
| P62 | Allumage des clés déjà en prod : `lohn:abrechnung_nur_lohn`, `buero:alter_monat_sperre`, `lohn.abzug_folgemonat` | migrations 431400, 432280, 429430 (en prod) | — | app_config.read_from | non | non | 3 clés AUS → AN | Lohn, Büro (mois ancien fermé), Lohnabzug (CSS) | — | 43 | — | P |
| P63 | Allumage C6 (5 clés) : #209 `lohn:bestaetigt_ein_richter`, #210 `lohn:feiertag_stundengenau`, #211 `lohn:minijob_baustelle_mindest`, #213 `lohn_grundlage_ausgleich`, #212 `lohn:urlaub_ohne_vertrag_unbezahlt` (la seule qui baisse une paie) | code en prod (38) ; preuve docs/ALLUMAGE-1113/C6-PREUVE.md | — | app_config.read_from | non | non | 5 clés AUS → AN | Lohn-Monat, Lohn-Grundlage | #209 après P03 (É1) ; #212 après comptage agrégé « qui perd » | 43 | — | P |
| P64 | Allumage des ≈ 30 clés du paquet D14 (P03a–P03d) | P03 | — | app_config.read_from | non | non | AUS → AN, par groupe | tous les écrans Lohn (contrôle CSS une fois) | P03 en prod ; décision D2 du propriétaire pour les Stichtage passés | 43 | — | M |
| P65 | Allumage des clés livrées aux trains 40–42 : `lohn.abschluss_journal_nur_anfuegen`, `stunden_ohne_plan_write` (+P07), clé de P05, `lohn:urlaub_kuerzung_entscheidung`, `lohn:einstellungen`, `kv_spiegel/schreib_zeile.azkeinstellungen`, clés de P17/P18/P22/P27/P37 | P05–P49 | — | app_config.read_from | non | non | AUS → AN | écrans des items | chaque item en prod | 43 | — | M |
| P66 | `eigen_zeile`, `eigen_eintrag` (le MA écrit sa ligne d'heures sans tomber sur la ligne d'un autre) — partagé avec le plan Serveur : le retirer d'ici s'il le prend | migrations 20261110120000, 20261111102000 (en prod, AUS) | — | app_config.read_from | non | non | AUS → AN | MA › Stunden (2 MA en même temps) | — | 43 | — | P |
| P67 | Contrôles visuels restants : tuile Resturlaub sur deux lignes à 320 px ; « Urlaub beantragen » désactivé en lecture seule (jamais vérifié au navigateur) | preuves ma-design-2 T8/T13 | — | MA (CSS) | styles.js si correction | non | — | MA › Urlaub (CSS 320) | — | 43 | — | P |

Comptes : 39 = 8 lignes (P01, P02, P03, P03a–e) · 40 = 13 (P04–P16) · 41 = 30 (P17–P46) · 42 = 15 (P47–P61) · 43 = 6 (P62–P67). Total 72 lignes.

## Frontières (vus, laissés à un autre plan — à confirmer au recollage)
- Statistik : G15 / G15-b (Lohn partiellement inconnu dans les exports et le cockpit), l3-statistiker (`lohnkosten_je_baustelle` + seuil de discrétion).
- Plan / D5 : `urlaubFreigabenLesen` (lecture des Urlaub-Freigaben avec état) est dans m1/ba-22-d5-39-1113.
- D8 : 433100 `buero_tag_nicht_doppelt` relu sur schicht_zeilen (a/d8-1114) : touche le Büro, vient APRÈS P08.
- MA-Dokumente : 04-11/04-12 Lohnabrechnungen gardées 5 min (fix/k3-ma-dokumente).
- e7-qcm : 432970, 432980, 433010, 433050 (notation, droits MA, Meine Dokumente) ne sont pas de la paie.
- zeile-c / « Blob aus » (570100/570150/570200 partie ①) : lot d'architecture, pas en l'état.

## 1. Couloirs (train 41 et suite au 42)
| couloir | zone de fichiers | items | fenêtres |
|---|---|---|---|
| LZ — Zeiterfassung | src/modules/zeitbefund/*, durchfuehrung/krankZurueck.js, abschluss (part LZ), migrations ist_* | P17, P18, P19, P20, P55, P56, P57, P59 | 1 (Zeiterfassung.jsx est touché par P17 et P18 : à la suite) |
| LM — Lohn moteur | src/lib/lohn*.js, vertrag.js, src/modules/lohn/nachweis.js, buero.js, bueroPlausi.js, src/data (azk), storage.js (P25 seul) | P21, P22, P23, P25, P26, P54, P60 | 1 (nachweis.js et buero.js partagés) |
| LE — Lohn écrans et verrou | src/modules/lohn/components/*, LohnBereich.jsx, modules/abschluss/*, lohn/export.js, lib/sperrLesung.js | P24, P27–P36, P49 | 2 : LE-a verrou + abschluss (P27–P35), LE-b B5 + Einstellungen (P36, P49) ; LohnBereich.jsx : P24, P33, P36, P49 passent l'un après l'autre |
| LU — Urlaub / Abwesenheit / Anträge MA | src/modules/abwesenheit/*, verwaltung (Urlaubskonto, bueroTage), bestaetigung/absenz.js | P38, P40, P43, P44, P46, P58, P61 (+ parties hors jeton de P37, P39, P41, P42, P45) | 1 |
| LD — Droits paie | supabase/migrations (role_permissions), rechteKatalog.js | P47, P48 | 1 (court) |
Total conseillé : 6 fenêtres en parallèle. storage.js (P25, P27) est partagé avec d'autres domaines : un seul écrivain à la fois, à annoncer.

## 2. File des jetons (ordre proposé, en dernier, une ligne à la fois)
1. backup.js — P36 B5 (`state:urlaubkuerzung`, ligne existante l.320).
2. backup.js — P16 T25 (patch `p_sperren_bestaetigt`).
3. App.jsx — P15 T05 (cloche au Sakra pour une Ist contestée).
4. App.jsx — P12 (appel `lohnabrechnungenGruppen`).
5. App.jsx — P37 Jahreswechsel (logique + bandeau).
6. App.jsx — P39 veilleur 01.04 + cloches d'Antrag en un lot.
7. App.jsx — P41 AU nachreichen.
8. App.jsx — P42 gestes Antrag MA ; styles.js — P42.
9. App.jsx — P45 Bürotage du MA.
10. styles.js — P49 `.zs-lesend` (Lohn-Einstellungen).
11. roles.js — P47 Teamleiter paie (si la vue doit changer côté client).
12. styles.js — P67 si une correction CSS est nécessaire.
echtzeitKarte.js : jamais dans un lot. Les clés neuves y entrent par la régénération au gel (D14 l'a fait ainsi).

## 3. Migrations (ordre, toutes renumérotées ≥ 433200 ; bloc paie proposé 433300–433349)
| ordre | sujet | ancien n° | dépend de |
|---|---|---|---|
| 1 | L-D7 v2 droit `lohn.freigabe_brutto_lesen` (P04) | 433000 | — |
| 2 | Verlauf : Stundenlohn d'un MA retiré masqué (P05) | 432360 (puis 432780 prévu) | 431350 (posée) |
| 3 | Journaux de clôture en ajout seul (P06) | 429943 | — |
| 4 | Disponent avec fiche = MA sur les clés d'heures (P07) | 428600 | 111950 (posée) |
| 5 | Büro : chevauchement refusé au serveur (P08) | 432990 (= 142900) | — ; avant 433100 (D8) |
| 6 | B5 décision Urlaubkürzung (P36) | 433060 | P03 en prod |
| 7 | D6 rattacher une Ist à sa personne (P18) | 433120 | P03 |
| 8 | kvs_azkeinstellungen + parité (P26) | neuf | — |
| 9 | droit `lohn.einstellungen_pflegen` (P49, si nécessaire) | neuf | — |
| 10 | droits Teamleiter paie (P47) | neuf | décision D6 |
| 11 | droit Urlaub pour la GF (P48) | neuf | — |
| 12 | policies `ist_zeiten_leitung` (P55) | neuf | — |
NE JAMAIS poser : 157500 (couverte par 420200), 155100 et 190100 (couvertes par n°1, à confirmer par écrit), 429910 (masque Lohn du Verlauf : couvert par 431350).

## 4. Allumages (train 43 ; ArbZG reste éteint)
Avant chaque clé : code en prod, écran contrôlé (CSS nav 390 px et bureau), mois clos vérifiés, rollback écrit.
1. `lohn:abrechnung_nur_lohn`, `buero:alter_monat_sperre`, `lohn.abzug_folgemonat` (P62) : code déjà en prod. Il reste le contrôle CSS des écrans Lohn / Büro / Lohnabzug.
2. C6 #210, #211, #213 (P63) : font monter un montant ; code en prod.
3. Après P03 en prod : C6 #209 (après É1), puis les clés D14 par groupes (P64) : ① ba-03 (affichage, Nachweis, L21) ; ② D1 (Wartezeit, ÜZ par jour, Fixgehalt, Grundlohn par taux, cloches) ; ③ audit Lohn (L01–L03, L20, ⑦, ⑩) ; ④ décisions A–G en dernier (Stichtage 01.09 / 01.10 déjà passés : décision D2).
4. C6 #212 en dernier du groupe paie : seulement après le comptage agrégé des MA sans Vertragsart avec un Urlaub genehmigt dans un mois ouvert.
5. Clés des trains 40–42 (P65) : chacune quand son item est en prod et son écran contrôlé ; `lohn:einstellungen` après la décision D4 ; B5 après la décision D1.
6. `eigen_zeile`, `eigen_eintrag`, `stunden_ohne_plan_write` (P66, P65) : avec le plan Serveur.
7. E4 (P50) : le rapport par personne APRÈS les allumages 1–4, puis les gestes de réalignement par l'app.

## 5. Abandonnés du domaine — proposition
| item | proposition | raison |
|---|---|---|
| Urlaub au prorata (AD-4, `lohn:urlaub_anteilig`, m2/verwaltung-ad4-prorata-1111) | ne pas reprendre | refus du propriétaire. |
| Q4 Zuschläge sur le taux avec Funktionszusatz (audit/vorschlag-d16-zuschlag-basis) | ne pas reprendre | refus du propriétaire (Q4). |
| `kvs:lohnsaetze` | ne pas reprendre | refus du propriétaire. |
| a/l-audit-lohn-1111, -2, -3 seules | ne pas reprendre seules | tout leur contenu est dans D14 (-3 entre même en conflit avec D14). |
| coord/lohn-mineurs, coord/lohn-ouverts | ne pas reprendre | remplacées par D1 reconstruit, lui-même dans D14. |
| m1/ba-13-t05-1112 | ne pas reprendre | remplacée par m1/ba-21-T05-37-1113. |
| a/l-refus-9b-1111 | ne pas reprendre | déjà en prod (vertrag.js:226) ; seule la clé C6 #212 reste. |
| m2/zero-g10-verlauf-maske-1111 (429910) | ne pas reprendre | le masque Lohn du Verlauf est posé comme 431350. |
| R7 ist-maid (outil) | ne pas jouer | remplacé par D6 par l'app (P18), ordre du propriétaire 14.11. |
| wip/k1-u3-prototyp | ne pas reprendre | prototype ; le KERN U1 est en prod. |
| feat/lohn-einstellungen-panel (code) | reprendre les idées seulement | P49 part de lohnein-t1 et du calcul €/h de la prod. |
| ZF-01-r (Ist après minuit au jour du plan) | ne pas reprendre | accepté en l'état par l'audit. |

## 6. Décisions du propriétaire (le moins possible)
- **D1** — Le refus « Urlaub au prorata » couvre-t-il aussi la réduction du droit annuel pour des jours non payés (B5, `lohn:urlaub_kuerzung_*`) ? Oui → P36 abandonné et `wip-b5` (masquer la réduction) à allumer. Non → P36 au train 41.
- **D2** — Les décisions A–G ont des Stichtage passés (01.09 / 01.10). En les allumant, faut-il recalculer seulement les mois encore ouverts ?
- **D3** — Une liste groupée de 5 questions de paie jamais tranchées : D-a arrondi CSV/DATEV, D-e fériés/congés futurs, D-f arrondi Büro, n°64/n°179 (Krank chantier « Vollzeit seulement »), les heures réelles d'octobre mises de côté (les retirer ou non).
- **D4** — Les 7 points du concept Lohn-Einstellungen (P49).
- **D5** — Montrer « abwesend » aussi pour les congés, pour qu'on ne devine plus la maladie (oui / non).
- **D6** — Le Teamleiter doit-il avoir toute la paie en écriture (P47) ? La décision d'origine (t11) est-elle toujours valable ?

## 7. Risques (5 lignes)
1. D14 = 60 fichiers en un seul wagon : un rouge bloque toute la paie. Bancs 4 bis + nav sur la tête du 39 avant le gel, sinon il passe en tête du 40.
2. Numéros de migration plus petits que 433080 : les poser tels quels casse l'ordre. Tous renumérotés à partir de 433200, avec un bloc réservé par plan.
3. LohnBereich.jsx et nachweis.js sont des zones chaudes (D14, P21, P22, P24, P33, P36, P49) : un seul écrivain à la fois dans LM et LE.
4. Les allumages changent des montants versés (C6 #212 baisse une paie ; A–G à Stichtag passé) : contrôle des mois clos et rapport E4 avant le réalignement.
5. src/lib/storage.js (P25, P27) est partagé avec d'autres domaines : à annoncer au recollage, un seul couloir.
