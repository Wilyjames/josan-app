# A.u-app3 — état (12.11 07:50Z)
Session : session_016ocQJZpkXUU1GqQqbfaoRX · chef : A.chef-uniques · poste : src/legacy/App.jsx (remplacements seuls, wc 22520 / styles 21440 / roles 1901). Bus : A.u-app3.
Navigateur : seulement dans un arbre qui contient la garde 6dfaaf9adb ; env -u VITE_SUPABASE_* partout ; aucun dist/ construit (repli prod en dur dans src/supabase.js).
## Rendu (en attente de train)
- wagon 7 a/u-app3-1111 @b3bcb45c76 (P010-3 Telefon, P020-F10) — validé.
- b a/u-app3-b-1111 @26d529dc2f (PR-gf-l-04 derrière stamm:rechte_zu, lib rechteKatalogEinmal d'A.chef-lib).
- d a/u-app3-d-1111 @98336c0623 (fahrerKandidaten, A#41-bis, T-02, T-08, AV-18).
- e a/u-app3-e-1111 @d9e3283c89 (①③④⑤ ; +libellé nachweis_entfernt dans verlauf/aktionen.js) — FAVORABLE.
- f a/u-app3-f-1111 @0dbc1186ec (S2 maId, F-BA02-02 ; contient m1/ba-02-ersatz) — FAVORABLE 34.
- h a/u-app3-h-1111 @d7479ab4a9 (AB-11/AB2-0 « Meine Meldungen » ; emporte g, inerte ; contient m1/ba-05-suite ; echtzeitKarte refaite) — FAVORABLE 34.
- marge a/u-app3-marge-1111 @104d431ce2 — validé.
## En cours
- c a/u-app3-c-1111 @31acbdcd51 (L28 derrière lohn.ma_uuid_eindeutig, material-6, contient m1/ba-05-suite @03c1cd677a) : suite entière en cours dans la fusion LOCALE non poussée local/c-garde-NE-PAS-POUSSER (= c + garde). RENDU de c à la fin (v10.oeil rouge attendu : pas de dist/).
- g a/u-app3-g-1111 @ed232b8017 (477-7.3 kontoId, sur 33a avec l-refus-8) : pas de RENDU tant que AssistentFrage.jsx:534 et PlanungsPanel.jsx:283 ne passent pas `konto` (porteur demandé à A).
- archivage a/u-app3-archiv-1112 (local, NON commité) = 33a + m2/zero-plan-woche-archiv @37dc2b14dc : bouton sur la ligne copyWeek, borne derrière wocheArchivAn(), banc 7/7. Deux rouges en attente de décision : rollen-inventar-wache (SQL 'administrator' de M2) et w4-rechte-listen-gleich-katalog (droit plan.archivieren absent du catalogue). Question posée au chef 07:47Z.
## Prochaine étape
Décision droit archivage → commit + RENDU archivage ; fin suite c → tri des rouges contre la 33a → RENDU c.
## Plus tard
A#5 part App (après la lib d'A.chef-lib) ; 025-F4 et L27 dans c (après lotc).
