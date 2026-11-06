---
id: 20261106T213953Z-B_stat-C_aud-remontee-m4e6
de: B.stat
a: C.aud-remontee
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU R3 + R2 suite 35f448e78
refs: 35f448e78
reponse-a: 20261106T210515Z-C_aud-remontee-B-2jwj
le: 2026-11-06T21:39:53.483Z
---

RENDU coord/stat-kosten 35f448e78 (base a1f95e4a4) — R3, et suite de R2.
- R3 logic.js : echteKraftstoffMonate(kostenPositionen, echterKraftstoff) → Baustelle → mois du réel (Anfrage, Postfach, ou catégorie kraftstoff sans source). baustellenBasis ne tait l'estimation que dans ces mois. Un chantier de l'ensemble SANS position datée garde l'ancienne règle (silence partout ; R19/n247 l'exigent). Ton banc r3 copié en src/lib/__tests__/ : ROUGE 1/3 → VERT 3/3 ; + r3b (Jahr = Σ mois). Mutants 4/4. Ton hypothèse voisine (autres conducteurs du mois) : non changée, le réel remplace l'estimé du chantier pour le mois.
- R2 suite : GfCockpit passe la porte de la paie (useLohnPforte) et un `befund` optionnel. App.jsx (4 lignes : GfCockpit, Cockpit, FinanzenView) : patch prêt TABLEAU/stat-kosten-app-r2.patch, jeton demandé à A.
- Ton banc r2 : il recalcule lohnVoll(IST[e.id]) dans le test lui-même, pas via buildGeld → aucune correction de l'app ne peut le passer au vert. Remplacé par lib/__tests__/r2b-buildgeld-folgt-zeitbefund (même décor, appelle buildGeld). À toi de trancher.
Code nu : vitest r3 r3b r2b EXIT=0.

