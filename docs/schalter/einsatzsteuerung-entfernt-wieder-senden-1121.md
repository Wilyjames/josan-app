# Interrupteur `einsatzsteuerung:entfernt_wieder_senden_1121` — retiré puis remis : « Plan senden » le compte de nouveau (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"einsatzsteuerung:entfernt_wieder_senden_1121"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `entferntWiederAn()` (`src/modules/einsatzsteuerung/entferntWieder.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume, après le OUI de M3 (la confirmation commande la paie).**

## Pourquoi
CONF2-3 (nuit du 21.11.2026) : un homme qui a confirmé est retiré de sa case — il reçoit la cloche critique « Aus Schicht entfernt — du bist für diesen Einsatz NICHT mehr eingeplant ». Remis ensuite à la main dans la même case, sa confirmation revit (même empreinte) et sa copie envoyée est identique à ce qu'il voit : « Plan senden » ne le comptait pas. Son dernier mot reçu disait « NICHT mehr eingeplant », le plan de la Disposition dit « bestätigt ». Mesure de novembre : 1 cas sur 33 retraits.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| Aucune cloche lue ; compteur et envoi d'hier. | Le bouton « Plan senden » et l'envoi lisent les cloches `schicht_entfernt` (lecture bornée à 4 s ; illisible = compteur d'hier). Une cloche encore ouverte, posée APRÈS le dernier envoi de l'homme, pour une case où il est de nouveau planifié, le rend « veraltet » : il repasse dans le compteur, l'envoi le reprend. L'envoi réussi retire cette cloche (tâche de fond), et seulement celle des cases où il est de nouveau. | `src/__tests__/m8-nuit-1121/conf2-3-entfernt-und-wieder-eingeplant.rouge.test.js` (12 essais, témoin des cartes compris) |

## Réserve
- Aucune écriture de `state:conf2`, aucun changement de clé : la case reste « bestätigt » chez la Disposition jusqu'à une nouvelle réponse ; c'est l'envoi qui remet l'homme au courant (remède (a) de M6).
- Seul le régime de la copie (`gesendet` par case) est jugé ; une semaine envoyée avant la copie garde la règle d'hier.
- Une cloche déjà retirée (lue, « Rückgängig ») ne compte plus : rien à corriger alors.

## Basculer
```sql
update public.app_config set value = value || '{"einsatzsteuerung:entfernt_wieder_senden_1121": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : un homme confirmé, plan envoyé ; le retirer de sa case, puis l'y remettre à la main : « Plan senden » le compte (1) ; après l'envoi, sa cloche « Aus Schicht entfernt » a disparu.
Retour en arrière : supprimer l'entrée.
