# v2audit:g3_messung_1218 — V2 · Gemessenes Ergebnis einer Entscheidung (AUDIT §19 G3, concept 19.3, 14.1 « Vérification »)

**Clé** : `read_from["v2audit:g3_messung_1218"] = "an"` — AUS par défaut (absente), AVEC `concept:v2_dossier_1218`. À l'écran,
il faut aussi `concept:v2_ausfuehrung_1218` et `concept:v2_audit_19_1218` (les trois questions). **Empfehlung: an** (après R6,
Lot E et l'audit 19). Lue au serveur par `public.v2_dossier_messung_an()` (migration
`supabase/migrations/20261218540100_v2_dossier_messung.sql`) et au client par `src/modules/v2/dossier/speicher.js` (`messungAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“.
Ein Mitarbeiter-Konto sieht und schreibt nichts (42501).

**Rückweg** : clé absente ou ≠ "an" → RPC 55000 avant toute lecture ; l'écran rend exactement le même texte, aucun bouton,
aucune lecture des mesures (banc). Inverse : `supabase/rollback/20261218540100_v2_dossier_messung_inverse.sql` (fonctions retirées,
la table reste : nie löschen).

## Ce que fait la clé
- Table `zwilling_entscheidung_messungen` (classe betrieb) : une observation par ligne — **population, période, résultat, source**
  (zeit/vertraege.js `pruefeMessung`) — qui (auth.uid) et quand (now) posés par le serveur. **Ajoutée, jamais réécrite**.
- On ne mesure qu'une décision **exécutée** (ordre de la Vernetzung « ausgefuehrt ») ou une décision sans ordre (Stufe 0/1).
- Dans les trois questions : « Getan: Ausgeführt am … · gemessen: <Ergebnis> (<Population>, <Zeitraum>; Quelle: …) », ou
  « Ergebnis nicht gemessen » tant que rien n'est saisi. Bouton « Ergebnis erfassen » (4 champs texte, aucun `<select>`).

## Valeurs par défaut posées
Aucune valeur à régler : 4 champs exigés, 300 signes au plus chacun ; lecture de 200 dossiers au plus.

## Ce que la clé ne fait PAS
- Aucune mesure automatique (lecture du terrain) : l'observation est saisie par le bureau. **Lohn/Projekte : manuell, auf Wunsch
  des Chefs** — l'écran demande « kein persönlicher Betrag, kein Name ».

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/dossier/__tests__/audit-g3-messung-pglite.test.js` (3) : 55000, exécution exigée, 4 champs, ajout sans
  réécriture, qui/quand, niveau 1 mesurable, droits (MA, anon, table), classe, inverse.
- `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-g3-messung.test.jsx` (5) : clé AUS (rien lu, même texte), « Getan »
  avec la mesure, champs exigés, l'écran (saisie → enregistrée → relue).
