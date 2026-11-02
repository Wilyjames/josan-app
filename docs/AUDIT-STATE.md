# AUDIT-STATE — état vivant de la mission

> Fichier de reprise. Si le contexte se perd, **repartir d'ici** : il dit ce qui
> est fait, ce qui suit, et ce qui est encore ouvert. Ne pas recommencer l'audit
> à l'aveugle.

## Repères

| | |
|---|---|
| Date / heure | 07.08.2026, 08h50 |
| Branche | `v2-socle` |
| Commit de départ | `a4298ff` |
| Commit courant | `773f485` — 47 constats traites (audit multi-agents inclus) |
| Phase active | **AUDIT CLOS — les 41 constats des agents traites, 0 en attente** |
| Baseline | 3038 tests verts (172 fichiers) · lint 0 · build 0 · deploye |

## Dernière étape terminée

**Cahier §3 · §5 · §8 · §9 · §12 · §13** éprouvés — les 35 sections le sont
désormais toutes. Deux défauts trouvés et corrigés dans ce lot :

- **JOSAN-P1-008** — le matériel sortait sans personne responsable (§8) ;
- **JOSAN-P1-009** — le Werksreset détruisait 7 magasins que sa propre
  sauvegarde ne portait pas (§1).

**n°52 (permissions, tous modules, tous rôles) — CLOS.** La lecture est gardée
**deux fois** : le menu est filtré par `allow`, et `App.jsx:1142` renvoie toute
vue hors droits vers la vue par défaut — un lien profond (cloche, `?mat=`,
`?fz=`) ne peut donc pas déposer un rôle sur un écran interdit. L'écriture est
gardée module par module (`nurLesen`, `darfSchreiben`, `drole`). `todo` n'a pas
de garde d'écriture, et c'est correct : `todosall` est réservé aux chefs par
`DISPO_ALLOW`, `todos` est le sien propre.

Reste la seule faiblesse réelle, déjà nommée : **aucune autorisation côté
serveur** — c'est JOSAN-P0-001, bloqué hors dépôt.

## Prochaine étape

Les circuits par module restant à parcourir de bout en bout : Lohn (Nachweis,
AZK, Büro, export), Fuhrpark (Zuordnung, TÜV, panne), Statistik + Projekte.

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
