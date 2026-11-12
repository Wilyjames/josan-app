# ABW-PUSH-UHR-CRON-DAUER-01 — l'horloge push se bloquait sur elle-même

**O4 · paie et administration · 22.10.2026 · branche `sim5/korrektur-o4`**
Périmètre étendu par écrit au §0 bis le 22.10 à 22 h 02, par délégation de
le propriétaire, pour ce seul ordre : `supabase/migrations/` (écrites, **jamais
appliquées**), `src/modules/notifications/`, `supabase/functions/` (code écrit,
**jamais déployé**). Rien n'est appliqué, rien n'est déployé, **aucun droit
n'est touché**.

---

## 1. Le fait — et d'où il vient EXACTEMENT

⚠ **Correction d'une citation fausse que j'ai moi-même écrite dans le commit
`6f26fe315`.** J'y citais « `COORDINATION.md:2918` » comme source des chiffres
du staging. **Cette ligne n'existe pas** : le `COORDINATION.md` de la campagne
fait 1000 lignes et n'en a jamais porté plus (vérifié sur ses six dernières
révisions). L'interdit dit de vérifier l'ACTE cité, pas seulement le compte ;
je ne l'avais pas fait. Voici la provenance réelle, séparée en deux.

**Ce qui est ÉCRIT dans le dépôt** — commit `ade37d826`, en titre :

> « dette push_uhr_ticken (cron chaque minute, **passes de 6 à 87 s**) »

et `COORDINATION.md:563-570`, qui établit que les timeouts du staging existent
depuis le 21.10 à 08:29 UTC et que leurs contextes nomment l'abonnement
Realtime, la policy d'écriture d'`app_state` (`app_state_schreibbar`, « qui
dépasse son budget *during startup* ») et **`notifications`**.

**Ce qui vient d'un MESSAGE RELAYÉ** d'une session pair, et non d'un fichier de
la campagne — donc non vérifiable à la source par moi :

| | nombre | durée moyenne | pire cas |
|---|---|---|---|
| échecs « job startup timeout » | 34 | 17,7 s | 86,6 s |
| succès | 26 | 6,4 s | — |

sur une table `notifications` de 64 Ko.

**Ce que ce partage change, et ce qu'il ne change pas.** Le détail chiffré n'est
pas opposable : je ne peux pas le relire. Mais il **concorde** avec ce qui est
écrit (« passes de 6 à 87 s » contre 6,4 s et 86,6 s), et surtout **la cause du
§3 ne repose sur aucun de ces chiffres** : elle est lue dans l'ordre des
instructions de la fonction, qui est dans le dépôt et que le banc mesure. Les
chiffres disent l'ampleur ; le code dit la cause.

## 2. Ce que j'ai cru d'abord, et qui est FAUX

Ma première hypothèse était un index manquant sur le balayage des
notifications en attente. **Démentie en lisant les migrations** :

- `notifications_push_offen_idx on notifications (created_at) where push_gesendet_am is null` — existe déjà ;
- `push_subscriptions_profile_idx` — existe déjà.

Je l'écris ici parce qu'un diagnostic qui ne dit pas ses fausses pistes laisse
le suivant les refaire.

## 3. La cause, lue dans l'ordre des instructions

Dans `public.push_uhr_ticken`
(`20260925090000_push_kette_zustellung.sql`), la **première** instruction du
corps est :

```sql
update public.push_uhr set letzter_tick = now() where id = 1 returning * into u;
```

`push_uhr` ne contient **qu'une seule ligne** (`id = 1`). Cet `update` la
verrouille donc pour **toute la durée de la transaction**. Or la garde
anti-chevauchement — celle qui doit répondre `'laeuft'` quand un tic est déjà
en vol — vit **une centaine de lignes plus bas**.

Conséquence : pendant qu'un tic travaille, le tic suivant **n'atteint jamais sa
garde**. Il se bloque sur le verrou de ligne et attend. pg_cron en lance un par
minute, les ouvriers s'empilent, les slots s'épuisent — et ce qu'on voit, c'est
« job startup timeout », pas « ça tourne déjà ». Les « passes de 6 à 87 s » du commit `ade37d826` sont la **file d'attente**,
pas le travail.

La garde existait. Elle était simplement **derrière** la porte qu'elle devait
tenir.

## 4. Le correctif

