# fix:v2_mz_rechte_ungelesen_1219 — « Mein Zwilling » : droits non lus → « Noch nicht vollständig geprüft », jamais « Keine eigene Aufgabe offen » (compte 2, I161f)

**Clé** : `read_from["fix:v2_mz_rechte_ungelesen_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`, `mzRechteAn`), montée par le patch C1
`docs/plan-1217/compte2/besoins/I161f/mz-kopie/01-mz-rechte-ungelesen.patch` (V2MeinZwilling.jsx, zone mz).
**Élargie par I161g** (même clé, même Rückweg) : « Heute zuerst » (`src/modules/v2/audit104/HeuteZuerst.jsx`, fichier du compte 1) passe
par le même correctif (hook `src/modules/v2/ansicht/mzRechte/useRechte.js`), et l'en-tête de « Mein Zwilling » dit « Eigene Aufgaben noch nicht vollständig geprüft »
quand la lecture est incomplète et que des tâches ont été trouvées (concept §10.2, ligne *Mein digitaler Zwilling*). Montages : patchs C1
`docs/plan-1217/compte2/besoins/I161g/heute-zuerst/01-hz-rechte-ungelesen.patch` et `…/I161g/mz-kopf/01-mz-kopf-unvollstaendig.patch`
(à poser APRÈS I161f/01).

**Profil** : jedes Büro-Profil, das „Mein Zwilling“ öffnet. Solange seine Rechte nicht gelesen sind, sieht es „Noch nicht vollständig geprüft · Rechte nicht gelesen“ statt „Keine eigene Aufgabe offen“; kein Verdikt, keine Zahl. Ebenso in „Heute zuerst“; und ist die Lesung unvollständig, beginnt die Kopfzeile von „Mein Zwilling“ mit „Eigene Aufgaben noch nicht vollständig geprüft“ (die gefundenen Aufgaben bleiben sichtbar).

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, un compte dont les droits ne sont pas encore lus lit
« Keine eigene Aufgabe offen · Geprüft: 0 Einsätze dieser Woche » sous la bannière « Rechte nicht gelesen » — un faux « rien à faire ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien n'est lu ni écrit ; la paie n'est pas concernée (graphe d'import du module : aucun
fichier de paie).

## Ce que fait la clé
| Cas | AUS (aujourd'hui) | AN |
|---|---|---|
| echte_daten AN, droits non lus | « Keine eigene Aufgabe offen » + « Geprüft: 0 Einsätze dieser Woche » | « Noch nicht vollständig geprüft » · « Rechte nicht gelesen: keine Aussage über eigene Aufgaben. » |
| « Heute zuerst », echte_daten AN, droits non lus (I161g) | « Heute keine eigenen Schritte oder Aufträge offen » | « Eigene Aufgaben noch nicht vollständig geprüft » · « Nicht gelesen: Dossiers. » · « Erneut prüfen » |
| « Mein Zwilling », lecture incomplète (ex. Qualifikationen non lues) ET tâches trouvées (I161g) | « 5 eigene Aufgaben offen » au-dessus de « Noch nicht vollständig geprüft » | l'en-tête : « Eigene Aufgaben noch nicht vollständig geprüft » ; les tâches restent listées (concept §10.7) |
| echte_daten AN, droits lus, lecture complète | inchangé | inchangé (même objet) |
| echte_daten AUS (la copie) | inchangé | inchangé |

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`).

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["fix:v2_mz_rechte_ungelesen_1219"] = "aus"`) : `mitRechten` rend son entrée telle quelle,
`mitKopf` rend son entrée, `useMitRechten` rend `gw` tel quel : les deux écrans sont identiques à l'octet. Rien n'est écrit,
aucune migration : rien à défaire. Retrait complet : défaire les patchs C1 (I161f/01, I161g/*), supprimer `ansicht/mzRechte/` et ses bancs.

Bancs : `src/__tests__/c2-i161f-1219/` et `src/__tests__/c2-i161g-1219/` (SSR et Chromium A61 ; UTC et Berlin ; arbre patché : `I161F_STRENG=1`,
`I161G_STRENG=1`). Rapports : `docs/plan-1217/compte2/audit/I161F.md`, `docs/plan-1217/compte2/audit/I161G.md`.
