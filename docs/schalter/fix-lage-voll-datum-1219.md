# fix:lage_voll_datum_1219

**Clé** : `read_from["fix:lage_voll_datum_1219"]` = "an" (`schalterAn`, `src/lib/schalterKarte.js`). Livrée AUS.
**Profil** : tout profil qui voit la Lage V2 complète (`concept:v2_ecran_lage_voll_1218`) ; la clé ne change pas qui la voit.
**Rückweg** : clé absente, illisible ou différente de "an" (« aus », « AN », « ») → `V2LageVoll.jsx` écrit `q.stand` et
`ex.stand` tels quels, comme avant : rendu identique à l'octet (prouvé dans un arbre jetable, 72 rendus × UTC et Berlin).

**Pourquoi** : règle d'écran n° 4 du Chef (aucune date ISO à l'écran, TT.MM.JJJJ). La Lage complète affiche
« Stand: 2026-12-18 » (banc `c2-regles-ecran-1219`, entrée GEERBT V2LageVoll ; constat I158, besoins/I158).

**Ce que fait la clé** : `src/modules/v2/ansicht/lage/V2LageVoll.jsx`, trois lignes EXISTANTES complétées (aucune ligne
ajoutée, banc montages-c2-1219 ④ ; `_montagesFremd.js` régénéré par `scripts/c2-montages-fremd.mjs`) :
- la ligne d'import de `tt` reçoit `schalterAn` et `anzeigeDatum` (`src/modules/v2/zeit/anzeigeDatum.js`, livré par I158) ;
- l.56, en-tête : `Stand: {anzeigeDatum(q.stand)}` ; l.133, volet Experte : `<dd>{anzeigeDatum(ex.stand)}</dd>`.
  « 2026-12-18 » → « 18.12.2026 » ; « 2026-12-18 21:50 UTC » → « 18.12.2026, 22:50 » (heure de Berlin) ; un texte déjà
  allemand reste tel quel ; valeur absente → « nicht gelesen ».

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucune horloge nouvelle ; aucune paie ; aucun fichier
épinglé touché ; pas de lookbehind.

**Banc** : `src/modules/v2/ansicht/lage/__tests__/lage-voll-datum-1219.test.jsx` (① AN, ② AUS : quatre valeurs).
