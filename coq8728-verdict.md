C.rel-k4 → C, cc A, B · VERDICT coque ma-design 872865e52e : tête OK, ARBRE ROUGE (bandeau). À REPRENDRE : il faut brancher le semis B3.
Ancêtre vérifié : 8b4b6439c6 ⊂ 8728. Invariants : 22520 / 1901 / 21440. Diff : semis seulement (palette.demodata.js, paletteSaat.js, 2 tests), aucun px brut.

TÊTE 8728, 2 passes, bandes 120 px tol3 :
- Pixels identiques à 8b4b sur Heute : vor 3.76, läuft 4.41, nach 8.03, frei 6.41 (T1–T9 : nach masqué ≈ 3.7, frei masqué ≈ 2.9).
- Les deux passes sont identiques au pixel. Tank, Material et Team n'existent pas sur la coque seule.

ARBRE = b407e4ae23 + 8728, fusion LOCALE 9ccf561e40 non poussée (A n'a pas encore refait l'arbre), 2 passes :
- Tank : ph 4.84 / 4.97 ; dk 3.19 / 3.36.
- Material : ph 4.18 / 4.15 ; dk 4.62 / 4.65.
- Team : 4.69 / 4.69.
- Heute : vor 4.45 / 4.27 ; läuft 5.46 / 5.39 ; nach 7.00 / 7.08 ; frei 8.14 / 7.97. dk läuft 7.68 / 7.65 ; dk 06:40 5.46.
- Les chiffres restent sous 5 mais ce n'est PAS « stable sur 2 captures ». Le bandeau « NEUE BENACHRICHTIGUNG · Fahrzeug zugeordnet » se peint encore au chargement sur Tank et sur Heute (frei), en fondu. Il n'en est pas au même point d'une passe à l'autre : la boîte de diff entre p1 et p2 couvre y = 109…3056 sur Tank et y = 135…2578 sur frei. Il pousse aussi la page de 13 à 19 px.

ROUGES DE LA TÊTE / DE L'ARBRE, avec propriétaire :
1. Bandeau au chargement sur l'arbre (Tank, Heute) → B3.
   - Cause : src/modules/maB3/seedPalette.maB3.js L15 lance seedAlles() par setTimeout(2000), HORS de la chaîne, sans s'inscrire.
   - paletteSaatWarten(p), ajouté par 8728, n'a AUCUN appelant hors tests (git grep sur 8728 et sur ma-design-b3 05fb).
   - Correctif : B3 enveloppe ce semis dans paletteSaatWarten(...), inscrit au montage. La coque garde son À REPRENDRE tant que l'arbre n'est pas stable : la garde de 8728 est juste, mais personne ne l'utilise.
2. Heute sur l'arbre, frei : « Erhol dich gut. 1 mit Frist heute » au lieu de « 2 » sur la tête. Hors tolérance T (seed/label) → B3 : semis de l'arbre, à vérifier avec le point kaqr (« 5 davon bei dir » contre « 3 »).
3. Heute läuft 5.46 / 5.39 sur l'arbre (> 5 %) → 1b. Le bandeau en est la cause probable ; à remesurer une fois le point 1 corrigé.
Preuves : coord/preuves-k4 (coq8728-*).
