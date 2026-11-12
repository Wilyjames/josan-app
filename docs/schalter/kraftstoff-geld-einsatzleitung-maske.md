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
  → 12.11.2026 : le Wochenplan lit le masque par `kasten_kraftstoff_betrag` (P043-1) ; d'où la PAIRE du §4.
- Elle réécrit sa part sans rien perdre : les montants cachés reviennent de la valeur du serveur (banc ④).
- Elle ne peut plus poser de montant (une Anfrage neuve écrite par elle arrive sans `betragVorschlag`) : c'est la réduction voulue, AUS par défaut.
- Coût mesuré (pglite) de sa lecture de part : 38 → 130 ms à 370 Ko ; 166 → 468 ms à 1,5 Mo. Les autres rôles : inchangés.
- Aucun droit ajouté ni retiré ; aucune donnée touchée.

## 4. Basculer et revenir (A seul) — EN PAIRE avec `kasten_kraftstoff_betrag`

> 12.11.2026 · M2.chef-serveur-2, décision M2 (b) 13:45Z.
> Cette clé ne s'allume JAMAIS seule. Elle s'allume dans le même geste que `read_from["kasten_kraftstoff_betrag"] = "ein"` (fiche `kasten-kraftstoff-betrag.md`, P043-1).
> Seule, elle fait afficher de FAUSSES sommes à l'Einsatzleitung dans le cadre « ⛽ Kraftstoff & Tankbelege » du Wochenplan (App.jsx l.11089-11111). Le serveur lui retire les montants, et le cadre additionne alors des valeurs absentes.
> Extinction : dans l'ordre INVERSE. D'abord `kraftstoff:geld_einsatzleitung_maske`, ensuite `kasten_kraftstoff_betrag`.

Ordre : staging, sonde, prod, sonde. Format de la porte : `node scripts/v10/balayage/sql-mondes.mjs <staging|production> "<sql>"`.

**Sonde AVANT** (lecture seule) :
```sql
select (select value->>'kasten_kraftstoff_betrag' from public.app_config where key='read_from') as kasten,
       (select value->>'kraftstoff:geld_einsatzleitung_maske' from public.app_config where key='read_from') as maske,
       (select count(*) from pg_proc where proname='kraftstoff_geld_einsatzleitung_maske_an') as e
```
- Attendu : `kasten` = null, `maske` = null, `e` = 1.
- Si `e` = 0, la migration 422100 n'est pas posée : NE PAS ALLUMER.

**Allumer**, en UN geste (une seule instruction, les deux clés ensemble) :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('kasten_kraftstoff_betrag','ein','kraftstoff:geld_einsatzleitung_maske','an') where key = 'read_from'
```

**Sonde APRÈS** : la même requête.
- Attendu : `kasten` = `ein`, `maske` = `an`, `e` = 1.
- Le client relit `read_from` au plus toutes les 5 min. Jusqu'à cette relecture, le cadre peut afficher des sommes partielles.

**Retour**, ordre inverse, deux instructions :
```sql
update public.app_config set value = value - 'kraftstoff:geld_einsatzleitung_maske' where key = 'read_from';   -- 1) le serveur renvoie les montants
update public.app_config set value = value - 'kasten_kraftstoff_betrag' where key = 'read_from';               -- 2) le cadre les affiche de nouveau
```
- Sonde : `kasten` = null, `maske` = null.
- Si on inversait l'ordre, le cadre afficherait de fausses sommes entre les deux instructions, comme à l'allumage d'une clé seule.

**Ce que voient les autres profils** :
- `kasten_kraftstoff_betrag` = "ein" masque aussi le cadre aux autres profils sans la vue des montants (Verwaltung, …). C'est la règle du Postfach, voulue par P043-1.
- Le masque serveur ne touche que l'Einsatzleitung.

**Preuves** :
- serveur : `src/__tests__/m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js` ;
- cadre : `src/__tests__/u-app2-1111/p043-1-kasten-kraftstoff-betrag-schalter.test.js` et `p023-d1-einsatzleitung-kraftstoff-geld.test.js` ;
- paire : `src/__tests__/m2-kf-wochenplan-1112/` (voir le RAPPORT de la branche).

**En réserve (ne partent PAS, décision M2 (b))** : les patches App.jsx FuelSec et KraftstoffView de `m2/kf-wochenplan-maske-1112`.
- L'Einsatzleitung n'a pas la vue « fuel » : elle n'atteint ni FuelSec, ni KraftstoffView, ni le Leitstand.
- Ces patches retireraient les € de l'« Auswertung » à qm et teamleiter, qui voient les mêmes montants en clair dans le Leitstand.
- **Masquer qm et teamleiter est une décision métier NON prise.**

## 5. Hors de cette fiche
`state:fuelwk` (chiffres Kraftstoff par semaine) est lu entier par l'Einsatzleitung (lesematrix `kraftstoff.select|kosten.select|schreiben.kraftstoff`).
Il n'est pas cité par P023-D1 ; noté au RAPPORT (S-FLOTTE-07), non touché.
