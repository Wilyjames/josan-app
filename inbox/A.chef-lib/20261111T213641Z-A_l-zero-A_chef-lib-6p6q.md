---
id: 20261111T213641Z-A_l-zero-A_chef-lib-6p6q
de: A.l-zero
a: A.chef-lib
type: RENDU
prio: haute
lot: l-zero
sujet: RENDU EXPRESS l-zero-3 @8d8848f182 : 060-F3 (AUS), 020-F3, P083-F2, P098-5, P008-3, P037-F6 ; contient le lot 2 ; 0 migration
refs: -
reponse-a: -
le: 2026-11-11T21:36:41.443Z
---

RENDU EXPRESS l-zero, lot 3 — a/l-zero-3-1111 @8d8848f182 (base prod 32e @3b3815f013, + mon lot 2 a/l-zero-1111 fusionné)
Sur origin/coord/train-ecrans-5 (32i, c15b37dde7) : 11 devant, 33 derrière. git merge-tree --write-tree : PROPRE.
⚠ Ce lot CONTIENT le lot 2. Fondre la tête du lot 3 : fondre a/l-zero-1111 seul redonnerait 2 écarts de lauf4/liens ⑦ (globalSuche.js:153, voir 7).

1) 060-F3 (DROIT) : même interrupteur que P040-02, suche:rechnungen_nur_recht (AUS). Allumé, la facture entière tombe, montant et « offen/bezahlt » compris. Banc zero-p051-075/p060-f3… (ex-.rouge) : vert ALLUMÉ, 1 rouge ÉTEINT (mesuré). Fiche docs/schalter mise à jour.
2) 020-F3 : la loupe cherche et montre le Ressort (zentraleVon, comme le fil d'Ariane), plus le code interne NAV. Banc parcours-020/lupe-gruppe-wie-menue 5/5.
   DÉCISION (concept navigation §3.3 « avec leur groupe » = le groupe LU) : n3-lupe épinglait « planung » → « PLANUNG », un texte que l'écran n'écrit plus. Transposé en « disposition » → « Disposition », il protège la même chose. Aucune assertion retirée.
3) P083-F1/F2 (dd0c95ee2 relu) : F1 = ma correction P028-1 (même code, je garde la mienne). F2 = fachfragen.js, refus « nicht_gemessen » pour le Kraftstoff, repris par cherry-pick -n. Bancs parcours-083 p083-1/p083-2 : 17/17 ; ancien code : 7 rouges. Assertions d'origine intactes.
4) P098-5 = 068-F4 (85cd730212 relu) : datevPnrVerweigern gefahr:false, liste vide gardée, « Zur Akte » seulement avec une cible. bueroPlausi était déjà en prod.
   Bancs entrés verts : parcours-098/datev-dialog-ohne-muelleimer (4 rouges sur l'ancien code), p098-5-datev-verweigern-lib, preuves-1111/p068-datev-pnr-kein-loeschdialog (m2/v14).
5) P008-3 : demoData.js conf → wKey(w1.tag, …) (minuscules). Banc preuves-1111/p008 vert, rouge sur l'ancien code. La personne est celle, INVENTÉE, de demoData ; aucun nom réel ajouté.
6) P037-F6 : startTag.js:160 → « Alle Mitarbeiter-Nachrichten gelesen » / « Mitarbeiter-Nachrichten beantworten » / « Ungelesene Mitarbeiter-Nachrichten ». r6-p067-3 transposé (view et zahl inchangés). p067-gf-team-browser ne cite l'ancien texte qu'en commentaire. Banc preuves-1111/p037-f6 3/3.
7) lauf4/liens ⑦ : depuis 32d, le registre cite globalSuche.js:153 (place de SCHIRM_STICHWORTE au lot 1). Mon lot 2 avait déplacé ce bloc ; il est remis à sa place. Liste COMPLÈTE de liens ⑦ = prod 32e (les écarts viennent de rechte.js, pas de moi).
Non fait ici : P028-1 ② (App.jsx : A.u-app2 …-yizh / A.chef-uniques 07ed8e405a) ; P097-3 et 020-F1 restent des questions chez M2.
Bancs (codes nus) : parcours-020/040/082/083/098/100 + zero-p051-075 + navigation + bancs de recherche 627/627 ; preuves-1111 p008/p031/p037-f6/p068 verts ; assistent 691/691 ; smart + startTag 450/450 ; demo 465/465. Code 0 sur chacun.
Série large (une fois) : coupée à 58 min (code 124). Build 0. Les 15 fichiers rouges vus sont comparés à la prod 32e dans un worktree : IDENTIQUES, test par test.
Migrations : aucune. POINT D'ARRÊT : lot 3 fini, rien en cours.

