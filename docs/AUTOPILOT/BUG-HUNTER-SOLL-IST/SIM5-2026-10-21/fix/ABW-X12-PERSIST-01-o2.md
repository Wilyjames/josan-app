# ABW-X12-PERSIST-01 — TRANCHÉ : pas un défaut pour le volet inter-appareils ; le volet par compte est CORRIGÉ

**Ligne** : O2 les règles · **Verdict** : **TRANCHÉ par le propriétaire** (le `SOLL_TO_DECIDE`
d'O1 a reçu sa réponse) · **Reproduit** : oui, rouge d'abord sur le volet corrigé.

O1 avait posé la question en trois réponses (`fix/ABW-X12-PERSIST-01.md` §5) et
recommandé **(c)**. le propriétaire a tranché **(c)** le 21.10 au soir (CONSIGNES §0 bis).
L'écart se sépare donc en deux, et les deux moitiés sont closes de deux façons
différentes — c'est tout l'objet de ce fix.

## 1. Le volet inter-appareils — PAS UN DÉFAUT, c'est la règle

Le Soll de X12 demande « aucune valeur seulement locale ». Wortlaut n°208, le propriétaire,
12.09.2026, dit l'inverse pour ce réglage : « **la langue se change aussi
localement.** » La décision (c) **maintient** Wortlaut 208 : la langue d'un profil de
bureau reste à l'appareil et **ne suivra pas** la personne d'un poste à l'autre.

C'est donc **la règle, pas un défaut**, et c'est le propriétaire qui l'a dit. La mesure de S5
était exacte ; ce qu'elle a vu est le comportement voulu.

**Ce que la réponse (b) aurait coûté**, et pourquoi elle n'a pas été prise : un champ
`sprache` dans le compte de bureau, une table et une migration côté serveur, et une
règle d'arbitrage quand l'appareil et le dossier diffèrent. Une décision
d'architecture, pas un correctif de passage.

Les clauses ① à ⑥ du banc — celles d'O1, **intactes** — prouvent que cette règle
tient toujours après mon geste :

- ② `ohneAnzeige` retire bien `lang` de ce qui part au magasin partagé (Wortlaut 207) ;
- ③ la clef retirée, l'écran repart à la langue de la maison : **aucune relecture ne
  vient d'ailleurs** ;
- ④ la seule langue qui voyage est celle de la MAISON, posée par l'administrateur
  (`app:ui.standard`) ;
- ⑤ `App.jsx:3089` : l'écran du salarié lit son dossier, tout autre profil lit
  l'appareil.

## 2. Le volet « par compte » — CORRIGÉ

La même décision ferme l'autre moitié : si la langue reste à l'appareil, elle ne doit
au moins plus **traverser les personnes** sur cet appareil. C'est le dommage réel que
S5 a mesuré (`ABW-X14-ACCOUNT-02` : « le premier compte choisit `ro`, le second
arrive en `ro` »).

**Le correctif, les preuves, les bancs, le rejeu et les deux coutures routées à O1
sont décrits en entier dans `fix/ABW-X14-ACCOUNT-02-o2.md`** — une seule décision,
un seul geste, un seul dossier technique. En résumé :

- `src/lib/geraete-konto.js` (neuf) : seule autorité du cloisonnement ; deux champs
  réservés **dans** la clef, aucune clef nouvelle, aucune forme nouvelle pour ses
  lecteurs ; le réglage de celui qui part est **garé**, pas effacé ;
- `src/lib/ui-schrift.js` : les cinq accès directs passent par ce module ;
- banc : `src/__tests__/sim5-x12-die-sprache-eines-bueroprofils-wohnt-am-geraet.test.js`,
  **5 rouges → 14 verts** ; voisins du domaine : 264 fichiers, 3847 verts ; Gate
  Sweep 673 portes, **0 rouge**, registre inchangé.

Preuves : `evidence/ABW-X12-PERSIST-01/fix/rouge.txt` et `vert.txt` (les mêmes
sorties que X14-ACCOUNT-02 : le même banc porte les deux volets).

## 3. Le blanc d'O1 que je ne ferme pas non plus

**BL-X12-02** — « relire dans une VRAIE nouvelle session, sur un autre appareil » —
reste **ouvert**, et pour la même raison qu'O1 : une ligne de correction n'a aucun
compte staging (CONSIGNES §0). Mon banc prouve le mécanisme ; il ne remplace pas un
second appareil réel.

Il change toutefois de sens : puisque (c) est tranchée, ce second appareil doit
désormais montrer que la langue **ne suit pas** — c'est une confirmation de la règle
qu'on attend de lui, plus la mise en évidence d'un manque.

## 4. Une précision d'O1 que je confirme

O1 note que le `ist` de S5 (« aucune relecture ne vient d'ailleurs ») omet un étage :
`app:ui.standard`, le standard de l'administrateur, qui **voyage** et porte bien
`lang` (`ui-schrift.js:321`). Il est simplement vide sur le staging, d'où le retour
à l'allemand. C'est la langue de la **maison**, pas le dossier d'une personne : la
conclusion de S5 tient entièrement, et le correctif ne touche pas cet étage —
clause ④ du banc, intacte.
