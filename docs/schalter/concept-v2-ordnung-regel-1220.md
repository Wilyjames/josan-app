# concept:v2_ordnung_regel_1220 — Leitstand: „Jetzt zuerst“ erklärt seine Reihenfolge (compte 3, lot 9 n°105, train 8, 20.12.2026)

**Clé** : `read_from["concept:v2_ordnung_regel_1220"] = "an"` — livrée **AUS**.
**Profil** : jedes Profil mit „Mein Regelkreis“ im Leitstand (Ansicht „Jetzt zuerst“ / „Danach“) — einfache und Premium-Form (la clé premium (`premium/schalter.js`)). LeitstandPremium (épinglé) n'est pas touché.
**Rückweg** : clé absente, illisible ou différente de "an" → `profilZieleVoll` ne pose ni `ordnung` ni `ordnungRegel` ; les deux vues sont celles d'hier, à l'octet (banc ①, modèle ET rendu, 8 cas, comparés à la capture de la tête du train 7 99b9508554 faite avant le lot).

**Pourquoi** : concept V2 §6.5 l.434 « L'écran explique la règle qui a fixé l'ordre (une urgence irréversible avant un écart de la semaine) » ; lot 9 de `docs/plan-1217/compte3/CONCEPT-LOTS-1220.md` (ordre n°105, train 8 : lit `fix:v2_rot_datum_1220`, train 7). Aucun texte de règle d'ordre n'existait ; le titre disait seulement « nach freigegebenen Stunden » alors que, sous la clé de la mesure (`messung/schalter.js#messungAn`), l'ordre suit d'abord l'urgence.

**Ce que fait la clé** :
- `leitstand/ordnungRegel1220.js` (nouveau ; `kette.js` est figé à 461 lignes par le banc `wirkung-datum-1215` ⑥) : `ordnungRegelText` (la règle) et `ordnungGrund` (le motif d'un cas) — PUR, des textes à partir du rang que `ziele.js` calcule DÉJÀ ; aucune règle nouvelle, l'ordre ne change pas (banc ② : mêmes ids qu'AUS).
- `leitstand/ziele.js` : chaque action porte `ordnung` { rang, art, frist, schicht } et le modèle `ordnungRegel`.
- À l'écran : « Reihenfolge: 1. Frist aus dem Plan erreicht (die Schicht steht bevor, nicht mehr nachholbar) · 2. Frist überschritten · 3. im Takt. Innerhalb einer Stufe nach freigegebenen Stunden [zuerst der Engpass, wenn Q1]. Ein Fall im Takt steht nie vor einem überfälligen. » ; sans mesure : « Reihenfolge: Nach freigegebenen Stunden. Die Dringlichkeit ist hier nicht gemessen. » ; chaque cas : « Stufe 1 · Frist aus dem Plan am TT.MM.JJJJ erreicht · Schicht am TT.MM.JJJJ », « Stufe 2 · Frist überschritten », « Stufe 3 · im Takt » ; titre « nach Dringlichkeit, dann freigegebenen Stunden » quand la mesure est AN.
- Le rouge (concept 6.5) : `data-ton="rot"` seulement avec une DATE et `fix:v2_rot_datum_1220` AN ; sinon « warnung ».

**Ce que la clé ne fait PAS** : l'ordre n'est pas changé ; aucune écriture, aucune lecture nouvelle ; aucun nom, aucun montant ; LeitstandPremium* intact ; styles.js intact.

**Écart** : la fiche du lot nomme `kette.js`, mais `kette.js` est figé à 461 lignes (banc `wirkung-datum-1215` ⑥) : le code vit dans le nouveau `leitstand/ordnungRegel1220.js`, `kette.js` reste à 0 ligne. Le rang vit dans `ziele.js` et s'affiche dans `ProfilZieleVoll.jsx` et `premium/ProfilZieleVollPremium.jsx` (non épinglés) : ces trois fichiers sont aussi touchés (lignes sous la clé).

**Empfehlung: an** — après relecture.
**À allumer avec** : la clé de la mesure (`messung/schalter.js#messungAn`) (sinon la règle dit seulement « nach freigegebenen Stunden ») ; `fix:v2_rot_datum_1220` pour le rouge daté.
**Rückweg** : `update public.app_config set value = value - 'concept:v2_ordnung_regel_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie, aucun projet.

**Fichiers** :
- `src/modules/zwillingRegler/leitstand/ordnungRegel1220.js` (nouveau ; clé, `ordnungRegelText`, `ordnungGrund`).
- `src/modules/zwillingRegler/leitstand/ziele.js` (motif du rang, sous la clé).
- `src/modules/zwillingRegler/leitstand/ProfilZieleVoll.jsx`, `src/modules/zwillingRegler/premium/ProfilZieleVollPremium.jsx` (affichage sous la clé).
- `src/modules/v2/pilot/plan.js` (1 ligne).
- Banc : `src/modules/zwillingRegler/leitstand/__tests__/ordnung-regel-1220.test.jsx` et sa capture `fixtures/ordnung-regel-1220.vorher.json` (99b9508554).

**Bancs** : ① AUS octet (modèle et rendu, einfach/premium × Messung an/aus × 14.12/15.12 ; « aus », « AN », « 1 » = AUS) ; ② AN : règle écrite, Stufe par cas, ordre inchangé ; ③ rouge seulement daté et avec la clé de la date, aucun nom, dates TT.MM.JJJJ. TZ=UTC et TZ=Europe/Berlin.

**Standardwerte** : clé absente = AUS ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
