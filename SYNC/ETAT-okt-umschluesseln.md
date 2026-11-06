# ÉTAT okt-umschluesseln

- 2026-11-06 · okt-umschluesseln · échec staging 28.09 corrigé (7e13b4aa0) : fuelreq avant tankbelegzuordnung, essai à blanc serveur avant toute écriture, retour remet KV + plan_wochen/plan_bloecke dans le bon ordre · banc PGlite 7/7 rouge→vert, mutants tués · sortie staging proposée : retour complet puis relance · en attente du coordinateur
- 2026-11-06 · okt-umschluesseln · réparation : essai prod lu (4202e617b) · R1 sans objet, R2 aucune écriture (10 colonnes hors fiche notées pour un futur lot), R3 2 fiches à reposer, R4 décisions humaines · en attente du hotfix prod et du signal
- 2026-11-06 · okt-umschluesseln · réparation, corrections RENDU e688a77ba · --akteur=<uuid> obligatoire (actif, pas @josan-test.invalid) ; R2 sur empreintes md5, R3 sur faits : aucune valeur dans le fichier d'essai, valeurs relues à l'écriture et décision identique exigée · R1 11, R2 12, R3 12, R4 4 ; 16 mutants rouges · rien contre une base
- 2026-11-06 · okt-umschluesseln · réparation des données RENDU 6ebf51601..c6f1d606f · R1 avis notifv2 → table, R2 stammdaten blob/ligne, R3 fiches dokumente v2, R4 audit ouvert (lecture seule) ; verrou REPARATUR_FREIGEGEBEN, essai à blanc, --pruefen · bancs R1 10, R2 8, R3 8, R4 4 ; 38 mutants rouges · rien contre une base
- 2026-11-06 · okt-umschluesseln · étape 6 RENDU a3a5589c3 · --anwenden verrouillé dans le code, preuve de visibilité avant écriture, --pruefen=<ts> lecture seule ; compte et séquence ci-dessous · okt-pruefen-pglite 13, okt-essai-a-blanc 10 ; 18 mutants rouges · rien contre une base
- 2026-11-06 · okt-umschluesseln · étape 5 RENDU b61be8f6b + 241b091c1 · fils de chat, lectures strictes, revue d'octobre traitée, preuve PGlite tables/lignes · okt-revue 17, okt-tabellen-pglite 6, okt-umschluesseln 33, okt-essai-a-blanc 9 ; 45 mutants rouges · rien contre une base
- 2026-11-06 · okt-umschluesseln · étape 4 RENDU 87e5a8bd5 · replis 1 et 2 par la personne, conf2 compris, familles de valeurs recalées ou listées · okt-umschluesseln 33/33, 25 mutants rouges · rien contre une base
- 2026-11-06 · okt-umschluesseln · étape 3 RENDU 7dad6c5cf · --lesen-aus (essai à blanc, --anwenden refusé en dur) + --schluessel-liste · okt-essai-a-blanc 4/4, 4 mutants rouges · rien contre une base
- 2026-11-06 · okt-umschluesseln · étape 2 RENDU bb6fa1817 · décisions d'octobre (noms, fiches, OHNE_FICHE, MATERIAL) · okt-entscheidungen 12/12 · rien contre une base
- 2026-11-06 · okt-umschluesseln · RENDU f69f97737 (coord/okt-umschluesseln) · wocheUmschluesseln.js + banc 24/24 vert, 18 mutants rouges · woche-ersetzen --tage + recalage (photo, CAS, Verlauf) · jamais lancé contre une base

## Étape 6 — compte et séquence (06.11.2026, tête a3a5589c3)

