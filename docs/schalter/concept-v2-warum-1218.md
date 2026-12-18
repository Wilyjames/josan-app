# concept:v2_warum_1218 — V2 · « Warum? » sous chaque verdict, lien du cas et retour (concept 5.2, 10.1 ; plan 1217, V2-MZ Lot C)

**Clé** : `read_from["concept:v2_warum_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/warum/schalter.js` (`warumAn`) ; montée par `src/modules/v2/ansicht/Teile.jsx`
`VerdiktBlock` (lignes existantes complétées, aucune ajoutée) : partout où un verdict V2 s'affiche (Lage, Wochenplan,
Dossier, Mein Zwilling), avec les écrans dont la clé est déjà AN.

**Rückweg** : clé absente ou ≠ "an" → `warumDazu` rend null : le bloc de verdict est identique à l'octet, rien n'est calculé.

## Ce que fait la clé
- « Warum? » (5.2) : Baustelle · Team ── Schicht, puis les conditions : Funktionen und Besetzung, Abwesenheiten (nur ob,
  nie warum), Fahrer/Fahrzeug/Plätze, Material, Bett — chacune « geprüft », « offen » ou « unbekannt » (source non lue :
  jamais « geprüft »), avec ses sources et ce qui en dépend ; la suite (Ausführung → LN → Freigabe → Bilanz → Rechnung)
  « nicht gemessen ». Le motif privé d'une absence ne sort jamais.
- Lien du cas (10.1) : jour, Baustelle, Schicht, empreinte ; un lien périmé rouvre la version courante avec le résumé des
  changements ; un cas devenu invisible ne montre aucun libellé. « Link kopieren » : presse-papiers local seulement.
- Retour : la position de lecture et le focus reviennent au geste de départ.

Rien n'est écrit ni envoyé. Paie : rien lu. Aucune migration.
