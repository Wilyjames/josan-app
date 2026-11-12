# Schalter `read_from["unterkunft:monat_garde"]` — geschlossener Monat auch am Server zu (Wohnen)

M2.s-chantier, 11.11.2026. Fehler S-CHANTIER-08 (uk-08).
Migration `20261111421600_s_chantier_unterkunft_monat_garde_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/unterkunft-monat-garde-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"unterkunft:monat_garde"`. Server : Trigger `trg_17_unterkunft_monat_garde` auf `app_state`.

| Wert | Schreiben von `state:unterkunft_zahlungen` / `state:unterkunft_entscheidungen` |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : der Server prüft den Monat nicht (nur die App). |
| `"an"` | 42501, wenn ein Eintrag eines geschlossenen Monats hinzukommt, verschwindet oder in Geld/Datum geändert wird. |

Geprüfte Felder — Zahlungen : `monat`, `betragSoll`, `betragIst` (Monat = `monat`). Entscheidungen : `von`, `bis`, `wahl`, `betrag`, `kostenEuro`, `naechte`, `mitarbeiterId`, `zurueckgenommen` (Monat = Monat von `von`).
Erlaubt bleibt : der Status « In Klärung » (die App setzt ihn ohne Riegel), alles in offenen Monaten, Server-Wege (`service_role`).
Kein Betrag und keine Berechnung ändert sich. Geschlossen heisst : `lohnmonat_geschlossen` (wie der Lohnabzug).

## Vor dem Umlegen (nur lesend)

```sql
select key, value::jsonb -> '2026-10' ->> 'status' from public.app_state where key = 'state:monatsabschluss';
```

## Umlegen

```sql
update public.app_config set value = value || '{"unterkunft:monat_garde": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : eine Zahlung eines geschlossenen Monats « In Klärung » setzen geht ; erfassen/korrigieren wird schon von der App verweigert.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'unterkunft:monat_garde' where key = 'read_from';
```


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Droit retiré : les 6 écrivains du Wohnen perdent le changement d'argent et de dates d'un mois clos HORS des chemins de l'app (l'app le refuse déjà) ; « In Klärung » reste permis.

Contrôle staging : fermer un mois de test, EIN, réécrire par REST un montant de ce mois (profil lnb) → 42501 ; « In Klärung » → passe ; RETOUR.
