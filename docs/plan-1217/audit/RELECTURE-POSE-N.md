# RELECTURE POSE N — C2-RELECTURE-POSE-N (F49, compte 2), 19.12.2026

Relecture indépendante des candidats de la pose n, à la recherche de **vrais bugs de logique**. Chaque bug retenu est prouvé
par un banc dans un **nouveau** fichier (`it.fails` = le bug existe ; `ROUGE=1` lance la même chose en `it`, qui est rouge).
Aucun fichier existant n'a été modifié. Le correctif revient au compte 1.

Méthode : branche `reprise/c2-relecture-pose-n-1219` partie de `origin/reprise/pose-1217-l`, **sans fusionner** les candidats.
Les bancs lisent le code de chaque candidat **à son commit** (`git show`) :
- le JS est recopié avec ses imports relatifs dans `tmp/relecture-pose-n/<sha>/` (dossier ignoré par git) ;
- le SQL est joué dans le monde PGlite de l'arbre (`_welt.js`).

Outil commun : `src/__tests__/relecture-pose-n-1219/_aus-commit.js`. La paie n'a pas été ouverte.

## Candidats relus

| Candidat | sha | Branche | Résultat |
|---|---|---|---|
| DOSSIER G1–G6 | e7277e3c01 (+ 5eb0235223 G3, fc0b9cc037 G6) | reprise/audit-19-g-1218 | rien de prouvé (écarté) |
| B K1 | dcd5d96544 (migration 20261218550000) | reprise/b-k1-zweiter-1218 | **1 bug** |
| P P-A | 0e7fefbfbd | reprise/p-lots-09-1218 | **1 bug** |
| QUELLEN H | 1b718d10dc | reprise/quellen-h-1218 | **1 bug** |
| MZ E/F | 6f1e79cb0b (E), 48b34b50f5 (F) | reprise/v2-mz-lotc-1218 | rien de prouvé (écarté) |
| V2 G5 | cdd5c01c9b (code : 348a317bf7) | reprise/v2-g5-vertraege-1218 | **1 bug (latent)** |

## Bugs CONFIRMÉS

### 1. P P-A — la Probe garde un plafond Netz que le serveur lève (gravité : moyenne)

**Où :**
- `src/modules/planspiel1215/host/pupitre/probe.js` @0e7fefbfbd : `kappe` (l. 50) et `zeile` (l. 54) ;
- utilisés par `probeAblauf` (l. 89) et `probeKetten` (l. 112).

