# Contrôle CTRL — demande M6 racw (2e méthode du registre 44, PARTIEL sans part, tête B14) — 15:13Z

## 1. Registre 44 (TRAIN-44.txt @3f5517a317, 56 lignes B44) — 2e méthode
Méthode : liste refaite par CTRL à partir de BILAN-39-42.md seul (« Liste 44 » 50 + corrections 10:41Z et 10:59Z), sans lire le registre, puis comparée (script, ensembles).
- Dérivé CTRL : 43 MANQUANT + 13 PARTIEL = 56 (dont 40 P2 C7 → PARTIEL, BILAN l.76).
- Registre : 56 lignes ; fiches travail/M3/fiches/44 : 56 fichiers ; registre = fiches (0 de plus, 0 de moins).
- Écart de nom seulement : BILAN l.43 écrit « P54b », registre et fiche écrivent « P1 P54 ». Même point : la fiche porte la part (b) manquante (urlaub_mindest_teilzeit). Pas un écart de contenu.
- États : 0 MANQUANT écrit PARTIEL, 0 PARTIEL écrit MANQUANT.
**Verdict : CONFORME.**

## 2. Part livrée des PARTIEL « sans part nommée » — mesurée sur le gel 4672bbf22b
Source de la part : FABLE-M4-RAPPORT.md l.68, 76, 94 (contrôle Fable M4, DECISIONS 10:53Z). Chaque part relue dans le code du gel.
- **41 P44 → PARTIEL TENU.** Livré : kontoId du compte qui demande, App.jsx:11349 (relais du PlanungsPanel) et App.jsx:5971 (venu par 41 P2 C9 / SM-12). Manque : statusVon n'est pas passé à PlanungsPanel (App.jsx:11322) ; maId du compte de bureau (voir C8). La fiche dit « 0/12 lignes » : la part kontoId est pourtant là, à ne pas refaire.
- **41 P78 → PARTIEL TENU.** Livré (avant le 41, pas par le 41) : confirmation « Fehlende LN anmahnen? » et refus en lecture seule, App.jsx:14591-14594 (lignes datées 07.2026 à 01.10.2026). Manque : « Sakra anschreiben » sans garde de lecture seule (App.jsx:14395 sakraAn, boutons 14688 et 14708). Le travail 44 = cette garde.
- **42 I5 → PARTIEL TENU, SANS EFFET.** Le code existe (App.jsx:21644-21649, commit d9c0e7cda9, dans le gel) mais dans MaProfil, écran jamais monté (App.jsx:654 MQ_PROFIL=true ; 20045/20053/20057). L'écran affiché ProfilMaquette ne distingue pas (0 marqueur 04-10/04-11 dans src/modules/ma-profil). Le travail 44 = porter cette logique dans ProfilMaquette.jsx, pas dans MaProfil. (Classement conforme à DECISIONS 10:53Z point 1.)
Recommandation : M3 remplace « déjà livré : NON NOMMÉ / IMPOSSIBLE À DIRE » des 3 fiches par les lignes ci-dessus.

## 3. Tête de 42 B14 (VW-04 masque client) — TRANCHÉ : **@21791cbf0d** (m4/t41-vw04-maske-1114)
- Les deux têtes partent de 9602fc82b9. 21791cbf0d = 1 commit (4 fichiers, +277). 4c353e2e69 = 3 commits, même travail + entrée catalogue personal.gesundheit_lesen (src/lib/rechteKatalog.js +13, scripts/w4/rechte-saat.mjs, banc konversion-1-7) + 2 lignes retirées d'un drehbuch.
- DECISIONS 17:51Z (commit 577ea7a159, « gesundheit_lesen hors catalogue client (b) ») : personal.gesundheit_lesen N'ENTRE PAS au catalogue client. Donc 4c353e2e69 est REMPLACÉE (déjà dit par a2-droits hie8 14.11 et REPRISE-CTRL l.113).
- 21791cbf0d : auteur ADR <m2@bus>, 0 trailer ; rechteKatalog : 0 gesundheit_lesen ; banc vw04-medizin-dokument-maske rejoué par CTRL sur 21791cbf0d : **12/12 vert**.
- À savoir pour la pose : entre 9602fc82b9 et le gel, medizinSicht.js (±4) et VerwaltungBereich.jsx (±10) ont bougé : cherry-pick à relire, banc à rejouer sur le gel.
