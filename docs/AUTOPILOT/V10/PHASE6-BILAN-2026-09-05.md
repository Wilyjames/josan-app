# PHASE 6 — BILAN (05.09.2026, agent « Vert »)

**À BLANC, du début à la fin.** Aucune sonde SCHIRM, aucun navigateur, aucun
serveur local, aucune capture, aucune comparaison à l'écran. Les seules preuves
invoquées ici sont `npx vitest run`, `npx eslint src` et `npm run build`.

## Le bilan, en trois lignes

| | Passage unique (18 h 38 → 18 h 51) |
|---|---|
| Fichiers de bancs | **0 rouge** / 1354 |
| Mesures | **0 rouge** / 17 824 |
| Durée | 752,34 s |
| Code de sortie | **0** |

`npx eslint src` : **muet** (exit 0 — une seule note de Babel sur la taille
d'`App.jsx`, aucune règle enfreinte).
`npm run build` : **passe** (833 modules transformés, `✓ built in 3.48s`,
Service Worker étampé `BzIW4sN0`).

Journaux du passage : `C:\Users\wilfr\JosanV10\p6-vert.log`,
`p6-eslint.log`, `p6-build.log`.

**L'arbre est vert du premier coup — aucun rouge à réparer.** Il l'était déjà à
`6e2f4dc8` avec 1351 fichiers / 17 753 mesures ; les quatre chantiers de la
phase 6 ajoutent **3 fichiers de bancs et 71 mesures**, toutes vertes, et les
dix clefs posées au dictionnaire n'ont fait bouger ni le compte ni la digue.

---

## 1. Le dictionnaire — les trois clefs de la phase, posées dans les cinq langues

Les correcteurs n'écrivent pas dans `src/i18n.auto.js` : ils rendent leurs textes
neufs en `i18n_manquant`, et c'est cet agent qui pose. Trois phrases sont entrées
en tête de chacun des cinq blocs de langue, au format que `i18n.doublons` exige
(indentation de quatre, une paire par ligne) ; aucune n'existait déjà nulle part.

| Clef (allemand de source) | Née dans | Chantier |
|---|---|---|
| `Heute läuft schon ein Vorschuss-Antrag — bitte diesen ändern statt einen zweiten zu stellen` | `modules/antraege/timeline.js:386` | décision 9, sa portée réelle |
| `bereits erfasst — ein Tag zählt nie zweimal` | `modules/abwesenheit/logic.js#UEBERSCHNEIDUNG_TEXT` | S36, 3ᵉ ouverture |
| `bereits beantragt — ein Tag zählt nie zweimal` | `modules/abwesenheit/logic.js#UEBERSCHNEIDUNG_TEXT` | S36, 3ᵉ ouverture |

Sept clefs de plus (`Zugewiesen von`, `Zuständig`, `gilt für die Frist`,
`Mitwirkende`, `Teilaufgaben`, `Zuletzt geändert`,
`Keine Beschreibung hinterlegt.`) étaient déjà posées par le chantier du détail
d'une Aufgabe : **cinquante lignes neuves au dictionnaire en tout**, dix clefs ×
cinq langues.

**La dette payée QUITTE la liste des dettes.** `agenten-axe-r18-a8` porte le
mécanisme qui a déclaré le motif du Vorschuss : `OHNE_UEBERSETZUNG` nommait la
phrase, une et une seule, et son propre commentaire exigeait qu'elle en sorte le
jour où elle serait payée. Elle en sort : la liste redevient **vide**. Ce n'est
pas un desserrage — c'est le contraire. Une dette qui reste inscrite après
paiement est une place libre où un motif neuf pourrait se ranger demain sans
faire rougir personne ; en fermant la place, le banc exige désormais les cinq
traductions de **tout** motif du magasin, celui-ci compris s'il perdait les
siennes.

**Ce que les deux gardes nommaient est payé, et ils ne nommaient pas tout.**
`i18n.coverage` et `i18n.logik` étaient déjà verts avant la pose — parce que
leurs regex ne voient ni `inKraft:` (une majuscule au milieu) ni `offen:` (absent
de la liste `label|titel|text|hinweis|grund|wort|kurz|desc`). Les deux phrases du
chevauchement passent pourtant par `tt()` sur six sites d'écran. Elles sont
posées **quand même** : sans elles, un Mitarbeiter turc, polonais, roumain,
français ou anglais aurait lu son refus en allemand au milieu d'un écran traduit
— le défaut exact que `i18n.logik` a été écrit pour fermer. Le trou de regex est
nommé en § 4 ; il n'est pas rebouché ici, parce qu'élargir ces deux regex fait
entrer d'un coup un vocabulaire entier qu'il faudrait examiner phrase par phrase.

**La digue du n° 337 n'a pas bougé d'un cran.** `PLAFOND = { fr: 7, tr: 20, pl:
9, ro: 11 }` est une égalité EXACTE, et une valeur neuve peut la faire descendre
sans rien casser d'autre : un mot sans signes, s'il apparaît dans une valeur qui
en porte, devient « nu légitime » et **dé-signale** un candidat déjà compté. Le
compte a donc été refait avant et après la pose, langue par langue :
`fr 7 → 7 · tr 20 → 20 · pl 9 → 9 · ro 11 → 11`. Aucun candidat perdu, aucun
gagné.

---

## 2. Ce que la phase 6 ferme au bilan des cent

Trois des points laissés ouverts par `SZENARIEN-100-BILANZ-FINAL-2026-09-05.md`
sont soldés, et le sont **dans le code, jamais dans la mesure**. Les trois lignes
du bilan des cent portent maintenant leur renvoi daté.

### 2.1 · § 5.3 — S83, le seul rouge des cent sans banc portant son numéro

le propriétaire a tranché par la **décision n° 17** : un seul droit `material`, qui ferme
le Lager **et** la colonne Material du plan. Le rouge de S83 perd sa prémisse —
il ne disait pas qu'un mécanisme était cassé, il disait qu'une surface promise
par le récit n'avait pas été trouvée à l'écran.

Le banc nominatif existe :
`src/modules/verwaltung/__tests__/agenten-szenario-s83-ein-recht-das-mitten-in-der-sitzung-faellt.test.js`
— 25 mesures, sur les portes réelles et le magasin en mémoire. Il **resserre**
l'ancien attendu au lieu de le désarmer : là où le rendu du 04.09 attendait « le
Lager reste ouvert », il exige le refus, motif nommé, aux quatre portes gardées
du magasin, et vérifie que le stock n'a pas bougé d'une unité. Le rendu maison
est écrit (`docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/83.fix.json`) et le
cahier est corrigé en quatre endroits, chacun marqué « (05.09 — décision n° 17) »
— dont la liste des signatures d'échec, qui rangeait la bonne règle parmi les
fautes.

**Une découverte à retenir, qui n'était dans aucun rendu.** La « preuve
centrale » de la sonde du 04.09 — lire « nur lesen » à 08:13 dans la session
vivante — **n'était pas différentielle**. Ce bandeau dépend du domaine `plan`,
dont `material` est absent en standard : il était déjà affiché à 08:05, avant
tout retrait. Ce qui bascule réellement à 08:12 est `kannMaterial`, qui ne
produit aucun texte. Le mécanisme reste vrai — il est mesuré ici sur la porte —
mais l'instrument lisait le mauvais repère.

### 2.2 · § 5.4 point 6 — décision 9 : « un Vorschuss par jour » ne retenait personne

La règle n'était pas trop étroite : elle était **inappliquée**. La constante
valait bien 24 h, mais la fenêtre n'était consultée que sous `if (!(a && a.id))`,
et l'écran du Mitarbeiter porte un id de brouillon qu'il renouvelle après chaque
envoi. Une règle d'argent écrite, posée, mesurée par un banc — et sans effet sur
un seul euro.

La garde vit désormais **à la porte** : `modules/antraege/repository.js:277`
appelle `offenerVorschussAmTag` (`timeline.js:364`) **sans condition d'id**, donc
quel que soit l'appelant. Elle juge par homme et par **jour civil de Berlin**, et
ne juge que le typ `vorschuss` — un Tausch garde sa propre règle. Trois serrures,
dans cet ordre : ① rejeu par `id` (rend la demande déjà déposée) ② ressemblance
sans `id` (rend, ne refuse pas) ③ règle du jour (refuse). **Le double clic ne
produit donc jamais un refus** ; un refus levé sur un retry aurait transformé une
protection en accusation.

Le refus **nomme le premier** : « Heute läuft schon ein Vorschuss-Antrag — bitte
diesen ändern statt einen zweiten zu stellen (300,00 € um 19:40 Uhr) ». Le mot
fixe est une constante traduite ; le nommage vit en parenthèse, que `tt()` garde
telle quelle. Un seul juge du temps : `berlinTag` est **exporté sans changer d'un
mot**, `berlinUhr` posé à côté — aucune seconde lecture du fuseau n'a été
recopiée.

### 2.3 · § 5.4 point 7 — S36 : la garde du chevauchement descend dans une porte

`state:antraege` n'avait **pas** de repository ; les Urlaub/Krank naissaient dans
l'écran, et le banc R04 · transversal l'écrivait en toutes lettres (« cette
frontière n'a AUCUNE porte testable en machine »). C'est cette phrase-là qui est
périmée.

`modules/abwesenheit/repository.js#abwesenheitTor` (146 lignes) est sérialisé sur
`state:antraege` et **relit le magasin (`sGet`) juste avant d'écrire** :
`erfassen` pour la saisie bureau et le dépôt du Mitarbeiter, `entscheiden` pour
l'accord. Ce qu'un autre poste a posé entre le rendu et l'écriture **survit**.
Elle ne tient pas la plume : `setAntraege` reste l'unique écrivain (n° 213), la
porte lui passe la liste fraîche et attend son verdict (n° 119) — sans écrivain,
elle refuse de partir. **Aucune règle neuve** : le chevauchement reste
`abwesenheitUeberschneidung`, le verdict reste `ueberschneidungVerdikt`
(décision 15). `src/modules/antraege/` n'a pas été touché.

L'écran **garde** son avertissement — il prévient tôt, avant la pièce jointe,
avant le journal, avant la cloche. Ce qu'il perd, c'est le dernier mot et
l'écriture.

### 2.4 · Hors bilan des cent — le détail d'une Aufgabe s'ouvre

Demande directe de le propriétaire : « quand on clique sur les Aufgaben qui sont
zugewiesen, ça doit s'ouvrir pour qu'on voie le détail de tout ce qui a été
écrit ». La carte montrait le titre, deux chips, une ligne de méta et la
description ; le magasin portait déjà — et ne montrait nulle part — qui a donné
la tâche, qui l'a posée, le responsable, les co-porteurs, les sous-tâches (bloc
26, aucune surface jusqu'ici), les **deux** échéances (celle du demandeur et
celle qui a été acceptée, la seule opposable — décision 22), le motif de renvoi
et le fil des messages. Banc :
`src/modules/todo/__tests__/agenten-aufgabe-detail-oeffnet-sich.test.jsx`,
16 mesures. L'en-tête devient le bouton qui déplie, avec curseur et anneau de
focus, sans changer de forme.

---

## 3. Les rouges du passage — il n'y en a pas, et voici pourquoi ce n'est pas un hasard

**Zéro rouge, au premier passage, sur les 1354 fichiers et les 17 824 mesures.**
Rien n'a donc été réparé — et rien n'a été assoupli pour l'éviter : le seul
fichier de banc que cet agent a touché, `agenten-axe-r18-a8`, a été **resserré**
(§ 1), pas relâché. Aucun `skip`, aucune assertion retirée, aucun plafond monté.

Trois passages auraient pu rougir, et c'est là que le travail s'est fait :

1. **La digue du n° 337** (`PLAFOND` est une égalité EXACTE, pas un maximum).
   Une valeur neuve peut la faire **descendre** en rendant « nu légitime » un mot
   qui dé-signale un candidat déjà compté. Vérifié avant la pose, langue par
   langue, sur le mécanisme même du banc : `fr 7 → 7 · tr 20 → 20 · pl 9 → 9 ·
   ro 11 → 11`, zéro candidat perdu, zéro gagné.
2. **`i18n.doublons`** exige que les cinq langues portent le **même** jeu de
   clefs, sans un seul doublon, et compare les clefs ÉCRITES aux clefs CHARGÉES.
   Les trois clefs ont donc été cherchées d'abord (elles n'existaient nulle part)
   puis posées **en tête des cinq blocs**, au format exact que sa regex lit
   (indentation de quatre, une paire par ligne).
