# Interrupteur · Une demande Kraftstoff neuve sans motif est refusée · `read_from["kraftstoff:motiv_pflicht"]`

> M2.fautes-serveur, lot gs0-d1, 12.11.2026, branche `m2/motiv-pflicht-1112` (base prod `ed7fbec01e`).
> Décision du propriétaire (12.11.2026 14:30Z) : « Une NOUVELLE demande Kraftstoff sans motif est REFUSÉE,
> avec un message clair en allemand. Seules les demandes neuves sont touchées ; les anciennes ne bougent pas. »
> Migration `20261112431330_m2_kraftstoff_motiv_pflicht.sql` (numéro confirmé par A.mig, …9rcp).
> **Ce document ne bascule rien.** Seul A bascule : staging d'abord, puis prod.

## 1. Aujourd'hui
- La porte de l'app (`kraftstoff/repository.js#einreichen`) appelle `motivFehler` (`verbrauchSchaetzung.js`).
  Elle refuse un motif inconnu, ou « Sonstiges » sans texte, mais elle **tolère une demande hors planning sans `motiv`**.
- Le serveur ne juge pas le motif. En mode kv (la prod : `read_from.kraftstoff = kv`), la demande entre dans
  `state:fuelreq` par `app_state_eigen_schreiben` (le MA) ou par l'écriture de la clé (la Disposition).
- En mode tables, la RPC `kraftstoff_anfrage_einreichen` exige déjà un `besonderheit_grund` ; elle n'est pas touchée.

## 2. Valeur
| `app_config.read_from ->> 'kraftstoff:motiv_pflicht'` | Effet |
|---|---|
| absente / toute valeur ≠ `"ein"` (`an`, `true`, `EIN`…) | **AUS** : rien ne change (bancs ⑤ serveur, ④ porte) |
| `"ein"` | **EIN** : voir §3 |

## 3. Ce qui change sous EIN
Une demande **neuve**, hors planning (`besonderheit` vrai), sans `motiv` (absent, null, vide ou blanc) est refusée avec :

> Kraftstoff-Anfrage ohne Grund: bitte einen Grund aus der Liste wählen (Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges)

- **Serveur** (`trg_15u_kraftstoff_motiv_pflicht`, BEFORE INSERT OR UPDATE sur `state:fuelreq` et `demo:state:fuelreq`) :
  session client seulement (MA ou bureau). Une demande est neuve si son `id` n'existait pas dans la valeur d'avant. Code 22023.
- **App** (`src/modules/kraftstoff/motivPflicht.js`) : la porte `einreichen`, **après** la garde d'idempotence
  (un rejeu d'outbox, même `clientRequestId`, rend l'enregistrement existant sans être jugé) ; et l'écran, dès l'étape ①.
- Ne bougent pas :
  - les demandes déjà présentes (statut, chat, réécriture de la clé) ;
  - une demande liée à une Schicht (son motif est la Schicht) ;
  - les semis et `service_role` ;
  - le mode tables.
- Aucun droit ajouté ni retiré, aucune lecture neuve, aucune donnée réécrite.

## 4. Basculer et revenir (A seul)
Ordre : staging, sonde, prod, sonde. L'app relit la carte toutes les 5 minutes ; le serveur à chaque écriture.

**Sonde** (lecture seule) :
```sql
select (select value->>'kraftstoff:motiv_pflicht' from public.app_config where key='read_from') as schalter,
       (select count(*) from pg_trigger where tgname = 'trg_15u_kraftstoff_motiv_pflicht') as migration
```
- AVANT : `schalter` = null, `migration` = 1. Si `migration` = 0 : **NE PAS ALLUMER** (sinon l'app refuse et le serveur non : pas grave, mais incomplet).

**Allumer** :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('kraftstoff:motiv_pflicht', 'ein') where key = 'read_from'
```

**Revenir** :
```sql
update public.app_config set value = value - 'kraftstoff:motiv_pflicht' where key = 'read_from'
```

## 5. Preuves
- `src/__tests__/m2-motiv-pflicht-1112/motiv-pflicht-server-pglite.test.js` : 7/7. Sans la migration, ① ② ⑦ sont rouges.
- `src/__tests__/m2-motiv-pflicht-1112/motiv-pflicht-porte.test.js` : 5/5. Sans le correctif de l'app, ① ③ ⑤ sont rouges.
- `kraftstoff/repository.js` : aucune ligne ne bouge (les ajouts sont sur les lignes 56 et 574), car `gate-sweep.json` cite ses lignes.
