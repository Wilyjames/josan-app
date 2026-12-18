# concept:v2_audit_19_1218 — V2 · Audit §19 : die drei Fragen eines abgeschlossenen Dossiers (concept 19.3)

**Clé** : `read_from["concept:v2_audit_19_1218"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an** —
avec `concept:v2_ausfuehrung_1218` (l'écran qui la porte). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js`
(`audit19An`). Rapport : `docs/plan-1217/audit/AUDIT-19.md`.

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“.

**Rückweg** : clé absente ou ≠ "an" → la carte rend exactement le même texte (banc `audit-19.test.jsx` ③). Aucune
migration, aucune écriture, aucune lecture de plus.

## Ce que fait la clé
Sous chaque dossier de décision stocké, les trois questions du concept 19.3, que doit pouvoir poser un autre responsable :
- **Versprochen** : l'objectif du mandat et l'option choisie (« Ziel: nicht gelesen » si le mandat ne le dit pas) ;
- **Getan** : l'état de l'ordre de la Vernetzung lu par jointure (« Ausgeführt am … » en heure de Berlin) ;
- **Belegt durch** : les sources du diagnostic lues (avec leur version) et celles « nicht gelesen ».
Rien n'est déduit : ce qui manque est dit « nicht gelesen ». Fonction pure `dreiFragen` (`stand.js`).

## Valeurs par défaut posées
Aucune valeur à régler : tout vient du dossier stocké (R6) et de l'ordre.

## Ce que la clé ne fait PAS
- Aucune mesure économique (« lien vers la mesure économique », 14.1 « Suite ») : les prix ne sont pas fournis (A6) → rien.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence (refusés dès le
  stockage du dossier, R6).

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-19.test.jsx` (4) : glossaire 19.2 (23/23, lu dans le concept), les trois
  questions, « nicht gelesen », clé AUS = même texte, AN = trois lignes en plus et rien d'autre.
