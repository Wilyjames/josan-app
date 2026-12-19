# I166c · migration 20261219506321 : l'Ist nommé à la sauvegarde (§13.4 / §13.5) — PROPOSITION du compte 2

**La pose relève du compte 1. Le compte 2 ne pose JAMAIS en prod ni en staging.** Rien n'est appliqué sur la branche
`reprise/c2-besoins-i166c-1219` : le patch reste dans ce dossier.

## Ordre de pose (base : `reprise/c2-besoins-i166c-1219` @ 5fb7d86fa6, fusion de `reprise/c2-seul-prevision-glossaire-1219b`)
`git am migration/0001-*.patch migration/0002-*.patch glossaire/0001-*.patch glossaire/0002-*.patch`, dans cet ordre.
`0002` (19.12, après la RÈGLE C1 07:44Z) retire du banc PGlite l'import de `alsProfil` : `_rechte.js` → `rechteKatalog.js` →
`roles.js` → `lohnKontoProfile.js`, ce qui faisait lire la paie au chargement. Le lecteur est lu à sa nouvelle place,
`ansicht/prognose134/` (I161g).

## Contenu de `0001-…patch`

| Fichier | Rôle |
|---|---|
| `supabase/migrations/20261219506321_n3_prognose_ist_ist_felder.sql` | trois colonnes NULLABLES de `n3_prognose_ist`, ajout seul : `ist_art` (`plan` \| `ausfuehrung` \| `nachweis`), `regel_version` (≤ 80 caractères), `quellen` (tableau JSON, ≤ 2000 caractères), chacune avec sa contrainte CHECK ; rejouable (`if not exists`) |
| `supabase/rollback/20261219506321_n3_prognose_ist_ist_felder_inverse.sql` | refuse (55000) tant qu'une ligne porte une valeur dans ces colonnes ; sinon les retire et garde les lignes |
| `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` | + le nom de la migration dans la liste NACH (entre 503600 et 510000), + une ligne de commentaire |
| `src/__tests__/c2-besoins-i166c-1219/prognose-ist-felder-pglite.test.js` | banc PGlite, monde complet avec droits de production |

Plage : celle du compte 2, 20261219506321 à 506399 ; 506321 est pris.

## Ce que la proposition NE fait PAS
- Aucune porte n'est redéfinie : `n3_prognose_ist_merken`, `_lesen`, `_darf` et `_an` restent tels quels. Ils ne remplissent pas les
  colonnes neuves. Les remplir, c'est un geste du compte 1 sur `merken`, par exemple trois arguments optionnels. Jusque-là, le
  lecteur V2 dit honnêtement « Ist-Definition: nicht gelesen ».
- Aucun GRANT ni REVOKE ; la RLS et la policy `n3_prognose_ist_lesen` sont inchangées. Le banc le prouve : privilèges de table, de
  colonne, RLS, policies, ACL et corps (md5) des quatre fonctions sont identiques avant (inverse joué) et après (repose).
- L'Ist lui-même n'est pas rempli (la valeur réalisée d'une KW) : c'est le BESOIN COMPTE 1 n° 1 restant (une source réelle par KW).

## Constat en passant (pour le compte 1)
Dans le monde du banc (droits de production, `supabaseTischrechte`), `authenticated` détient sur `n3_prognose_ist` plus que le SELECT
que la migration 20261213660000 accorde. Seule la RLS (une policy, SELECT) ferme l'écriture directe ; le banc vérifie qu'un UPDATE
direct du bureau ne touche aucune ligne. La proposition ne change rien à cet état.

## Bancs (worktree de vérification avec les 4 patchs appliqués sur 5fb7d86fa6, chaque fichier seul, TZ=UTC et TZ=Europe/Berlin, sous `strace -f -e trace=open,openat,openat2` ; « paie » = fichiers dont le nom répond à PAIE_NAME ouverts, hors listages de dossiers)
`paie-garde.wache.mjs` est introuvable dans le dépôt (ni la tête 9deee3f0dd, ni le bus b9299b2168) : strace en tient lieu.
| Banc | UTC | Berlin |
|---|---|---|
| `c2-besoins-i166c-1219/prognose-ist-felder-pglite` | 6/6, paie 0 | 6/6, paie 0 |
| `tagesbericht/vertretung-pglite` | 24/24, paie 0 | 24/24, paie 0 |
| `c2-nach-vollstaendig-1219/nach-vollstaendig` | 4/4, paie 0 | 4/4, paie 0 |
| `w4/migrationen-versionen-eindeutig` | 1/1, paie 0 | 1/1, paie 0 |
| `n3-q2-1213/4-prognose-ist-pglite` (banc C1, pas c2) | 7/7, **paie 35 fichiers** | 7/7, **paie** |
| `c2-prevision-glossaire-1219/prognose-echt` | 17/17, paie 0 | 17/17, paie 0 |

Le banc PGlite prouve :
- la pose, la repose, et les contraintes (23514) ;
- l'identité des droits avant et après ;
- le lecteur `prognoseEcht` à travers la vraie RLS : colonnes remplies → « Ist festgelegt: Plan nach der Woche (Regel …, Quellen: …) » ;
  colonnes nulles → « Ist-Definition: nicht gelesen » ; base sans les colonnes → lecture d'origine et
  « ist_art, regel_version, quellen: nicht gelesen » ;
- le Mitarbeiter ne lit aucune ligne ;
- l'inverse refuse puis retire, et garde les lignes.

Non lancés : `netz-p4-paie-luecken` et `netz-p6-paie-an`. Ils lisent le dossier des rollbacks, mais ce sont des bancs de paie, et la
paie n'est jamais ouverte par le compte 2.

**ALERTE (banc C1)** : `n3-q2-1213/4-prognose-ist-pglite` ouvre des fichiers de paie (`src/lib/woche.js`, `src/lib/lohn*.js`,
`src/modules/lohn/*`…). Cause : il importe `zwillingRegler/q2rest/prognoseIst.js` et `etape6/vorausblick.js`. Il est hors de cette
proposition et inchangé. Je l'ai lancé avant de connaître la règle 07:44Z, et je ne le relancerai plus. À corriger par son propriétaire.
