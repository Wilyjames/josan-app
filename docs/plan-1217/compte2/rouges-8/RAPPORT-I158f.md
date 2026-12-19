# I158f · C2-ECHT-ROUGES — §9.5 et §10.6 sur VRAIES données, puis §8.1, §8.2 et §10.3 (19.12.2026)

Base : `reprise/pose-1218-n-essai` @ **2357025d7f**. Branche : `reprise/c2-seul-echt-rouges-1219`. Aucun fichier `src/`
hors tests n'est changé : aucune clé nouvelle, app identique à l'octet, aucun fichier de paie ouvert, aucune migration.
Les défauts trouvés sont en zone interdite ou relèvent d'une décision HOTFIX7. Ils sont livrés en patchs dans
`besoins/I158f/` (voir le LISEZ-MOI).

Bancs vraies données : `src/__tests__/c2-echt-rouges-1219/`. Chacun pose `concept:v2_echte_daten_1217 = "an"` (une chaîne),
passe par le VRAI lecteur et joue trois scènes : valeur réelle / source manquante → « nicht gelesen » et
0 [data-v2-kopie] / contre-épreuve Kopie forcée → le juge ROUGIT.

| Banc | Écran (zone, lecture seule) · vrai lecteur | UTC | Berlin |
|---|---|---|---|
| `krise-echt-9-5.test.jsx` | V2Krise (krise) · datenWahl → EchtKrise → echteKrise(appStand), relais appStandMelden | 8/8 | 8/8 |
| `selbst-echt-10-6-chromium.test.js` | V2Selbst → SelbstFaelle (selbst) · selbstPorten + faellePorten, seul `rpc` simulé ; porte A61 remplie (`import * as`), « faul est une fonction », écran non vide, 0 réseau | 6/6 | 6/6 |

Grep `failed|skipped|:: *$` : vide pour les 4 journaux.

## Verdicts

| Exigence | Ce lot | Verdict |
|---|---|---|
| §9.5 Chronologie d'une décision | `krise-echt-9-5` 8/8. L'écran Krise réel lit la vraie semaine (Doppelbelegung MA-01, 81 Std., 5 von 5). Relais vide → « Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen. », 0 copie. echte_daten AUS → la copie revient, chronologie comprise, et le juge rougit. **Mais** la chronologie elle-même (« Verlauf des Dossiers », 16:00 → mardi) n'existe que sur la copie (`krise/uebung.js chronikBild`, « Übung auf der Kopie ») : aucun lecteur réel ne la porte. Défaut en plus : relais vide → « 0 Std. », « 0 von 0 », « Alle Schichten bereit. » (patch 01) | **NON PROUVÉ** sur vraies données pour la chronologie (BESOIN C1 : un lecteur réel du dossier, ou accepter que §9.5 reste un exercice). Lecteur Krise réel : **PROUVÉ** une fois le patch 01 posé |
| §10.6 Zwilling-Steuerung | `selbst-echt-10-6-chromium` 6/6 : Selbstständigkeit lit les dossiers du serveur. Fonction absente → « nicht gemessen », jamais 0. Page refusée → « nicht gelesen ». Kopie forcée → rouge. **« Gleiches Ziel, vier Blickwinkel »** (l.814) : ROUGE sur la tête. HOTFIX7 masque aussi la version réelle ; `ziel-echt-1218` est à 6/7 | **GETESTET-PRÊT** pour Selbstständigkeit ; Blickwinkel → **BESOIN C1** patch 02 (`steuerung-ziel-echt-10-6` 3/6 → 6/6) |
| §8.1 Partir du résultat recherché | Arbre jetable = tête + I148d (`c2-aus-octet-global-1219-tete2` @ 4be5efdd35) + patch I158e/01 : tous ses bancs rouges du bilan sont verts (tableau ci-dessous) | **VERT** avec I148d + I158e/01 ; reste VERT-PAS-EN-PROD (bilan) |
| §8.2 Ordre recommandé pour l'arbitrage | mêmes bancs, verts dans l'arbre jetable | **VERT-SUR-KOPIE** : pas de banc vraies données dans ce lot (faute de temps) |
| §10.3 Digitaler Zwilling, quatre modes | bancs du bilan verts dans l'arbre jetable. **Nouveau rouge sur la tête** : `zwilling-reel-1219` 23/24, même cause HOTFIX7 (V2Modi masque Unternehmen et Karte réels) | **BESOIN C1** patch 03 (24/24 ; le chemin cliqué « Szenarien » est NON PROUVÉ par banc) |

## §8.1 / §8.2 / §10.3 — arbre jetable (tête + I148d + I158e/01)

| Banc | UTC | Berlin |
|---|---|---|
| ergebnis-1218 (avec I158e/01) | 5/5 | 5/5 |
| inverse-reel-1219 | 20/20 | 20/20 |
| rahmen-audit08-1219 | 10/10 | 10/10 |
| sprache-1219 | 10/10 | 10/10 |
| c2-maquette-nachweis | 5/5 | 5/5 |
| zwilling-suite-1218-chromium | 5/5 | 5/5 |
| aus-octet-global-1219 | en cours | en cours |

## BESOIN COMPTE 1
1. **Patch 01** (v2/anschluss/echt.js) : Krise réelle sans Wochenplan → « nicht gelesen », jamais 0 ni « bereit ».
2. **Patch 02** (V2Zwilling.jsx + phrases de v2/anschluss/zielEcht.js et zwilling/zielEcht.jsx) : le Blickwinkel réel
   survit à HOTFIX7, sans le mot « Kopie ».
3. **Patch 03** (V2Zwilling.jsx) : les modes réels de V2Modi survivent à HOTFIX7, et Szenarien reste bloqué. Un banc
   Chromium cliqué est à faire avant la pose.
4. **Décision §9.5** : la chronologie du dossier n'a pas de source réelle. Deux choix : un lecteur (journal des
   décisions) ou « exercice seulement ».
5. **Constat** : le Vergleich réel écrit « Alle Schichten bereit. » quand aucune Schicht n'est lue (même famille que 01,
   non corrigé ici).