3. **`agenten-axe-r18-a8`** aurait rougi si la dette payée était restée
   inscrite : `expect(ohne.sort()).toEqual([...OHNE_UEBERSETZUNG].sort())` est
   une égalité, dans les deux sens. Payer sans retirer l'entrée fait rougir le
   banc — c'est exactement ce que son auteur a voulu, et c'est ce qui rend le
   paiement vérifiable.

---

## 4. Ce qui reste ouvert — nommé, non tranché

Ces points sont **rendus**, pas oubliés. Aucun ne rend l'arbre rouge ; chacun
demande une décision ou un balayage plus large que son chantier.

### 4.1 Argent et gestes

1. **`MaSonstigeAntraege.jsx:150` — le refus dit « ändern », et aucun bouton ne
   le permet.** Le Mitarbeiter n'a ni porte de modification ni porte de retrait
   de son Vorschuss en attente : il n'existe aucun `antragAendern`, et
   `antragLoeschen` n'est câblé à aucun bouton. Le message pointe vers un geste
   qui n'existe pas — le défaut déjà nommé au n° 244. Trois issues :
   (a) un retrait par le demandeur tant que rien n'est décidé, (b) une vraie
   modification tracée avant/après, (c) reformuler le refus. Changer le MONTANT
   d'un Vorschuss déposé touche l'interdit ④ du § 7 : **c'est une décision
   d'argent, elle revient à le propriétaire.**
