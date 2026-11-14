# RAPPORT — m1/ba-06-verwaltung-1111 (M1.ba-06, audit métier)

Domaine : Unterkunft, Verwaltung, Datencenter, Dateien, Papierkorb.
Base : origin/coord/train-ecrans-5 @c15b37dde7 (express 32i, en prod). Local seulement ; aucun geste prod/staging.

## 1. Ne rien refaire — ce qui existait
- Audits lus : docs/AUDIT-BUSINESS-2026-10-30/GESAMT-K4.md, docs/BUSINESS-AUDIT-20261104-E3…E9, M2.audit-unterkunft-projekte
  (origin/m2/audit-unterkunft-projekte-1111, « rapport en cours », lecture seule), src/modules/unterkunft/HORS-PERIMETRE-MOD-1111.md.
- Branches de mes modules : a/mod-{dateien,datencenter,papierkorb,unterkunft}-1111, a/corr-verwaltung-1111,
  a/rev-datencenter-1111, m2/audit-verwaltung-1111 → toutes fondues (0 commit devant le train).
- **Deux branches orphelines** (postes M1.r30b et M1.r28 absents de l'annuaire M1 actuel), jamais fondues :
  - a/rev-dateien-1111 : 4 commits (P016-F5 « Keine Berechtigung » après un dépôt LN réussi du Teamleiter, et sa famille
    Rechnung / retrait LN / retrait RE ; P023-F4 la phrase « Dokument hinzufügen » nomme les seules pièces offertes ;
    vignettes du Postfach lues à l'entrée en vue).
  - a/rev-unterkunft-1111 : 3 commits (PR-dispo-c-09 même homme deux fois les mêmes nuits = alerte + refus, « Haus voll » ;
    PR-dispo-c-10 ändern contre la photo d'ouverture = collision nommée ; PR-dispo-c-11 auszieht heute une seule fois).
  → **REPRIS PAR FUSION** (git merge, propre, aucun fichier hors de mes modules sauf leurs deux RAPPORT et
  src/__tests__/parcours-016-1111/*). Rien n'est refait à la main.

## 2. Audit métier — EXIGENCE → écran → verdict
| # Wortlaut | Exigence (citation) | Écran / code | Verdict |
|---|---|---|---|
| (15) | « un Datencenter où tout les documents sont retrouvables et classés automatiquement par catégorie … MODIFIER SOI-MÊME la SORTIERUNG » | DatencenterView.jsx:456 « Kategorien ordnen » | OK (vu 390/820/1440, master/chefin/verwaltung/unterkunft/lohn) |
| (16) | « le MA/Sakra doit recevoir la réclamation comme une Anfrage traçable » | Baustellen-Postfach → LN anfordern (dateien) ; Revier R2 | OK (preuve Revier seul, WORTLAUT-ABDECKUNG) |
| (17) | « dès qu'un LN OU une RECHNUNG est zugeordnet, TOUT doit se mettre à jour PARTOUT » | dateien/logic.js lnPlanMarkeSetzen / planSchreiben | **FAUX avant reprise** pour le Teamleiter (P016-F5 : dépôt réussi + toast d'erreur) → CORRIGÉ par la reprise rev-dateien |
| (20) | « DATENCENTER DYNAMIQUE et SYNCHRONE … y compris quand la modification vient d'un AUTRE utilisateur » | datencenter/hooks.js:67 (invalidations) | OK |
| (21) | « IMPORTER les pièces directement DEPUIS LE DATENCENTER » | BaustellenPostfach.jsx:17 DokumentWaehler | OK |
| (22) | « VISIONNABLE, SUPPRIMABLE, MODIFIABLE — SANS ALTÉRER LES DONNÉES » | DatencenterView.jsx:198 ansehen ; DokumentFiche.jsx:24 | OK |
| (36) | « LE BAUSTELLEN-POSTFACH, RESTRUCTURÉ ET EN OSMOSE » | BaustellenPostfach.jsx:675 | OK ; P023-F4 (phrase qui promettait des pièces non offertes à l'Einsatzleitung) **INCOMPLET avant** → CORRIGÉ par la reprise |
| (45) | « PÉRIODES von/bis modifiables après coup » | UnterkunftZuordnungen.jsx:93 aendern | OK ; collision de deux éditeurs **FAUX avant** (dernier gagne) → CORRIGÉ par la reprise (PR-dispo-c-10) |
| (45) | « SUIVI DES PAIEMENTS … offen / teilweise / bezahlt » | unterkunft/logic.js:981 | OK |
| (45) | « KOSTEN … REMONTENT AUX STATISTIQUES » | statistik/firmenkosten.js (lit unterkunft) | OK |
| (45)/règle 15 | un homme ne dort pas deux fois les mêmes nuits | unterkunft/repository.js belegen | **MANQUANT avant** (doublon accepté en silence) → CORRIGÉ par la reprise (PR-dispo-c-09) |
| (73) | « AVANT le tableau général, un ÜBERSICHT PRO MITARBEITER » (Urlaub) | VerwaltungBereich.jsx:1939 | OK |
| (73bis) | « même dans medizinische Unterlagen tout doit pouvoir être löschbar » | VerwaltungBereich.jsx:2641 | OK |
| (75) | « un PFLICHT-DOKUMENT MANQUANT BLOQUE TOUT » | verwaltung/logic.js + plansperreFunktion.js | OK ; écran PlansperreJeFunktion : texte **FAUX** (clé technique « plansperre.je_funktion » montrée au lecteur) → CORRIGÉ ici |
| (96) | Urlaub/Vorschuss visibles Verwaltung/Einsatzplanung/Lohn | vue Urlaub ouverte par lohn, verwaltung, chefin (parcours) | OK |
| (267) | « LE DATENCENTER EST LA SOURCE UNIQUE … Zeiger, jamais une copie » | datencenter/anker.js, blicke.js, deckungLage.js | OK |
| (269)(271)(273) | Unterkunft lié au carburant (Tankgeld) | unterkunft/tankgeld.js:58 | OK |
| (322) | « LA PRÜFUNG DE L'UNTERKUNFT-ENTSCHEIDUNG TOURNE TOUTE SEULE » | unterkunft/pruefung.js:129 | OK (16 « Neue Anfragen » vus au banc) |
| (390)(391)(409) | Verwaltung invite les Mitarbeiter seuls ; bouton « tous les invitables » | verwaltung/einladung.js:19 | OK côté écran ; l'Edge Function admin-accounts répond 404 au banc local (absente du double) — attendu, non vérifiable en local |
| App.jsx:8461 | « Gelöschtes liegt 30 Tage im Papierkorb … Administrator/Geschäftsführung wiederhergestellt » | PapierkorbAnsicht.jsx:27 ; papierkorb/logic.js:30-52 | OK (lire master/chefin/verwaltung, rétablir master/chefin, effacer définitivement administrateur seul) |

## 3. Erreurs vues — parcours local
Outil : banc PGlite (scripts/r33/boot-bank : welt.mjs + pgrest.mjs), app construite (vite build, URL factice), Chromium,
réseau coupé hors 127.0.0.1. Profils : master, chefin, verwaltung, unterkunft, lohn, teamleiter, einsatzleiter,
mitarbeiter, fuhrpark, material ; largeurs 390, 820, 1440 ; vues du domaine (Unterkunft, Datencenter, Baustellen-Postfach,
Personal, Schulungen, Urlaub, Bestätigungen, Medizin. Unterlagen, Verwaltung & System, Speicher, Fahrzeugpostfach).
- Erreurs console de l'app : **0**. Écrans blancs : **0**. Défilement horizontal de page : **0** (toutes vues, toutes largeurs).
- Requêtes en échec : 2 familles, **toutes deux du banc, pas de l'app** :
  `GET /rest/v1/papierkorb?select=…vorlage:daten->>vorlage…` → 400 « Bezeichner » (le double pgrest.mjs ne sait pas les
  colonnes JSON `->>`, PostgREST oui) ; `POST /functions/v1/admin-accounts` → 404 (Edge Function absente du double).
- Débordements : seuls des enfants de bandes défilantes voulues (nav.zentrale-glieder, onglets Unterkunft) et l'en-tête
  masqué des tables en mode cartes (`tbl-karten`, THEAD overflow hidden) — rien de rogné.
- Texte : aucune « undefined / NaN / Invalid Date / [object Object] / ISO brut » ; une clé technique (ci-dessous).
- Lenteur : chaque vue du domaine est prête en < 2,4 s au banc (sans throttling).

## 4. Fautes trouvées / corrigées / routées
| n° | fichier:ligne | obtenu → attendu | état | banc |
|---|---|---|---|---|
| BA06-1 | verwaltung/components/PlansperreJeFunktion.jsx:78 | « 🔒 Schalter plansperre.je_funktion ist AUS … » → « Diese Einstellung ist noch nicht freigeschaltet: nur lesbar … » (clé en title/data-schalter) | CORRIGÉ | ba06-plansperre-schalter-klartext.test.jsx : avant 1/3, après 3/3 |
| BA06-2 | verwaltung/__tests__/sim5-t6u…:246 | épingle de comptage rouge sur la base (2480 attendu, 2507 lu) | RECALÉE (2507 puis 2523 après la reprise), commits nommés dans le banc | avant rouge, après vert |
| BA06-3 | dateien (P016-F5 + famille, P023-F4, vignettes) | voir §1 | REPRIS (fusion a/rev-dateien-1111) | parcours-016-1111/*, rev-1111-13/14 : verts |
| BA06-4 | unterkunft (PR-dispo-c-09/10/11) | voir §1 | REPRIS (fusion a/rev-unterkunft-1111) | pr-dispo-c-09/10/11 : verts |
| R-1 | src/i18n.js | libellé neuf « Diese Einstellung ist noch nicht freigeschaltet … » sans traduction (comme l'ancien) | NOTÉ (i18n hors périmètre, aucune langue de bureau ne le demande) | — |
| R-2 | docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json | liens.test.js ⑦ « registre en retard sur le code » : lignes d'unterkunft/repository.js déplacées par la reprise | AU TRAIN (artefact refabriqué par `node scripts/v10/lauf4/liens.mjs`, jamais committé par un lot) | — |

Écrans manquants construits : aucun — chaque exigence de mon domaine a son écran.

## 4bis. RECENTRAGE TERRAIN (ordre de Proprietaire, 21:40Z) — gestes joués de bout en bout, en local
Banc PGlite (scripts/r33/boot-bank), app construite, vrais profils, 390 px d'abord.
| Geste | Profil(s) | Verdict | Étapes / preuve |
|---|---|---|---|
| G1 Attribuer une Unterkunft, la personne la voit | unterkunft → mitarbeiter (Dorian Hellmann) | **MARCHE** (390) | Unterkunft › 🏠 Unterkünfte › Anlegen « Haus Ba06 » (4 Plätze, 900 €) › + einquartieren « Dorian Hellmann » 11.11 → 25.11 › « Belegt ✓ » ; carte « 1/4 belegt ». Téléphone de Dorian : avatar › Profil › « MEINE UNTERKUNFT : Haus Ba06 · 11.11.2026 → 25.11.2026 · Bankstraße 1 » (ProfilMaquette). Rien sur Heute : aucune Schicht pendant le séjour (la 🏠 de la Schicht ne paraît que les nuits planifiées, Wortlaut (45)). |
| G2 Déposer un document | teamleiter | **BLOQUÉ → CORRIGÉ (BA06-T1)** | Baustellen-Postfach › Karlsruhe Gbf KW 46 › PDF › « 📎 LN hochladen » → « Upload fehlgeschlagen: … ersetzen nur nach Bestätigung », sans question, lot arrêté au 1er jour. Cause : dateien/components/BaustellenPostfach.jsx addLn n'envoyait jamais `ersetzenBestaetigt` (garde ln/managementRepository.js:886, rev-ln P092-3). Après : boîte « Geprüften Leistungsnachweis ersetzen? » › « Ja, ersetzen » → déposé. Banc ba06-t1-postfach-ln-ersetzen : 0/4 → 4/4. Wagon express m1/ba-06-postfach-ln-1111. |
| G4 Retrouver une pièce dans le Datencenter | verwaltung | **MARCHE** (390) | Datencenter › 🗄 Ganzes Haus › recherche « ln-ba06 » → le PDF déposé par le Teamleiter est listé ; 👁 Ansehen ouvre. |
| G3 Restaurer depuis la Papierkorb | chefin | **MARCHE** (390 et 1440) | Datencenter › 🗑 (ln_wiesloch.jpg) › « OK, löschen » → disparu ; 🗑 Papierkorb → listé ; « Wiederherstellen » → revenu, et encore là après rechargement. (Banc : le double pgrest ne sait pas `daten->>clé` ; étendu localement pour ce geste, non committé.) |

| G5 LN signé déposé par le Mitarbeiter au téléphone → Postfach | mitarbeiter → teamleiter | **MARCHE en ligne / BLOQUÉ hors ligne** | En ligne : Plan › Schicht Di › « hochladen » › « Datei wählen & hochladen » › PDF → « LN: hochgeladen ✓ » ; TL › Postfach « Von Mitarbeitern eingegangen (1) ». Hors ligne : « Dateiindex gerade nicht lesbar — Datei nicht indexiert, bitte erneut versuchen: 0auc81p », rien renvoyé à la reconnexion, TL 0. Cause src/lib/files.js:144-146 (l-revue-b 6, 42c813bef7) → URGENT A.chef-lib …ji5r avec patch, copie A …gv72. |
Collision signalée : M2.ouv-p001-025 a livré m2/zero-p016-f5-ln-marke-1111 et m2/zero-p023-f4-postfach-satz-1111 (mêmes fautes, même fonction `lnPlanMarkeSetzen`) ; la reprise de a/rev-dateien-1111 sur cette branche en est un sur-ensemble (famille Rechnung / retraits LN-RE, vignettes REV 14). Les deux se heurtent (conflit dans BaustellenPostfach.jsx et dateien/logic.js) : un seul des deux au train.

## 4ter. Liste M1 du 11.11 22:40Z (synthèse M2 …7waj) — fait
| Réf | Fichier | Avant → après | Banc |
|---|---|---|---|
| AV-06 | verwaltung/repository.js carte `je` | Teamleiter genehmigt mais urlaubVerbuchen refusé (solde trop haut, libération des Schichten jamais demandée) → domaine `antraege` (⊇ urlaubkonto) | ba06-av06-teamleiter-urlaub-verbuchen 2/5 → 5/5 ; wagon express m1/ba-06-av06-urlaub-1111 |
| aup-uk-01 | unterkunft/logic.js monatsKostenAm | bail clos → loyer de la fiche sans fin → 0 | audit-1111-uk-pj/aup-uk-01 (M2) rouge → vert |
| aup-uk-02 | unterkunft/buchhaltung.js | Ist legacy + clé sœur doublé → règle de zahlungsStand | aup-uk-02 rouge → vert |
| aup-uk-04 | unterkunft/repository.js beenden ×2 | « beenden » d'une ligne expirée la prolongeait jusqu'à aujourd'hui → terme gardé (décision : SIM5 porte 7/8 ③ réécrits, un beenden ne fait plus naître de loyer ; w6 ③ gardé) | aup-uk-04 (2) rouge → vert |
| aup-uk-05 | unterkunft/repository.js Zuordnung.aendern | copie silencieuse → refus « besteht bereits » | aup-uk-05 rouge → vert |
| aup-uk-06 | unterkunft/sucheUnterbringung.js + UnterkunftSucheAufgaben.jsx | 2e « Haus zuordnen » = 2e séjour identique → rien n'est réécrit, toast « Schon in diesem Haus untergebracht » | aup-uk-06 rouge → vert |
| aup-uk-07 | unterkunft/repository.js beenden ×2 | motif blanc accepté → « Grund ist Pflicht » | aup-uk-07 (2) rouge → vert |
| aup-dt-01 | dateien/logic.js postfachKraftstoff | Tankbeleg direct « ⛽ — » → nom de qui l'a déposé | aup-dt-01 rouge → vert |
| RETEST l.261 | verwaltung/repository.js dokumentAblaufMelden | cloche dispo:verwaltung traduite chez l'écrivain → titre allemand + textTeiles (lecteur), à nombre de lignes constant | ba06-retest261-buero-glocke-quellsprache rouge sur la prod → vert |
Non pris : aup-uk-03 (dokumentation → M1.ba-04).

## 5. Bancs
- Base (avant tout geste) : mes 5 modules → 362 fichiers, 3688 tests, 1 rouge (BA06-2).
- Après : voir POINT D'ARRÊT.

## POINT D'ARRÊT
- Branche m1/ba-06-verwaltung-1111 (lot complet) : fusionnée avec la prod express 32j @ba579f7185, merge-tree propre.
  Bancs : unterkunft, verwaltung, datencenter, dateien, papierkorb + parcours-016 → 370 fichiers / 3729 tests verts (avant T1) ;
  dateien + parcours-016 + ln → 187 / 1933 verts (après T1). eslint 0 sur les fichiers touchés. Build 0.
- Wagon express m1/ba-06-postfach-ln-1111 @15a777cd7f (1 commit sur la prod, merge-tree propre) : dateien + ln → 183 / 1907 verts.
- Migrations : aucune. Interrupteurs : aucun.
- Signature : les 3 premiers commits de ba-06 portent « Claude-Session: » (ordre d'origine) ; depuis le correctif de M1 (21:33Z) plus aucune ligne de signature. Pas de réécriture (pas de force-push).
- BLOQUANT ouvert : BA06-T2 (LN hors ligne, src/lib/files.js) chez A.chef-lib, à relancer chaque heure jusqu'à « pris ».
- Artefacts à refabriquer au train : src/diagnose/gate-sweep.json (befunde-01 ③, kontrollen ①⑦) et LIENS-LAUF-4 (liens ①⑦) — lignes d'unterkunft/repository.js déplacées. Rouges déjà sur la prod : heritage ⑤, leser-anker ⑬, liens ⑦, sceaux-morts ②.
- Reste : G1 en 820/1440 (outil de geste à adapter aux libellés en grille) ; liens.test.js ⑦ (registre LIENS-LAUF-4 à refabriquer au train).