**Le défaut :**
- `kappe(a)` reprend `wirksam` dès que `wirksam < stufe`, c'est-à-dire le plafond de la ligne Netz-Steuerung de l'Ablauf.
- Or le lecteur unique (`src/lib/vernetzung/stufe.js` `stufeFuer`, étape 3) ne lit **plus** la ligne Netz, ni son plafond, dès que l'Ablauf a sa ligne propre (`eigen` ou `kette`).
- Exemple :
  - Ablauf avec Netz « mit Einspruch » protégé : Stufe 4, plafond 2, il fait 2.
  - Le Chef pose « Stufe 3 ».
  - La Probe annonce « rien ne change » (la ligne de l'Ablauf manque).
  - Le pupitre, relu après « Ja, übernehmen », montre l'Ablauf à 3.
- Même défaut pour une Kette.
- La Probe sous-estime donc l'effet du geste qu'elle doit expliquer (concept 10.6).

**Banc :** `src/__tests__/relecture-pose-n-1219/p-a-probe-netzdeckel.test.js` (décor vert, 2 `it.fails`).

**Correctif proposé (compte 1) :** dans `probeAblauf` et `probeKetten`, ne pas appliquer `kappe` (le plafond Netz tombe avec la ligne propre). Mieux : calculer `nachher` avec `stufeFuer`, sur les quellen du pupitre plus la nouvelle ligne `ablauf`.

### 2. B K1 — celui qui a DÉCIDÉ peut être nommé « second responsable » (gravité : faible à moyenne)

**Où :** `supabase/migrations/20261218550000_v2_dossier_zweiter.sql` @dcd5d96544, `zwilling_entscheidung_zweiter_setzen`, ligne `if p_zweiter = e.erstellt_von …`.

**Le défaut :**
- L'en-tête ② dit que le premier responsable est celui « qui a stocké **ou décidé** », et que le second est « autre que le premier ».
- Or seul `erstellt_von` est comparé.
- Exemple :
  - teamleiter stocke le dossier, einsatzleiter le décide.
  - teamleiter nomme einsatzleiter « second » : c'est accepté.
  - Le dossier n'a alors aucun second responsable réel.
  - `zwilling_entscheidungen_meine` classe einsatzleiter « erster » : la nomination est invisible (concept 17.1 L6).

**Banc :** `src/__tests__/relecture-pose-n-1219/b-k1-zweiter-entscheider-pglite.test.js` (pglite, les 4 migrations du dossier lues au commit ; décor vert, 2 `it.fails`).

**Correctif proposé (compte 1) :** `if p_zweiter = e.erstellt_von or p_zweiter is not distinct from e.entschieden_von then raise … '22023'`. C'est une redéfinition de **sa propre** fonction, avant la pose : aucune porte de droits n'est touchée.

**Comparaison demandée avec la migration préparée par C2-PILOT-VALIDIERUNG :** la fenêtre a été interrompue avant toute ligne, donc aucune migration 20261219506100 n'a été écrite (note sur `reprise/c2-pilot-validierung-1219` @e70ee156d4). Il n'y a rien à comparer.

### 3. QUELLEN H — le choix « Umfang » n'est pas relu quand le profil change (gravité : faible)

**Où :** `src/modules/v2/ansicht/umfang/LageUmfang.jsx` @1b718d10dc, `useLageUmfang` : `useState(() => ok ? umfangLesen(...) : [])`.

**Le défaut :**
- Le stockage n'est lu qu'au **premier** rendu.
- La Lage passe `profil={leser && leser.profil}`, qui peut être `null` avant que l'acteur soit connu, ou changer dans le même onglet.
- Dans ce cas :
  - le choix mémorisé du profil n'est jamais lu : on voit « alle Baustellen » au lieu de son choix ;
  - ou bien c'est le choix du profil **précédent** qui s'affiche, et un clic l'écrit sous la clé du nouveau profil.
- « Mémorisé par profil » (10.2) n'est donc pas tenu.

**Banc :** `src/__tests__/relecture-pose-n-1219/quellen-h-umfang-profil.test.js` : le hook tourne avec un `useState` fidèle à React (l'initialiseur ne vaut qu'au premier rendu), sans DOM ; décor vert, 2 `it.fails`.

**Correctif proposé (compte 1) :** mémoriser `{ profil, orte }` dans l'état, et relire `umfangLesen` quand `profil` diffère de celui de l'état (ou `useEffect([profil])`).

### 4. V2 G5 — `kostenAbgleich` donne une fausse alerte sur une somme juste (gravité : faible, latent)

**Où :** `src/modules/v2/anschluss/vertragEcht.js` @348a317bf7 (livré avec cdd5c01c9b), `kostenAbgleich` : `Number.isFinite(p && p.betrag) ? p.betrag : 0`.

**Le défaut :**
- Le total vient de `resilienz/kosten.js summe`, dont `betragLesen` lit `Number(p.betrag)` : « 70 » y est accepté.
- Le détail de `kostenAbgleich` ne convertit pas, donc « 70 » y vaut 0.
- Pour les mêmes postes, que `summe` dit complets, le contrôle répond « Summe weicht von den Einzelposten ab ».
- Ce défaut est latent : l'unique appelant d'aujourd'hui (`ansicht/vergleich.js`, monde du ch. 09) passe des nombres.

**Banc :** `src/__tests__/relecture-pose-n-1219/v2-g5-kostenabgleich.test.js` (décor vert, 1 `it.fails`).

**Correctif proposé (compte 1) :** calculer le détail avec `betragLesen` (la même lecture que `summe`).

## ÉCARTÉS (non prouvés)

**DOSSIER G :**
- `messwertLuecken` : son commentaire ne cite que Zeitraum et Quelle, mais le code exige aussi l'Einheit. C'est cohérent avec `messwert`, qui jette sans unité. Pas un bug.
- `personentagStunde` et les 3 pointeurs du glossaire : les cibles existent.
- 540000 (wohnort) : la clé AUS donne le même corps.
- 540100 (messung) : un ordre non `ausgefuehrt` est refusé, la table reste, l'inverse est propre.

**B K1, autres pistes :**
- Celui qui **verwirft** devient `entschieden_von`, donc « erster » dans `meine` : c'est un choix de forme, sans effet sur les droits.
- Une course entre deux premières nominations simultanées donnerait 23505 au lieu de `neu:false` : impossible à prouver en pglite, qui n'a qu'une connexion.

**MZ E/F :**
- `heuteDatiert.js` : la mémoire est datée par (lecteur, jour), et une autre semaine n'est jamais réétiquetée. Rien de faux trouvé.
- `ruecksprung.js` :
  - `wiederDa` reste vrai après usage jusqu'à `verlassenVergessen`, mais une nouvelle sortie réécrit l'entrée. Rien de faux prouvé.
  - En StrictMode (dev seulement), l'initialiseur `wiederOffen` tourne deux fois. Ce n'est pas la prod.

**P-A, autres pistes :**
- `probeBereich` : quelle domaene/standard. Le plafond ne peut venir que d'une ligne Netz, qui n'existe pas dans ce cas : correct.

## Contrôles

- Chaque fichier lancé seul, `--maxWorkers=1`, en UTC **et** en Europe/Berlin : 4 fichiers, 0 rouge.
  - Les `it.fails` comptent « expected fail ».
  - `grep -E 'failed|skipped|:: *$'` est vide.
- Gardes `keine-paie` (194/194) et `wache1-jede-tabelle-sagt-ihre-klasse` (9/9) vertes, UTC et Berlin.
- `eslint` sur le dossier des bancs : propre.

## BESOIN COMPTE 1

1. **P-A :** corriger `probe.js` (`kappe` non appliqué à une ligne propre) avant d'allumer `planspiel:pupitre_probe_1218`.
2. **B K1 :** refuser `entschieden_von` comme second dans `zwilling_entscheidung_zweiter_setzen` (550000, pas encore posée), avant d'allumer `v2audit:k1_zweiter_1218`.
3. **QUELLEN H :** relire le choix quand le profil change (`useLageUmfang`), avant d'allumer `concept:v2_lage_umfang_1218`.
4. **V2 G5 :** même lecture des montants que `summe` dans `kostenAbgleich` (latent).
5. **Quand un correctif est posé :** passer le `it.fails` correspondant en `it` (ou supprimer `IT`). Après correctif, le `it.fails` devient rouge exprès (« expected to fail »).
