# RAPPORT — m1/c-antraege-1111 (M1.c-antraege, propriétaire de antraege ; 11.11.2026)

## Où on en est
Branche neuve depuis `origin/coord/train-ecrans-5` @ac82d59cc9, puis **fusion (merge) de `origin/a/corr-antraege-1111` @e4a24312d6** (22 commits qui n'étaient pas dans le train). Rien de refait.

## Wagon 1 = les correctifs déjà écrits (a/corr-antraege-1111), repris tels quels
F15 (ff77c84d2), P005-07 texte (a52760acb), P005-01 (59739bb88), X3 (7a7de5daf), P015-F1 logic (d3bc66075), H1 client (07e08f0fc), P015-F5 (7aff8b767), P015-F6 (6e960fad3), P095-Q1 lecture seule (865d1a05f), P065-G1 (0bc7135ba), P065-G2 (8338f431b), P065-G3 (b38422ec7), 075-2 (046a6d6c8), P055-F4 (3a9776d90), P055-F5 banc (b95cab55c), P080-8 (e4a24312d).
Reste hors de mes fichiers : `src/modules/antraege/__tests__/CORR-ANTRAEGE-1111-hors-perimetre.md` (App.jsx, chat, serveur H1, styles.js P065-G4).

## Lots qui ont priorité (vérifié par les commits PROPRES de chaque lot sur mes dossiers)
- Lot J (a/lot-j-geld-sicht-1111, 08cf58162) : `antraege/logic.js` → je n'y écris pas avant son VERDICT.
- Lot C (a/lot-c-sid-1111) : `__tests__/ext09-ablehnung-eine-nachricht.test.js`, `__tests__/t2a-e3-antragmodal.test.js` → idem.
- Lots K, H, L : rien dans antraege.
- Tranché (PROTOCOLE §5) : les autres fichiers listés par `git diff --name-only train...lot` n'y sont que parce que J et C ont fusionné une tête ancienne de a/corr-antraege-1111 ; aucun commit propre du lot → pas de collision, je peux y travailler.

## Bancs (codes nus)
- `npx vitest run src/modules/antraege` → **0** (79 fichiers, 752 tests)
- `npx eslint src/modules/antraege` → **0**
- voisins (107 fichiers hors module qui lisent antraege + bancs de parcours repris par corr-antraege) `--maxWorkers=4` → **0** (1777 tests)
- App.jsx 22520, styles.js 21440, roles.js 1901 lignes : inchangés.

## Migrations
Aucune.

## Wagon 2 (écrit, vert, PAS encore rendu à A) — revue en profondeur de repository.js
| id | ce qui change | fichiers |
|---|---|---|
| L1 (lenteur / serveur) | Hors démo, les cloches d'un Antrag se retirent en UN appel serveur (`zurueckziehenAlle`) au lieu d'une boucle clef par clef. Appels `glocke_zurueckziehen` par geste, avant → après : décision 15 → 1 ; « im Plan eintragen » 15 → 1 ; réponse du collègue reprise 15 → 1 ; accord repris 30 → 1 ; demande tombée 63 → 1 ; suppression 64 → 1. Mêmes clefs, best-effort comme avant. | repository.js (`zieheGlockenZurueck`, ex-`glockenZurueck`, 1870 lignes inchangé) |
| F1 (fonction) | La coupe complète d'un Vorschuss retire la cloche « vom Lohn abziehen » chez TOUS ses lecteurs (Lohn, Geschäftsführung, Administrator) ; avant, seule la clef historique du Lohn tombait. | repository.js `vorschussAbziehen` |

- Bancs neufs, rouges avant (4 tests), verts après : `__tests__/c1111-l1-glocken-rueckzug-ein-ruf.test.js`, `__tests__/c1111-f1-abzug-glocke-bei-allen-abzugslesern.test.js`.
- Deux bancs existants (hors démo) : seule la maquette de la cloche reçoit `zurueckziehenAlle` (mêmes clefs versées dans le même tableau), aucune assertion changée : `agenten-axe-r18-a7-panne-orphelins-transversal`, `agenten-reparatur-r18-entfallen-und-idempotenz`.
- Tranché : en démo (magasin en mémoire, aucun réseau) le retrait reste clef par clef — c'est ce que lisent ~12 bancs du module et `src/__tests__/qcm-los-n2/abw6-antrags-glocken-nach-rechten.test.js` (hors de mes fichiers). Pour retirer cette couture : ajouter `zurueckziehenAlle` à leurs maquettes, puis supprimer `DEMO ||` dans `zieheGlockenZurueck`.
- Bancs : `npx vitest run src/modules/antraege` → **0** (81 fichiers, 758 tests) ; `npx eslint src/modules/antraege` → **0** ; 107 voisins → **0** (1777 tests).

## Relevé de la revue (lu, non corrigé)
- `uebersicht()` (lecture, hors file) peut ÉCRIRE par `schichtenAbgleichen` : sous un compte Mitarbeiter l'écriture est refusée (Lot B), d'où une écriture ratée + une 2e lecture à chaque ouverture tant qu'une Schicht annulée porte une demande ouverte. Non mesuré.
- `antragStellen` envoie ses cloches une par une (4 à 6 `sende` à la suite) ; `sendeAlle` existe. Même sujet de maquettes que L1.
- Non relus : timeline.js, les deux composants (CSS 390/820/1440 non joué), logic.js (gelé, Lot J).

## Fautes reçues sur le bus, NON traitées (non acquittées)
- 20261111T035315Z-M1_r16b…2w1s — P051-F1 bestaetigung UnbestaetigtBoard.jsx:679 (lien WhatsApp actif sans droit d'écriture)
- 20261111T041458Z-M2_p-gf-c…dfai — PR-gf-c-14 PORTE DE PAIE : « Rückgängig » ne défait plus rien après collision (bestaetigung)
- 20261111T041821Z-M2_v11…rwpd, 20261111T084314Z-M1_r16b…9hnl, 20261111T040504Z-A_u-app1…f98w — P055-F1 / P025-F4 : `antraegeZuEntscheiden` à écrire dans antraege/logic.js (fichier GELÉ par le Lot J → à porter par M1.lot-j ou après son VERDICT)
- 20261111T040308Z-A_q-f22b…rnxe — F22b : 3 erreurs eslint dans les bancs bestaetigung
- 20261111T040706Z-M2_p-gf-c…6fwb — PR-gf-c-10 : « In Prüfung nehmen » depuis un écran périmé ressuscite une demande refusée
- 20261111T041644Z-M2_p-gf-c…mpu5 — PR-gf-c-16 : Tausch accordé rejoué après collision, la demande concurrente ne tombe pas « entfallen »
- 20261111T041750Z-M2_v16…rwxe (INFO) — P080-8 = P075-5, sans wagon : rien à faire

## Gel (consigne du chef, 03:54Z) : antraege/logic.js (Lot J) ; bancs écrits par le Lot C (ext09, t2a-e3 ; w3-bestaetigung-plan-durchfuehrung). Le wagon 1 @1a7c31dcf5 ne porte sur logic.js que les commits de a/corr-antraege-1111.

## POINT D'ARRÊT
ARRÊT ordonné par M1.chef-modules (SAUVEGARDE §8, relève inscrite dans annuaire/M1.md). Tout est commité et poussé, rien d'inachevé dans l'arbre. Reprendre ici : (1) RENDU du wagon 2 à A (L1 + F1, verts) ; (2) lire et traiter les 8 fautes ci-dessus (`bus.mjs voir --id …`), bestaetigung sur a/rev-bestaetigung-1111 ; (3) suite de la revue : timeline.js, composants, CSS dans les 3 tailles.

## Reprise par M2 (11.11, ~12:00Z) — befunde-03 ⑤
- Cause du rouge (mesurée, commit par commit, premier parent du train 31) : vert à la fonte 8e1ffd470d, ROUGE dès 1bacf0e296 (gate-sweep.json refabriqué avec mon repository.js). Le balayage (`scripts/v10/gardes/gate-sweep.mjs`, IDIOM.meldung contient `\bglocke` insensible à la casse) prenait l'appel `glockenZurueck(` (P065-G1, même ligne que `sSet`, l. 592) comme preuve NOTIFICATION d'antragBearbeiten, avant le vrai `melde(` de la l. 600.
- Correctif : renommage `glockenZurueck` → `zieheGlockenZurueck` dans repository.js (8 appels, aucune logique changée, 1870 lignes). Le nom est lu par IDIOM.glockeZurueck (retrait de cloche), plus par IDIOM.meldung.
- Mesuré (`gate-sweep.mjs --tor …`) : antragStellen AUDIT 417 / NOTIFICATION 437 ; antragBearbeiten 593 / 600 ; vorschussAbziehen 917 / 924 — toutes `spure(` / `melde(`, comme l'exige befunde-03 ⑤. Aussi vérifié : tauschUmsetzen 745/750, genehmigungZuruecknehmen 990/1004, antragLoeschen 1260/1284.
- gate-sweep.json NON commité (artefact de la chaîne d'A).
- Piège du revert : option **(a)** — pas de fusion du train dans cette branche ; A.t32 fait le revert de 5eb26ef303. Essai local (branche jetable, non poussée) : merge du train @e7cd763130 + `git revert 5eb26ef303` → diff antraege vide contre ma tête, befunde-03 11/11 (avec l'ancien gate-sweep.json).

## Wagon 2 — PRÊT pour le train 32 (reprise M2 12:34Z, n°3)
- befunde-03 ⑤ au banc, TMPDIR neuf : gate-sweep.json régénéré en local (`ERZEUGEN=1 … gate-sweep.test.js`, 40/40) → **identique** au JSON du train (aucun fichier modifié) ; `befunde-03-vorschuss-ohne-spur.test.js` → **0** (11/11).
- `npx vitest run src/modules/antraege --maxWorkers=4` → **0** (81 fichiers, 758 tests) ; `npx eslint src/modules/antraege` → **0**.
- Voisins (162 fichiers : tout banc hors module qui lit antraege + `src/modules/notifications/__tests__/*`) → **0** (2243 tests).
- `npm run build` → **0**. App.jsx 22520, styles.js 21440 : inchangés. Migration : aucune.
- Option **(a)** : pas de fusion du train ici ; à l'assemblage, **revert du revert 5eb26ef303** puis fusion de cette tête.

## Fautes traitées après le RENDU n°3 (même wagon, tête neuve)
- **P055-F1** (9827913faa) : `antraegeZuEntscheiden({antraege, sonstige, drole})` dans antraege/logic.js (state:antraege `abwesenheitUnentschieden` + sonstige `antragWartetAufEntscheidung`, filtrés par `kannBearbeiten`, sans `deletedAt`). Banc `src/__tests__/parcours-055-1111/p055-01-vorschuss-nicht-gezaehlt.rouge.test.js` repris TEL QUEL de a/parcours-055-1111 → 0 (4/4). Part App.jsx (l. 4334/5683/4624 : lire state:sonstige_antraege, passer ce nombre) → A.u-app1 (FAUTE envoyée).
- **V-21** (efb6497789) : checkinStatus.js, en démo `statusMelden` rend `{ ok: true, demo: true }` (prod inchangé). Banc écrit : `antraege/__tests__/c1111-v21-demo-checkin-ohne-demo-toast.rouge.test.js` → rouge avant (2/2), vert après.
- **PR-lohn-c-01** (db6622ce85, décision M1 tenue par M2 13:10Z) : timeline.js, garde « abgezogen » avant ① → « bereits im Lohn … abgezogen (…) ». Les 3 bancs du module (repository.test.js:197, agenten-axe-r03…:130, agenten-axe-r18-a2…:232) passent à cet attendu (commentaire « décision M1 13:10Z »). Banc `profils-1111/lohn-c-vorschuss-schon-abgezogen.rouge.test.js` repris tel quel → vert. **Dépend** du remplacement de `src/__tests__/lauf500.familie10.test.js:312` (FAUTE à A.chef-uniques, bus …s8j2) : seul rouge (1/3116) sans lui.
- Bancs (TMPDIR neuf) : module + maHeute + abwesenheit + verwaltung + parcours-055 + voisins (403 fichiers) → 0 hors les 4 de PR-lohn-c-01 retiré ; eslint 0 ; build 0.

## PR-gf-c-10 et PR-gf-c-16 (n°6)
- **PR-gf-c-10** : `antragBearbeiten`, `abgelehnt → pruefung` sans motif refusé (« Grund ist Pflicht ») — un écran périmé ne ressuscite plus un refus motivé ; « Entscheidung zurücknehmen » (motivé) passe toujours.
- **PR-gf-c-16** : au rejeu d'un Tausch déjà `genehmigt` (retour anticipé), le balayage « entfallen » (idempotent, ouvertes seules) repart : la demande concurrente tombe avec sa cloche.
- Les deux sur des lignes REMPLACÉES : repository.js reste à 1870 lignes, aucune citation de gate-sweep.json ne bouge (befunde-03 vert).
- Bancs `profils-1111/gf-c-10-…`, `gf-c-16-…` repris TELS QUELS de m2/p-gf-c-1111 → verts (rouges avant).
- Codes nus (TMPDIR neuf) : module + maHeute + parcours-055 + profils-1111 + gate-sweep + lauf4 + voisins = 493 fichiers, 3 rouges (lauf500.familie10:312 posé ensuite par moi, tranché A.chef-uniques …ozwp : la garde reste, seul le texte change ; vert 56/56) ; `lauf4/kontrollen` ⑦, `lauf4/leser-anker-poser` ⑬, `lauf4/liens` ⑦ — DÉJÀ rouges sans ces deux corrections (mesuré avec le repository.js d'avant) : registres de lignes du train, à recaler par la chaîne d'A. eslint 0 ; build 0.

## POINT D'ARRÊT
Wagon 2 n°7 rendu à A.chef-train (train 32), option (a) ; lauf500.familie10:312 remplacé dans ce wagon. Toutes les fautes de la boîte traitées. Rien d'inachevé.
