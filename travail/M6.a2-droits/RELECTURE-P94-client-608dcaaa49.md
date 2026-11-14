# Relecture tierce P94 client — m3/t42c-ln-a-1114 @608dcaaa49 (M6.a2-droits, 18:46Z)
Verdict : OUI. (Ma relecture précédente @a13287cd65 était NON : 1 rouge catalogue + point ② « sans drole → kein_recht ».)

## Code (sakraAendern.js)
- l.72 darfSakraAendern : `!!drole && rechtOderStandard(...)` → plus d'appel sans profil (A2-droits-01).
- l.141 sakraLnAendern : repli `|| null` au lieu de « mitarbeiter » → darfSakraAendern(null) = false → refus kein_recht.
- l.198 sakraFaeden : repli `|| null` → aucun fil sans profil.
- LN_SAKRA_AENDERN_STANDARD = ["mitarbeiter"] = standard du catalogue au cand42 (rechteKatalog.js:134) et SERVER_GEPRUEFT l.178 : listes égales.
- Toujours sous ln:sakra_aendern (AUS) : AUS = porte d'hier. Commits : auteur M3.lnp3, 0 ligne d'attribution.

## Essai sur le 42 (à blanc, rien poussé)
- cand42 @30d8f7acd0 + merge normal de m3/t42c-ln-a-1114 → @c2f3f0f334, sans conflit.
- 83 fichiers (p94, sakra, w4-rechte-*, c15-e21, e2-stammdaten, lecteurs de MaDokument/DokumentAnsicht/sakraAendern), piège v2, env -u VITE_SUPABASE_*, TZ=Europe/Berlin : tentatives sortantes 0.
  1312 passés, 5 sautés (fichiers .rouge, voulus), 5 rouges DÉJÀ LÀ sur le 42 nu (vérifié sur @30d8f7acd0 seul, même résultat) :
  audit-schirm-rendu ×3 (UnterkunftBereich), k436-gemeldet-nur-doppelschicht ②, LOW-dateien-datencenter S102-3. Aucun n'est à P94.
- p94-sakra-aendern 6/6 (dont ⑥ sans profil → kein_recht) ; p94-sakra-ln-aendern-pglite 9/9 ; le rouge catalogue (w4-rechte-listen / c15-e21) est LEVÉ.
- E66 : 3 fichiers navigateur écartés et rendus à nav37 : hotfix-sakra-team-1113/sakra-team-browser.test.js, hotfix4-signatur-pad-layout.test.jsx, v10.ladewache-echter-geste.test.js.

## Écart déclaré
Une première passe a pris ces 3 fichiers navigateur (oubli du filtre E66) : 51 tentatives vers des hôtes google (Chromium), toutes REFUSÉES par le piège, rien n'est sorti. Résultats de cette passe jetés ; les chiffres ci-dessus viennent de la 2e passe, sans eux.
