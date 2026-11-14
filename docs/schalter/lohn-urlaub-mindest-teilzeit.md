# Interrupteur `lohn:urlaub_mindest_teilzeit` — P1 P54 (b), train 42 (14.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:urlaub_mindest_teilzeit"`. Seule la valeur `"an"` allume.
Lu par `lohnMineurAn` dans `src/lib/vertrag.js`. Pas de migration : le champ `arbeitstageProWoche` reste dans le blob, sans colonne (décision M4, 11:46Z).
**Seul M4 allume, au train 43.**

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| Le droit d'un Teilzeit = la saisie urlaubTage, sinon 12 jours. Aucun champ « jours par semaine ». | Stammdaten › Löhne, colonne Vertrag : un champ « Tage/Wo. » (1–7) apparaît pour un Teilzeit. Droit = max(droit, 4 × jours/semaine) (BUrlG § 3). Champ vide : pas de plancher, et la puce « Tage/Woche fehlen ». | **Droit à congés** | `p54-1114/urlaub-mindest-teilzeit` |

Retour en arrière : supprimer l'entrée. Les nombres déjà saisis restent dans le blob, sans aucun effet sous AUS.