`supabase/migrations/20261022221000_sim5_push_uhr_ticken_ohne_stau.sql`
(**écrite, jamais appliquée**) : la garde passe **avant toute écriture**, et
devient un verrou consultatif, qui ne touche aucune ligne —

```sql
if not p_probe
   and not pg_catalog.pg_try_advisory_xact_lock(pg_catalog.hashtext('push_uhr_ticken')::bigint) then
  return 'laeuft';
end if;
```

Trois choix, et leur raison :

1. **`try_`, pas `pg_advisory_xact_lock`** : le second attendrait, ce qui est
   précisément le défaut. `try_` rend la main immédiatement.
2. **`_xact_`, donc lié à la transaction** : il tombe au `commit` comme au
   `rollback`. Un verrou de session survivrait à un ouvrier mort et gèlerait
   l'horloge pour de bon ; celui-ci ne peut pas fuir. Clause ③.
3. **`not p_probe and …`** : la sonde manuelle garde l'exemption qu'elle avait
   déjà dans l'original. Clause ④.

Le reste du corps est **dérivé de la source**, non réécrit : j'ai extrait le
corps d'origine et inséré ce seul bloc après `begin`. La clause ② le mesure. La
garde des 55 secondes est intacte (clause ⑨), et le `revoke execute … from
public, anon, authenticated, service_role` d'origine est repris mot pour mot.

## 5. Ce que le banc PROUVE, et ce qu'il ne peut PAS prouver

`src/__tests__/sim5-abw-push-uhr-cron-dauer-pglite.test.js` — **9 clauses, 9
vertes**.

**Il ne mesure pas le chevauchement lui-même.** PGlite est à **session
unique** : deux tics simultanés n'y sont pas représentables. Le dire
franchement vaut mieux qu'un banc qui aurait l'air de l'avoir montré.

Ce qu'il prouve, donc, est de deux ordres :

- **structurel** (①–④) : dans l'original la prise de verrou précède la garde,
  dans le correctif la garde précède toute écriture ; et rien d'autre ne
  change. C'est exactement la propriété en cause.
- **de non-régression** (⑤–⑨) : les verdicts du tic sont inchangés — `aus`,
  `url_fehlt`, un seul appel avec adresse et secret, rien laissé derrière le
  verrou, et la garde des 55 secondes mord toujours.

**Le banc mord.** Garde retirée de la migration : **4 rouges / 5 verts**. Les
quatre rouges sont les clauses structurelles ①–④ ; les cinq de comportement
restent vertes, ce qui est cohérent avec la limite ci-dessus. Journaux :
`evidence/ABW-PUSH-UHR-CRON-DAUER/rouge.txt` et `vert.txt`.

### Un piège du banc, pour qui le relira

Ma clause ① cherchait le `update` fautif dans le texte de la migration — et le
trouvait **dans mon propre commentaire**, qui le cite pour l'expliquer. Elle
mesurait la prose au lieu de l'instruction. D'où le petit outil du banc :

```js
const codeSeul = (s) => s.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
```

## 6. Voisinage

- **16 bancs PGlite de la maison : tous verts.** Ils chargent *toutes* les
  migrations, donc les deux nouvelles. En particulier
  `push-kette-uhr-pglite.test.js`, le banc maison de la chaîne push, qui
  exerce la fonction que je redéfinis : **31/31**.
- `npx eslint` sur le banc : **0**.
- Gate Sweep : **4206 verts / 0 rouge / 3197 ohne / 69 ohneTor** — inchangé.

## 7. Ce que ce correctif ne corrige pas

- **Il ne rend pas le tic plus rapide.** Les 6,4 s d'un succès restent 6,4 s.
  Il supprime la **file**, pas la durée. Si le travail d'un tic dépasse la
  minute, l'horloge sautera des tours — proprement (`'laeuft'`), sans empiler
  d'ouvriers. Le temps lui-même est le maillon suivant
  (`ABW-STAGING-NOTIFICATIONS-LANGSAM-01`, les 85 ms).
- **Rien n'est appliqué.** La migration est écrite. Le chiffre qui vaudra
  preuve est le même relevé qu'au §1, repris au staging après application par qui en
  porte le périmètre : les « job startup timeout » doivent tomber à
  **0**, et des `'laeuft'` apparaître à leur place.