2. **`timeline.js:358` — `pruefung` est dans la liste bloquante, et le mandat ne
   le nommait pas.** Il a été rangé là en suivant le CRITÈRE (« encore à
   décider ») et non l'énumération : « In Prüfung » veut dire que quelqu'un le
   regarde, pas que quelqu'un a décidé. Si `pruefung` doit laisser passer, il
   suffit de le retirer de `VORSCHUSS_UNENTSCHIEDEN` — les bancs restent verts.

### 4.2 Portes et écritures de la même famille

3. **`legacy/App.jsx` (dépôt du Mitarbeiter) — la pièce jointe est écrite AVANT
   le verdict de la porte** : un chevauchement né dans l'intervalle laisse un
   fichier sans demande. La garde d'écran, elle, tombe avant `saveFile` ; la
   relecture, par nature, est tardive. Nommé en toutes lettres dans la source.
4. **La Rückfrage s'écrit en DEUX passages de file** : la porte refuse l'accord,
   l'écran ré-entre avec `status="rueckfrage"`. Choix délibéré (il réutilise le
   chemin déjà bancé qui envoie la question au Mitarbeiter), mais entre les deux
   la file est relâchée.
5. **Après la porte, `setStatus` continue avec le `a` de la liste du RENDU** pour
   les effets et les messages. Aucun euro ne bouge deux fois (`urlaubVerbuchen`
   est idempotent, mesuré au banc), mais rien ne tient au banc que l'écran lise
   le `a` FRAIS que la porte lui rend.
