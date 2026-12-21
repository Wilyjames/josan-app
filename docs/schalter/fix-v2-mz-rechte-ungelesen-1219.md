# `fix:v2_mz_rechte_ungelesen_1219` — « Mein Zwilling » et « Heute zuerst » : droits non lus → jamais « rien à faire » ; lecture incomplète → l'en-tête le dit (compte 2, I161f + I161g)

**Clé** : `read_from["fix:v2_mz_rechte_ungelesen_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`, `mzRechteAn`). Montée par les patchs C1
`docs/plan-1217/compte2/besoins/I161g/heute-zuerst/01-hz-rechte-ungelesen.patch` (HeuteZuerst.jsx, via le hook
`src/modules/v2/ansicht/mzRechte/useRechte.js`) et `docs/plan-1217/compte2/besoins/I161g/mz/01-mz-rechte-und-kopf.patch`
(V2MeinZwilling.jsx, zone mz). Les deux s'appliquent sur la tête nue, chacun seul.
**I169** : `docs/plan-1217/compte2/besoins/I169/heute-zuerst-124/01-02-hz-rechte-und-kopf.patch` (sur la tête nue, À LA PLACE de
`I161g/heute-zuerst/01`) ou `02-hz-kopf-nach-i161g-01.patch` (après lui) : « Heute zuerst » hors suite, ligne 124 (`schirmMitKopf`).
**Montage hors fichier épinglé (compte 3, A7, ordre n°17, c3/mz01-hors-epingle-1219)** : `mz/01` n'est PAS posé sur
V2MeinZwilling.jsx (épinglé, 0 ligne). Le même effet passe par les deux modules que V2MeinZwilling appelle déjà :
`anschluss/EchtAnsicht.jsx` `useV2Verdikte` (mode `voll`, quand `daten` n'est pas null : `mitRechten(w2, L)`, le lecteur du hook) et
`ansicht/mz/modell.js` `mzModell` (le retour passe par `mitKopf`). Pour « Mein Zwilling », c'est le calcul de `mz/01`, à l'identique.
« Heute zuerst » appelle les mêmes modules : sous la clé, il reçoit lui aussi `mitRechten` (le cas ① de `heute-zuerst/01`) ; `mitKopf`
ne change que `satz` et `leer`, que « Heute zuerst » (erster.js) ne lit pas. AUS : les deux fonctions rendent leur entrée (même objet).
Pas de ligne dans `pilot/plan.js` : le plan ne liste que les fiches `concept-v2-*` (banc pilot-173-174, liste exacte).
**Origine** : I161f et I161g réunis, sans l'historique d'I161f. Le compte 1 a écarté le COMMIT 006b40d5c0, pas la clé.

**Profil** : jedes Büro-Profil mit „Heute zuerst“ / „Mein Zwilling“. Solange seine Rechte nicht gelesen sind, sagt „Mein Zwilling“ „Noch nicht vollständig geprüft · Rechte nicht gelesen“ statt „Keine eigene Aufgabe offen“, und „Heute zuerst“ „Eigene Aufgaben noch nicht vollständig geprüft · Nicht gelesen: Dossiers“ statt „Heute keine eigenen Schritte oder Aufträge offen“. Ist die Lesung unvollständig und wurden Aufgaben gefunden, beginnen „Mein Zwilling“ und „Heute zuerst“ mit „Eigene Aufgaben noch nicht vollständig geprüft“; die gefundenen Aufgaben bleiben sichtbar.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217`. Sans elle, deux cas trompent. Un compte dont les droits ne sont pas encore lus
lit « Keine eigene Aufgabe offen » (Mein Zwilling) ou « Heute keine eigenen Schritte oder Aufträge offen » (Heute zuerst) : un faux
« rien à faire ». Une lecture incomplète affiche « 5 eigene Aufgaben offen »
comme si la liste était complète. Concept §10.2, ligne *Mein digitaler Zwilling* : « Quand la lecture est incomplète, remplacer le premier
message par *Eigene Aufgaben noch nicht vollständig geprüft* » ; §10.7 : les étapes exploitables restent montrées.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien n'est lu ni écrit ; la paie n'est pas concernée (graphe d'import du module : aucun
fichier de paie ; bancs sous scripts/paie-garde.wache.mjs : 0 paie).

## Ce que fait la clé
| Cas | AUS (aujourd'hui) | AN |
|---|---|---|
| « Mein Zwilling », echte_daten AN, droits non lus | « Keine eigene Aufgabe offen » + « Geprüft: 0 Einsätze dieser Woche » | « Noch nicht vollständig geprüft » · « Rechte nicht gelesen: keine Aussage über eigene Aufgaben. » ; plus de « Keine eigene Aufgabe offen » dans « Meine Aufgaben heute » (conclusion dépendante retirée, §10.7) |
| « Heute zuerst », echte_daten AN, droits non lus | « Heute keine eigenen Schritte oder Aufträge offen » | « Eigene Aufgaben noch nicht vollständig geprüft » · « Nicht gelesen: Dossiers. » · « Erneut prüfen » |
| « Mein Zwilling », lecture incomplète (ex. Qualifikationen non lues) ET tâches trouvées | « 5 eigene Aufgaben offen » au-dessus de « Noch nicht vollständig geprüft » | l'en-tête : « Eigene Aufgaben noch nicht vollständig geprüft » ; les tâches restent listées |
| « Heute zuerst » hors suite, lecture incomplète (ex. Dossiers non lus) ET étapes trouvées (I169) | « 2 eigene Schritte heute offen » au-dessus de « Nicht gelesen: Dossiers. » | l'en-tête : « Eigene Aufgaben noch nicht vollständig geprüft » ; les étapes, « Nicht gelesen: … » et « Meine Aufgaben öffnen » restent |
| droits lus, lecture complète | inchangé | inchangé (même objet) |
| echte_daten AUS (la copie) | inchangé | inchangé |

## Standardwerte
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`).

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["fix:v2_mz_rechte_ungelesen_1219"] = "aus"`). `mitRechten`, `mitKopf` et `schirmMitKopf` rendent alors
leur entrée telle quelle (même objet), et les deux écrans sont identiques à l'octet. Rien n'est écrit, aucune migration : rien à défaire.
Retrait complet : défaire les patchs C1 de `besoins/I161g/` et `besoins/I169/`, supprimer `ansicht/mzRechte/` et son banc.

Banc : `src/__tests__/c2-i161g-1219/` (SSR et Chromium A61 ; UTC et Berlin ; arbre patché : `I161G_STRENG=1`, avec la ligne 124 : `I169_STRENG=1`). Rapport :
`docs/plan-1217/compte2/audit/I161G.md`.
