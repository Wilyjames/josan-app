# zwilling:dossier_1225 — Ein Dossier, vom Problem bis zum Beweis (25.12.2026, ordre du Chef)

**Clé** : `read_from["zwilling:dossier_1225"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume. Clé commune à plusieurs fenêtres (DOSSIER-SMART-1225.md).

**Retour / Rückweg** : « aus » ou absente → l'écran d'hier. SQL : `update public.app_config set value = value - 'zwilling:dossier_1225' where key = 'read_from';`

## Ce que la clé AN change

- « Ein Ziel, drei Pläne » (`src/modules/zielPlan1224/nachJa.js`, ZWILLING-SMART-4) : la carte montre « Was passiert nach dem Ja? » en cinq lignes (Wochenplan, Material, Unterkunft, Fahrten, Team informieren). Le bouton « Einsetzen und alles mitregeln » fait les cinq en un appui, message au Team compris ; un seul « Rückgängig ».
- Le plan a changé entre-temps : rien n'est écrit, la semaine se relit et les trois plans se refont.

## Ce que la clé ne change pas

Les droits, le calcul, les portes d'écriture, l'envoi (celui de « Plan senden »).
Essai : `src/modules/zielPlan1224/__tests__/nach-ja-1225.test.js`.