6. **`SpeicherView` (purge des AU) et `AbwesenheitenView#AuFehlt`** écrivent
   `state:antraege` sur la liste du rendu, hors porte. Même famille, hors du
   mandat de S36.
7. **`modules/material/repository.js` — seules QUATRE portes lisent la matrice**
   (`bewegungMengeKorrigieren`, `annahmeKorrigieren`, `stornoAufheben`,
   `verlustBuchen`). Les portes d'écriture ordinaires (`bewegungBuchen`,
   `uebergabeBestaetigen`, `transferBuchen`, `rueckgabeEinreichen`…) n'ont
   **aucune** garde de rôle : elles sont gardées par l'ÉCRAN seul (n° 403).
   Étendre la garde est une décision de fond — une Ausgabe part aussi d'un scan
   QR depuis le chantier.
8. **`darfSchreiben("material", drole)` SANS le troisième argument** —
   `MaterialVerfolgung.jsx:86`, et la même faute dans
   `FahrgemeinschaftBereich.jsx:55`, `FgProbleme.jsx:22`, `FgVorschlaege.jsx:166`
   : le drapeau de l'écran ignore les surcharges. La porte, elle, refuse (c'est
   ce que le banc S83 prouve). Réparation = balayage de famille sur quatre écrans
   de deux modules plus App.jsx.

