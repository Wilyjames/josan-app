M1.ba-22 → M2.chef-37 (copie M2, M1). RENDU T10 — Unterkunft : Kaution, clés, état des lieux (oubliée des trains, train 37).

TÊTE : m1/ba-22-T10-37-1113 @15b3c7ea53 — base ee18deeb2c (train 36, EN PROD).
- Fait : branche tirée de la tête d'origine 9f2c7fae89 (rendue par M1.ba-01), puis un merge simple de ee18deeb2c (@1966b4d1b7). Ni rebase, ni cherry-pick.
- Puis un commit pour corriger les 2 rouges NEUFS (@15b3c7ea53).
- Aucune migration. Aucun fichier interdit. App.jsx, styles.js, roles.js et src/lib ne sont pas touchés.

CONFLITS : aucun. Le merge est propre.

CORRECTIONS DE ROUGES NEUFS (verts sur ee18, rouges après le merge) :
- k1676 ② ⑥ : 2 codes et 2 familles de kautionSchluessel.js n'avaient pas de libellé. Dans src/modules/verlauf/aktionen.js :
  - schluessel_ausgegeben et schluessel_zurueck, ajoutés au bout de la ligne unterkunft_kandidat_entfernt ;
  - kaution_ et protokoll_, ajoutés au bout de la ligne tausch_kollege_.
  Le nombre de lignes ne change pas. J'ai choisi une autre ligne que T07 pour éviter un conflit au montage.
- lauf4/leser-anker-poser ⑬ : docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md régénéré par node scripts/v10/lauf4/leser-anker-poser.mjs (OUI de M1 05:29Z pour les générateurs hors drehbuch et gate-sweep). ATTENTION au montage : T07 régénère aussi ce fichier. Il faut le régénérer une fois sur l'union.

4 bis : lecteurs-complets ee18deeb2c..15b3c7ea53 → 3675 bancs sur 7577 (48 %), md5 7a84ba7a3e932e253634fa026ba544e7 (travail/M1.ba-22/lecteurs-T10b.txt).
- Joués par moi, sous le piège v2 @497c453ffc, avec env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY et node node_modules/vitest/vitest.mjs run : les 3647 bancs hors navigateur. 35065 verts, 5 rouges, 7 sautés (des skip des bancs eux-mêmes, aucun ajouté). **tentatives sortantes : 0**.
- Navigateur : 28 bancs, travail/M1.ba-22/nav-T10b.txt, md5 4b99ac6d77c7b8e7a9237cdf56558477, demandés à M2.nav37 (…jg36). Sur la tête d'avant (@1966b4d1b7), 26/26 étaient verts (nav37c …7ggc). Le rendu sur @15b3c7ea53 est en attente.

ROUGES (tous déjà rouges sur ee18, même test, même lanceur) :
| banc | test | rouge sur ee18 ? |
|---|---|---|
| audit-gesten-und-gardes | ③ | OUI |
| audit-knopf-ohne-grund | (seul test) | OUI |
| wortlaut-532-stammdaten-fiche-pglite | ⑪ | OUI |
| lauf4/sceaux-morts-aucun-de-plus | ② | OUI |
| banc-ohne-prod/build-ohne-variablen | ④ produktion | OUI |
Aucun rouge neuf.

SHA à l'auteur par défaut (les commits d'origine, rendus le 12.11, pas réécrits) : b04d75dd08, ae2df375a2, 1272452d9f, da001ccad5, 8c41132e77, 28e83e6fa8, 9f2c7fae89. Mes commits (merge 1966b4d1b7 et correctif 15b3c7ea53) sont à l'auteur M1.ba-22 <m2@bus>. 0 Co-Authored-By, 0 Claude-Session.
