# REMISE — C2-PLANSPIEL-EINGESTELLT-2 (21.12.2026)

Suite de `REMISE-PS-EINGESTELLT.md`. Prod de départ : h72 `66a0cfc5a5`. Inventaire : `PLANSPIEL-EINGESTELLT-1221.md`.

## Branches (toutes parties de la prod h72)
| Paquet | Branche | Clé (AUS) | Contenu |
|---|---|---|---|
| 1b | `c2/ps-eingestellt-p1b-1221` @adb65c391e | `planspiel:eingestellt_1221` | contient le paquet 1 (fusionné). `host/werte.js#werteAus` (AN) porte `herkunft` (propriété non énumérable) ; la ville écrit **Standard / Automatisch / Manuell** dans la fiche d'un réglage (`docs/planspiel-1215/plan/p4-blatt.js`, `p2-motor.js`) et sur l'étiquette « Ziel » des Bahnhöfe (`p1b-app.js`). `planspiel.gen.js` refait (`node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js`). `appDaten.jsx` intouché. |
| 2 | `c2/ps-eingestellt-p2-1221` @4457057db5 | `planspiel:eingestellt_real_1221` (neuve, fiche) | niveau standard 4 de l'exécution RÉELLE : `lib/vernetzung/leser.js` (standard 4), `lauf.js automatikStufe` (le Standard agit), `v2/autonomie/zulaessigkeit.js` (Bereich jamais réglé → 4 « Standard »), `v2/ausfuehrung/voreinstellung.js` (défaut 4), `zwillingRegler/leitstand/bedingungParameter.js` (Frist d'étape 2 Werktage + `schrittFrist`). Banc `niveau4-1219` : liste des exports mise à jour (+2). SQL : `besoins/ps-eingestellt-p2/` (NON PROUVÉ pglite). |
| 3 | `c2/ps-eingestellt-p3-1221` @0b150a698b | `planspiel:eingestellt_1221` | contient le paquet 1. `lesen/signalAblauf1221.js` : 117 signaux V2 → startet / meldet / jeder Schritt / ohne (raison du catalogue) ; Ereignisse = départs réels serveur. Branché `host/leser.js#alleLesen` → `lesen.signalAblauf`. L'affichage dans la ville reste à faire (fichiers de C2-PLANSPIEL-VIVANT). |
| 4 | `c2/ps-eingestellt-p4-1221` @8da3dd2eca | `planspiel:ablaeufe_takt_1221` (neuve, fiche) | `lib/vernetzung/laufTakt1221.js` : à chaque carte des clés (oreille `leserRpc.js`), ≤ 1 / 5 min, le passage de Mein Zwilling (wirkungLaden → vernetzungLauf → faelligeAusfuehren). Build : 186 fichiers = prod. Besoin : `besoins/ps-eingestellt-p4-draehte.md` (23 Drähte ouverts, 13 morts, Ereignisse). |

1b et 3 contiennent tous deux le paquet 1 : les poser après p1 (ou à sa place) ; merge entre eux sans conflit attendu (fichiers distincts ; générés à refaire).

## Bancs
Voisins `src/modules/planspiel1215`, `src/modules/zwillingRegler`, `src/lib` (UTC et Berlin), même liste d'échecs que la prod h72 (UTC : planspiel1215 3, zwillingRegler 1, src/lib 8 ; Berlin : planspiel1215 2). Échecs en plus vus sur p3/p4 pendant les passages parallèles (manque de mémoire, délais) : 7 bancs relancés seuls → 143/143 sur prod, p3 et p4, UTC et Berlin. Détail dans PRETS.md.

## Pièges
- Un `// commentaire` ajouté au milieu d'une ligne qui porte DEUX instructions masque la seconde (vécu sur leserRpc.js, corrigé).
- Worktrees séparés : marchent si `node_modules` est un lien vers celui du checkout principal.
- `zwilling-fichen-index.mjs` se lance depuis la racine du dépôt (chemins relatifs).

## Reste
- Paquet 2 : passer `anteile` (historie) au Regelkreis ; banc pglite du SQL ; greffe Frist dans `netz_motor_vorgang_oeffnen`.
- Paquet 3 : lampe des 46 tours sur la vraie file (C2-PLANSPIEL-VIVANT) ; montrer `lesen.signalAblauf` dans la ville.
- Paquet 4 : Drähte (besoin), `_AUSLOESER` vides, Ablauf-level `ausloeser` du 1217 (le niveau Schritt est déjà repris par `katalog1217Angereichert`).
- Banc final « Planspiel neuf, réglages standard, niveau max → tous les Abläufe s'enchaînent » : non écrit.
- Valeurs à faire trancher par le Chef : Gesamt-Ziel 95 %, niveau standard 4, Frist d'étape 2 Werktage.
