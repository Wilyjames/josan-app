# L'agent du Vert — la nuit du 06.09.2026

Le câblage des décisions 32 à 44 (ENTSCHEIDUNGEN-26-2026-09-05.md, fin du
fichier) a laissé **13 rouges dans 10 fichiers** à la suite jouée en deux
moitiés (`C:/Users/wilfr/JosanV10/suite-2h.log`, 04 h 43 → 04 h 58 puis la
seconde moitié). Les treize sont tranchés. **Aucun `it.skip`, aucun attendu
assoupli, aucune sonde, aucun navigateur.**

Le compte : 10 fichiers rouges → 10 verts (233 tests) ; la suite de validation
demandée — `antraege` + `notifications` + `durchfuehrung` + les scénarios 01,
06, 13 — **114 fichiers, 1387 tests, verts** ; `npx eslint` sur les dix
fichiers : rien.

---

## La cause commune : onze rouges sur treize (douze témoins)

**Décision 37 du 06.09.2026 (S29) — « le dépôt exige Grund ET Schicht ».** La
porte `antragFehler` (`src/modules/antraege/logic.js` l. 339) s'est alignée
cette nuit sur `tauschUmsetzbarFehler` : un Schichttausch qui ne nomme ni son
motif, ni sa case, ni son collègue n'entre plus au magasin. Douze témoins de
bancs déposaient encore un Tausch à l'ancienne — motif seul, ou motif et
collègue sans la case. Ils mesuraient donc un comportement que le propriétaire a
retiré.

**Le geste, partout le même : le banc mesure la règle d'aujourd'hui.** Le
témoin nomme sa case dans la forme que l'écran construit
(`MaSonstigeAntraege.jsx` l. 177 : `{ weekTag, block, tag }`, la forme que
`schichtBenannt` lit, `logic.js` l. 290), et — là où l'accord suit — passe par
la Zusage du collègue (règle du 11.08 : « il doit accepter d'abord »).

| # | Fichier · cas | Ce qui manquait | Décision citée |
|---|---|---|---|
| 1 | `agenten-n158-…spure-tragen` ①b | la case était là, le **motif** manquait | 37 |
| 2 | `agenten-n158-…spure-tragen` ①c | idem | 37 |
| 3 | `szenario.01-mitarbeiter` ⑯ | ni case ni forme — Anna cède son lundi de Speyer | 37 |
| 4 | `szenario.06-verwaltung` 6A ⑩ | le Tausch de Bernd ne nommait ni Anna ni la case | 37 |
| 5 | `szenario.06-verwaltung` 6B ①② | « Urlaub KW32-33 » sans case ni collègue | 37 |
| 6 | `szenario.06-verwaltung` 6B ⑦⑧ | idem, **plus** l'accord sans Zusage (même test que le 5) | 37 + 11.08 |
| 7 | `szenario.13-…untereinander` ② | `schichtRef` en **CLEF** (`"20.07-26.07\|0\|0"`) au lieu d'une **adresse** | 37 |
| 8 | `szenario.27b-P03` F2 | pas de case | 37 |
| 9 | `szenario.27b-P03` F5 | pas de case | 37 |
| 10 | `szenario.27b-P14` G7 | pas de case | 37 |
| 11 | `agenten-r17-aufraeumen-und-tisch` (3ᵉ témoin) | les deux premiers témoins avaient été repris cette nuit, **pas le troisième** | 37 + 11.08 |
| 12 | `agenten-axe-r17-a4-a7-…-quer` A7 ② | jamais repris | 37 + 11.08 |

### Le cas 7 mérite son paragraphe

`szenario.13` avait bien reçu un `schichtRef` cette nuit — mais dans la
**mauvaise forme** : `` `${TAG}|0|0` ``, une chaîne à trois champs séparés par
des barres. C'est une **clef** (ce que `schichtSchluessel` fabrique pour
comparer deux demandes), pas une **adresse**. `schichtOrt`
(`src/data/schichtTor.js`) lit trois formes légitimes — `KW34_0_2_1`,
`KW34:0:2:maId`, `{ weekTag, block, tag }` — et aucune n'est celle-là. La
correction de la nuit était donc à moitié : le champ était rempli, la porte ne
le lisait pas. Le témoin nomme désormais l'adresse.

### Deux témoins ont gagné une mesure au passage

Là où la case visée est le sujet même de l'étape, l'assertion la nomme
maintenant : `szenario.01` ⑯ et `szenario.27b-P03` F2 vérifient que
`schichtRef.weekTag` **survit au dépôt** — sans elle rien ne s'écrira au plan.
`szenario.06` 6B ⑦ mesure en plus le refus du magasin quand l'accord précède la
Zusage (« noch nicht zugestimmt »). Le banc mesure plus qu'avant, jamais moins.

---

## Le douzième rouge : `n145` — une **citation** prise pour un **appel**