**Compte de --anwenden (et de --pruefen, et de l'extraction du fichier d'essai à blanc)** : la porte SQL de l'outil (`scripts/v10/balayage/sql-mondes.mjs`), c'est-à-dire l'API de gestion Supabase (`/v1/projects/<ref>/database/query`) avec le jeton personnel `supabase login` (SUPABASE_ACCESS_TOKEN ou ~/.supabase/access-token) d'un membre de l'organisation Supabase qui possède les deux projets. La requête tourne en rôle `postgres`, qui contourne la RLS. PAS le compte master de l'app : sous RLS, une ligne cachée se lit comme absente (state:lnklaerung = [] au compte master de test ne prouve rien). L'outil imprime « visibilité : rôle postgres voit toute la table app_state » ; une clé lue absente ou vide sans cette preuve = refus en dur, code 2. --pruefen exige la preuve dans tous les cas.

**Déverrouillage** : seulement au signal du coordinateur, un commit qui passe `ANWENDEN_FREIGEGEBEN` à `true` dans scripts/dispo/woche-ersetzen.mjs. Aucun argument ne le fait.

**Séquence, staging d'abord, puis la même chose en prod** (`--welt=prod`). Les semaines une par une, dans l'ordre, chaque semaine finie (--pruefen 0 écart) avant la suivante : les semaines partagent des magasins (state:ist…), un --pruefen joué après l'écriture de la semaine suivante verrait leurs versions bouger. `<JJ.MM>`, `<tage>` et le classeur sont ceux de l'essai à blanc du coordinateur (5 semaines).
1. `node scripts/dispo/woche-ersetzen.mjs --schluessel-liste --tag=<étiquette> [--tage=<tage>]` → les clés à extraire, par la même porte (rôle postgres), lecture seule.
2. Essai à blanc : `node scripts/dispo/woche-ersetzen.mjs --welt=staging --montag=<JJ.MM> [--tage=<tage>] --klassor="<xlsx>" --lesen-aus=<fichier.json>` → code 0, « À REVOIR À LA MAIN : 0 ».
3. Plan direct, sans écrire : la même commande sans --lesen-aus → même plan que 2.
4. Écriture : la même commande + `--anwenden` → noter `<ts>` dans « Photo backup:woche-ersetzen:<ts> écrite ET relue » et vérifier « visibilité : rôle postgres voit toute la table ».
5. Relecture : `node scripts/dispo/woche-ersetzen.mjs --welt=staging --pruefen=<ts> --klassor="<xlsx>"` → « PRÜFUNG backup:woche-ersetzen:<ts> : 0 écart », code 0. Code 1 : écarts listés ; ne pas passer à la semaine suivante ; retour par `--wiederherstellen=<ts>` (plan), puis `--wiederherstellen=<ts> --anwenden`.

## Lot « réparation des données » — R1…R4 (06.11.2026)

Outils : `scripts/reparatur/r{1,2,3,4}-*.mjs`, décision pure dans `src/lib/reparatur/`, cadre commun `scripts/reparatur/_rahmen.mjs`. Écriture verrouillée dans le code (`REPARATUR_FREIGEGEBEN = false`, un commit au signal). Compte : le même que pour octobre (porte `sql-mondes.mjs`, rôle postgres) ; l'outil exige la preuve qu'il voit toute la base avant d'écrire et avant --pruefen.

**Fichier de requêtes en lecture seule** (pour la voie read-only du coordinateur) : `node scripts/reparatur/<outil> --abfragen [--von=… --bis=…]` imprime `{ nom: sql }`, toutes des select. Exécuter chacune, rendre `{ nom: [lignes] }` → c'est le fichier de `--lesen-aus`. Une requête absente du fichier = refus (pas « vide »).

