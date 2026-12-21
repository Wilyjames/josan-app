# Interrupteur `lohn:zb_ma_id_1118` — les Zeitbefunde portent le ma_id, la vue Sakra filtre par ma_id (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:zb_ma_id_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par l'APP (`zbMaIdAn()`, `src/modules/zeitbefund/zbMaId.js`) et par le SERVEUR (`public.lohn_zb_ma_id_an()`, migration `20261118150300_lohn_sakra_zb_ma_id.sql`).
N'agit au serveur que sous `lohn:sakra_zeitbefunde_server_1118` = `"an"` (la vue Sakra de 150000). **Seul M6 allume.**

## Pourquoi
Ticket ma_id (M6, 18.11.2026) : 823/825 entrées de `state:zeitbefunde` n'ont pas de `person.maId` ; la vue Sakra (150000/150100/150200) identifie la personne par le NOM seul. Deux fiches au même nom voient chacune les entrées de l'autre ; une fiche sans nom ne voit rien (réserve R-z3).

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| L'app écrit l'entrée avec le maId qu'on lui donne (souvent null) ; la vue Sakra (150200) juge par le nom. | **App** : à l'écriture (`zusatzSchreiben`), une entrée SANS maId reçoit celui de la personne EFFECTIVE de sa cellule (abgerechnet avant gemeldet), si le nom de la cellule est celui de l'entrée ; sinon rien (le doute n'invente pas de lien) ; un maId posé n'est jamais remplacé ; jamais par SQL. **Serveur** (`lohn_sakra_zb_sicht_id`) : une entrée qui porte un maId est « sienne » si et seulement si c'est SON ma_id ; sans maId, la règle du nom de 150200 — sauf si son nom est porté par 2 fiches et plus (`app:stammdaten`, table `mitarbeiter`) ou vide : on CACHE ; l'équipe (forme réduite) par le maId effectif de la cellule, sinon par le nom non ambigu ; une fiche sans nom mais avec ma_id voit ses entrées porteuses de son ma_id (R-z3 fermé sous cette clé). | `src/modules/zeitbefund/__tests__/zb-ma-id-1118`, `src/__tests__/lohn-1118/sakra-zb-ma-id-pglite` |

## Réserves
- Les entrées ANCIENNES restent sans maId tant que l'app ne les réécrit pas (aucune reprise par SQL, par règle) : pour elles, la règle du nom s'applique — sauf ambiguïté, où elles sont cachées au MA.
- Une entrée dont le nom ne correspond plus à la cellule (renommage) ne reçoit pas de maId.

## Basculer (après `lohn:sakra_zeitbefunde_server_1118`)
```sql
update public.app_config set value = value || '{"lohn:zb_ma_id_1118": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée (la greffe rend alors l'appel de 150200, à l'octet).

## Sur la prod 90063f1ab4 — compatibilité avec 150400 (19.11.2026)
`lohn:zb_fremd_schreiben_1118` est AN en prod : le serveur refuse (42501) qu'une session MA change `person.maId` sur l'entrée d'un COLLÈGUE.
Sous `lohn:zb_ma_id_1118` AN, `zbMaIdFuellen` ne pose donc RIEN sur l'entrée existante d'un autre écrite par une session MA (le Sakra). L'identité se décide par `zbFremd`, comme au serveur : nom replié, sinon la part `|p:` de la clé. Sans cela, la Meldung du Sakra tomberait.
Sa propre entrée, le bureau et une entrée nouvelle : remplies comme avant. Banc : `zb-ma-id-1118.test.js` (rouge sans le correctif).
Côté serveur, la greffe de 150300 dans `app_state_ma_zeitbefunde_sicht` ne croise pas 150400 : 150400 ne touche pas cette fonction (0 occurrence). Le md5 de 150300 est inchangé : `0a3ea6632b86`.
