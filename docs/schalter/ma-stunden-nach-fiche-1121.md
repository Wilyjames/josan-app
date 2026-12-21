# Interrupteur `ma:stunden_nach_fiche_1121` — l'écran « Stunden » du Mitarbeiter juge par la FICHE, pas par le nom (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"ma:stunden_nach_fiche_1121"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `stundenNachFicheAn()` (`src/modules/maDesign2/stunden/stundenNachFiche.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume, après le OUI de M3 (heures et Urlaubskonto).**

## Pourquoi
n°38 (nuit du 21.11.2026) : l'écran Stunden (maDesign2, monté par MQ2.stunden) prenait les Schichten par le nom et la fiche (Urlaubskonto) par `maByName`. Deux fiches au même nom : chacune voyait les heures des deux et le compte de congés de la première. Mesure F3 (saqc) : LATENT — un nom porté par deux fiches, aucune planifiée, aucune Ist.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| Schichten et fiche par le nom. | L'identifiant vient de l'acteur de la session (posé à la connexion par App.jsx avec `account.mitarbeiter_id`), seulement pour un compte Mitarbeiter dont le nom est celui de l'écran. Une Schicht qui porte un maId compte si c'est le sien ; une Schicht sans maId (cellule ancienne) se juge au nom ; la fiche (Urlaubskonto) est celle de l'identifiant. Vue empruntée, autre nom, identifiant introuvable : par le nom, comme hier. | `src/__tests__/m8-nuit-1121/stunden-nach-fiche-38.test.js` (témoin des cartes compris) |

## Réserve
- Lecture seule, aucun écran d'écriture changé. App.jsx non touché ; l'ancien écran `MaStunden` (App.jsx, plus monté) non changé.

## Basculer
```sql
update public.app_config set value = value || '{"ma:stunden_nach_fiche_1121": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
