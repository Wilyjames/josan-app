# Interrupteur `einsatzsteuerung:avis_eine_pro_woche_1204` — une seule cloche « bitte bestätigen » par homme et par semaine (04.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"einsatzsteuerung:avis_eine_pro_woche_1204"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `avisEineProWocheAn()` (`src/modules/einsatzsteuerung/avisEinePlanWoche.js`). Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Audit M10-B1 (04.12.2026) : la cloche groupée d'un homme prend l'id de sa PREMIÈRE Schicht de la semaine. Après une mise à jour de « Plan senden » qui change cette première Schicht (un lundi ajouté, un mardi retiré), une seconde cloche « bitte bestätigen » part et l'ancienne reste ouverte. Si une de ses Schichten n'est plus à lui, l'ancienne ne se solde jamais (« Diese Schicht steht nicht mehr im Plan »).
Décision (propriétaire, déléguée à M10, 04.12) : une mise à jour REMPLACE la cloche de la même semaine.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Rien n'est lu, rien n'est retiré : l'app d'hier. | Après un envoi réussi, pour chaque homme servi, ses AUTRES cloches `schicht_zuweisung` de la même semaine sont retirées (tâche de fond, lecture bornée à 4 s ; illisible = rien retiré). La cloche qui vient de partir reste. Ni un autre homme, ni une autre semaine, ni `schicht_aenderung` ne sont touchés. | `src/modules/einsatzsteuerung/__tests__/b1-avis-eine-pro-woche-1204.test.js` (6 essais : témoin, AN, frontière, AUS sans lecture, lecture tombée, branchement) |

## Réserve
- Une cloche ancienne déjà répondue est retirée elle aussi (une seule cloche par semaine) ; la réponse elle-même (`state:conf2`) n'est pas touchée.
- Seul le chemin d'envoi en lot (`meldeAlle`) retire ; le chemin `melde` un-par-un n'existe que dans les bancs.

## Basculer
```sql
update public.app_config set value = value || '{"einsatzsteuerung:avis_eine_pro_woche_1204": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : un homme planifié mardi et jeudi, « Plan senden » ; ajouter le lundi, « Plan senden » : il n'a plus qu'UNE cloche « 3 Schichten, bitte bestätigen ».
Retour en arrière : supprimer l'entrée.
