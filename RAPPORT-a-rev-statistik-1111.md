# RAPPORT — a/rev-statistik-1111 (revue 43, statistik)

- Base : a/statistik-1011. Audit fusionné : a/mod-statistik-1111 @ 60f3ba353f (tête finale).
- Fait : revue de chaque commit de la base et de l'audit (verdicts dans les rapports de session) ;
  corrections rev 1/1b (saisie allemande des Eigene Kosten), bancs rougis par l'audit réécrits aussi
  stricts, oracle VT2609 du Wirtschaftsbuch (45 055,22 € = 4 seaux « ohne Baustelle », OUI) ;
  P058-2, P098-8/-4/-7 et remarque du titre long corrigés avec bancs.
- Tranché : Erlös négatif inchangé ; position sans date inchangée ; cloche Befund AUS.
- Hors périmètre : docs/REVUE-1111/rev-statistik.md (P018-D1 → App.jsx:12616 ; styles.js:2796).
- Bancs : 263 fichiers, 3 347 tests verts, exit 0 ; eslint 0 erreur ; App.jsx/styles.js/roles.js inchangés.
- Reste : rien dans le périmètre. Aucune migration, aucune PR.

## Reprise M1.c-stat (11.11, ~04:45Z)

- Branche reprise à 29f481f1db ; a/mod-statistik-1111 @60f3ba353f y était déjà contenue (is-ancestor).
- Train fusionné : origin/coord/train-ecrans-5 @ac82d59cc9 (29 commits de retard → 0). Un conflit,
  `src/modules/dokumentation/__tests__/buecher.test.js` Ⓒ : gardé la version de la branche (la plus
  stricte ; les 3 assertions du train — Kosten 175.885,22 €, Gewinn 13.414,78 €, 7 Baustellen — y sont toutes).
- Bancs rejoués après le merge :
  - `npx vitest run src/modules/statistik` → 115 fichiers, 944 tests, exit 0
  - `npx vitest run src/__tests__/mod-statistik-1111 src/__tests__/parcours-058-1111 src/__tests__/parcours-098-1111 src/modules/dokumentation/__tests__/buecher.test.js src/__tests__/bugs947/l13` → 45 fichiers, 443 tests, exit 0
  - `npx eslint src/modules/statistik` → 0 erreur, 1 avertissement (StatistikBereich.jsx:337, exhaustive-deps), exit 0
- Lots prioritaires : seul a/lot-j-geld-sicht-1111 touche le module de son propre chef —
  `entscheidungen.js`, `sammler.js`, `__tests__/lot-a-d2-mietmaterial-in-kosten-und-erloese.test.js` :
  pas touchés avant son VERDICT. (Lot J contient déjà 548967f091 de cette branche.)
- Migrations : aucune.

### Seconde passe — lenteur (11.11, M1.c-stat)

Mesure (54 semaines, 19 008 Einsätze, 5 000 positions de coûts, machine chargée) :
buildGeld 3 447 ms ; rentabilitaetGesamt Jahr 90 ms / Monat 26 ms / Woche 24 ms ;
mitFirmenSeaue 45 ms ; kostenInventar 16 ms ; kostenZuordnungListe 12 ms ; expandRecurring 13 ms.

| n° | défaut | correction | banc (rouge avant → vert) |
|---|---|---|---|
| c-stat 01 | un clic de tri, « Monat → Jahr », une semaine de plus au Cockpit ou une écriture du Statistiker relançaient buildGeld (~3,5 s sur le grand monde) | buildGeld dans son propre useMemo (StatistikBereich.jsx `useRentabilitaet`, useFirmenErgebnisse.js) ; `firmenErgebnisse` accepte un `geld` déjà construit | `c-stat-01-buildgeld-einmal-je-eingabe` 6/9 rouges → 9/9 |
| c-stat 02 | `useStatistik()` ne rendait pas `fahrzeugPlan` : la règle EXT-01 du 28.10 (coûts de véhicule sur les chantiers de ses jours planifiés) n'agissait qu'au Wirtschaftsbuch ; l'écran mettait tout dans l'Umlage. Total inchangé | `fahrzeugPlan` rendu par le hook (hooks.js) | `c-stat-02-fahrzeugplan-erreicht-den-schirm` 3/3 rouges → 3/3 |

Bancs après : `npx vitest run src/modules/statistik` → 117 fichiers, 956 tests, exit 0 ; `npx eslint src/modules/statistik` → 0 erreur, exit 0.
Fichiers gelés : entscheidungen.js / sammler.js (Lot J) pas touchés ; le wagon n'y apporte que 2bfe3a527, déjà dans le Lot J. Lot C : aucun de mes fichiers.
Commits : aucune ligne Co-Authored-By sur cette branche (vérifié).

### VERDICT train 31 (A, 09:03Z) — traité
34e8c84881 (a/train-31-assemblage-1111) fusionné ; buecher.test.js : côté TRAIN tel quel (rev-dokumentation,
propriétaire, le plus strict — mêmes montants). Mes deux contrôles au centime ne sont PAS ajoutés : le côté train
ferme déjà la somme des chantiers, les 45.055,22 € et le nombre de blocs. Merge-tree propre contre 34e8c84881 et 97c0acc68.

