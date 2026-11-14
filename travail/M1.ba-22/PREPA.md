# PREPA — M1.ba-22, couloir C7 Material (compte M5)

Mis à jour : 14.11 09:03Z. Lecture seule : AUCUN CODE avant le commit du gel du 39.
Mesures sur la prod @86cba9abef (origin/coord/train-ecrans-5). « 39 » mesuré sur a/train39b-1113 @536a7f2678 (en attendant le commit du gel).
Conflits : git merge-tree --write-tree prod × tête de la source.

| item | source (tête) | derrière / devant la prod | fichiers src+supabase (taille) | conflit avec la prod | jeton | migration | interrupteur | état en prod / remarque |
|---|---|---|---|---|---|---|---|---|
| MT-01 | m1/ba-05-material-1111 @371e5ebea4 | 2471 / 34 | 65 (+1702 −131) | OUI : material/logic.js, repository.js, MaterialAktionSheet.jsx, MaterialMaBereich.jsx ; 3 bancs fuhrpark | non | non (418420 posée = 429310) | material.ma_nicht_erhalten | absent ; source hors du 39b. Branche très vieille : on reprend les fonctions une à une, pas une fusion. Prouver chaque fonction contre ba05-w2 avant d'écrire (3 copies de ba-05) |
| MT-02 | m1/ba-05-material-1111 (même tête) | idem | material/repository.js, logic.js | OUI (mêmes fichiers) | non | non | — | absent ; après MT-01 |
| MT-03 | m1/ba-05-material-1111 (même tête) | idem | material/* | OUI | non | non | — | absent ; après MT-01 ; taille G |
| MT-04 | m1/ba-05-suite-1111 @b9d2a0f3b6 (doublon a/u-app3-c-1111 @3fe94aee66 : on ne prend qu'une source, ba-05-suite) | 2071 / 28 | 35 (+858 −73) | OUI : MaterialVerfolgung.jsx, material/repository.js, fahrgemeinschaft/repository.js, echtzeitKarte.js | App.jsx l.15776 (verbrauch30) | non | material_inventarfeld_recht AUS + Teilannahme AUS | absent. echtzeitKarte.js : jamais touché à la main (régénéré). fahrgemeinschaft/repository.js hors couloir : à rendre à C6b |
| MT-05 | a/corr-g3-divers-1111 @28c8e4967b | 5413 / 7 | 21 (+1095 −29) | OUI : MaterialMiete.jsx, MaterialAktionSheet.jsx, MaterialVerfolgung.jsx, logic.js, repository.js, manifest-abweichungen.json | non | non | — | absent (aucune trace P064-02 / P064-06 ; « offener Vorschlag » absent). On reprend seulement la partie Miete |
| MT-06 | l4c-d3 @013b50b65a | 15239 / 62 | 51 (+6718 −186), dont material/stammdaten.js +110, repository.js +14 | OUI : App.jsx, i18n.js, i18n.auto.js + bancs | App.jsx | non | — | absent (material/stammdaten.js n'existe pas en prod). La source touche aussi unterkunft et verwaltung : on ne prend que material + 1 ligne verlauf/aktionen.js (porteur SQL) |
| MT-07 | revert-material-teamleiter @63c50e2650 | 13451 / 1 | 7 (+159 −123) | OUI (roles.js + bancs) | roles.js | non | — | DÉJÀ EN PROD : src/lib/roles.js:930 MATERIAL_SCHREIBT sans teamleiter. Rien à coder ; à retirer du 41 (M4 tranche) |
| MT-08 | fix/r34-material-knopf @f196b19c59 (= fix/r33-modul-unterkunft-fuhrpark) | 12196 / 1 | 2 (+66 −5) | OUI : MaterialVerfolgung.jsx | non | non | — | absent : en prod le bouton est CACHÉ sans droit (MaterialVerfolgung.jsx:1084 « darfIchSchreiben && »), pas grisé avec motif. Petit |
| MT-09 | l4c-anc2 @8b5d5c553e | 15248 / 5 | App.jsx 34 l. (10 ancres) | OUI : App.jsx | App.jsx | non | — | absent : data-anker="material" n'est pas dans la prod. On ne prend que l'ancre material (1 ligne remplacée) |
| 42 : Mietmaterial Kaution + fin de Baustelle | aucune source (décision du propriétaire, PLAN-DE-TRAVAIL l.558) | — | — | — | à voir | à voir | AUS | jamais écrit. Pas de vue Buchhaltung pour la Lohnbuchhaltung |

## Ordre proposé (après le gel du 39)
1. MT-08, MT-05 (petits, sans jeton).
2. MT-01 → MT-02 → MT-03 (même source, fonction par fonction).
3. MT-04, puis MT-06 et MT-09 au jeton App.jsx (une demande groupée à M5).
4. MT-07 : rien à coder (déjà en prod).

## Besoins
- Commit du gel du 39 (pour remesurer les conflits).
- Tête exacte de ba05-w2 dans le 39 : m3/ba05-w2-38-1113 @691d7122d9 n'est pas ancêtre de a/train39b-1113.

## Mesure sur le candidat du gel 39 (origin/m4/train39-gel-1114 @e80fdb44ef, 09:14Z — pas le définitif)
Fichiers en conflit (merge-tree candidat × source) : ba-05-material 11 · ba-05-suite 5 · corr-g3-divers 6 · l4c-d3 16 · r34-material-knopf 1 · l4c-anc2 2.
ba05-w2 (@691d7122d9) : 0 conflit avec le candidat (le contenu y est, tête non ancêtre). Je prouve MT-01…MT-04 contre ce candidat, puis contre le définitif.
Règle du propriétaire (…k6e4) : on ne recale pas ; les conflits se règlent dans ma fenêtre, chaque item reste au 41.
- Verlauf (décision M4 …6ic5) : MT-06 n'écrit pas verlauf/aktionen.js ; ligne `material_stammdaten_gesaet` inscrite dans travail/M4/AKTIONEN-DEMANDES.md. Jetons (App.jsx pour MT-04, MT-06, MT-09) : à demander à CTRL dans travail/M4/JETONS.md, après le gel.

## Preuve fichier par fichier contre le candidat gel 39 @e0744362ca (10:49Z) — MT-01…MT-04
Méthode : diff source (base = merge-base avec la prod) appliqué au candidat : « déjà » = le patch inverse s'applique ; « absent » = le patch s'applique propre ; « mêlé » = ni l'un ni l'autre (à refaire à la main).
- ba-05-material, ZONE MATERIAL (mes items MT-01…MT-03) :
  - déjà au 39 : components/MaterialPostfach.jsx (ba05-w2).
  - absent, s'applique propre : ausgabeRueckgabe.js, baustellenSicht.js, matBereiche.js, nichterhalten.js, wochenRueckblick.js, components/MaterialVerfolgung.jsx.
  - mêlé (à refaire à la main) : logic.js (10 blocs), repository.js (19), MaterialAktionSheet.jsx (2), MaterialMaBereich.jsx (3), MaterialModulKopf.jsx (3), materialPostfach.js (1).
- ba-05-material, HORS de mon couloir (je n'y touche pas, à signaler aux porteurs par M5) : fuhrpark (bedarfGlocke, FuhrparkWaechter, tagesTakt, tuevNeu absents ; effizienz, logic, planBedarf, repository déjà) → C6a ; kraftstoff (11 fichiers absents ou mêlés : bestaetigungsZiel, KraftstoffAnfrage, KraftstoffLeitstand, LeitstandBelege, MeineAnfragen, hooks, kraftstoffPostfach, logic, kmOffen, offlineWartend, repository) → C5 (KS-10) ; verlauf/aktionen.js « bewegung_storniert » → libellé Kraftstoff (AB-98, KS-10), pas Material.
- ba-05-suite (MT-04) : material/* tout absent et propre, sauf repository.js (12 blocs) et MaterialVerfolgung.jsx (5 blocs) mêlés ; echtzeitKarte.js mêlé (régénéré, jamais à la main) ; fahrgemeinschaft/* et fuhrpark/meineMeldungen.js → hors couloir (C6b, C6a : FZ-08).

## MT-08, lignes exactes (candidat @e0744362ca, 10:56Z) — à écrire après le gel
- Candidat : MaterialVerfolgung.jsx:1084 `{darfIchSchreiben && <button … data-anker="material-transferieren"` : le bouton est CACHÉ sans le droit (et une 2e fois plus bas, le « ⇄ » de l'écran de rapport).
- Source r34-material-knopf : garde le bouton VISIBLE, `disabled={transferAus}` + `title={ttTransfer(transferAus)}` (« Nur lesen — Transferieren braucht das Schreibrecht für Material. »), `transferAus = !darfIchSchreiben` sur la ligne de darfIchSchreiben (l.97 au candidat, signature différente : surcharge Stammdaten).
- Donc : remplacement de 4 lignes + 1 fonction en fin de fichier ; le patch de la source ne s'applique pas tel quel (la garde `darfIchSchreiben &&` n'existait pas à sa base). Banc : rouge d'abord sur « bouton présent et grisé avec motif sans le droit ».

## MT-05, tri de la source (11:01Z) — la branche porte PLUS que l'item
a/corr-g3-divers-1111 touche 8 fichiers de material. Seules ces trois fonctions sont MT-05 :
- P064-02, brouillon périmé : repository.js `MIETE_FEHLER.veraltet` (« Der Mietvorgang wurde inzwischen geändert — bitte neu öffnen »), `stand: m.geaendertAm || m.createdAt` dans la fiche ouverte, et le refus `(daten.stand || null) !== (alt.geaendertAm || alt.createdAt || null)` à l'écriture.
- P064-06, zurücknehmen nomme l'article, et « 1 offener Vorschlag » au singulier : côté écran (MaterialVerfolgung / AktionSheet).
- MaterialMiete.jsx : le formulaire se montre quand un brouillon s'ouvre (ref + scrollIntoView).
À PRENDRE AUSSI (décision M5 …do90, 11:12Z : travail fini, zone Material, rien ne se perd) — au 41, avec MT-05 :
- P034-02 : une unité comptée à la pièce ne se coupe pas (mengeGanzFehler dans logic.js, appels dans repository.js : ausgabe, transfert, rückgabe). Change un comportement → derrière la clé AUS `material:menge_ganz_pruefen`.
- Colonne « Menge » du tableau Miete (MaterialMiete.jsx, en-tête + cellule, classe num tnum) : affichage seul, pas de clé.
- Garde « Artikel wurde inzwischen gelöscht — bitte neu laden » et le refus d'un Bestand vidé sur un article qui existe (repository.js, inventar) : refus plus clair, pas de clé.
Bancs : un rouge par part avant le code.

## Règles reçues le 14.11 (à appliquer au 41)
- Plus de jetons (M4, 11:20Z) : App.jsx, styles.js, roles.js, backup.js ne se touchent JAMAIS dans ma branche. Mes lignes vont dans travail/M4/lignes/T41/<item>.txt (fichier · n° · ancienne ligne exacte · nouvelle ligne), numérotées sur la tête du gel. Concerne MT-04 (verbrauch30), MT-06 (import + montage) et MT-09 (ancre data-anker="material"). MT-07 : rien à faire, déjà en prod.
- verlauf/aktionen.js : pas écrit non plus ; ma ligne MT-06 est déjà dans travail/M4/AKTIONEN-DEMANDES.md.
- Banc k4-material-qr-je-baustelle : si je le touche, repartir de la version de DIAG (noms purgés).

## MT-05 mesuré sur la tête du gel @cad00277cf (12:04Z) — il en reste MOINS que prévu
Déjà dans le gel, rien à écrire :
- P034-02 : `mengeGanzFehler` est exporté (logic.js:148) et la règle y est écrite. MAIS il n'est appelé NULLE PART dans repository.js (0 appel) : la fonction existe sans portes. C'est la seule part qui reste de P034-02, et elle change un comportement → clé AUS `material:menge_ganz_pruefen` (ausgabe, transfert, rückgabe).
- Colonne « Menge » du tableau Miete : déjà là (MaterialMiete.jsx:425 et :434), derrière la clé `mieteMengeSpalteAn()` (P064-03, AUS par défaut, mieteMengeSpalte.js:14). RIEN à faire.
- Garde « Artikel wurde inzwischen gelöscht » : déjà là (repository.js:793). RIEN à faire.
Reste à écrire pour MT-05 :
1. P064-02, brouillon périmé : `MIETE_FEHLER.veraltet` absent de miete.js ; `stand` absent de `entwurfAus` (mieteGesten.js:27) ; aucun refus sur `geaendertAm` dans `mieteSpeichern` (repository.js:3293).
2. Le formulaire Miete ne se montre pas quand un brouillon s'ouvre (pas de formRef / scrollIntoView dans MaterialMiete.jsx).
3. P064-06, « zurücknehmen » nomme l'article, et le singulier « 1 offener Vorschlag » (MaterialVerfolgung.jsx:666-667 et :895, aujourd'hui au pluriel figé).
