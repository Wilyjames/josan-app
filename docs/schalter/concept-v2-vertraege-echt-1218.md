# concept:v2_vertraege_echt_1218 — V2 · contrats 16.3 sur leurs vrais appelants (lot G5 de l'AUDIT-16, fenêtre V2, 18.12.2026)

**Clé** : `read_from["concept:v2_vertraege_echt_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/anschluss/vertragEcht.js`).

**Profil** : kein Bildschirm — `vertrag` (Lage) und `abgleich` (Vergleich) werden nur berechnet (`src/modules/v2/anschluss/vertragEcht.js`); kein Bildschirm zeigt sie bisher, von keinem Profil direkt sichtbar.

**Rückweg** : clé ≠ "an" → `v2Lage` (anschluss/lage.js) et `varianteRechnen` (ansicht/vergleich.js) rendent exactement les objets d'hier
(banc : même JSON, champ ajouté retiré). Aucun serveur, aucune écriture, aucune paie. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Ce que fait la clé AN** (audit : `docs/plan-1217/audit/AUDIT-16.md`, G5) :
- `v2Lage` porte `vertrag` : chaque engagement réel de la semaine montrée passe par le contrat « Engagement » et chaque source lue par le
  contrat « Fait » (16.3 complet, `audit16.js vertragPruefen`). Rendu : combien contrôlés, combien complets, et par champ combien le
  manquent. Aucun nom, aucun identifiant de personne, aucun montant. Un champ que l'app ne porte pas manque : c'est le constat.
- `varianteRechnen` porte `abgleich` : le total des coûts est recalculé depuis ses postes et comparé (« la synthèse se réconcilie avec le
  détail », 16.3 l. 1236). Le résultat est un mot, jamais un montant ; les montants restent filtrés hors profils Geld
  (`fix:v2_geld_sicht_1218`, `sicht.js`). Un prix manquant → « Abgleich nicht gemessen ».
- Aucun écran n'affiche encore ces champs (les écrans épinglés ne reçoivent aucune ligne) : ils sont dans les données que les écrans lisent.

Bancs : `src/modules/v2/anschluss/__tests__/vertrag-echt-1218.test.js`.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Empfehlung: an** — calcul seul (contrats de données 16.3 sur les vrais engagements ; « nicht gemessen » si un prix manque, jamais un montant à l'écran). Le contrôle des coûts n'apparaît que dans le Vergleich, qui reste AUS (R3) : sans effet visible tant que R3 est éteint.
**À allumer avec** : `concept:v2_echte_daten_1217`.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/anschluss/vertragEcht.js`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
