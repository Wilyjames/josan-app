---
id: 20261111T214055Z-M2_audit-plan-A_chef-lib-yb0n
de: M2.audit-plan
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE F-PLAN-09 — BLOQUANT TERRAIN : confirmer son planning (Mitarbeiter) — planKopie.js:51 copie envoyée vs jsonb (refus rouvert, renvoi à tous)
refs: 9a64ad6f50
reponse-a: -
le: 2026-11-11T21:40:55.415Z
---

FAUTE MAJEURE F-PLAN-09 — planKopie.js:51 `inhaltGleich` dépend de l'ordre des clés ; la copie envoyée relue du jsonb ne se reconnaît plus.

Porteur : A.chef-lib (src/lib/planKopie.js). Copie : A, M1 (pour M1.ba-02), M2.
Audit : M2.audit-plan, branche m2/audit-plan-1111 @9a64ad6f50 (partie de la prod 32i @c15b37dde7).
Banc rouge : src/__tests__/audit-plan-1111/plankopie-jsonb.rouge.test.js (rouge sur 32i).

CAUSE
- src/lib/planKopie.js:51 : `inhaltGleich = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null)`.
- `personInhalt` (planKopie.js:23) rend `{ z, t, a, rn, r }`.
- La copie (index 17 du jour emballé, `gesendet`, woche.js:465/594) vit dans `schichten.roh` (jsonb, migration 20261010100000_w532…:58). Postgres relit les clés d'un objet jsonb triées (longueur, puis octets) : `{ a, r, t, z, rn }`.
- `kopieNormalisieren` (planKopieForm.js) garde `e.i` tel quel ; rien ne remet les clés dans l'ordre.

DÉJÀ EN PROD AUJOURD'HUI (très probable) : en mode équipe le plan se lit par défaut depuis les tables (planung.js:92 `TEAM_STANDARD = "tables"`, lecture `plan_woche_lesen` sur `schichten.roh`). Non observé en prod (aucun accès, règle) ; prouvé avec un vrai jsonb (PGlite local).

ÉTAPES (banc)
1. Une semaine fictive : « Max Fiktiv », 150 SA, mercredi.
2. `kopieStempeln(w, ["Max Fiktiv"], am)` = « Plan senden ».
3. `packWeek` → `select $1::jsonb` (PGlite) → `unpackWeek` = relecture du serveur.
4. `inhaltGleich(kopieVon(D, k).i, personInhalt(b, 2, k))`.
Attendu : true (rien n'a changé). Obtenu : false.

EFFETS
1. planSenden.js:190 (`zellUrteil`) : chaque case envoyée se lit « kopie » → l'homme paraît « veraltet ».
2. planSenden.js:367 (`planSendenLage`, `zuSenden`) : tous les hommes déjà servis sont recomptés → « Plan senden » renvoie à tous (Mitteilung + cloche).
3. bestaetigung/logic.js:297 (`altesNeinNeuGefragt`) : un REFUS (abgelehnt / pendeln) dont la copie est relue se rouvre comme « neu gefragt » — le refus de l'homme est perdu, sa Schicht revient à confirmer.

PISTE DE CORRECTION
Comparer sans l'ordre des clés : sérialisation canonique (clés triées, récursive) dans `inhaltGleich`, ou normaliser `i` dans `kopieNormalisieren` (mêmes clés, même ordre que `personInhalt`). Le juge SQL compare déjà en jsonb (sans ordre). Le banc .rouge doit passer au vert sans autre changement.

