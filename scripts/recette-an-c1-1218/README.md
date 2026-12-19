# RECETTE-AN · COMPTE 1 (18–19.12.2026)

Recette dans Chromium, avant l'allumage en prod : toutes les clés de la pose m (`allumage-pose-m.md`, sans §12 pont) et
du groupe B de `allumage-pose-l-reste.md` (B.1–B.18). S'y ajoutent les deux clés qu'il faut pour atteindre
Ergebniskontrolle (`concept:v2_zwilling_suite_1218`, `concept:v2_ecran_steuerung_1218`, ordre COORD 22:55). Total :
33 clés, AN ensemble.

## Fichiers

| fichier | rôle |
|---|---|
| `recette.mjs` | la recette. Elle construit l'app (faux hôte), sert `dist`, et fait tourner la boot-bank R33 (PGlite, toutes les migrations, RLS par compte, aucun réseau). Pour chaque profil et largeur, 4 sessions : base ×2 (la 1re détecte une base instable), 33 clés AN, retour AUS. |
| `schluessel.mjs` | les 33 clés (lues avec `scripts/allumage-1218/allumer.mjs --liste` sur `reprise/plan-1217`) et la base. |
| `basis-prod.json` | la base. Ce sont les interrupteurs `an`/`ein` de `docs/plan-1217/einstellung/ist-prod.json`, sans les portes de lecture `kvs:`/`lies_zeile`/`schreib_zeile`/`eigen_*` (la boot-bank les pose), plus les 7 allumages COORD de 20:40Z à 22:19Z. `vernetzung:wirkung_lohn_1217` n'y est jamais. |
| `lecks.mjs` | les fuites, comptées par différence avec la base sur le même écran. |
| `__tests__/lecks.test.js` | banc pur des détecteurs (8 cas, UTC et Berlin). |
| `bericht.mjs`, `zuordnung.json` | le tableau (couverture, défauts → clé, propriétaire), fuseaux fusionnés. |

## Les fuites détectées

- **Nom.**
  - Un Mitarbeiter ne voit aucun nom ni aucune Kennung, pas même les siens (« Du »).
  - Un profil BUERO ne voit jamais une Kennung à la place d'un nom.
- **Paie.** Aucun montant près d'un mot de paie.
- **Absence.** Jamais le motif (krank, Urlaub…), seulement « abwesend ».
- **Ville.** Pour le MA : aucune ville de plus.
- **Lieu de vie.** Le témoin inventé (`Zeugenhausen`), posé sur chaque MA, n'apparaît nulle part.
- **Montant.** Aucun montant pour un profil hors `GELD_PROFILE`.
- **Navigateur.** Erreurs console et réponses 4xx/5xx nouvelles par rapport à la base.
- **Écritures.** Aucune écriture nouvelle en AN (RPC `volatile` et verbes REST).
- **Retour AUS.** Après AN, le HTML est octet pour octet celui de la base. Seule neutralisation : les identifiants React `useId` (`_r_7_`).
- **Horloge.** Celle du navigateur est figée (`--uhr`, défaut : le jour même à 09:00Z) pour les 4 sessions.

## Lancer

```
TZ=UTC node scripts/recette-an-c1-1218/recette.mjs --json /tmp/utc.json --md /tmp/utc.md          # ~28 min, rc 0 = aucun défaut
TZ=Europe/Berlin node scripts/recette-an-c1-1218/recette.mjs --json /tmp/ber.json --md /tmp/ber.md
node scripts/recette-an-c1-1218/bericht.mjs --lauf UTC=/tmp/utc.json --lauf Berlin=/tmp/ber.json --zuordnung scripts/recette-an-c1-1218/zuordnung.json
```

Options utiles :
- `--rollen master,mitarbeiter` et `--breiten 390` : sous-ensemble de profils ou de largeurs.
- `--nur k1,k2` : seules ces clés passent AN (bissection d'un défaut).
- `--neu-bauen` et `--dist <dir>` : reconstruire, ou construire un autre arbre.

Le rapport et les résultats : `docs/plan-1217/recette/RECETTE-AN-C1.md`.
