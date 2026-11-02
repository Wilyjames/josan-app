# Les outils du lot K5 (conversion des jours 1 à 7)

Ces outils ont produit `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.v3.json` à `2026-12-02.v3.json` (compte rendu : `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/K5.md`). Ils vivent ici, hors de `scripts/`, parce qu'ils sont propres au lot et ne jouent rien dans l'app ni au banc : ce sont des scripts de conversion ponctuels, pas une pièce durable du test. Toutes les commandes se lancent depuis la racine du dépôt.

## Ce que chaque fichier fait

| Fichier | Rôle |
|---|---|
| `gen.mjs` | Lit la prose (`docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json`), convertit les familles répétitives (Schicht, Bestätigung, Anwesenheit, Durchführung, Büro, Kraftstoff, Material, Fahrgemeinschaft, Kfz-Kosten, Vorschuss, absences, Schulung, chat) porte par porte, déplie les passes « Couverture · … » en un geste par fonction (grâce à `torkarte/`), et écrit une Vorlage par jour (`<outdir>/<jour>.vorlage.json` : `gesten` déjà prêts, `offen` les phrases qui restent à juger à la main). |
| `hand.mjs` | Assemble le fichier final d'un jour : prend la Vorlage (`vorlage/<jour>.vorlage.json`, à côté de ce script), y ajoute les gestes écrits à la main par `hand/<jour>.mjs`, et écrit `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<jour>.v3.json`. |
| `hand/*.mjs` | Un fichier par jour : les gestes qui demandent un jugement (maillons de chaîne, phrases à plusieurs actions, portes non triviales), chacun avec sa porte, ses lecteurs et son motif quand le monde ne le porte pas. |
| `tag-2026-11-29/zusatz.json` | Les gestes à la main du 29.11, écrits avant une coupure de session ; `hand/2026-11-29.mjs` les relit tels quels. |
| `check-tag.mjs` | Contrôle un fichier de jour avec les règles exactes du banc (`src/__tests__/lauf4/konversion-1-7.test.js`) : aucune phrase perdue, deckt/chaîne/ancres de la prose conservés, portes connues du Gate Sweep, comptes et contrôles justes. |
| `check-vorlage.mjs` | Passe toutes les Vorlagen au schéma commun (`scripts/v10/lauf4/geste-schema.mjs`). |
| `mesure.mjs` | Les chiffres du compte rendu : gestes par jour et par profil, portes appelées, gestes non jouables, contrôles, chaînes. |
| `q.mjs` | Cherche dans `torkarte/*.json` par mot clé (fonction, porte, profil) — utile en écrivant `hand/<jour>.mjs`. |
| `anker-welt.txt`, `abdeckung-anker.tsv`, `schirme.txt`, `rezepte.json` | Dérivés du dépôt (ancres réelles de l'app, Seitenabdeckung par profil, identifiants d'écran, recettes `.schirm.mjs` par ancre) ; relancer leur extraction si le dépôt a bougé (voir § régénérer). |
| `torkarte/G1.json` à `G6.json` | Le relevé des portes (731 fonctions des jours 1 à 7, six groupes de profils) : pour chaque fonction, la porte que son bouton appelle, lue dans le code par six agents Sonnet. C'est une lecture du code, pas un calcul : rien ne la régénère automatiquement. |
| `RELEVE-PROMPT.md`, `TAG-PROMPT.md` | Les consignes données aux agents du relevé et de la conversion par jour (méthode, pas à rejouer). |

## Rejouer un jour

```sh
export TZ=Europe/Berlin
OUT=docs/AUTOPILOT/VT2609/LAUF-4/outils/K5
node "$OUT/gen.mjs" "$PWD" "$OUT/vorlage"        # écrit $OUT/vorlage/<jour>.vorlage.json
node "$OUT/hand.mjs" "$PWD" 2026-11-26            # écrit drehbuch/2026-11-26.v3.json
node "$OUT/check-tag.mjs" "$PWD" 2026-11-26       # doit finir à 0 faute
```

`vorlage/` est un résultat intermédiaire (régénéré par `gen.mjs`, environ 3,8 Mo) : il n'est pas commité.

## Régénérer les fichiers dérivés (si le dépôt a bougé)

```sh
node --input-type=module -e '
import { ankerWelt } from "./src/__tests__/vt2609/welt/drehbuch-anker.mjs";
import fs from "node:fs";
const { set } = ankerWelt(process.cwd());
fs.writeFileSync("docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/anker-welt.txt", [...set].sort().join("\n"));
'
```

`abdeckung-anker.tsv`, `schirme.txt` et `rezepte.json` se reconstruisent de même depuis `src/diagnose/seiten-abdeckung.json`, `docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json` et `scripts/v10/schirm/proben/**/*.mjs` (méthode dans `RELEVE-PROMPT.md`).
