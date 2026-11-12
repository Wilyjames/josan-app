# RAPPORT M1.ba-11 · paie (temps et paie) — 12.11.2026

Session : M1.ba-11 (successeur de M1.ba-03b). Prod = TRAIN 33 @8ccb1e3112. Toutes les branches partent de la prod.

| # | Sujet | Réponse / geste | Où | Bancs | État |
|---|---|---|---|---|---|
| 1 | FZ Q1 — la liste de l'app seule ? | OUI : lohn.js:695/:738 lit `sd.zuschlaege.feiertage` via `feiertageFuerJahr` (lohn.js:229-235), la même fonction que l'écran (feiertagListe.js:48-58) | m1/ba-11-fz-1112 @7b286c7904 | fz-feiertagliste-mitternacht-1112 7/7 | RENDU A …f9yy |
| 1 | FZ Q2 — date en dur ? | NON (ni 24.12, ni 31.12, ni 14:00). Une RÈGLE en dur : ⑤ FZ_GANZE_SCHICHT (lnOptimierung.js:51, :186), FZ par jour de début, depuis le 01.12.2026 | — | idem | RENDU |
| 1 | FZ Q3 — minuit | 24.12 20:00→25.12 04:00 = **0 h** ; 31.12→01.01 = 0 h ; 26.12→27.12 = 7,5 h ; hors férié 0 h. Témoin ⑤ « aus » : 3,5 / 3,5 / 4 / 0 h (pause après minuit) | — | idem | CONFLIT avec …4wf8, à trancher par le propriétaire ; rien changé |
| 2 | Q4 Urlaub sans Vertragsart | correctif sur **a/l-refus-9b-34-1111 @d74bcfc506** (A.chef-lib), pas sur ba-03 ; app_config au calcul, AUS par défaut | — | 10/10 ; lohn+abwesenheit+l-refus-9b 386 f / 3558 verts sur prod33+d74+ba-03 | RENDU A …qjsg ; pas de branche q4 |
| 3 | DÉFAUT 1 deux juges | banc des écarts É1–É4 ; É4 (clés à l'ancienne graphie) corrigé derrière AUS `lohn:bestaetigt_ein_richter` ; écart nommé au Prüfassistent (⚖) | m1/ba-11-bestaetigt-1112 | bestaetigt-zwei-richter-1112 13/13 ; lohn+bestaetigung+statistik 4529/4530 (1 rouge réparé, voir ci-dessous) | part lib → FAUTE A.chef-lib |

## Écarts des deux juges (prod 33)
- É1 aktuelleVersion ≠ v : planning oui, paie non (woche.js:159-163 vs bestaetigung/logic.js:214). Latent (aucun producteur). Patch lib.
- É2 porte non branchée : planning oui, paie non (woche.js:129, :125). Monde hors app.
- É3 « nur bestätigt » = aus sans effet quand la porte est branchée (woche.js:899). À trancher par A.
- É4 clé à l'ancienne graphie : planning oui, paie non. AN → oui/oui.

## Infraction déclarée à M1
`vitest run src/modules/statistik` a lancé deux bancs Chromium headless (c-stat-04, c-stat-09 ; page locale, VITE_SUPABASE_* retirées)
alors que la garde @6dfaaf9adb n'est pas dans l'arbre. Arrêté ; suites rejouées sans les 136 bancs navigateur.

## Rouge connu sur m1/ba-11-bestaetigt-1112
echtzeit-karte-vollstaendig : src/lib/echtzeitKarte.js doit recevoir la ligne générée `"lohn:bestaetigt_ein_richter": [["lohn"]]`
(src/lib, posée par A.chef-lib).

## POINT D'ARRÊT
Fait : 1 (lecture + banc), 2 (vérifié), 3 (banc + part lohn + fiche). En attente : décision du propriétaire sur ⑤ vs « heure par heure » ;
A.chef-lib pour É1 et la ligne d'echtzeitKarte ; A pour É3. Rien en prod ni au staging.
