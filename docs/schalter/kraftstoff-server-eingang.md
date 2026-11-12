# Interrupteur · La Kraftstoff-Anfrage porte l'heure du serveur · `read_from["kraftstoff:server_eingang"]`

> M2.s-flotte, 11.11.2026, branche `m2/s-flotte-1111`. Migration `20261111422300_s_flotte_kraftstoff_anfrage_server_zeit.sql`.
> Faute S-FLOTTE-10 = PR-off-c-02 (M2.p-off-c). **Ce document ne bascule rien.** Seul A bascule, staging d'abord.

## 1. La faute
Une Anfrage écrite depuis un téléphone dont l'horloge est fausse garde `createdAt` = l'heure du téléphone. Le module
range par ce champ (kraftstoff/logic.js:1301 semaine, :1203 mois) : mauvaise semaine, mauvais mois, « Neueste zuerst » faux.

## 2. Valeur
| `app_config.read_from ->> 'kraftstoff:server_eingang'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : la valeur écrite est identique (banc ②, essayé avec `AN`, `ein`) |
| `"an"` | **AN** : Anfrage neuve → `eingegangenAm` = heure du serveur ; si `createdAt` manque, est > now()+5 min ou < now()−7 j → `createdAt` = heure du serveur, celle du téléphone dans `createdAtGeraet`. Une Anfrage déjà là garde ce que le serveur a posé, même si le téléphone renvoie sa copie périmée (banc ④). Une saisie hors ligne honnête (≤ 7 j) garde son heure. |

Rien n'est refusé ; aucune Anfrage d'avant la bascule n'est réécrite. Écritures Mitarbeiter (part) et Dispo (REST) : même règle.

## 3. Où
Pas de déclencheur neuf : `tankbeleg_doppel_pruefen` (trg_11, BEFORE INSERT/UPDATE de state:fuelreq) appelle en tête
`kraftstoff_anfrage_server_zeit(key, value)` ; trg_11 passe avant le garde Mitarbeiter trg_15. Corps de trg_11 inchangé sinon.

## 4. Basculer et revenir (A seul)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:server_eingang":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'kraftstoff:server_eingang' where key = 'read_from';                                  -- retour AUS
```
Le retour AUS laisse les champs posés (`eingegangenAm`, `createdAtGeraet`) : ils sont inertes pour le client actuel.
Preuve : `npx vitest run src/__tests__/m2-s-flotte/s-flotte-10-anfrage-server-zeit-pglite.test.js` (5 tests).
Côté écran (montrer l'heure du téléphone si elle diffère) : FAUTE à M1.c-kraft.


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["kraftstoff:server_eingang"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'kraftstoff:server_eingang' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as fuelreq_schluessel from public.app_state where public.app_state_grundschluessel(key) = 'state:fuelreq';
```
EIN :
```sql
update public.app_config set value = value || '{"kraftstoff:server_eingang": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'kraftstoff:server_eingang' where key = 'read_from';
```
Contrôle staging : voir plus haut.

Droit retiré : aucun droit retiré ; la date d'arrivée d'une Anfrage neuve est posée par le serveur.
