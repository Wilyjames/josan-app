# I158f · C2-ECHT-ROUGES — §9.5 et §10.6 sur VRAIES données, puis §8.1, §8.2 et §10.3 (19.12.2026)

Base : `reprise/pose-1218-n-essai` @ 2357025d7f, puis la tête de l'essai **3d0981f0ad** fusionnée (contient 65399fc859).
Branche : `reprise/c2-seul-echt-rouges-1219`. `git diff 3d0981f0ad HEAD` ne contient que les fichiers de ce lot :
`src/__tests__/c2-echt-rouges-1219/*`, `besoins/I158f/**` et ce rapport. Aucun fichier `src/` hors tests n'est changé :
aucune clé nouvelle, app identique à l'octet, aucun fichier de paie ouvert, aucune garde de paie touchée, aucune migration.
Build factice (les 4 `VITE_SUPABASE_*` à https://faux.supabase.co) : 169 assets, seul hôte `faux.supabase.co`.

Bancs vraies données : `src/__tests__/c2-echt-rouges-1219/`. Chacun pose `concept:v2_echte_daten_1217 = "an"` (une chaîne),
passe par le VRAI lecteur et joue trois scènes : valeur réelle / source manquante → « nicht gelesen » et
0 [data-v2-kopie] / contre-épreuve Kopie forcée → le juge ROUGIT.

| Banc (rejoué sur la tête fusionnée) | Écran · vrai lecteur | UTC | Berlin |
|---|---|---|---|
| `krise-echt-9-5.test.jsx` | V2Krise (zone krise, lecture seule) · datenWahl → EchtKrise → echteKrise(appStand), relais appStandMelden | 8/8 | 8/8 |
| `selbst-echt-10-6-chromium.test.js` | V2Selbst → SelbstFaelle (zone selbst, lecture seule) · selbstPorten + faellePorten, seul `rpc` simulé ; porte A61 remplie (`import * as`), « faul est une fonction », écran non vide, 0 réseau | 6/6 | 6/6 |
| `steuerung-ziel-echt-10-6.test.jsx` | V2Steuerung › « Gleiches Ziel, vier Blickwinkel » · useZielEcht → echtesZiel(appStand) | 6/6 | 6/6 |

Grep `failed|skipped|:: *$` : vide pour ces 6 journaux. `steuerung-ziel-echt-10-6` était ROUGE sur 2357025d7f (3/6,
HOTFIX7 masquait la version réelle). Il est VERT depuis 7b38b5827d (V2-TERRAIN).

## Verdicts

| Exigence | Ce lot | Verdict |
|---|---|---|
| §9.5 Chronologie d'une décision | `krise-echt-9-5` 8/8. L'écran Krise réel lit la vraie semaine (Doppelbelegung MA-01, 81 Std., 5 von 5). Relais vide → « Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen. », 0 copie. echte_daten AUS → la copie revient, chronologie comprise, et le juge rougit. **Mais** la chronologie elle-même (« Verlauf des Dossiers », 16:00 → mardi) n'existe que sur la copie (`krise/uebung.js chronikBild`, « Übung auf der Kopie ») : aucun lecteur réel ne la porte. Défaut en plus : relais vide → « 0 Std. », « 0 von 0 », « Alle Schichten bereit. » (patch 01, rouge 1/2 → 2/2) | **NON PROUVÉ** sur vraies données pour la chronologie (décision C1). Lecteur Krise réel : **PROUVÉ** une fois le patch 01 posé |
| §10.6 Zwilling-Steuerung | Selbstständigkeit : `selbst-echt-10-6-chromium` 6/6 (dossiers du serveur ; fonction absente → « nicht gemessen », jamais 0 ; page refusée → « nicht gelesen » ; Kopie forcée → rouge). Blickwinkel l.814 : `steuerung-ziel-echt-10-6` 6/6, et `ziel-echt-1218` est vert sur la tête (7/7) | **GETESTET-PRÊT** |
| §8.1 Partir du résultat recherché | I148d est dans la tête. Rouge restant : `ergebnis-1218` 4/5 (banc I159 non nommé) → patch 02 (5/5). Voir le tableau ci-dessous | **VERT** avec le patch 02 ; reste VERT-PAS-EN-PROD (bilan) |
| §8.2 Ordre recommandé pour l'arbitrage | mêmes bancs | **VERT-SUR-KOPIE** avec le patch 02 : pas de banc vraies données dans ce lot (faute de temps) |
| §10.3 Digitaler Zwilling, quatre modes | `zwilling-reel-1219` était ROUGE sur 2357025d7f (23/24, HOTFIX7 masquait V2Modi réel) ; il est vert sur la tête (24/24) depuis 75c863cee9. Rouge restant : `ergebnis-1218` → patch 02 | **VERT** avec le patch 02 ; reste VERT-PAS-EN-PROD (bilan) |

## §8.1 / §8.2 / §10.3 — bancs rouges du bilan

| Banc | Arbre 2357025d7f + I148d (4be5efdd35) + I158e/01 · UTC / Berlin | Tête 3d0981f0ad · UTC |
|---|---|---|
| ergebnis-1218 | 5/5 / 5/5 | 4/5 (I159) → 5/5 / 5/5 avec le patch 02 |
| inverse-reel-1219 | 20/20 / 20/20 | 20/20 |
| rahmen-audit08-1219 | 10/10 / 10/10 | 10/10 |
| sprache-1219 | 10/10 / 10/10 | 10/10 |
| c2-maquette-nachweis | 5/5 / 5/5 | 5/5 |
| zwilling-suite-1218-chromium | 5/5 / 5/5 | 5/5 |
| aus-octet-global-1219 | 10/10 / 10/10 | 10/10 (Berlin 10/10) |

## BESOIN COMPTE 1
1. **Patch 01** (`besoins/I158f/01-krise-nicht-gelesen/`, zone v2/anschluss/echt.js) : Krise réelle sans Wochenplan →
   « nicht gelesen », jamais 0 ni « bereit ».
2. **Patch 02** (`besoins/I158f/02-ergebnis-sans-kopie/`, zone ergebnis) : nommer le banc I159 `sans-kopie-1219` dans la
   liste fermée de ergebnis-1218.
3. **Décision §9.5** : la chronologie du dossier n'a pas de source réelle. Deux choix : un lecteur (journal des décisions)
   ou « exercice seulement ».
4. **Constat** : le Vergleich réel écrit « Alle Schichten bereit. » quand aucune Schicht n'est lue (même famille que 01,
   non corrigé ici).
