# Interrupteur · Montants Kraftstoff masqués à l'Einsatzleitung · `read_from["kraftstoff:geld_einsatzleitung_maske"]`

> M2.s-flotte, 11.11.2026, branche `m2/s-flotte-1111`. Migration `20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske.sql`.
> Faute S-FLOTTE-03 = décision P023-D1 (M1, adoptée). **Ce document ne bascule rien.** Seul A bascule, staging d'abord.

## 1. La faute (côté serveur)
L'Einsatzleitung porte `kraftstoff.daten_lesen`, le « ganz_mit » de `state:fuelreq`. Sa part (`app_state_eigen_lesen`)
est la valeur entière moins les seuls `bewegungen/lohnabzuege/rueckzahlungen/konten` des autres : elle reçoit
`betragVorschlag`, `betragFreigegeben`, les `betrag` des transactions, `belegBetrag`, `ocrBetrag`… de tout le monde.
Le Postfach masque déjà ces euros (postfachGeld.js) ; le Wochenplan (App.jsx:11094) et Fuhrpark › Fahrten je Fahrzeug
(FuhrparkBereich.jsx:1970) les affichent. Masquer l'écran ne suffit pas : le serveur doit cesser de les envoyer.

## 2. Valeur
| `app_config.read_from ->> 'kraftstoff:geld_einsatzleitung_maske'` | Effet |
|---|---|
| absente (posé par la migration : rien) / toute valeur ≠ `"an"` | **AUS** : `app_state_eigen_spec_von` rend exactement ce qu'elle rendait, pour toutes les clés et les 16 rôles (banc ②, essayé avec `AN`, `ein`, `true`) |
| `"an"` | **AN** : pour le seul profil actif `einsatzleiter` (hors session Mitarbeiter), 33 champs de montant de `state:fuelreq` sont retirés de sa part, les `konten` vidés, `verbrauchRegeln.preisEurL` retiré. Tout le reste reste (km, statut, ids, noms, Belege, fichiers, OCR sans montant). |

## 3. Ce qui change quand AN (et seulement pour l'Einsatzleitung)
- Le Wochenplan et le Fuhrpark n'ont plus de montant à afficher : `euro(undefined)` → le client doit afficher « — » ou « ••• »
  (fenêtres : App.jsx → A.u-app2 ; Fuhrpark → M1.c-flotte). **Basculer AN après** que ces écrans lisent le masque de la même façon que le Postfach.
- Elle réécrit sa part sans rien perdre : les montants cachés reviennent de la valeur du serveur (banc ④).
- Elle ne peut plus poser de montant (une Anfrage neuve écrite par elle arrive sans `betragVorschlag`) : c'est la réduction voulue, AUS par défaut.
- Coût mesuré (pglite) de sa lecture de part : 38 → 130 ms à 370 Ko ; 166 → 468 ms à 1,5 Mo. Les autres rôles : inchangés.
- Aucun droit ajouté ni retiré ; aucune donnée touchée.

## 4. Basculer et revenir (A seul)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:geld_einsatzleitung_maske":"an"}' where key = 'read_from';    -- AN
update public.app_config set value = value - 'kraftstoff:geld_einsatzleitung_maske' where key = 'read_from';                                     -- retour AUS
```
Preuve : `npx vitest run src/__tests__/m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js` (5 tests).

## 5. Hors de cette fiche
`state:fuelwk` (chiffres Kraftstoff par semaine) est lu entier par l'Einsatzleitung (lesematrix `kraftstoff.select|kosten.select|schreiben.kraftstoff`).
Il n'est pas cité par P023-D1 ; noté au RAPPORT (S-FLOTTE-07), non touché.


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["kraftstoff:geld_einsatzleitung_maske"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'kraftstoff:geld_einsatzleitung_maske' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as einsatzleitung_aktiv from public.profiles
 where aktiv is not false and (drole = 'einsatzleiter' or 'einsatzleiter' = any (coalesce(droles, '{}')));
```
EIN :
```sql
update public.app_config set value = value || '{"kraftstoff:geld_einsatzleitung_maske": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'kraftstoff:geld_einsatzleitung_maske' where key = 'read_from';
```
Contrôle staging : voir plus haut (Preuve) ; en staging, un compte Einsatzleitung ouvre Kraftstoff → plus de montants ; un compte Lohn → inchangé.

Droit retiré : l'Einsatzleitung perd la vue des montants de `state:fuelreq` (33 champs, `konten`) ; le nombre de comptes touchés = la requête ci-dessus.
