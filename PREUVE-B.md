# PREUVE B — relecture adverse du lot « anrufen-glocke » (partie B)

Tête relue : `8aa6d3aea` (origin/coord/anrufen-glocke). Trois commits au-dessus de `a569f7168` (partie A, acceptée dans PREUVE-T2.md) :
`a5a87ded5` (partie B), `b7df1f64d` (n1 à n3), `8aa6d3aea` (App.jsx:5580).

- Patch-id `git diff a569f7168 8aa6d3aea | git patch-id --stable` = `29a4513d38b283d1e0c0b83712dadf4e2ee7c9f5`. C'est celui annoncé. 13 fichiers, +696/−13.
- Worktree jetable, node_modules en lien symbolique. Les migrations n'ont été jouées que sur PGlite. Aucune base réelle, ni prod ni staging.

## VERDICT : REJETÉ

La partie serveur tient. Aucun chemin trouvé ne permet à un MA de forger un `anrufen_ma` ou un numéro une fois la migration posée. Le Symbol ne se forge pas depuis du JSON, et les Stammdaten ne partent pas vers la cloche MA.

En revanche, **le bouton ne vit pas dans la vraie cloche** (M1). React Query (structural sharing) recopie les avis sans leurs clés Symbol. Résultat : le bouton manque quand la Notfall arrive cloche chargée, et il disparaît dès que l'avis change (lu). Les bancs du lot ne passent pas par la requête, ils ne le voient donc pas.

## Bloquant : aucun

## MAJEUR

### M1. `src/modules/notifications/hooks.js:105-109` (glockeAbfrage), avec `anrufMa.js:24` et `repository.js:1196`

La clé est posée sous `Symbol("anrufen_ma")` par `zeileAlsMeldung`. La requête de la cloche garde le `structuralSharing` par défaut de TanStack Query 5.101.2 (`src/data/queryClient.js` ne le coupe pas, et aucune occurrence dans `src/`).

`replaceEqualDeep` reconstruit tout objet modifié avec `Object.keys(b)` seulement (`@tanstack/query-core/build/modern/utils.js:114-118`). Les clés Symbol sont perdues.

Sonde C5 : la vraie `glockeAbfrage(who)`, avec `notificationsRepository.list` simulé par des lignes de table passées par `zeileAlsMeldung`.

| Scénario | Symbol | Bouton |
|---|---|---|
| Premier chargement, la Notfall déjà en table | `ma-a01` | présent |
| La cloche est chargée (1 avis), puis la Notfall arrive en tête (relecture : push, temps réel ou filet de 20 s) | `undefined` | **aucun** |
| La Notfall est lue (`gelesen_am` change), puis relecture | `undefined` | **aucun** (il disparaît) |
| Relecture identique | conservé (même objet) | présent |

En clair, la Dispo, app ouverte, ne voit jamais « 📞 … anrufen » sur l'urgence qui arrive. Le bouton n'apparaît qu'après un rechargement complet, et il s'efface au premier changement de l'avis.

La panne est sûre (pas de bouton, jamais un mauvais), mais la fonction livrée ne marche pas dans le cas principal. Les bancs ⑥ rendent `NotificationCenter` avec une liste construite à la main, sans passer par la requête.

Pistes :
- `structuralSharing: false` dans `glockeAbfrage`, ou un `structuralSharing` qui recopie les Symbols ;
- ou bien porter la clé de confiance sous une forme que `replaceEqualDeep` conserve. Une `WeakMap` indexée par l'objet ne survit pas non plus à la copie ;
- et ajouter un banc qui passe par `glockeAbfrage` avec deux lectures successives.

## MINEUR

### m1. `supabase/migrations/20261010120000_w532_glocke_uebernahme.sql:108-110` (`glocke_uebernehmen`, hors du lot)
La reprise recopie dans `daten` tout ce que porte `state:notifv2`, `anrufen` et `anrufen_ma` compris. Une session MA peut réécrire cette copie (PREUVE-T2, S2).

Sonde S12, après la migration : une entrée KV forgée `{typ:"ma_notfall", an:"dispo:einsatzleiter", anrufen_ma:"MA-A02", anrufen:[{tel}]}` devient une ligne de table avec `daten = {anrufen_ma:"MA-A02", anrufen:[…]}`. Le client lui fait confiance : bouton vers le collègue.

