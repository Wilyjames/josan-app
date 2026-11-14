# ORDRES-lohnein — audit axe 2 (ordres) · dossiers travail/M3.* du bus · LECTURE SEULE

Auteur : M3.lohnein, 14.11.2026. Sources : travail/M3/ordres/SOURCES-lohnein-ax2.txt (14 dossiers). PROD = coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113.
Méthode : chaque RENDU / PLAN / demande des fenêtres M3 lu ligne par ligne ; chaque lot promis ou rendu vérifié par `git grep` / `git cat-file` dans la prod puis dans le 39 (preuve = première ligne de code trouvée, hors tests) et par `git merge-base --is-ancestor` de la tête rendue. Aucun nom, aucun montant.

**Bilan : 44 lignes — EN PROD 11 · AU 39 4 · PAS EN PROD 28 · sans objet (refusé par le propriétaire) 1.**
Dossiers sans ordre ni promesse (listes de bancs, sorties de passes, outils) : M3.css37 (listes T28/T31), M3.lnp3, M3.qmpost37, M3.rejeu37, M3.team37, M3.app37 (hors le concept), M3.josan37 (hors g3-ecrans.md), M3.t40e5 (hors 4bis), M3.paiea39 (hors RENDU-B5/D1) — rien à vérifier au-delà des lignes ci-dessous.

**À LIRE D'ABORD (PAS EN PROD, rendus et non montés)** : D1 lohn-mineurs (7 règles de paie, ni prod ni 39) ; B5 réduction des congés (migration 433060 ni prod ni 39) ; T31 fenêtres accessibles (src/lib/dialogFokus.js nulle part) ; ui:barrierefrei + kopf Fuhrpark ; T40 étape 5 ; L-D7 (433000, branche M4) ; menu GF L6 (WIP, jeton App.jsx) ; Lohn-Einstellungen (concept LE-1…5, HALTE).

