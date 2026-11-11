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

## 5. Bancs
- Base (avant tout geste) : mes 5 modules → 362 fichiers, 3688 tests, 1 rouge (BA06-2).
- Après : voir POINT D'ARRÊT.

## POINT D'ARRÊT
(mis à jour à chaque push)
