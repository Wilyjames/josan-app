# Interrupteur · Tankbeleg im Auftrag des Mitarbeiters · `read_from["kraftstoff:beleg_stellvertretend"]`

> M3, 27.11.2026, branche `m3/kraftstoff-beleg`. Migration `20261127140000_kraftstoff_beleg_stellvertretend.sql`,
> inverse `supabase/rollback/20261127140000_kraftstoff_beleg_stellvertretend_inverse.sql`. **Standard AUS. Ce document ne bascule rien.**

| Valeur | Effet |
|---|---|
| absente / autre | l'app d'aujourd'hui : aucun bouton, aucune liste ; la porte `kraftstoff_beleg_stellvertretend_protokollieren` refuse (55000) ; les gardes sont inertes |
| `"an"` | Leitstand « Belege » : « Beleg für Mitarbeiter hochladen » (transaction sans Beleg) et « Beleg ersetzen » (Beleg eingereicht) ; marque « Hochgeladen durch … im Auftrag, über …, am … » au Leitstand et chez le Mitarbeiter ; liste « Stellvertretend hochgeladene Belege » pour la direction (sonder.vollzugriff) |

Règles serveur (AN) : droit `kraftstoff.bearbeiten` ou `sonder.vollzugriff` ; jamais sur SA propre transaction ; Eingang
(WhatsApp/E-Mail/Papier/Sonstiges) et Begründung ≥ 10 caractères obligatoires ; taille et SHA-256 recalculés sur `file:<id>` ;
Abweichung (date ±3 j, montant ±max(1 €, 10 %), litres ±max(1 l, 5 %)) ⇒ motif ≥ 10 caractères ; une transaction qui a un Beleg ne
se recouvre pas (« ersetzen » garde l'ancien fichier) ; protocole sans UPDATE/DELETE/TRUNCATE pour personne ; fichier cité jamais
réécrit ni effacé ; marque `stellvertretend` jamais retirée de state:fuelreq.

## Basculer (staging d'abord)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:beleg_stellvertretend":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'kraftstoff:beleg_stellvertretend' where key = 'read_from';
```
Les Belege déposés restent des Belege ordinaires, la marque reste lisible ; le protocole reste.

## Bancs
`src/modules/kraftstoff/__tests__/beleg-stellvertretend-pglite.test.js` · `src/modules/kraftstoff/__tests__/beleg-stellvertretend-dialog.test.jsx`
