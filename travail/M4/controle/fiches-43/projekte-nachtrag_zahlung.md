# Interrupteur `projekte:nachtrag_zahlung` — Zahlungseingang + Nachweis d'un Nachtrag (PN-07, PN-08)

Fiche écrite par M6 (16.11, 09:2xZ) sur le gel 4672bbf22b, pour la V1 du 43 (M4 d4ay). À reporter dans docs/schalter/ au 44 (le gel ne bouge pas).
**Position par défaut : AUS.** Écran (pas de paie). Valeur d'allumage lue dans le code : `"an"` (`nachtrag.js:350` NACHTRAG_ZAHLUNG_SCHALTER).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Carte du Nachtrag (Projekte) | ni bloc Zahlungseingang, ni bloc Nachweis (`nachtrag.js:347`) | bloc « Zahlungseingang » d'un Nachtrag abgerechnet (`NachtragZahlung.jsx`) ; Nachweis attaché : pièces, Einsätze, Leistungsnachweise (`NachtragNachweis.jsx`) |
| Porte d'écriture | refuse, aucune écriture (`repository.js:865`, `:897`) | écrit le paiement (s'ajoute à `zahlungen`, trace Verlauf `nachtrag_zahlung_erfasst`, `repository.js:884`) |
| PDF / export | celui d'avant (`nachtrag.js:373`) | le document nomme le Nachweis (`export.js:173`) |
Facultatif : facturer n'est pas être payé ; rien ne bloque sans encaissement. 0 migration.

## Bascule et retour arrière
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"projekte:nachtrag_zahlung":"an"}'::jsonb where key = 'read_from';
-- AUS (retour) : la clé tombe ; carte, porte et PDF redeviennent ceux d'avant
update public.app_config set value = value - 'projekte:nachtrag_zahlung' where key = 'read_from';
```
Retour : les paiements déjà saisis sous AN restent en base (lignes `zahlungen` + Verlauf) mais ne sont plus montrés ni modifiables ; aucune donnée effacée. Absent ou autre valeur que `"an"` : AUS.

## Bancs
`src/modules/projekte/__tests__/pn07-zahlungseingang.test.js`, `pn08-nachweis-am-nachtrag.test.js`.
