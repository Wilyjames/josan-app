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

## Sonde : protocole sans effet (M9, 29.11.2026)
Le geste « Beleg für Mitarbeiter hochladen » écrit d'abord une ligne du protocole (serveur), puis le Beleg dans `state:fuelreq` (client). Si la seconde écriture échoue, il reste une ligne de protocole **sans effet**.
- **Causes prévisibles** (garde torWache « kraftstoff », transaction absente, Beleg absent ou déjà eingereicht, Begründung trop courte) : jugées **avant** tout appel par le geste (c2, `belegStellvertretend.js` : `begruendungZuKurz`, `schreibVorpruefen`).
- **Reste** (mois clos `monatsTor`, doublon `doppelTor`, collision entre deux appareils, échec de l'écriture, réseau) : non couvert. Décision de la coordination (wbfs, 29.11) : **ni table de compensation ni migration**. Premier relevé en prod le 29.11 à 18:44Z : 3 lignes, toutes avec effet, 0 sans effet. En staging : 0 ligne.
- **Outil** : `docs/kraftstoff/sonde-protokoll-ohne-wirkung.sql`, en lecture seule (`begin transaction read only` … `rollback`). Il ne sort que des nombres et des jours de Berlin, sans id ni nom. Une ligne a un effet quand son id figure dans `state:fuelreq` (marque `stellvertretend.protokollId`, ou archive `ersetzteDateien[].protokollId`). Une ligne « hochladen » suivie d'un « ersetzen » appliqué est comptée à part (« später überholt »). **À relancer** dès qu'un cas est signalé. Si des lignes « OHNE WIRKUNG » apparaissent, la compensation revient à la décision de la coordination.
