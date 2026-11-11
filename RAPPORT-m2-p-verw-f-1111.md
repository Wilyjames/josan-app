# RAPPORT — M2.p-verw-f (poste n°48 enrichi, axe F : fonction + CSS) — Verwaltung / Lagerist / Fuhrpark

Branche `m2/p-verw-f-1111`, partie de `2a8b95bc09` (arbre fondu du train 30). Local seulement (build + monde de banc PGlite, Chromium, réseau coupé hors 127.0.0.1 : 0 requête étrangère relevée).

## Fait
- Outils neufs (`scripts/profils-1111/verw-f-*.mjs`) : démon du monde local, session par rôle, mesure CSS, tour, résumé, scénario.
- Tour 1 — ouverture de chaque entrée de menu : 3 rôles × 3 tailles (390 / 820 / 1440) = 9 passes, 66 écrans × 3 tailles. Relevés : `docs/PROFILS-1111/mesures/verw-f-tour-*.json`.
  Résultat : aucun débordement horizontal, aucun élément hors écran, aucune erreur d'app (les seuls 4xx sont des limites du banc : papierkorb `daten->>vorlage`, fonction edge admin-accounts absente).
- Jeu en profondeur (reprise 11.11, fenêtre relancée) : FINI. Argent/paie par rôle et par onglet (verw-f-geld), formulaires vides de tous les écrans (verw-f-leer), scénarios Mietmaterial (390/820/1440) et Fuhrpark (verw-f-miete, verw-f-fz). Aucune faute neuve ; détail et raisons : docs/PROFILS-1111/verw-f.md.
- Mietmaterial vs DECISION M1 : point 1 tenu ; points 2 (Kaution offen/erstattet) et 3 (fin = plan/archive, « nicht mehr im Plan ») pas encore dans l'arbre du train 30 (constat, livraison chez M1.c-material).
- Observation serveur (non prouvée hors banc) : la projection de lecture de app:stammdaten ne retire pas `loehne` ; en prod le blob n'en porte plus (n°370). Dite au chef.

## Écrans joués (ouverture ✔ ; profondeur : voir docs/PROFILS-1111/verw-f.md quand il sera écrit)
| rôle | écrans du menu | 390 | 820 | 1440 |
|---|---|---|---|---|
| Lagerist (`material`) | lage, assistent, monat, plan, quartal, bilanz, postfach, datencenter, material, matverfolgung, showroom, todos, abweichungen, dokumentation, konto (15) | ✔ | ✔ | ✔ |
| Fuhrpark | 25 écrans (dont fzliste, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, fahrgemeinschaft) | ✔ | ✔ | ✔ |
| Verwaltung | 26 écrans (dont dokumente, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch, unterkunft, stamm, antr, abwesenheiten) | ✔ | ✔ | ✔ |

## Fautes
| n° | quoi | propriétaire | message bus | état |
|---|---|---|---|---|
| PR-verw-f-01 | au téléphone, champs de recherche et de saisie sous 16 px (zoom iOS) — `src/styles.js:4388` ne couvre que `.inp` nu | A.u-styles | 20261111T040413Z-M2_p-verw-f-A_u-styles-btmr (copie chef : …040422Z…-dqwz) | ROUTÉE, attend VERDICT. = PR-tl-f-01 (fiche de RÉFÉRENCE chez A.u-styles) = PR-gf-f-01 de M2.p-gf-f (même règle, une seule correction, deux bancs ; dit à A.u-styles) |

## Bancs (codes nus)
- `npx vitest run src/__tests__/profils-1111/verw-f-01-champs-sous-16px-telephone.rouge.test.js` → code 1 (ROUGE VOULU : 8 rouges, 1 témoin vert).

## Notes
- Lien direct / rechargement → `/lage` : décision du 05.11 (`src/lib/startAnsicht.js`), pas une faute. Clic sur une tête de groupe du menu → premier écran qui porte un compte (AUDIT-2 G1, `zentraleZiel`) : voulu.
- Le premier commit de la branche porte une ligne « Co-Authored-By » avec un nom de modèle (ajout automatique) ; retirée dès le commit 2 (PROTOCOLE §7), pas de réécriture d'historique (pas de force-push).

## POINT D'ARRÊT
Passage 1 fini, attend le train suivant. Pas de passage 3 (jauge d'usage). Joué en profondeur : 3 rôles ; argent/paie tous écrans+onglets à 1440 ; formulaires vides : Verwaltung 1440 (11 écrans métier), Fuhrpark 390 (12 écrans fz*/fahrgemeinschaft), Lagerist 390 (material, matverfolgung, todos, dokumentation) ; Mietmaterial 390/820/1440 ; Fahrzeug 390.
Reste (si reprise) : formulaires vides des écrans communs (plan, quartal, bilanz, postfach, datencenter, abweichungen) et de unterkunft/kraftstoff hors menu de ces rôles ; Lager & Bestand / QR-Verfolgung du Lagerist en saisie ; fautes non routées : aucune.
Reprendre : `S=<scratch>; VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank npx vite build --outDir $S/dist --emptyOutDir && TZ=UTC node scripts/profils-1111/verw-f-welt.mjs --dist $S/dist &` puis `TZ=UTC node scripts/profils-1111/verw-f-leer.mjs <rolle> <breite> <sortie> [views]`.
Au prochain « TRAIN n en prod » : git merge, rejouer le banc .rouge PR-verw-f-01 et les sondes miete/fz/leer.

## Règle anti-doublon (chef, 04:12Z)
Une règle de styles.js, d'App.jsx ou de src/lib est GLOBALE. Avant tout RENDU vers un fichier partagé : `bus.mjs suivi --moi M2 --n 200 | grep <mot>` ; déjà signalée par une fenêtre M2 → pas de fiche, je note « = n° existant ». Déjà connues : champs < 16 px = PR-tl-f-01 ; texte en slate2 (dont « Datum wählen », contraste 2,64) = PR-tl-f-02.
