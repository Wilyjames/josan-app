# fix:v2_mz_rechte_ungelesen_1219 — « Mein Zwilling » : droits non lus → « Noch nicht vollständig geprüft », jamais « Keine eigene Aufgabe offen » (compte 2, I161f)

**Clé** : `read_from["fix:v2_mz_rechte_ungelesen_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`, `mzRechteAn`), montée par le patch C1
`docs/plan-1217/compte2/besoins/I161f/mz-kopie/01-mz-rechte-ungelesen.patch` (V2MeinZwilling.jsx, zone mz).

**Profil** : jedes Büro-Profil, das „Mein Zwilling“ öffnet. Solange seine Rechte nicht gelesen sind, sieht es „Noch nicht vollständig geprüft · Rechte nicht gelesen“ statt „Keine eigene Aufgabe offen“; kein Verdikt, keine Zahl.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, un compte dont les droits ne sont pas encore lus lit
« Keine eigene Aufgabe offen · Geprüft: 0 Einsätze dieser Woche » sous la bannière « Rechte nicht gelesen » — un faux « rien à faire ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien n'est lu ni écrit ; la paie n'est pas concernée (graphe d'import du module : aucun
fichier de paie).

## Ce que fait la clé
| Cas | AUS (aujourd'hui) | AN |
|---|---|---|
| echte_daten AN, droits non lus | « Keine eigene Aufgabe offen » + « Geprüft: 0 Einsätze dieser Woche » | « Noch nicht vollständig geprüft » · « Rechte nicht gelesen: keine Aussage über eigene Aufgaben. » |
| echte_daten AN, droits lus | inchangé | inchangé (même objet) |
| echte_daten AUS (la copie) | inchangé | inchangé |

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`).

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["fix:v2_mz_rechte_ungelesen_1219"] = "aus"`) : `mitRechten` rend son entrée telle quelle,
l'écran est identique à l'octet. Rien n'est écrit, aucune migration : rien à défaire. Retrait complet : défaire le patch C1, supprimer
`ansicht/mzRechte/` et son banc.

Banc : `src/__tests__/c2-i161f-1219/` (SSR et Chromium A61 ; UTC et Berlin). Rapport : `docs/plan-1217/compte2/audit/I161F.md`.