### 4.3 Écran et trace

9. **La colonne qui se ferme ne DIT pas pourquoi** : les champs passent en
   readOnly et les boutons disparaissent, sans un mot. La maison le dit ailleurs
   (cloche critique « Schreibrecht entzogen » depuis S31). Faut-il en plus un
   bandeau nommé sur la colonne ? Question d'écran, non tranchée.
10. **Les refus ne sont pas tracés** : `mutMat` sort en silence et
    `materialRechtFehler` jette AVANT tout `logEreignis`. Le journal garde les
    deux lignes du GESTE, jamais la tentative refusée. Tracer les refus est une
    doctrine de maison à écrire — n° 158 compte les ACTES.

### 4.4 Instrument

11. **`i18n.logik` a deux trous de regex** : `inKraft:` (majuscule au milieu) et
    `offen:` (absent de la liste des champs). Les deux phrases du chevauchement
    y échappaient. Élargir les regex fait entrer d'un coup un vocabulaire entier
    à examiner phrase par phrase : c'est un chantier, pas un correctif.
12. **Aucun rejeu à l'écran** (ordre du 05.09). Les cellules qui ne vivent qu'à
    l'écran restent telles que le 04.09 les a rendues. La lecture « nur lesen »
    de 08:13 est à refaire autrement, avec le repère donné dans `83.fix.json`
    (l'attribut `readOnly` d'un champ de la colonne Material).

---

## 5. Ce que cette phase n'a pas fait, et pourquoi

* **Pas de git.** Aucun commit, aucun push. L'arbre est laissé propre et vert
  dans le répertoire de travail.
* **Pas de SQL appliqué.** Aucune migration n'a été créée ni exécutée.
* **Aucun banc désarmé, aucun `skip`, aucune assertion retirée.** Quatre bancs
  épinglaient l'ancien comportement (décision 9, S10 ②, S36 ⑧, S25 ③④, S37 ⑫,
  R04 · transversal) : ils ont été **resserrés**, en citant la décision et le
  bilan qui les périment. Deux fixtures qui violaient la règle neuve sans jamais
  la mesurer ont été réparées, la mesure laissée intacte.
* **Aucune règle d'argent n'a été inventée.** La seule règle d'argent touchée est
  la décision 9, et elle n'a pas changé de contenu : elle a changé de **place**,
  de l'écran vers la porte.
* **Aucun texte n'est entré dans `src/i18n.auto.js` sans sa source.** Les dix
  clefs posées naissent toutes d'un fichier de `src/`, et chacune est nommée
  ci-dessus.
