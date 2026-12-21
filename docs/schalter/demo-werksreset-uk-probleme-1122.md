# Interrupteur `demo:werksreset_uk_probleme_1122` — la sortie d'usine vide aussi les cas signalés des logements (22.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"demo:werksreset_uk_probleme_1122"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `komplettLeerenListe()` (`src/modules/demo/global.js`, sous `KOMPLETT_LEEREN`), par `readFromKarte()` de `src/data/backendFlag.js`. Interrupteur CLIENT, aucune migration (pas d'entrée ETAT-CIBLE, qui ne porte que les gardes serveur).
**Seul M6 allume, après le OUI de M3 (la sortie d'usine est un geste fort).**

## Pourquoi
`state:unterkunft_probleme` (T03, `src/modules/unterkunft/problemFall.js`) porte les cas signalés d'un logement : statut, réponse du bureau, vu par le bureau et par le MA. C'est de la SAISIE, comme sa sœur `state:fahrgemeinschaft_probleme`, qui est dans `KOMPLETT_LEEREN`. La clé y était entrée le 12.11 (r7xm), le revert du train 37 (7d49d3b0ba) l'a retirée et personne ne l'a remise : après `werksReset`, une maison neuve montrait encore les cas d'avant.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| `werksReset` laisse `state:unterkunft_probleme` intacte ; `KOMPLETT_LEEREN` et le compte `bereiche` du journal sont ceux d'hier. | L'étape 2 vide la clé (même geste `ersetzenMitLoeschGeste`, forme vide `{}`), à côté de sa sœur ; le journal compte une zone de plus. | `src/__tests__/m8-nuit-1122/werksreset-uk-probleme-schalter.test.js` (7 essais : 3 × AUS, photo AUS, 3 × AN) |

## Réserve
- La liste exportée `KOMPLETT_LEEREN` ne change pas (ses lecteurs et ses bancs restent ceux d'hier) ; seuls l'étape 2 et le compte du journal lisent `komplettLeerenListe()`.
- Ordre et sauvegarde inchangés : la photo (`sammleBackup`, la clé est dans `ZUSATZ_BACKUP_KEYS` de `src/lib/backup.js`) est prise avant toute destruction ; l'acte reste réversible par la restauration du Werksreset.
- Ne juge que le magasin KV. Le second étage (tables) suit son propre chemin, non touché ici.

## Basculer
```sql
update public.app_config set value = value || '{"demo:werksreset_uk_probleme_1122": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