### Fautes routées vers statistik — traitées
| faute | de | verdict | banc |
|---|---|---|---|
| P068-F1 (Kostenmodell « 1.234,50 » → 1,23 €) | M1.r16c | déjà corrigée (ca9c91d7b4, train 30) ; banc repris de a/parcours-068-1111 @7e2708bc3d, renommé sans .rouge. **Défaut du banc corrigé** : lancé depuis vitest (NODE_ENV=test), le build de la sonde faisait 274 assets et k4-asset-grenze (max 140) le refusait — le banc ne passait que si le dist existait déjà ; `_lauf.js` lance maintenant la sonde en NODE_ENV=production | `src/__tests__/parcours-068-1111/kosten-tausender.test.js` vert depuis un dist vide |
| S-INDEX-15 (Wirtschaft.jsx:307, une lecture de state:abschluss par mois) | M2.s-index | corrigée : `befundMonateZu` (befundRueckwege.js), UNE lecture `list()`, même règle que istGeschlossen | `c-stat-03-befundmonate-eine-lesung` 4/4 rouges → vert ; `fn-befund-rueckwege-am-schirm` réécrit aussi strict (il exigeait le texte `istGeschlossen`) |
| PR-gf-f-02 (‹ › « Heute » bruts sur la carte Lohnkosten, 20×22 px) | M2.p-gf-f | corrigée dans le module : règles `.lka .st-nav …` au STIL de LohnkostenAblage.jsx, jetons seulement ; styles.js non touché | `c-stat-04-lohnkosten-periode-knoepfe` (Chromium, 390/820/1440) 3/3 rouges → vert |
| P048-1 (banc parcours-048 exigeant l'issue A) | A.u-app2 | TRANCHÉ : le banc n'est ni sur cette branche ni sur aucun train → rien à retirer ; on ne le reprend pas, parce que l'issue (B), « le libellé le dit », est livrée par le Lot C (9d12d2f52) avec son banc, et que (A) par-dessus compterait deux fois. Les autres tuiles (Netto-Stunden, aktive MA…) sont dans App.jsx (compte A) : laissées telles quelles, par analogie avec n°188 (« le mois compte ce qui compte ») | — |

Bancs : `npx vitest run src/modules/statistik src/__tests__/parcours-068-1111 src/modules/dokumentation/__tests__/buecher.test.js` → 122 fichiers, 1007 tests, exit 0 ; `npx eslint src/modules/statistik src/__tests__/parcours-068-1111` → 0 erreur, exit 0.

### P038 (parcours 038, routé par M1.r16a, prio haute) — traité
| faute | correction | banc (rouge avant → vert) |
|---|---|---|
| P038-1 MAJEUR — Controlling : chantier dont la porte de la paie met le Lohn à 0 € (« nur bestätigt ») affiché Marge 100 %, « Grün », sans « Lohn vorläufig » | `einsatzKennzahlenJeBaustelle` compte aussi `lohnZaehltNicht` ; le Cockpit lui passe `lohnPforteMarkiert(geld.all, geld)` (la même marque que les seaux, mod-statistik 1). geld.js non touché | `parcours-038-1111/p038-1-…` (repris sans .rouge) 1/2 rouge → vert ; `c-stat-07` ①③ |
| P038-2 MAJEUR — Wirtschaft « Defizit bestätigt · 83 % » quand le Controlling dit « 42 Schichten nicht bestätigt » | `lueckenJeBaustelle({ unbestaetigt })` émet `stunden_offen` (LUECKE_ARTEN l'avait, personne ne l'émettait) ; Wirtschaft.jsx compte comme le Cockpit | `parcours-038-1111/p038-2-…` 2/3 rouges → vert ; `c-stat-07` ②④ |
| P038-4 — double tap « Speichern » au Kostenmodell : « Kosten erfasst » deux fois (la donnée, elle, était protégée par D-IDEM) | garde `laeuftRef` sur `KostenTab.speichern`, rouverte en `finally` | `c-stat-05-kosten-speichern-doppeltipp` 2/3 rouges → vert |
| P038-5 — « ▸ 1 Belege » | « 1 Beleg » au singulier (StufenKarte) | `c-stat-06-ein-beleg` 1/2 rouge → vert |

Effet visible, à dire : pour un chantier avec des Schichten pas encore payées, le Cockpit dit désormais « N Schichten nicht bestätigt — Lohn vorläufig », et la Wirtschaft baisse la complétude et nomme la lacune. Aucun montant ne change ; aucun droit n'est retiré ; ce n'est pas un calcul de paie, donc pas d'interrupteur.
Bancs réécrits aussi stricts (ils figeaient l'ancien texte) : `r33-cockpit-stunden-nur-aus-der-periode` (période et ancre toujours exigées, sur la liste marquée).
Exportés pour leurs bancs : `KostenTab` (StatistikBereich.jsx), `StufenKarte` (Wirtschaft.jsx).
Bancs : `npx vitest run src/modules/statistik src/modules/dokumentation src/modules/koordination src/__tests__/parcours-0{38,58,68,98}-1111 src/__tests__/mod-statistik-1111` → 258 fichiers, 2229 tests, exit 0 ; eslint 0 erreur.

### POINT D'ARRÊT
Fautes routées : toutes traitées. Reste de la seconde passe : collisions (double envoi Kostenmodell /
Papierkorb, deux onglets), serveur (boucles RPC kosten_zuordnung_* position par position : N+1 ; RLS/index
à lire dans les migrations), CSS 390/820/1440 des écrans Statistik au Playwright local, mitFirmenSeaue (45 ms × 12 au Cockpit).