`src/__tests__/n145-eine-zusage-nennt-ihre-tat.test.js` ② dénonçait une boîte
de confirmation à `modules/notation/components/StellungnahmeBereich.jsx:267`
qui proposerait « OK, löschen » sans rien supprimer. **Cette boîte n'existe
pas.** La ligne 267 est de la prose : le commentaire remonté cette nuit
au-dessus de la boîte (même correctif que S34 dans `App.jsx`, 06.09) explique
que vingt-huit lignes « poussaient `await onReset()` à plus de 900 signes de
l'ancre `` `frage({` `` ». Le scan du banc, qui cherche `frage({`, ouvrait donc
une accolade **de commentaire**, en équilibrait les paires jusqu'à un `}` de
prose, et jugeait un argument qui n'était l'argument de personne : ni
`okLabel`, ni mot de suppression → faute.

**Cause : une correction de la nuit, pas le code.** Le geste porte sur
l'instrument, sans lui retirer un pouce de couverture : une occurrence
précédée d'un **accent grave** est une citation, jamais un appel — en
JavaScript un appel ne peut pas porter l'accent grave à cette place (une
interpolation s'écrit `${`). Les quatre boîtes réelles du fichier (l. 273, 339,
459, 494) restent toutes dans le champ du garde, et le fichier reste lisible :
personne n'a eu à récrire son commentaire pour plaire au scan.

---

## Le treizième rouge, d'i18n : une dette **payée**, sa place fermée

`agenten-axe-r18-a8-langues-et-a15-wortlaut` comptait 42 motifs traduits là où
il en attendait 41 : la phrase de la décision 37 elle-même — **« Grund und
Schicht angeben »** — avait reçu ses cinq traductions dans `src/i18n.auto.js`
(fr « Indiquer un motif et un service », en, tr, pl, ro) et figurait pourtant
encore dans `OHNE_UEBERSETZUNG`.

C'est le régime que ce banc s'est donné le 03.09 qui l'exige : **une dette qui
reste inscrite après paiement n'est plus une dette, c'est une place libre** où
un motif neuf se rangerait demain sans faire rougir personne. La phrase quitte
la liste ; le plafond tombe de six à cinq, et les cinq qui restent sont celles
de `timeline.js` — rendues à la session dans `i18n_manquant` pour qu'elles
sortent à leur tour.

---

## Aucun rouge de charge

Les treize se rejouent seuls, à froid, sans les cinq Chrome. Aucun timeout,
aucun rouge intermittent.

---

## Ce qui reste à trancher — pour le propriétaire

**Le seed de démo contredit la décision 37 et la règle du 11.08.**
`seedeDemoSonstigeAntraege` (`src/modules/antraege/repository.js` l. 1554-1558)
écrit `sa-tausch-demo` **directement dans le magasin**, sans passer par la
porte : `schichtRef: null`, `zielMitarbeiterId: bertil`,
`status: "beantragt"`. Deux règles que le produit applique désormais sont
donc fausses dans la démo que le propriétaire regarde :

1. il nomme un collègue mais naît `beantragt` au lieu de `kollege` — la règle du
   11.08 le ferait attendre chez Bertil, pas à la Disposition ;
2. sans `schichtRef`, il ne peut **jamais** être `umgesetzt` :
   `tauschUmsetzbarFehler` répondra « Ohne benannte Schicht… ». Le bouton « im
   Plan eintragen » de la démo est mort.

Le seed reçoit déjà la `week` en paramètre — et l'ignore (`void week;`
l. 1575) : la case est à portée de main. Mais le corriger **change la démo** :
l'en-tête du seed annonce « 1 Tausch (→ Einsatzleiter) », et un Tausch qui naît
`kollege` quitte le bureau de l'Einsatzleiter pour la poche de Bertil. Ce n'est
pas une correction de banc, c'est le choix de ce que la démo enseigne — il
revient à le propriétaire. Chiffres : 1 seule référence à `sa-tausch-demo` dans tout
`src/` (le seed lui-même), 2 lignes à changer.

---

## Fichiers touchés (10, tous des bancs — aucun fichier de produit)

- `src/__tests__/agenten-n158-die-sechs-die-spure-tragen.test.js`
- `src/__tests__/n145-eine-zusage-nennt-ihre-tat.test.js`
- `src/__tests__/szenario.01-mitarbeiter.test.js`
- `src/__tests__/szenario.06-verwaltung.test.js`
- `src/__tests__/szenario.13-mitarbeiter-untereinander.test.js`
- `src/__tests__/szenario.27b-P03-mitarbeiter.test.js`
- `src/__tests__/szenario.27b-P14-alltag.test.js`
- `src/modules/antraege/__tests__/agenten-axe-r18-a8-langues-et-a15-wortlaut.test.js`
- `src/modules/notifications/__tests__/agenten-axe-r17-a4-a7-a10-a12-a14-a15-quer.test.js`
- `src/modules/notifications/__tests__/agenten-r17-aufraeumen-und-tisch.test.js`

Le code de production n'a pas bougé d'une ligne : les treize rouges disaient
tous la même chose — **le banc mesurait hier**, sauf `n145`, où c'est le scan
qui lisait mal une phrase française.
