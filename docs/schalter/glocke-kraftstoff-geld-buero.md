# Interrupteur · Cloches Kraftstoff des autres retirées au bureau sans la vue des montants · `read_from["glocke:kraftstoff_geld_buero"]`

> M2.fautes-serveur, lot « cloche », 12.11.2026, branche `m2/glocke-geld-1112` (base prod `ed7fbec01e`).
> Migration `20261112431240_m2_glocke_kraftstoff_geld_buero.sql` (numéro à confirmer par A.mig).
> **Ce document ne bascule rien.** Seul A bascule : staging d'abord, puis prod.

## 1. La faute (serveur, aujourd'hui)
`public.glocke_meldungen(p_typen)` (dernière définition : `20261111423100`, l.23/41/47/64-66) est SECURITY DEFINER.
Sa porte est `app_state_lesbar('state:notifv2')` et `v_alle := glocke_buero()`. Tout profil de bureau reçoit donc
**toutes** les lignes de `public.notifications`, quel que soit leur destinataire.

Cela vaut aussi pour les cloches Kraftstoff, qui portent des montants **enregistrés** dans leur titre ou leur texte :
- `kraftstoff/repository.js:390-393` : « Kraftstoff-Freigabe: <betrag> » ;
- `:812-817` : Tankbeleg-Differenz ;
- `:1354-1355`, `:1498-1503` ;
- `verbrauchSchaetzung.js:495-497` : « … ausgezahlt ».

Ces cloches sont adressées à `dispo:kraftstoff`, `dispo:lohn` ou `ma:*`.
L'Einsatzleitung, la Verwaltung, l'Unterkunft, la Fahrgemeinschaft, le Projektmanagement et la Materialwirtschaft les lisent.
Pourtant, ni la RLS de `notifications` (chacun ses lignes), ni celle des tables Kraftstoff (`kraftstoff.select`) ne leur ouvrent ces montants.
La faute est indépendante du masque `kraftstoff:geld_einsatzleitung_maske` (422100), qui ne touche que `state:fuelreq`.

## 2. Valeur
| `app_config.read_from ->> 'glocke:kraftstoff_geld_buero'` | Effet |
|---|---|
| absente / toute valeur ≠ `"ein"` (`an`, `true`, `EIN`…) | **AUS** : `glocke_meldungen` rend exactement ce qu'elle rendait (banc ⑤, les 16 comptes) |
| `"ein"` | **EIN** : voir §3 |

## 3. Ce qui change sous EIN
Le changement concerne une session de **bureau** qui n'a **ni** `authorize('kraftstoff.select')`, **ni** un profil actif (`app_state_drole()`) parmi
`master, chefin, statistiker, lohn, kraftstoff, fuhrpark`. Cette liste est le miroir de `postfachBetraegeSichtbar`, dans `src/modules/dateien/postfachGeld.js` ; le banc ⑥ vérifie que les deux concordent.

Pour une telle session, les cloches Kraftstoff ne sont plus rendues :
- cloches visées : `typ` `kraftstoff_*` ou `tankbeleg_*` (dont `kraftstoff_ueber_schaetzung`), ou `quelle_id` `ks-*` ;
- exception : celles dont elle est la destinataire (`empfaenger_id`).

Toutes les autres familles de cloches restent identiques.

| profils touchés (ed7fbec01e) | profils qui ne bougent pas |
|---|---|
| einsatzleiter, verwaltung, unterkunft, fahrgemeinschaft, projektmanager, material | master, chefin, teamleiter, qm, lnb, statistiker, lohn, kraftstoff, fuhrpark, Mitarbeiter |

- qm et teamleiter portent `kraftstoff.select` et voient ces montants en clair dans le Leitstand. **Les masquer est une décision métier NON prise.** Ils ne bougent pas.
- Le Mitarbeiter ne bouge pas : G39 (20261109110400) lui rend déjà ses seules cloches.
- Côté client, rien ne change. Le Postfach général et `meldungenVomTyp` reçoivent moins de lignes. Pour un émetteur qui balaie (`raeumeAuf`), moins de lignes vues veut dire moins de retraits, jamais un retrait de trop.
- Aucun droit ajouté ni retiré. Aucune table, aucune politique, aucune donnée touchée.

## 4. Basculer et revenir (A seul)
Ordre : staging, sonde, prod, sonde.

**Sonde** (lecture seule) :
```sql
select (select value->>'glocke:kraftstoff_geld_buero' from public.app_config where key='read_from') as schalter,
       (select count(*) from pg_proc where proname = 'glocke_meldungen' and prosrc like '%v_ks_ohne%') as migration
```
- AVANT : `schalter` = null, `migration` = 1. Si `migration` = 0, la migration n'est pas posée : **NE PAS ALLUMER**.

**Allumer** :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('glocke:kraftstoff_geld_buero', 'ein') where key = 'read_from'
```
- APRÈS : `schalter` = `ein`. L'effet est immédiat : le serveur lit l'interrupteur à chaque appel.

**Revenir** :
```sql
update public.app_config set value = value - 'glocke:kraftstoff_geld_buero' where key = 'read_from'
```

## 5. Hors de cette fiche
- La copie KV `state:notifv2` est lue **en entier** par tout compte que `app_state_lesbar` laisse passer, y compris le Mitarbeiter tant que la porte C15 E16 est AUS.
- Ce chemin se ferme par `read_from["notifications:kv"] = "aus"` (T22 étape 1), **puis** par E16 EIN (`app_state_c15_schalter`, tuer `e16`), dans l'ordre de l'en-tête de `20261031160100`. Ce sont des gestes d'A, sans code.
- Les autres familles de cloches avec montants (Lohn, Unterkunft…) ne sont pas traitées ici.

## 6. Preuves
- `src/__tests__/m2-glocke-geld-1112/glocke-kraftstoff-geld-buero-pglite.test.js` : 7/7. Sans la migration, ① et ③ sont rouges.
  - ⓪ la faute ;
  - ① et ③ les profils touchés ;
  - ② la propre cloche de l'Einsatzleitung reste ;
  - ④ les témoins, à la ligne près ;
  - ⑤ AUS, pour 4 valeurs ;
  - ⑥ la liste serveur est égale à la liste client.
- Bancs voisins ajustés, réécriture DÉCLARÉE, aucune assertion touchée :
  - `w4/w4-reihenfolge-31-32` : la migration entre dans `NACH_32`, comme 110700 et 423100 ;
  - `m2-s-komm/lot2-glocke` : le monde VOR retire aussi les migrations plus récentes qui redéfinissent `glocke_meldungen`. Sans cela, VOR portait déjà le corps 423100 et la mesure ne comparait plus rien (6,9 contre 6,6 ms, puis 16 contre 6 ms une fois corrigé).
