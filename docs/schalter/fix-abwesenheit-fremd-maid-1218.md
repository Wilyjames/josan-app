# `fix:abwesenheit_fremd_maid_1218` — Interrupteur `fix:abwesenheit_fremd_maid_1218` — l'Änderung d'un Urlaub accordé se garde par la fiche (18.12.2026, ROUGES 1218)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"fix:abwesenheit_fremd_maid_1218"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu côté CLIENT par `aenderungMaIdAn()` (`src/modules/abwesenheit/aenderungMaId.js`, `schalterAn(...) === true`, repli false) et côté SERVEUR par la greffe de `app_state_ma_eintrag_eigen` (migration `20261218470000_abwesenheit_fremd_maid.sql`, inverse dans `supabase/rollback/`).

**Profil** : Mitarbeiter — nur die eigene Abwesenheit (Urlaub genehmigt → „Änderung beantragen“, Ansicht „Meine Anträge“ und „Gesendet“). Kein neues Recht, nur eine engere Prüfung.

## Pourquoi
`abwesenheitAenderungTor.aenderungBeantragen` (`src/modules/abwesenheit/repository.js`) gardait « fremd » par NOM ; la règle serveur de `state:antraege` (`{"form":"liste","eigen":"name:name"}`) aussi. Deux fiches au même nom : l'une pouvait demander l'annulation ou la réduction de l'Urlaub accordé de l'autre. Le retrait (w12c, `abwesenheit:zurueckziehen_maid_1122`) gardait déjà par la fiche.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Garde par nom seulement (client et serveur). | En plus du nom : une ligne qui porte un `maId` n'est à soi que pour la session de CETTE fiche (client : `maId` passé à la porte, sinon la seule fiche du nom ; nom partagé sans `maId` → refus. Serveur : `maId` de `app_state_ma_akte`). Ligne sans `maId` : comme aujourd'hui. Les deux ne font que REFUSER : rien n'est ouvert que le nom refusait. | `src/modules/abwesenheit/__tests__/fremd-maid-1218.test.js` (client) ; `src/modules/abwesenheit/__tests__/fremd-maid-1218-pglite.test.js` (serveur, AUS = verdicts d'avant, inverse à l'octet) |

De la ligne, seuls `name` et `maId` sont lus (la clé d'appartenance) : ni motif, ni Vorschuss, ni montant. Aucune paie.

## Câblage
- `repository.js` : 3 lignes REMPLACÉES (import, signature `maId = null`, garde « fremd »), aucune insérée.
- `MaUrlaubAenderung.jsx` : prop `maId` passée à la porte ; `GesendetBlatt.jsx` et `MaAntragZurueckziehen.jsx` la lui passent (lignes REMPLACÉES ; ils la reçoivent déjà depuis w12d).

## Basculer (après la pose de 20261218470000)
```sql
update public.app_config set value = value || '{"fix:abwesenheit_fremd_maid_1218": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'fix:abwesenheit_fremd_maid_1218'` ; complet : l'inverse de 20261218470000.
