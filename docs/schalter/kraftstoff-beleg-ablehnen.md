# Interrupteur · Tankbeleg ablehnen · `read_from["kraftstoff:beleg_ablehnen"]`

> M3, 28.11.2026, branche `m3/kraftstoff-ablehnen`. Migration `20261128180000_kraftstoff_beleg_ablehnen.sql`,
> inverse `supabase/rollback/20261128180000_kraftstoff_beleg_ablehnen_inverse.sql`. **Standard AUS. Ce document ne bascule rien.**

| Valeur | Effet |
|---|---|
| absente / autre | l'app d'aujourd'hui : aucun bouton ; la porte `kraftstoff_beleg_ablehnen_protokollieren` refuse (55000) ; les gardes sont inertes |
| `"an"` | Leitstand « Belege », Prüfung d'un Beleg eingereicht : « ✗ Beleg ablehnen » (Grund + Kommentar ≥ 10). Le Beleg redevient « fehlt » (jamais supprimé : pièces, montant et trace dans `ablehnungen[]`), l'Anfrage revient à « angenommen », le Mitarbeiter voit « abgelehnt: <Grund> » et reçoit une cloche (+ push) « Dein Tankbeleg wurde abgelehnt: <Grund>. Bitte neuen Beleg hochladen. » |

Règles serveur (AN) : droit `kraftstoff.bearbeiten` ou `sonder.vollzugriff` (Kraftstoff-Manager, Geschäftsführung, Administrator ;
l'Einsatzleitung, qui écrit par sa part aux montants masqués, n'est pas admise) ; jamais sur SA propre transaction ; Grund ∈ {unleserlich, falsche Transaktion, Betrag oder Datum passt nicht, doppelt, Sonstiges} ; Kommentar ≥ 10
caractères ; seulement un Beleg « eingereicht » ; une fois par dépôt ; protocole sans UPDATE/DELETE/TRUNCATE ; entrée `ablehnungen[]`
jamais retirée ni changée, et citant sa ligne de protocole ; pièce d'un Beleg refusé jamais réécrite ni effacée.

Argent : la différence portée au compte au dépôt (`tankbeleg_differenz`, `verbuchtDifferenz` < 0) est reprise par une
contre-écriture `korrektur` (refId = Beleg) ; le nouveau dépôt calcule sa propre différence sur SON montant. Si cette différence a
pu entrer dans un Lohnabzug (vorgeschlagen/bestätigt) ou une Aufrechnung posés depuis le dépôt, le refus est refusé (55006) :
la reprise d'une écriture de paie n'est pas codée (question ouverte chez la propriétaire).

## Basculer (staging d'abord)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:beleg_ablehnen":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'kraftstoff:beleg_ablehnen' where key = 'read_from';
```
Les Belege refusés restent des cases « fehlt » avec leur trace lisible ; le protocole reste.

## Bancs
`src/modules/kraftstoff/__tests__/beleg-ablehnen-pglite.test.js` · `src/modules/kraftstoff/__tests__/beleg-ablehnen.test.jsx`
