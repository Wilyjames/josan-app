# AD-4 « Urlaub au prorata automatique » (REFUSÉ) — absent du candidat du gel 39 · 14.11 10:05Z
Candidat : origin/m4/train39-gel-1114 @e4e81dda84 (contient @0a05ed208b, cité par M5). Aucune branche créée : rien à retirer.

Preuve en 5 lignes (recherche par le CONTENU, pas par la clé) :
1. Le calcul AD-4 = `urlaubAnteilig(voll, ma, jahr)` + `_moisEntiers` + `wartezeitBis` dans src/lib/vertrag.js (§ 5 BUrlG, 1/12 par mois entier) ; on le trouve SEULEMENT sur origin/coord/lohn-mineurs @14af4c53ce (8 occurrences ; commit 60ca2097b4).
2. Ces trois marqueurs : 0 occurrence dans src/ du candidat @e4e81dda84, de @0a05ed208b, du wagon D14 @649e5ef7a2, de d1 @734d02c181, de D13 @4a470c5e4e et de la prod @86cba9abef.
3. Signature : candidat `urlaubsAnspruchStandard = (ma) =>` (vertrag.js:60, sans `jahr`) ; coord/lohn-mineurs `(ma, jahr) =>` qui appelle urlaubAnteilig.
4. Le seul écart vertrag.js prod → candidat (+13/−4) est la Wartezeit EFZG du Krank (Eintritt + 28 jours) et VERTRAGWECHSEL_RUECKWIRKEND, pas l'Urlaub.
5. Bancs joués sur le candidat (piège v2, tentatives sortantes : 0) : 14 fichiers qui lisent urlaubsAnspruchStandard / vertragsAnspruch / urlaubKuerzung → 14/14, 308/308 verts ; dont banc-conges-1111-anspruch-und-rest « rien saisi, Eintritt au 01.07 : le défaut du contrat n'est pas proratisé (Vollzeit 24) ».

À part (pas AD-4, pas apporté par le 39) : QCM B5 `urlaubKuerzungUnbezahlt` (lohn/abwesenheitHinweise.js, AbwesenheitHinweise.jsx) est DÉJÀ en prod, identique dans le candidat. C'est un HINWEIS au Lohn (« Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit ») ; le banc congés vérifie que « Unbezahlt frei » ne réduit ni le droit ni le reste. Je n'y touche pas ; à M4 de dire si ce Hinweis heurte la règle ① du propriétaire.
