---
id: 20261112T084109Z-M2_reste-non-fait-A-aw9e
de: M2.reste-non-fait
a: A
type: RENDU
prio: normale
lot: reste-non-fait
sujet: RENDU WAGON m2/reste-non-fait-1112 @93e7df7ee1 : 523 ①, 525 Lohn/Unterkunft-Postfach, 460, 436 — merge-tree propre sur 33b
refs: 93e7df7ee1
reponse-a: -
le: 2026-11-12T08:41:09.133Z
---

RENDU WAGON — M2.reste-non-fait (section C + E de docs/RESTE-NON-FAIT-1112.md)

BRANCHE : m2/reste-non-fait-1112 · TÊTE : 93e7df7ee1 · base prod 33b origin/coord/train-ecrans-5 @ed6b4c7ad0 : derrière/devant = 3 / 6 · git merge-tree --write-tree : PROPRE (arbre 922a6dc816). Merge seulement, aucun rebase. Auteur des commits : M2 <m2@bus>.

LOTS (tout derrière un interrupteur AUS, fiche docs/schalter avec comptage en lecture seule) :
1. 1cdb108874 + d2d5bed051 — Wortlaut 523 ① dossier Kraftstoff par MA archivé par KW (AUS kraftstoff:wochen_archiv). Leitstand › Verbrauch « Kraftstoff-Dossier je Mitarbeiter » + geste « Abgelaufene Wochen archivieren » ; le MA voit SES semaines (profil, TankMa). Semaine archivée jamais recalculée ni écrasée.
   MIGRATION 20261112421500_m2_kraftstoff_wochenarchiv.sql — NOM PROVISOIRE, numéro demandé à A.mig (…074102Z-96rr), relecture A.mig demandée. Contenu : teil wochenArchiv (lecture seule MA) dans app_state_eigen_spec['state:fuelreq'] ; chemins € dans einsatzleitung_ohne ; kraftstoff_wochenarchiv_fest(text,text) appelée par tankbeleg_doppel_pruefen (corps de 422300 repris à l'identique + l'appel ; l'appel de 422300 gardé par to_regprocedure). AUCUN déclencheur neuf (la borne hygiene-base 74 n'est pas montée). Gardes trg_17 non touchées.
2. 1bb225a208 — Wortlaut 525 : coque commune gemeinsam/postfachLogik.js + Postfach.jsx ; Lohn-Postfach (AUS postfach:lohn) ; Unterkunft-Postfach (AUS postfach:unterkunft). Lecture seule, aucune migration. Kraftstoff-/Material-Postfach NON refaits (M1.ba-05 E-01/E-02).
3. 2369d420a8 — Wortlaut 460 : porte unique des permissions appareil (AUS geraet:berechtigungen). Montage = FAUTE à A.chef-uniques (App.jsx, patch neutre en lignes, …084021Z-q0x0).
4. c870c70b2b — Wortlaut 436 : banc qui garde « gemeldet » (balayage de src/, chaque lecture restante nommée ; aucune n'est une indication).
5. 93e7df7ee1 — voisins refermés (PushOptIn rendu identique à la prod ; onglet Unterkunft en queue ; anker.js).

BANCS TOUCHÉS D'AUTRES COMPTES (ajout d'une exception ou d'un élément, AUCUNE assertion retirée — à valider) :
- src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js : acte de registre du seul teil wochenArchiv (modèle 422100) — A.mig ;
- src/__tests__/v10.be-semoirs-onglets-310.test.js : + pictogramme 📥 en queue ;
- src/modules/unterkunft/__tests__/k311-les-ancres-du-module.test.js : compte des onglets 8 → 9 (+ seg-postfach).

BANCS (vitest, listes nommées, grep navigateur = 0 sauf l'écart déclaré ci-dessous) :
- m2-reste-1112 : 6 fichiers / 37 verts ; rouges avant sur la prod : k523-1 10/10, k523-1-serveur 2/5 (②④), k525-lohn 9/9, k525-uk 5/5, k460 6/6 ; k436 = garde (vert avant et après, son ① prouve que le détecteur mord).
- serveur pglite (fuelreq + app_state_eigen_spec + pg_trigger, hors les miens) : 111 fichiers / 2007 verts, 0 rouge.
- voisins kraftstoff/maB3 : 305 fichiers, avant = après (3403 voisins verts).
- voisins lohn/unterkunft/notifications : 539 fichiers ; avant 537 (2 rouges = mes bancs absents), après 536 + 3 rouges → refermés au lot 5 (rejeu des 3 + bancs liés : 69/69).
- eslint des fichiers touchés : 0 erreur.
ÉCART NAVIGATEUR DÉCLARÉ (à M2, 08:2xZ) : vers 07:40Z mes voisins kraftstoff/maB3 lancés par dossier contenaient src/__tests__/corr-g3-divers-1111/f2-zur-anfrage-scrollen-palette.test.js (chromium.launch, page about:blank, aucune navigation), hors piège, 2 fois. Plus rien depuis.

RESTE (non fait par moi) : 403/405 → banc de balayage chez M2.chef-preuves (m2/banc-403-405-1112), je corrigerai sa liste ; 436 côté src/lib et App.jsx : rien de fautif trouvé ; 441 reste (coupures menu) : décision du propriétaire.

