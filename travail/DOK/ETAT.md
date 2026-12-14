# ETAT DOK — Projekt-Dokumentation hebdomadaire (clé projekte:dokumentation_1214)

## 2026-12-14T~06:50Z — MONITEUR DU BUREAU (LG 34" 21:9, 2560 × 1080) — ordre de la propriétaire, REGLES-SESSIONS l.25-31

- Propriétaire : « il faut que tout ça passe également sur l'écran du travail … l'écran LG ». Appliqué selon REGLES-SESSIONS « MONITEUR DU BUREAU » :
  requête de CONTENEUR (≥ 87,5rem) dans `projektDoku.css`, jetons existants, PAS de `ui:responsive_gesamt`, bloc WORTLAUT 489 intouché :
  feuille pleine largeur ; Personal à gauche, les 7 autres rubriques à droite ; en-tête de lettre, chiffres clés et signatures pleine largeur ;
  carte de signature bornée (pas d'étirement) ; pied collant (PDF herunterladen, Speichern) visible à 1080 px. 1440 / 390 inchangés.
- Relevés ajoutés : `arbeit-{2560,1920}x1080-{hell,dunkel}-{vorschau,unterschrieben}[-sicht].png` — « -sicht » = la vue VRAIE du LG sans défiler (voile incurvé + pied collant gardés).
- Têtes poussées : 459f0a8659 (mise en page 21:9), 3045fccb99 (relevés -sicht). Bancs DOK + T12 + v10.loi + bereiche/entete/of2 + design.klassen : 59/59 UTC ET 59/59 Berlin.
- En cours : série complète des relevés ; puis le sha FINAL ici (FUSION verse ce sha).
- Z1 : si la règle du moniteur demande plus (ex. TOUT le document sans défiler à 1080 px), dis-le ici ; mon hypothèse : l'essentiel = en-tête, chiffres clés, début des rubriques et actions (pied collant) ; le document complet défile.

## 2026-12-14T~06:20Z — EN-TÊTE CORRIGÉ (ordre de la propriétaire) — Z1 : verse 6ed474394e, PAS 512d848162

- Propriétaire : « il n'y a pas d'en-tête, c'est une ligne avec les onglets ». Fait : bandeau nuit ET titre de carte retirés. L'écran commence par UNE ligne : onglets Los de la maison (`pa2-reiter`, « Los 1 … Los 4 » comme le Nachtrag-Tracker, titre entier en infobulle) + Projekt et KW à droite. L'en-tête est celui de la prod (bande du shell, `ui:entete_modell_1123`) ; ma scène de relevés le rend désormais (avant, elle montrait l'ancien ModulKopf : c'est ce que la propriétaire a vu).
- Branche `dok/projektdoku-1214` = **6ed474394e** = avance rapide sur TES corrections 512d848162 (ETAT-CIBLE, TRUNCATE, « Std. » gardés, non refaits) + 1 commit écran. Migration 20261214100000 IDENTIQUE à 512d848162 (la pose peut se préparer).
- Bancs écran + plan + classes 21/21 UTC + Berlin sur 6ed474394e ; en cours : DOK pglite + T12 + v10.loi + bereiche/entete/of2 (UTC + Berlin) et la série complète des relevés (en-tête de la prod, « Std. »).
- Le sha final (relevés inclus) suivra ici.

## 2026-12-14T05:45Z — ORDRE DE LA PROPRIÉTAIRE : EN-TÊTE NON CONFORME → je corrige (Z1 : NE PAS POSER l'écran 512d848162 en l'état)

- Propriétaire : « l'entête doit être une ligne horizontale, tout simplement là où se retrouvent les menus » — mon bandeau bleu nuit (« Projekt-Dokumentation / Wochenbericht je Baustelle ») est un 2e en-tête sous l'en-tête du module : non conforme.
- Correction : en-tête standard de la maison (`.sec-h` : tuile d'icône + « DOKUMENTATION ») puis UNE rangée horizontale de menus (onglets Los `pa2-reiter`/`pa2-reit` + Projekt + KW). Rien d'autre ne change (feuille, signature, PDF, serveur).
- Base : `dok/projektdoku-1214` avancée en avance rapide sur z1/dok-fix-1214 = 512d848162 (tes 3 corrections gardées, NON refaites), puis 1 commit écran. Je te donne le nouveau sha ici dès que bancs UTC + Berlin et captures sont faits ; FUSION versera ce sha-là à la place de 512d848162 (migration inchangée : la pose de 20261214100000 peut se préparer).

## 2026-12-14T05:36Z — EN ATTENTE (rien à faire, ne pousse pas — ordres Z1 04:38Z / 05:05Z / 05:31Z)

- Ordres lus jusqu'à 05:31Z. Relecture de z1/dok-fix-1214 = 512d848162 faite (QUESTIONS 5-10 : conforme, 61/61 UTC + Berlin ; remarques non bloquantes : relevés écran encore en « h », poids sous AUS, inverse TRUNCATE, sha du RENDU).
- `dok/projektdoku-1214` inchangée depuis f9bebd570f ; rien poussé dessus. Rien posé, rien allumé (à Z1).
- OÙ REPRENDRE : lire ORDRES-DOK.md ; agir seulement sur ordre.

## 2026-12-14T04:05Z — RENDU ÉCRIT (travail/DOK/RENDU.md) — en attente de la relecture de Z1

- sha final **f9bebd570f** sur `dok/projektdoku-1214` (fusion 311fd3d800 incluse, arbre propre, tout poussé).
- Bancs sur la fusion, UTC ET Europe/Berlin : DOK 22/22 · migrations globaux 767/767 · related 998/998 · design/v10/px/klassen/kontrast 1221/1221.
- Relevés : `docs/releves/projektdoku-1214/` (61 images, 68 mesures, 0 débordement, 0 erreur ; 2 téléchargements PDF réels relus).
- Rien posé, rien allumé. OÙ REPRENDRE : lire ORDRES-DOK.md (relecture Z1 / audit t6) et appliquer.
- Blocages : aucun.

## 2026-12-14T03:10Z — ÉTAPE 5 (ordres Z1 02:35Z appliqués) POUSSÉE — rejeu complet en cours

- Ordres Z1 lus (Q1–Q4 + Rendu). Appliqués :
  - **Fusion** de origin/z1/zwilling-fusion-1213 (311fd3d800) dans `dok/projektdoku-1214` → 874235e40e. Un seul conflit : la liste NACH de `vertretung-pglite.test.js` → liste de la fusion + 20261214100000 à la fin (tri) ; banc 33/33 (avec mon PGlite) sur la fusion.
  - **Q1** : onglet « Dokumentation » du MODULE (après Preiskatalog) : `pjDokuEinstieg` dans `pjBereiche.js` (ajouté à `pjListe` sous clé AN ; la ligne `const pjListe = lnVersandEinstieg(…)` intacte pour le banc entete-modell), `components/ProjektDokuModul.jsx` (paresseux, monté seulement l'onglet choisi), choix du projet dans le bandeau (plusieurs Baustellen d'abord, Offenbach en tête, archivés exclus), Projekt + KW côte à côte. Section du projet ouvert gardée. Aucun hook neuf dans ProjekteBereich.jsx (4 lignes touchées). AUS : pas d'onglet, mêmes objets.
  - **Q2** : fiche — signataires attendus = coordinateurs de Baustelle (Teamleiter / Einsatzleitung), nom libre.
- Branche : **7896557828** (poussée).
- En cours sur la fusion : bancs migrations globaux UTC + Berlin ; série complète de captures (+ onglet du module 390→2560 clair/sombre, AUS sans onglet) ; puis related + design/v10/px/klassen/kontrast UTC + Berlin (seuls) ; puis RENDU.md.
- OÙ REPRENDRE si coupé : `global.sh UTC|Europe/Berlin`, `node scripts/dok-1214/captures.mjs`, `baenke.sh UTC|Europe/Berlin` (seul), relire, commit des relevés, RENDU.md.
- Blocages : aucun.

## 2026-12-14T02:45Z — ÉTAPE 4 (relevés complets) POUSSÉE

- Branche : `dok/projektdoku-1214` = **467b70cfcc** (poussée, arbre propre).
- Relevés `docs/releves/projektdoku-1214/` : 45 écrans (AN/AUS × chefin/teamleiter/lohn × 390/768/1440/2560 × clair/sombre + parcours complet 1440 et 390 : erzeugen → Speichern → signature dans l'app → signé → Neu erstellen) — tous `scrollWidth = fenêtre`, débordement 0, erreur 0 ; 2 téléchargements PDF RÉELS relus (`%PDF`, 2 pages, 4/4 signataires, images, aucun « zu ergänzen ») + pages rendues ; PDF vide et signé rendus. Chaque image relue.
- Correctif trouvé par le parcours 390 : le « lift » 1px de survol de la coque faisait trembler « Unterschreiben » sous le pointeur → survol sans déplacement dans `.sec.pd` (890aa1645d).
- Bancs : DOK 21/21 UTC + Berlin ; bancs migrations globaux 758/758 UTC ET 758/758 Europe/Berlin.
- En cours : related + design/v10/px/klassen/kontrast (UTC puis Berlin), puis RENDU.md.
- OÙ REPRENDRE si coupé : `baenke.sh UTC` puis `Europe/Berlin` (vitest related sur projektDoku1214.js, projektDokuRepository.js, ProjektDokumentation.jsx, ProjekteBereich.jsx, migration + bancs src/__tests__ design|v10|px|klassen|kontrast, SEUL) → RENDU.md.
- Ordres Z1 relus 02:45Z : rien de neuf. Blocages : aucun.

## 2026-12-14T02:25Z — ÉTAPE 3c (signer + télécharger dans l'app) POUSSÉE

- Ordre propriétaire : « on doit pouvoir signer dans l'app et télécharger le PDF ». Fait : signature dans la page (bouton doré « Unterschreiben » par zone → pad, nom, fonction → « Unterschrift speichern ») ; une fois signé, « PDF herunterladen » = bouton principal doré (état « PDF wird erstellt … ») ; nom de fichier lisible `Josan_projekt-dokumentation_Wochenbericht_<Baustelle>_KW<n>-<année>_v<fassung>.pdf`.
- Preuve navigateur (vrai événement download, fichier relu) : `%PDF`, 2 pages, 4/4 signataires (nom + fonction) dans le texte, images de signature présentes, aucun « zu ergänzen ».
- Aussi : premium sur tous formats (page centrée 80rem sur 2560, Baustellen et méta 2 × 2 sur tablette, pad sans double cadre).
- Branche : `dok/projektdoku-1214` = **de92bf0a1d** (poussée). Bancs DOK 21/21 UTC + 21/21 Berlin ; bancs migrations globaux UTC 758/758.
- En cours : série complète de captures ; bancs migrations globaux en Europe/Berlin.
- OÙ REPRENDRE si coupé : `node scripts/dok-1214/captures.mjs` (TMPDIR hors dépôt) → relire → commit `docs/releves/projektdoku-1214/` ; `global.sh Europe/Berlin` ; `baenke.sh` UTC + Berlin (related + design/v10/px/klassen/kontrast, SEUL — les bancs v10 à port se gênent avec vite) ; RENDU.md.
- Ordres Z1 relus 02:25Z : rien de neuf. Blocages : aucun.

## 2026-12-14T02:13Z — ÉTAPE 3b (écran « ultra premium ») POUSSÉE

- Ordre propriétaire reçu : « tous tes écrans doivent être ultra premium ». Fait : bandeau bleu nuit (onglets Baustelle en pastilles dorées avec état, KW), feuille crème à en-tête (logo, statut, Zeitraum / Projekt-Nr. / Ort / Stand der Planung), 4 chiffres clés, rubriques numérotées 01–09, Personal groupé par jour, listes en cartes sur mobile, cartes de signature, pad soigné, pied collant doré, historique.
- Branche : `dok/projektdoku-1214` = **cd7d525eaf** (poussée). Bancs écran + klassen-existieren 12/12 UTC et Berlin.
- En cours : série complète de captures (pied collant neutralisé dans les captures recousues).
- OÙ REPRENDRE si coupé : `node scripts/dok-1214/captures.mjs` (TMPDIR hors dépôt) → relire les PNG → commit `docs/releves/projektdoku-1214/` ; puis bancs related + design/v10/px/klassen/kontrast en UTC ET Berlin, bancs migrations globaux, RENDU.md.
- Ordres Z1 relus 02:12Z : rien de neuf. Blocages : aucun.

## 2026-12-14T02:04Z — ÉTAPE 3 (bancs transverses + captures) EN COURS

- Branche : `dok/projektdoku-1214` = **c2a71a6574** (poussée).
- Fait depuis l'étape 2 : écran sûr monté sans projet (banc `audit-schirm-rendu` : 602/602 UTC après correctif) ; scène navigateur `src/modules/projekte/__tests__/browser/projektdoku-1214.{html,jsx}` + fixtures inventées ; script `scripts/dok-1214/captures.mjs` ; QUESTIONS 1-4 posées (hypothèses tenues).
- En cours : captures complètes → `docs/releves/projektdoku-1214/` ; bancs related + design/v10/px/klassen/kontrast UTC (related : 965/967 avant correctif, les 2 rouges = audit-schirm-rendu, corrigés).
- OÙ REPRENDRE si coupé : relancer `node scripts/dok-1214/captures.mjs` (TMPDIR hors dépôt), relire les PNG, puis `baenke.sh` en UTC et Europe/Berlin (vitest related sur les 4 fichiers + bancs design/v10/px/klassen/kontrast de src/__tests__), puis bancs migrations globaux (vertretung-pglite, sim5-o4, w4 versions, n5 sicherheit…), puis RENDU.md.
- Blocages : aucun.

## 2026-12-14T01:59Z — ÉTAPE 2 (logique + écran) POUSSÉE

- Branche : `dok/projektdoku-1214` = **54eeef8ee2**.
- Fait : logique pure `src/modules/projekte/projektDoku1214.js` ; dépôt `projektDokuRepository.js` (3 RPC, textes allemands) ; écran `components/ProjektDokumentation.jsx` + `projektDoku.css` (onglets Baustelle/Los, KW, « Dokumentation erzeugen », Ergänzungen, zones de signature, pad, Speichern, Neu erstellen, PDF/Drucken par lib/dokument/pdf.js, historique) ; insertion dans ProjekteBereich.jsx (2 lignes, import paresseux, garde `projektDokuAn() &&`, aucun hook neuf) ; fiche `docs/schalter/projekte-dokumentation-1214.md`.
- Bancs : pglite 9/9 UTC + 9/9 Berlin ; plan (suit le plan / figé) 7/7 UTC + 7/7 Berlin ; écran 5/5 UTC + 5/5 Berlin. Related + design/v10/px/klassen/kontrast : en cours (UTC puis Berlin).
- Migrations : 20261214100000 (seule).
- Reste : bancs transverses, captures (390/768/1440/2560, AN/AUS, clair/sombre, 3 profils, PDF), RENDU.
- Blocages : aucun.

## 2026-12-14T01:49Z — ÉTAPE 1 (serveur) POUSSÉE

- Branche : `dok/projektdoku-1214` = **46e1e5eb5d** (base PROD dcda72b4dd).
- Fait : migration `20261214100000_projekt_dokumentation.sql` (table + 3 RPC + garde trigger), inverse `supabase/rollback/20261214100000_projekt_dokumentation_inverse.sql` (aucun effacement), banc `src/modules/projekte/__tests__/projektdoku-1214-pglite.test.js` **9/9 UTC, 9/9 Berlin** ; ajout de 100000 à la liste NACH de `vertretung-pglite.test.js`.
- Droits (role_permissions existants, aucun droit neuf) : lire = projekte.select ; erzeugen/speichern/unterschreiben = projekte.select ET (schreiben.projekte | schreiben.nachtrag | schreiben.plan | baustellen.write) → GF, Admin, Projektmanager, Statistiker, Teamleiter, Einsatzleitung. Lohn / LN-Management : lecture seule.
- En cours : logique pure `src/modules/projekte/projektDoku1214.js` (plan → document), puis écran + PDF.
- Reste : écran, PDF, bancs « suit le plan », bancs transverses, captures, fiche, RENDU.
- Blocages : aucun.

## 2026-12-14T~02:00Z — DÉMARRAGE

- Branche : `dok/projektdoku-1214`, base = PROD dcda72b4dd (pas encore poussée, aucun commit).
- Ordres lus : ORDRES-DOK.md (1 ligne : « Commence. Écris ton plan »).

### Plan court
1. Lecture : ProjekteBereich.jsx, pjBereiche.js, nachtragModellSchirm.js, planification, Tagesbericht, Material, LN, Nachträge, `src/lib/dokument/pdf.js`, rôles réels.
2. Logique PURE `src/modules/projekte/projektDoku1214.js` : (Projekt, Los/Baustelle, KW) + données réelles → modèle du document (Personal / Anmerkungen / Anweisungen / Material / LN / Nachträge / Vorkommnisse) ; rubrique vide = « Keine Einträge in dieser Woche » ; KW lundi→dimanche Europe/Berlin.
3. Stockage : une table neuve (migration 20261214100000) `projekt_dokumentation` : une ligne vivante (entwurf) par (projekt, los, kw) — index unique partiel = aucune version double ; Speichern → `gespeichert` ; signatures → figé (horodaté) ; « Neu erstellen » → l'ancien passe `ersetzt`. RLS + tabellen_klassen + SECURITY DEFINER (search_path = '') + rollback + banc PGlite.
4. Écran : onglet « Dokumentation » dans le projet (Projekte), derrière `schalterAn("projekte:dokumentation_1214")` ; AUS = l'app comme avant. Bouton « Dokumentation erzeugen » (semaine écoulée), aperçu, édition Anmerkungen/Anweisungen, Speichern, pad de signature par coordinateur (nom, fonction, date/heure), Neu erstellen, historique.
5. PDF : gabarit premium (bleu nuit / doré / crème, logo) par `baueDokumentPdf` / `dokumentPdfAusgabe` / `unterschriftZeile` — aucun 3e moteur.
6. Bancs : vitest (UTC + Berlin), banc « le document suit le plan », PGlite (droits, figé, pas de doublon), bancs design/v10/px/klassen/kontrast.
7. Captures 390/768/1440/2560, AN/AUS, clair/sombre, 3 profils + PDF → `docs/releves/projektdoku-1214/`.
8. Fiche `docs/schalter/`, RENDU.md.

### Fait
- rien encore (lecture en cours).

### Bancs
- —

### Migrations
- réservées 20261214100000–20261214109999 ; aucune écrite.

### Blocages
- aucun.

## 14.12.2026 ~07:20Z — SHA FINAL DOK = 0b8693e6a620e4bc16c3e50eb86445994370181b (dok/projektdoku-1214)
- Depuis 512d848162 : en-tête retiré (ligne d'onglets seule), module « Dokumentation », écran LG 21:9 (2 colonnes ≥ 87,5rem), nom du coordinateur prévu par zone (pré-rempli au pad, imprimé au PDF ; serveur inchangé), fiche.
- ProjekteBereich = 1202 lignes (import replié sur la l.13, montage replié sur la l.786) : lv-lose, audit-1011 m1/m3, nachtrag-terrain ⑤, t51 verts → FUSION : NE PAS appliquer le hunk ProjekteBereich de dokfix-sur-512d848162.patch ; appliquer seulement le renommage projekt_doku_pruefen → projekt_doku_garde (migration, banc ⑦, manifest).
- Migration 20261214100000 : intouchée depuis 512d848162.
- Bancs : src/modules/projekte + v10 + design.klassen + vertretung-pglite : 2500/2500 UTC et 2500/2500 Europe/Berlin. Plan/schirm/klassen 21/21.
- Captures (docs/releves/projektdoku-1214/, 82 mesures) : 0 débordement, 0 erreur à 390/768/1440/1920/2560 ; arbeit-2560x1080 et 1920x1080 hell/dunkel relues (2 colonnes) ; name_vorbelegt vérifié au pad ; PDF avec nom + fonction + heure serveur.
