# concept:v2_ausfuehrung_1218 — V2 · Ausführung der Entscheidungen (plan 1217, LOT E, concept 14.1, 14.2, 14.4)

**Clé** : `read_from["concept:v2_ausfuehrung_1218"] = "an"` — AUS par défaut (absente), client seulement. Il faut AUSSI
`concept:v2_dossier_1218` (le dossier stocké, R6). **Empfehlung: an** — après R6 et la Vernetzung (`concept:vernetzung_1217`,
`vernetzung:ausfuehrer_1217`). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js` (`v2AusfuehrungAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, unter den „Aufträgen des Zwillings“.
Der Server liest die Dossiers nur für das Büro (`zwilling_regler_garde`) ; ein Mitarbeiter-Konto sieht nichts.

**Rückweg** : clé absente ou ≠ "an" (ou `concept:v2_dossier_1218` AUS) → `ausfuehrungDazu()` rend `null` : aucun nœud,
aucune lecture ; « Mein Zwilling » identique. L'hôte `MeinZwillingD1.jsx` (non épinglé) n'a reçu aucune ligne : l'appel
`{ausfuehrungDazu()}` est posé à côté de `<ZwillingAuftraege />` sur les lignes existantes. Aucune migration.

## Ce que fait la clé
- Carte « Ausführung der Entscheidungen » (`V2Ausfuehrung.jsx`) : chaque dossier stocké (200 derniers), l'objet, l'option
  choisie, « Entschieden am » (heure de Berlin), les sources « nicht gelesen » du diagnostic.
- État lu de l'**ordre de la Vernetzung** par jointure (jamais une copie) — `stand.js` :
  **Ausgeführt** (ausgefuehrt) · **Nicht ausgeführt** (fehler, abgelehnt, einspruch, verworfen) · **Wartet** (vorschlag,
  wartet_ja, einspruch_frist, faellig) · Rückgängig gemacht · Ohne Wirkung (Stufe 0/1) · Noch nicht entschieden · Verworfen ·
  « nicht gelesen » si l'ordre manque.
- Gestes = ceux de l'**exécuteur unique** de la Vernetzung (`jaSagen`, `neinSagen`, `rueckgaengigMachen`) : Ja, Nein,
  Einspruch, Verwerfen, Rückgängig. Aucun second chemin d'écriture, aucun ordre créé par l'écran.
- **Annulation** : « Rückgängig … » dit d'abord ce qu'elle restaure (« Nimmt zurück: <geste> ») et ce qui demeure
  (« Bleibt: nicht gelesen » — le registre des gestes ne le dit pas aujourd'hui, rien n'est inventé), puis « Ja, zurücknehmen ».
  L'ordre complet est relu par le lecteur de la Vernetzung avant de défaire.
- **Reprise** : un ordre en échec ne se rejoue pas (une clé = un ordre) → « Neu entscheiden » : le dossier est recalculé, un
  nouveau dossier donne un nouvel ordre.
- **Lien signal → dossier** (pour R4) : `?v2dossier=ent-…` (`stand.js` `dossierAdresse` / `dossierAusAdresse`) met ce
  dossier en tête, même s'il n'est plus parmi les 200 derniers.

## Valeurs par défaut posées
- Liste : 200 derniers dossiers (lecture R6) ; heures en Europe/Berlin ; délais d'Einspruch : ceux du geste (24 Std. par défaut).

## Ce que la clé ne fait PAS
- Aucun ordre n'est créé ni exécuté hors de l'exécuteur de la Vernetzung ; les ordres échus s'exécutent toujours à l'ouverture
  par « Aufträge des Zwillings » (inchangé).
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence à l'écran.
- **BESOIN COMPTE 1** (R4, `signalPlan.js`, zone signale1216) : l'entrée de signal qui porte le lien `?v2dossier=ent-…`.

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx` (10) : clé AUS (null, rien lu), hôte sans ligne
  ajoutée, pureté, règles d'UI ; états, gestes permis, phrase d'annulation, reprise, heure de Berlin ; écran avec la vraie
  exécution de la Vernetzung (Ja → une écriture, Einspruch, Rückgängig après confirmation, aucun ordre neuf) ; lien ?v2dossier=.