| source (fichier:ligne) | ce qui était promis / rendu | verdict et preuve |
|---|---|---|
| M3.css37b/rendu-t32.md:4 | T32 (1) état vide commun LeerZustand.jsx ; NachweisPanel passe par lui | EN PROD : src/modules/einsatzsteuerung/components/NachweisPanel.jsx:42 (LeerZustand) ; fichier src/modules/gemeinsam/LeerZustand.jsx présent @86cba9abef |
| M3.css37b/rendu-t32.md:5 | T32 (2) kopf des Zentralen sous ui:zentrale_kopf (AUS) | EN PROD : src/modules/gemeinsam/ZentraleKopf.jsx:1 ; utilisé src/modules/dokumentation/components/DokumentationBereich.jsx:31 @86cba9abef |
| M3.css37b/rendu-t32.md:8 + rendu-38.md:16 | kopf Fuhrpark (FuhrparkSuche.jsx) sous ui:zentrale_kopf | PAS EN PROD : absent de FuhrparkSuche.jsx @86cba9abef et @39 ; porté par m3/t31-t32-reste-38-1113 @133a11abf9 |
| M3.css37b/rendu-t32.md:9 + libre.md:4 | chiffres « X von Y » des 4 autres Zentralen (proposition à valider) | PAS EN PROD : jamais écrit (proposition seulement, attend le propriétaire) |
| M3.css37b/rendu-t32.md:10 + rendu-38.md:18 | titres en capitales (<Sec t=…>) | PAS EN PROD : jamais écrit |
| M3.css37b/rendu-t31.md:5-7 | T31 fenêtres .modal accessibles (role=dialog, piège de focus) : src/lib/dialogFokus.js + 12 fenêtres + 4 d'App.jsx | PAS EN PROD : src/lib/dialogFokus.js absent @86cba9abef et @39, aucun `dialogA11y` ; porté par m3/t31-37-1113 @e091301889 et m3/t31-39-1113 @1a31f73280 (ni l'un ni l'autre dans la prod ou le 39) |
| M3.css37b/rendu-t31.md:8 + rendu-38.md:17 | T31 MaPlan (LN-Upload, Problem melden) après la pose du wagon MaPlan | PAS EN PROD : jamais écrit (bloqué par l'épingle t36/e1-maplan) |
| M3.css37b/rendu-t31.md:8 + rendu-38.md:18 | étiquettes htmlFor (25 d'App.jsx) et lignes cliquables au clavier | PAS EN PROD : jamais écrit (pas de jeton App.jsx) |
| M3.css37b/rendu-38.md:15 | ui:barrierefrei : 15 étiquettes liées dans 6 fichiers + ligne de mois du Lohn au clavier | PAS EN PROD : `ui:barrierefrei` et src/modules/gemeinsam/barrierefrei.js absents @86cba9abef et @39 ; porté par m3/t31-t32-reste-38-1113 @133a11abf9 |
| M3.css37b/rendu-t28.md:5-6 + rendu-t28-38.md:3 | T28 états vides « panne » au lieu de « vide » sous ui:fehlerzustand : 23 <Empty> d'App.jsx + Statistik (8) | EN PROD : src/legacy/App.jsx:922 (`ui:fehlerzustand`, schalterQuelle) ; Statistik et GfCockpit par LeerOderFehlerSchalter : src/modules/koordination/components/GfCockpit.jsx:968 @86cba9abef |
| M3.css37b/rendu-t28.md:5 | T28 GfCockpit : panne lue par quelleGefallen.js | PAS EN PROD : quelleGefallen.js absent @86cba9abef et @39 (GfCockpit a une autre forme, LeerOderFehlerSchalter l.968) ; porté par m3/t28-38-1113 @13bacaf384 — à juger : peut-être remplacé |
| M3.css37b/rendu-hotfix-planung.md:4 | HOTFIX Planungsassistent : marges, barre fine, colonnes nom/valeur | EN PROD : src/styles/refonte/dispo.js:294 (« HOTFIX PROPRIÉTAIRE ») ; tête m3/hotfix-planungsassistent-css-1113 @140c716938 ancêtre de la prod |
| M3.css37b/rendu-hotfix-planung.md:4 | nom complet au survol (title) dans le Planungsassistent | EN PROD : src/modules/einsatzsteuerung/components/PlanungsVergleich.jsx:98 `title={p.name}` |
| M3.css37b/rendu-hotfix-planung.md:6 | « zuletzt geändert » sans valeur (la valeur n'est que dans le title, App.jsx) | PAS EN PROD : jamais écrit (attendait le jeton App.jsx) |
| M3.css37b/rendu-lot-h.md:3 | F-S5 : banc de l'horloge du gardien (s1-waechter-uhr-ticken-t23) | EN PROD : src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js présent @86cba9abef (banc seul, pas de code d'app) |
| M3.css37b/rendu-lot-h.md:4 | fsModuleCache dans scripts/banc-tranches.mjs (−50 % visé) | PAS EN PROD : jamais branché (mesuré −5,6 % à chaud, abandonné par le rendu lui-même — « NON branché ») |
| M3.gf38/PLAN.md:31-35 | Profil GF L1–L5 : logique de contrôle, tuiles, Aufgabenblick, Kontrolle, Leitlinien sous gf:profil_v2 | AU 39 : src/modules/koordination/components/GfAufgabenblick.jsx:6 (`gf:profil_v2`), GfKontrolle.jsx:22, src/lib/roles.js:1695 (« Unternehmensleitlinien »), src/lib/backup.js:205 (state:gfleitlinien) @a/train39b-1113 ; tête m3/gf-profil-38-l5-1113 @5839139f7c ancêtre du 39 |
| M3.gf38/PLAN.md:36 | L6 menu GF (NAVG App.jsx + roles.js, atterrissage sous l'interrupteur) | PAS EN PROD : `gf:profil_v2` absent d'App.jsx et de roles.js @86cba9abef et @39 ; porté par m3/gf-profil-38-l6-1113-wip @97460a1211 (WIP, jeton App.jsx) |
| M3.paieB39/PLAN.md:10 | D2 : L-M17 Schlussauszahlung (solde AZK à la sortie) — constaté déjà en base | EN PROD : src/modules/lohn/azkFolgemonat.js:90 @86cba9abef |
| M3.paieB39/PLAN.md:12 | D2 : L-M7/L-M12 Statistik = paie (useLohnPforte) | EN PROD : src/legacy/App.jsx:505 (`useLohnPforte`) @86cba9abef |
| M3.paieB39/PLAN.md:14 | D2 : L-B2 Wartezeit EFZG 4 semaines (Krank Büro) | EN PROD : src/modules/lohn/buero.js:1225 (`bueroKrankInWartezeit`) @86cba9abef |
| M3.paieB39/PLAN.md:32 | banc témoin D2 (m3/d2-paie / d2-temoin) | AU 39 : src/__tests__/d2-temoin-39/d2-temoin.test.js @a/train39b-1113 ; tête m3/d2-temoin-39-1113 @f9f40c20b9 ancêtre du 39 (banc seul) |
| M3.paieB39/PLAN.md:25-28 + M3.paiea39/RENDU-D1.md:7 | E6 : Wortlaut n°560 posé dans docs/ANFORDERUNGEN-WORTLAUT.md | PAS EN PROD : « n°560 » absent de docs/ @86cba9abef et @39 ; porté par m3/d1-lohn-mineurs-39-1113 @734d02c181 |
| M3.paiea39/RENDU-D1.md:6 | D1 règle wartezeit_krank_baustelle (maladie sur chantier pendant la Wartezeit) | PAS EN PROD : clé absente @86cba9abef et @39 (src/lib/lohnMineurs.js absent) ; m3/d1-lohn-mineurs-39-1113 @734d02c181 (et m3/d13-sim5-39-1114) |
| M3.paiea39/RENDU-D1.md:6 | D1 règle buero_fixgehalt_unbezahlt (jours non payés retirés du fixe, férié dans un Unbezahlt, puce Büro) | PAS EN PROD : absente @86cba9abef et @39 ; même branche |
| M3.paiea39/RENDU-D1.md:6 | D1 règle uez_je_tag (heures sup par jour) | PAS EN PROD : absente @86cba9abef et @39 ; même branche |
| M3.paiea39/RENDU-D1.md:6 | D1 règle grundlohn_je_satz (deux taux = deux lignes) | PAS EN PROD : absente @86cba9abef et @39 ; même branche |
| M3.paiea39/RENDU-D1.md:6 | D1 règle vertrag_verlauf_nachtrag (historique des contrats reconstruit) | PAS EN PROD : absente @86cba9abef et @39 ; même branche |
| M3.paiea39/RENDU-D1.md:6 | D1 règle glocken_nur_lohn (alertes de paie au seul profil paie) | PAS EN PROD : absente @86cba9abef et @39 ; même branche |
| M3.paiea39/RENDU-D1.md:6 | D1 règle pruefassistent_mineurs (chevauchements signalés) | PAS EN PROD : absente @86cba9abef et @39 ; même branche |
| M3.paiea39/RENDU-D1.md:8 | m1 Urlaub au prorata (lohn:urlaub_anteilig) SORTI | sans objet : refusé par le propriétaire (exception AD-4) ; absent @86cba9abef — correct |
| M3.paiea39/RENDU-D1.md:9 | L-D7 (Brutto de la Freigabe lisible par l'EL) → migration v2 20261113433000 chez M4.r-paie-39 | PAS EN PROD : 20261113433000_ld7_lohnfreigabe_brutto_recht.sql absente @86cba9abef et @39 ; portée par m4/r-paie-ld7-39-1113 @11e86fb780 |
| M3.paiea39/RENDU-D1.md:9 | App.jsx : bulletin m6 (ÜZ par jour) 5fe8029ffe et « Lohn ≈ » f29f3b101c, au jeton rang 8 | PAS EN PROD : jamais repris (le RENDU le dit) ; commits seulement sur coord/lohn-mineurs |
| M3.paiea39/RENDU-B5.md:1-5 | B5 étape 1 : écran de décision de la réduction des congés, droit lohn.urlaubkuerzung_entscheiden, clé lohn:urlaub_kuerzung_entscheidung, migration 20261113433060 | PAS EN PROD : clé et migration absentes @86cba9abef et @39 ; m3/b5-entscheidung-39-1113 @704907f1ed |
| M3.paiea39/RENDU-B5.md:6 | B5 étape 2 (konto.kuerzungen) après le wagon 16 | PAS EN PROD : jamais écrit |
| M3.t40e5/4bis-t40e5.md:1-3 | T40 étape 5 : lecture des interrupteurs par lib/schalterKarte.js, extraction fuelreqRein.js | PAS EN PROD : src/lib/schalterKarte.js et fuelreqRein absents @86cba9abef et @39 ; m3/t40-e5-39-1113 @7600c78db4 |
| M3.tuto37/rendu-t33.md:3 | T33 tutoriel des profils bureau | EN PROD : src/modules/tutorial/kapitel/beruf-betrieb.js:14 @86cba9abef ; banc src/modules/tutorial/__tests__/t33-ein-kapitel-je-domaene.test.js ; tête m3/t33-37-1113 @e8248a5b8e ancêtre de la prod |
| M3.tuto37/rendu-t46.md:4 | T46 tutoriel intégré phase 2 sous josan:tutorial:integriert | EN PROD : src/legacy/App.jsx:615 (`josan:tutorial:integriert`) ; tête m3/t46-37-1113 @c936d7721f ancêtre de @86cba9abef |
| M3.tuto37/rendu-tuto13.md:3-14 | tutoriel 13 chapitres, étape Planungsassistent (data-tut-tipp), 7 chapitres src/lib/tutorial | AU 39 : src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:323 (`data-tut-tipp`) ; banc src/__tests__/tutorial-13-39-1113/treize-chapitres.test.js @a/train39b-1113 |
| M3.tuto37/rendu-tuto13.md:38 | src/lib/tutorial/seiten.js (visites ma:plan, ma:heute, ln, lohnmonat) à revoir ; scripts/tutorial/texte.mjs cassé | PAS EN PROD : jamais écrit (noté « reste » par le rendu) |
| M3.josan37/g3-ecrans.md:3 | L07 Josan G3 : « Ich bin krank » / « Handschuhe » ouvrent le bon formulaire, sous josan.antrag_arten | AU 39 : src/lib/assistent/auftragKatalog.js:295 (`josan.antrag_arten`) @a/train39b-1113 ; tête m3/josan-g3-38-1113 @df757e4e47 ancêtre du 39 |
| M3.app37/lohn-einstellungen-konzept.md:157 | Lohn-Einstellungen LE-1 (migration + catalogue + lecteur) | PAS EN PROD : `lohn.einstellungen_pflegen` / `lohn:einstellungen` absents @86cba9abef et @39 ; tranche 1 partielle sur m3/lohnein-t1-40-1114 @6295d9404d (écran + catalogue, sans migration ni branchement du calcul ; suspendue par la HALTE) |
| M3.app37/lohn-einstellungen-konzept.md:158-161 | LE-2 à LE-5 (écran lecture, section A modifiable + Vorschau, sections B–G, Stichtage) | PAS EN PROD : jamais écrit hors la tranche 1 ci-dessus |
| M3.app37/lohn-einstellungen-konzept.md:165-175 | 7 décisions du propriétaire (FZ 125/100, Stichtage, défauts légaux, Mindestlohn…, Bundesland, Pausen, Minijob) | PAS EN PROD : décisions ouvertes, rien à poser tant que le propriétaire n'a pas tranché |
