# AUDIT-STATE — état vivant de la mission

> Fichier de reprise. Si le contexte se perd, **repartir d'ici** : il dit ce qui
> est fait, ce qui suit, et ce qui est encore ouvert. Ne pas recommencer l'audit
> à l'aveugle.

## Repères

| | |
|---|---|
| Date / heure | 06.08.2026, 19h15 |
| Branche | `v2-socle` |
| Commit de départ | `a4298ff` |
| Commit courant | `dc1d875` — 3 défauts corrigés avant l'audit (arbre propre) |
| Phase active | **Phase 2 — boucle clause par clause** |
| Baseline | 2922 tests verts (153 fichiers) · lint vert · build vert |

## Dernière étape terminée

Inventaire du dépôt (Phase 0) + commit de contrôle des corrections de la
session précédente. Baseline technique établie et **verte au départ** — aucun
échec à réparer avant de commencer.

## Prochaine étape

Reprendre la boucle d'audit par **le circuit Vorschuss** : constat déjà ouvert
(JOSAN-P1-004), non encore reproduit formellement.

## Périmètre chiffré (recompté dans le code, pas repris d'un document)

| Grandeur | Valeur | Écart avec la carte du 06.08 |
|---|---:|---|
| Modules `src/modules/` | 26 | conforme |
| Rôles Disposition (`DISPO_ALLOW`) | 12 | conforme |
| Clauses numérotées Wortlaut `[→ (n)]` | 112 | max = n°116 |
| Citations « … » du Wortlaut | 187 | — |
| Sections du Cahier 25.07 | 35 | — |
| Clés du magasin (tous préfixes) | 93 | dont 68 en `state:` |
| Types de notifications (`typ:`) | 102 | la carte en listait 69 **émissions** |
| Points d'émission (`an:`) | 90 | la carte en comptait 69 → **écart à instruire** |
| Fichiers de test | 153 | — |
| Migrations Supabase | 40 | — |

**Écart notifications** : 90 points d'émission comptés ici contre 69 dans la
carte. La différence vient probablement des seeds de démo et des payloads
d'`ereignisse.js` comptés différemment. → à instruire, pas à supposer.

## Constats

### Ouverts

| ID | P | Titre | État |
|---|---|---|---|
| JOSAN-P1-004 | P1 | Vorschuss `beantragt` absent de l'onglet Abzüge du Lohn (n°114) | OUVERT |
| JOSAN-P0-001 | P0 | Autorisation `app_state` — aucune policy dans le dépôt, cloisons UI seules | BLOQUÉ EXTERNE (dashboard Supabase) |

### Corrigés et validés (commit `dc1d875`)

| ID | P | Titre | État |
|---|---|---|---|
| JOSAN-P1-001 | P1 | Pastilles de statut inventées ; Storniert affiché « Offen » (n°116) | VALIDÉ |
| JOSAN-P1-002 | P1 | Écrasement silencieux entre navigateurs sur `app_state` | VALIDÉ |
| JOSAN-P1-003 | P1 | Solde de congés négatif inventé ; droit du contrat non appliqué (n°64) | VALIDÉ |

## Tests rouges

Aucun.

## Commandes de reprise

```
npx vitest run                  # suite complète
npm run lint
npm run build
npx vitest run <fichier>        # test ciblé
```

Navigateur : serveur `josan-dev` (vite, port réel affiché dans les logs — 5173
souvent pris), URL `http://localhost:<port>/?dev=dispo`.
**Ce harnais force `DEMO=true` : stockage en mémoire, zéro écriture en base.**
Vérifié : aucune requête `rest/v1` pendant toute la session précédente.

## Fichiers modifiés depuis `a4298ff`

Tous commités dans `dc1d875` :
`src/lib/woche.js` · `src/legacy/App.jsx` · `src/lib/storage.js` ·
`src/supabase.js` · `src/modules/verwaltung/logic.js` ·
`src/modules/verwaltung/components/VerwaltungBereich.jsx` · `src/i18n.auto.js` ·
3 fichiers de test · 1 migration · 3 documents.

## Règles de sécurité tenues

- Jamais `import('/src/...')` en console (2ᵉ instance → écrirait dans le vrai KV).
- Écritures de test uniquement par l'interface, en mode démo isolé.
- Aucun `git reset --hard`, `clean -fd`, force push ni rebase destructif.
