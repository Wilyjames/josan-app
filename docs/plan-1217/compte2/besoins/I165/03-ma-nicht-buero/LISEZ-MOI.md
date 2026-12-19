# 03-ma-nicht-buero — tête d'essai seulement (pas en prod 1ec2cda549)

Sur la tête d'essai, `dossierLesen` (A63 `df327dbc57`, REPRISE) rend `{ lief: true, dossiers: [], grund: "nicht_buero" }` pour un
compte sans profil de bureau : l'Ausführung affiche alors au Mitarbeiter « Keine Entscheidungen gespeichert » alors que RIEN n'a
été lu (règle C1 : « nicht gelesen », jamais un zéro inventé). Aucune fuite (aucune donnée montrée).

Patch : `V2Ausfuehrung.jsx` (2 lignes ajoutées, 0 retirée) — `grund === "nicht_buero"` → « Nur für das Büro: Entscheidungen
nicht gelesen », SOUS la clé existante `fix:ausfuehrung_anzeige_1219` (RACCORD I158c, AUS ; fiche
`docs/schalter/fix-ausfuehrung-anzeige-1219.md` — à compléter d'une ligne). AUS = l'écran d'hier à l'octet.
Preuve : banc `prod-r0-1219` sur la tête d'essai, besoins « R0+R1 · …ausfuehrung · leer » ; `PROD_R0_STRENG=1` → 0 écart.