**Séquence par cas, staging puis prod** (`--welt=staging`, puis `--welt=prod`) :
1. `--abfragen` → fichier ; 2. essai à blanc `--lesen-aus=<f.json>` ; 3. plan direct (sans --lesen-aus) → même plan ; 4. `--anwenden` (après le signal) → noter `<ts>` ; 5. `--pruefen=<ts>` → « 0 écart ».
- R1 : `node scripts/reparatur/r1-glocken.mjs --welt=staging --am=2026-11-02 --erwartet=12 [--lesen-aus=… | --anwenden --akteur=<uuid de Wilfrid>]` ; refus si un seul avis est déjà en table (typ+ref+an+ziel ou quelle_id) ; écrit par glocke_senden, un avis par appel, revérifié absent juste avant ; le KV n'est pas touché.
- R2 : `node scripts/reparatur/r2-stammdaten.mjs --welt=staging --erwartet=7 [...]` ; liste les 7 avec la source retenue par champ (journal stammdaten) ; ligne réécrite par stammdaten_fiche_schreiben (CAS fiche_version), blob par CAS sur sa version ; indécidable / côtés mêlés / blob sans nom qui ferait foi : de côté pour Wilfrid. Fiches sans nom comptées. Aucune valeur imprimée.
- R3 : `node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=2026-10-30T07:45:00Z --bis=2026-10-30T08:05:00Z --erwartet=2 [...]` (08:53 heure de Berlin = 07:53Z) ; v2 reconstruite depuis payload.details.ueberschrieben ; lit d'abord les lignes ausgangsdokumente ; reposée par dokument_setzen (CAS par fiche) seulement si la v2 manque en ligne et dans le KV ; saisie changée depuis, valeur coupée « … » ou nulle : de côté. --pruefen relit par le KV et par dokument_lesen.
- R4 : `node scripts/reparatur/r4-loeschaudit.mjs --welt=staging [--lesen-aus=…]` — LECTURE SEULE, pas de --anwenden : dit si la suppression est finie côté tables, liste les lignes kaskaden sans entrée au journal (fermée hors fenêtre / OUVERTE). La clôture : la reprise de l'app, après le hotfix.

**Correction (e688a77ba)** : toute écriture (R1, R2, R3) et --pruefen de R3 exigent `--akteur=<uuid>` (le profil de Wilfrid) : refus s il manque, si le profil n est pas actif ou finit par @josan-test.invalid. Le fichier --abfragen de R2 ne porte que des empreintes md5 par champ ; celui de R3 que des faits (booléens, comptes). Les valeurs sont relues en direct au moment d écrire ; si leur décision diffère, refus.

**Essai prod du 06.11 (4202e617b, lecture seule ; aucun identifiant de personne ici, les ids sortent de l'outil)** :
- R1 sans objet en prod : les 14 avis unterkunft_freigegeben du 02.11 sont déjà en table (le constat « 12 perdues » venait d'un compte de test sous RLS). 2 avis visent un salarié sans compte : personne ne les lira.
- R2 : aucune écriture justifiée. 2 fiches sans nom au blob : pour Wilfrid. CONSTAT pour un futur lot (aligner les colonnes hors getragene_felder) : 10 lignes mitarbeiter portent une valeur non neutre dans une colonne que la fiche ne déclare pas porter (funktionen : 3, aktiv=false : 3, gesperrte_funktionen : 4) ; l'app (ficheAusZeile) l'ignore, les lecteurs SQL de la colonne la voient. Liste : `node scripts/reparatur/r2-stammdaten.mjs --welt=prod`, section « COLONNES QUE LA FICHE NE PORTE PAS ».
- R3 : la fusion est le 30.10 entre 08:53 et 08:54 UTC → `--von=2026-10-30T08:50:00Z --bis=2026-10-30T09:00:00Z --erwartet=2` ; 2 fiches à reposer, après le hotfix et sur le signal.
- R4 : 6 audits ouverts ; Bruchsal (1 bloc planifié) : décision humaine ; « test » (0 bloc) : la reprise suffit ; 2 audits sans chantier nommé : décision humaine.
- Profil de test admis pour --akteur seulement avec --testkonto-erlaubt (décision de Wilfrid). REPARATUR_FREIGEGEBEN = false jusqu'au signal après le hotfix.
