# fix:planungspanel_1218

**Clé** : `read_from["fix:planungspanel_1218"] = "an"` (AUS par défaut). Reprise 18.12.2026, fenêtre V2, lot DÉFAUTS :
constats de lecture D1 (V2-MZ) sur le Planungsassistent. Clé lue côté client seulement
(`src/modules/einsatzsteuerung/planungsPanel1218.js`, lue UNE fois au montage de `PlanungsPanel.jsx`). Aucune migration.

**Les défauts** :
1. « Alle übernehmen » reprenait les lignes une par une et continuait après un refus de l'hôte (mois clos, porte de la
   cellule) : les lignes suivantes partaient quand même, et rien ne disait qu'une ligne avait été refusée.
2. La porte du Zwilling (`onZwillingBereit`) était enregistrée par un `useEffect` sans dépendances : retirée puis
   ré-enregistrée chez l'hôte à CHAQUE rendu du panneau.

**AUS** (absente, ≠ « an », carte illisible) : l'app d'hier, à l'octet (rendu comparé à l'ancien fichier).

**AN** :
1. « Alle übernehmen » s'arrête au PREMIER refus (`alleBisZumErstenNein`) et le dit sous le bouton
   (`data-anker="planung.alle-gestoppt"`) : « Angehalten: n / m übernommen. Nicht eingetragen: Tag · Baustelle ·
   Funktion → Name. Die folgenden Vorschläge wurden nicht übernommen. »
2. La porte du Zwilling est enregistrée une fois au montage, retirée au démontage ; elle lit le dernier état
   (`vorschlagen`, `linieVon`) par une référence. Même brouillon, même périmètre (jour d'un Kasten ou ligne entière).

**Non changé, voulu** : `satzAbholen()` retire la phrase déposée par le Josan-Assistent au montage du panneau.
C'est la règle écrite du concept (KONZEPT-PLANUNGSASSISTENT-V2 §9, `lib/planung/satzPost.js`) : l'assistant dépose,
puis mène au plan (`gehZu({ view: "plan" })`), le panneau qui se monte retire la phrase UNE fois.

**Bancs** : `src/modules/einsatzsteuerung/__tests__/planungspanel-1218.test.jsx` (UTC et Europe/Berlin).

**Paie** : aucun fichier de paie ouvert ni importé.

**Retour** : clé AUS (aucun état serveur).
