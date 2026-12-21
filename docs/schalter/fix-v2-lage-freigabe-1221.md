# `fix:v2_lage_freigabe_1221` — V2 · Lage: Glied 6 « Freigegeben » aus der Kette des Leitstands, statt fest « nicht gelesen »

**Clé** : `read_from["fix:v2_lage_freigabe_1221"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Clé client seulement : aucune migration, aucune lecture, aucune écriture. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod 7ddc0be2d0, profil GF, téléphone, 21.12.2026) : « Freigabe nicht gelesen » sur la Lage, toujours. Cause : le
maillon 6 était écrit en dur (« nicht gelesen · kein Lohn im Zwilling ») dans `v2/ansicht/lage/modell.js kette7` et
`lagekomplett/modell.js`, alors que la chaîne de l'hôte (`zwillingRegler/leitstand/kette.js`) le mesure déjà : le STATUT de
Freigabe de l'Ist-Zeit de la Schicht (`state:ist`, marque `st` = « ok ») — le statut seul, heures du PLAN, aucun montant, aucun
taux de paie. Ordre du Chef (21.12) : la règle keine-paie n'existe plus.

**AN** : la Lage montre le maillon 6 comme les autres maillons — « 6 · Freigegeben 40 Std. », « Freigabe 40 Std. » dans la
ligne Ausführung · Nachweise · Freigabe, « n von m freigegeben » par Schicht (lagekomplett), « Kette geschlossen bis zum
letzten fälligen Glied » sans « Freigabe nicht gelesen ». Maillon non mesuré par l'hôte → « nicht gemessen » / « nicht
gelesen », jamais un 0 inventé.

**Profil** : Alle Profile, die die Lage sehen (GF, Administrateur, Chefin, Einsatzleitung, Büro) — Glied 6 « Freigegeben »
zeigt die freigegebenen Plan-Stunden aus dem Leitstand. Kein Betrag, kein Satz, keine Lohnzahl.

**Standardwerte** : clé absente = AUS.

**Rückweg** : clé absente ou ≠ "an" (ou `concept:v2_echte_daten_1217` AUS) → `lageFreigabeAn()` faux : la ligne d'hier, à
l'octet (« nicht gelesen · kein Lohn im Zwilling », « … · Freigabe nicht gelesen »).

**Fichiers** : `src/modules/v2/ansicht/lage/freigabe1221.js` (neuf, le lecteur de clé), `lage/modell.js` (kette7),
`lagekomplett/modell.js` (lignes complétées, aucune ajoutée).

**Bancs** : `src/modules/v2/anschluss/__tests__/lage-alles-gelesen-1221.test.jsx` (④ AUS à l'octet ; AN, scène complète).