Ce chemin est réservé à `service_role` (outil `scripts/v10/balayage/glocke-lesequelle.mjs`, manuel). À fermer en retirant les deux clés là aussi, ou à ne plus relancer l'outil.

### m2. Ordre de pose et rollback (en-tête de la migration, l.29-32)
Le client croit `daten.anrufen_ma` dès qu'il est en table. Sans la migration, l'ancienne `glocke_senden` recopie le champ du payload. Sonde S13 : un MA forge `anrufen_ma:"MA-A02"`, la ligne le garde, et la migration posée ensuite (deux fois) ne la touche pas (md5 de la table identique, ce qui est voulu).

Il faut donc **poser la migration avant de livrer le client**. L'en-tête dit qu'un rollback serveur seul est « harmlos ». C'est faux : après un rollback, la forge redevient possible. Le rollback doit retirer aussi le client.

### m3. `src/modules/notifications/maMeldung.js:109-118` (`sakraHinweisNotifs`)
L'avis « Sakra ohne App-Konto: <Sakra> — bitte direkt anrufen » est envoyé par la session du MA, en `ma_notfall`. Le serveur y pose donc le Melder. Sous un texte qui dit d'appeler le Sakra, le bouton affiche « 📞 <Melder> anrufen ».

Le nom est écrit sur le bouton, mais la confusion est possible en pleine urgence.

### m4. `src/lib/kontakt.js:45`
La nouvelle regex n2 ajoute une erreur ESLint (`no-useless-escape`, `\-`). Sur a569f7168, il y avait 2 erreurs sur kontakt.js et NotificationCenter.jsx. Sur 8aa6d3aea, il y en a 3. L'erreur de `NotificationCenter.jsx:157` (react-refresh) est préexistante, la ligne est seulement décalée.

### m5. `src/lib/kontakt.js:45-46`
Les parenthèses ne sont pas appariées hors de la tête. `"0171) 1234567"`, `"(0171))) 1234567"` et `"0171 () 1234567"` donnent `tel:+491711234567`. Ce sont les mêmes chiffres, donc c'est sans danger.

Le `0` de la regex n2 est redondant (mutant MC10 équivalent) : `"(171) …"` est déjà refusé par la règle de tête.

### m6. `glocke_meldungen` (20261029…, hors du lot)
Cette fonction rend toutes les lignes à quiconque peut lire `state:notifv2`, une session MA comprise (sonde S11). Elle rend maintenant aussi `daten.anrufen_ma`, c'est-à-dire le source_key du Melder de chaque Problem ou Absage. Ce n'est pas un numéro. Le texte d'une Notfall nomme déjà son auteur.

## Notes (sans grade)

- **search_path.** Il vaut `public, pg_temp` et non `''`, comme dans la version précédente (20261031123600) et dans toute la famille. `pg_temp` est en dernier et les appels sont qualifiés `public.`. Acceptable, mais ce n'est pas `''`.
- **S8, préexistant et hors du lot.** `notification_update_schutz` laisse passer tout UPDATE quand le jeton n'a pas de `user_role` (`jwt_rolle()` null). Le destinataire peut alors changer `daten` de **ses** lignes. Avec `user_role`, c'est refusé. C'est sans effet sur la cloche Dispo, qui ne lit que ses propres lignes.
- **INSERT direct** en `authenticated` : refusé (RLS).
- **Homonymes.** La recherche se fait par id, pas par nom (C3). Le mutant MC12 (repli par nom) survit, mais il est quasi équivalent : une clé serveur n'est jamais un nom.

## Migration (PGlite, toutes migrations jouées)

