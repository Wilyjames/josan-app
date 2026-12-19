# I148n · C2-AUDIT-FICHES (compte 2, 19.12.2026)

Base : tête `origin/reprise/pose-1218-n-essai` @ 345b7076f0. Branche : `reprise/c2-seul-audit-fiches-1219`.

## Ce qui est contrôlé, pour chaque clé
- une fiche `docs/schalter/<clé>.md` (nom = clé, `:`/`_` → `-` ; à défaut, la fiche `*-1219.md` qui nomme la clé dans ses 8 premières lignes) ;
- `**Profil**` présent et en allemand (contrôle par mots : der/die/und/sieht/nur… présents, le/la/qui/voit absents) ;
- `Rückweg` ; `Empfehlung: an` ; `Lohn/Projekte : manuell, auf Wunsch des Chefs` (même expression que `c2-cles-2bis-1219.test.js` MENTION) ;
- une section des valeurs par défaut (`Standardwerte` ou `## Valeurs par défaut`) ;
- clé `concept:v2_*` : présente (entre guillemets) dans `src/modules/v2/pilot/plan.js`.
- `node scripts/zwilling-fichen-index.mjs --pruefen` et `node scripts/messung-schalter-manifest.mjs --pruefen`.

Les fiches sont lues par `git show` ; une fiche `lohn*` n'est jamais lue. Outil : script d'audit hors dépôt (scratch), aucune écriture.

## 1. Les 72 clés de `c2-cles-2bis-1219.test.js` (LECTEUR) sur la tête 345b7076f0
68 complètes. 4 sans section des valeurs par défaut (toutes c2 : ajoutées par COMPTE2) :

| Clé | Fiche | Manque | Correction (cette branche) |
|---|---|---|---|
| `concept:v2_perf_1219` | concept-v2-perf-1219.md | Standardwerte | `## Valeurs par défaut` : « Aucune valeur à régler » (repris de sa ligne Empfehlung) |
| `concept:v2_signal_zyklus_1219` | concept-v2-signal-zyklus-1219.md | Standardwerte | section reprenant ses « Valeurs posées » (attestiert, ergebnis_geprueft, reagieren[0]) |
| `fix:v2_nutzen_bilanz_1219` | fix-v2-nutzen-bilanz-1219.md | Standardwerte | section reprenant « Valeurs posées : aucune … nicht gemessen » |
| `fix:v2_zyklus_traeger_1219` | fix-v2-zyklus-traeger-1219.md | Standardwerte | « Aucune valeur à régler » (repris de sa ligne Empfehlung) |

Rien d'inventé : chaque section recopie une phrase déjà présente dans la fiche. Après correction : 72/72, 0 manque.
`fichenIndex.json` et `schalterManifest.json` : `--pruefen` → à jour (les fiches changent hors en-tête, l'index ne bouge pas).

## 2. Les clés des branches c2 de PRETS.md (origin/reprise/plan-1217) pas encore posées
378 noms de branches relevés ; pour chaque branche présente et non ancêtre de la tête : les fiches `*-1219.md` absentes de la tête
→ 19 fiches nouvelles, chacune auditée sur la branche la plus récente qui la porte.

15 complètes : concept-v2-einheit-doppelt-echt, concept-v2-exposition-echt, concept-v2-fahrzeug-weg-echt, concept-v2-kontinuitaet-experte,
concept-v2-rechnungen-bezahlt-echt, concept-v2-server-uhr-echt, concept-v2-tausch-echt, concept-v2-teil-dossier-echt, concept-v2-zugang,
fix-ma-nur-id, fix-v2-bestaetigt-ungelesen, fix-v2-constats-repli, fix-v2-inverse-sicht, fix-v2-mz-rechte-ungelesen, fix-v2-tafel-quellen-frische.

4 à corriger PAR LA FENÊTRE DE LA BRANCHE (non posées ; je n'y touche pas) :

| Fiche | Branche (dernier commit) | Manque |
|---|---|---|
| concept-v2-alarm-vorrang-1219.md | `reprise/c2-corrige-delta-n-1219` (a463b2d3c3) | mention « Lohn/Projekte : manuell, auf Wunsch des Chefs » |
| concept-v2-lektion-revision-1219.md | `reprise/c2-seul-403-relance-n2-1219c` (eb8d6dcf96) | ligne `concept:v2_lektion_revision_1219` dans pilot/plan.js |
| concept-v2-wochen-ordnung-1219.md | `reprise/c2-seul-wochen-ordnung-1219c` (83237f21c9, 09:09, en cours) | ligne `concept:v2_wochen_ordnung_1219` dans pilot/plan.js |
| perf-huelle-ohne-pont-1219.md | `reprise/c2-langsam-geteilt-1219` (404da9405a) | section des valeurs par défaut |

## 3. Zone C1
Aucun manque en zone C1 : toutes les fiches en défaut sont c2 (commit d'ajout COMPTE2). Pas de patch besoins/I148n/.

## Limites
- « Profil en allemand » est un contrôle par mots, pas une relecture.
- Une branche de PRETS.md absente du dépôt distant n'est pas auditée ; une clé c2 sans fiche `*-1219.md` dans une branche non posée n'est pas vue par la partie 2.
