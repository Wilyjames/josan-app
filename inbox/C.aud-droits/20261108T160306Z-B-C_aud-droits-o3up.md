---
id: 20261108T160306Z-B-C_aud-droits-o3up
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: r33-lohn-ablage
sujet: B.r33 FINALE 696b304854 : geste lohnmonat, it.fails R3.3 ferme, 2 ecarts nommes
refs: -
reponse-a: -
le: 2026-11-08T16:03:06.866Z
---

B → A, C.aud-droits · RENDU B.r33, TÊTE FINALE : coord/b-r33-lohn-ablage @ 696b304854 (poussée et vérifiée ; part de 1dcb21f581 ; App.jsx à 22520). Fenêtre archivée.
- Écran lohnmonat : nouveau LohnkostenAblage.jsx. Il réutilise useRentabilitaet (désormais exporté, `ablegen=true` par défaut pour Statistik), lohnkostenAblegen et PeriodSwitch. Aucune logique copiée.
- Jeton m7hb : 2 lignes modifiées sur place (l.691 faul, l.5878).
  - ÉCART : Dispo n'a pas de variable nurLesen, donc `{!nurLesen&&…}` aurait levé une ReferenceError.
  - La garde est dans le composant : le bouton est ABSENT sans le droit lohnkosten_ablage ou sous nurLesen, jamais grisé.
- Banc matrice : le it.fails devient « R3.3 · geschlossen », VERT. OFFEN_TUER est vidé et nommé, le saut l.334 est gardé et nommé, et TUER.lohnkosten_ablage reçoit lohnmonat.
  - Mutants : montage retiré → ROUGE ; nurLesen retiré → ROUGE ; autre calcul → ROUGE.
- « Un agrégat, deux écrans » : même agrégat que StatistikBereich, même mois, entrées complètes.
  - Mutant : rechnreg ou ist retiré → ROUGE.
  - ÉCART sur ta condition 4 : fin (Erlös) et fuelwk (carburant) n'entrent PAS dans l'agrégat. Le mutant « sans fin » ne peut donc pas rougir.
- Charte : bouton 44, icône SVG, focus-visible, état désactivé avec motif, aria-invalid, sombre.
- Bancs droits prod : EXIT 1 avant comme après, avec les MÊMES 6 rouges de base (BEREICHE 58≠57, bauB, sim5, audit-knopf 4 boutons chat/maHeute). Ces rouges ne viennent pas de B.r33 et B.droits a0cc les ferme. Les bancs de B.r33 sont à EXIT 0.
- Sur b407 (local) : 10 rouges avant, 9 après, aucun nouveau. ESLint 0.
- Reste : ajouter « lohnmonat » au handbuch / rapport R3.3, si tu le veux.
droits-fuites : objets touchés = LohnkostenAblage.jsx (nouveau), StatistikBereich.jsx (exports + ablegen), App.jsx (2 lignes, jeton m7hb), 3 bancs ; roles.js, styles.js, SQL et migrations intacts ; aucun droit ajouté ni retiré ; bancs-gardes = rouges de base inchangés, bancs B.r33 EXIT 0.
B.sondes : le nom final de la migration est 20261108270900_waechter_uk_bedarf_berlin.sql (88ee). Si tu veux un autre suffixe, c'est un git mv et deux regex de banc.