| Sonde | Résultat |
|---|---|
| S1 forme | `prosecdef = true`, `search_path=public, pg_temp`, ACL `authenticated` + `service_role` (pas d'anon) |
| S10 rejouée deux fois | sans erreur ; md5 du corps et ACL identiques |
| S14 hors corps de fonction | aucun DELETE, UPDATE, INSERT, TRUNCATE ni DROP ; aucun DELETE nulle part |
| S13 lignes déjà posées | md5 de `notifications` identique avant et après la pose (deux fois) |
| S2 MA sans fiche liée (`mitarbeiter_uuid` null, `mitarbeiter_id` posé) | `daten` null, le forgé est retiré |
| S3 fiche supprimée | `daten` null |
| S4 `ma_notfall` vers `ma:<collègue>` avec un forgé | ligne du collègue : `{anrufen_ma:"MA-A01"}` (le sien), aucun numéro |
| S5 typ `" ma_notfall "` | Melder posé (typ normalisé) ; `"MA_NOTFALL"` et `"ma_notfallx"` : rien |
| S6 rejeu, même quelle_id, forgé | `unveraendert: 1`, reste `MA-A01` |
| S7 un autre MA, même quelle_id | `fremder_absender: ["s6"]`, intact |
| S9 Dispo `administrator`, forgé | `daten` null. Dispo et admin ne posent jamais d'`anrufen_ma`, c'est voulu (en-tête) |
| S8 UPDATE ou INSERT direct | INSERT refusé ; UPDATE de `daten`, voir la note S8 |
| Banc serveur sans la migration | 5 rouges sur 7 (①, ① bis, ②, ③, ④) |

## Client

- **C2.** `JSON.parse(JSON.stringify(n))`, `structuredClone(n)`, `Symbol.for("anrufen_ma")`, un autre `Symbol("anrufen_ma")`, un `anrufen_ma` à plat, `daten.anrufen_ma` : tous donnent `null`. Le spread et `Object.assign` gardent le Symbol, mais seulement depuis un objet qui l'a déjà reçu de la table.
- **C2b.** `daten.anrufen_ma` vaut 42, un tableau, un objet ou `""` : `null`. `"  ma-a01  "` et `"ma:ma-a01"` sont retrouvés. `"MA-A01"` (casse différente) : `null`.
- **C3.** Stammdaten `null`, `undefined`, `{}`, `{mitarbeiter:null}`, `[]` ou un objet au lieu d'une liste : pas de bouton, jamais un mauvais. Clé inconnue : `null`. Homonymes : la bonne fiche, par id. Un id numérique se retrouve.
- **Fuite.** `NotificationBell` donne `null` au contexte quand `who.art === "ma"`. La cloche MA d'App.jsx (l.19833) ne reçoit pas `stammdaten`. Seule la cloche Dispo (l.5580) les reçoit. Aucun numéro dans la glocke, ni dans la table (S4) ni dans `state:notifv2` (banc ⑤).

### anrufHref (C4)
```
"javascript:alert(1)" → ""            "0800-FLOWERS" → ""            "1234567" → ""
"" / "   " / null → ""                "0049" / "+49" / "0" → ""      "tel:+491711234567" → ""
"0171 NBSP 1234567" → tel:+491711234567     "0171 U+2009 …" → tel:+491711234567
"0171 U+3000 …" → tel:+491711234567         "0171 U+200B 1234567" → ""
"٠١٧١ 1234567" (arabes) → ""          "０１７１ １２３４５６７" (pleine largeur) → ""
"+49 0171 1234567" → tel:+491711234567  "+49 0 171 1234567" → tel:+491711234567
"0049 171 1234567" → tel:+491711234567  "0049 0171 1234567" → tel:+491711234567
"0171 1234567-1" → tel:+4917112345671 (limite acceptée)   "0171 1234567-12" → ""
"(0171) 1234567" → tel:+491711234567  "(030) 1234567" → tel:+49301234567
"(0049 171) 1234567" → tel:+491711234567  "+49 (0) 171 1234567" → tel:+491711234567
"(171) 1234567" → ""   "(0171 1234567" → ""   "((0171)) 1234567" → ""
"0171) 1234567" → tel:+491711234567 (m5)    "0171\n1234567" → tel:+491711234567
"+44 20 7946 0958 123" → tel:+442079460958123 (15 hors DE)
"+4917112345678" → ok (13)   "+49171123456789" → "" (14)   "491711234567890" → ""
```

## App.jsx
- Diff `a569f7168..8aa6d3aea` : un seul hunk `@@ -5580 +5580 @@`, numstat `1 1`. C'est un remplacement pur : la ligne d'avant plus ` stammdaten={data&&data.stammdaten}`. Le fichier fait 22520 lignes.
- Contre la base de fusion avec `origin/coord/dispoteam-modern` (= `c8c924263`, prod-hotfix) et contre `78c7a3e0d` : 3 hunks (408, 5580, 13808). 408 et 13808 viennent de la partie A acceptée, ce lot n'ajoute que 5580. La base de fusion avec `origin/v2-socle` est ancienne (`71d168f34`), le diff contre elle mesure prod-hotfix et non le lot.
- `git merge-tree --write-tree origin/coord/anrufen-glocke origin/coord/dispoteam-modern` (`bc55ec545`) : code **0**. Contre `origin/v2-socle` : 0 aussi.
- Invariants : roles.js 1901, styles.js 21440. Aucun artefact LAUF 4 (drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL, WELT-DUMP, gate-sweep, *.kontrolle.json, LIENS-*) dans `c8c924263..8aa6d3aea`.

## Bancs (TZ=Europe/Berlin)

| Composition | Résultat |
|---|---|
| `src/__tests__/anrufen` @8aa6d3aea | 3 fichiers, **93/93** |
| mêmes tests, sources de a569f7168 (migration, anrufMa et anrufKontext retirés) | 3 fichiers rouges : 10 rouges, 61 verts, 7 sautés (le banc client ne charge pas ; le banc serveur s'arrête sur la migration absente) |
| banc serveur sans la migration (garde `toContain` neutralisée) | 5 rouges sur 7 |
| anrufen + src/modules/notifications + qcm-los-n2 + qcm-n1-notfall-sakra | 76 fichiers, 842/842 |
| 46 autres fichiers qui citent glocke_senden, NotificationBell, anrufHref ou zeileAlsMeldung | 46 fichiers, 642/642 |

## Mutants (les miens : 19, dont 17 tués et 2 vivants équivalents)

| Mutant | Résultat |
|---|---|
| MS1 `anrufen` et `anrufen_ma` du payload gardés pour tous | TUÉ (7) |
| **MS2 `anrufen_ma` du payload GARDÉ, prioritaire sur le serveur** | **TUÉ (9)** |
| MS3 `anrufen_ma` du payload gardé (seul `anrufen` retiré) | TUÉ (5) |
| MS4 numéros `anrufen` gardés | TUÉ (3) |
| MS5 filtre de typ serveur retiré | TUÉ (1, banc ④) |
| MS6 fiche supprimée acceptée | TUÉ (1, ma sonde S3 seulement) |
| MS7 fiche lue via `profiles.mitarbeiter_id` | TUÉ (1, ma sonde S2 seulement) |
| MC1 `zeileAlsMeldung` à plat et lu | TUÉ (3) |
| MC2 `anrufZiel` lit un `anrufen_ma` à plat (copie KV) | TUÉ (1) |
| MC3 `kv.sende` et MC4 `kv.sendeAlle` gardent les champs | TUÉS (1 et 1) |
| MC5 la cloche MA reçoit les Stammdaten | TUÉ (1, banc textuel par regex sur la source) |
| MC6 filtre de typ client retiré | TUÉ (1) |
| MC7 règle faible (telHref) | TUÉ (5) |
| MC8 numéro de la notification prioritaire | TUÉ (1) |
| MC9 n1 retiré | TUÉ (5) |
| MC10 n2 sans `0` | VIVANT, équivalent (m5) |
| MC11 App : cloche MA avec Stammdaten | TUÉ (1) |
| MC12 repli par nom | VIVANT, quasi équivalent |

Les bancs du lot ne tuent pas MS6 ni MS7 : seules mes sondes le font. Ce serait à ajouter au banc serveur.
Les 23 mutants annoncés par le lot n'ont pas été rejoués un par un.

## Portes et build (code nu)
- `node scripts/v10/lauf4/liens.mjs --plan --controle` → **0** (7487 gestes, 4681 liens ouverts)
- `node scripts/v10/lauf4/refus-motif-leer.mjs` → **0** (0 violation)
- `npm run build` → **0**
- ESLint sur les 11 fichiers js et jsx touchés → 1 (3 erreurs, dont une nouvelle : m4)

Les sondes (`zz-sonde-*`) et le script de mutants vivaient hors de l'arbre du lot ou ont été retirés avant les portes. L'arbre est revenu propre (`git status` vide), puis le worktree a été supprimé.
