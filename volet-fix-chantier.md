# RENDU — volet « chantier » (lohn-ouverts-ch, worktree /home/user/lo-ch)

Base e9e700e1f. Commits locaux, pas de push. Tous les bancs ont été lancés avec TZ=Europe/Berlin.

## 1. L-m6 : ÜZ 25 % au-delà de 8 h compté PAR JOUR civil (décision du propriétaire)

**Règle.** Le seuil se compte sur le jour. Les minutes nettes payées des Einsätze d'une même personne, le même jour (jour de début de la Schicht), s'additionnent avant le seuil. Le dépassement est attribué aux Einsätze qui le font, dans l'ordre horaire. La somme sur le jour vaut max(0, Σ − 8 h). Ordre de saisie et ordre horaire donnent le même total. Un jour avec une seule Schicht ne change pas d'un centime.

**Fichiers modifiés.**
- `src/lib/lohn.js:664-668` : nouvelle fonction `uezVorlaufJeTag(posten)`, seule source du calcul. Ligne 722 (`zuschlaegeFuer`, branche UEZ_TYP) : `ueber = max(0, vor+net−ref) − max(0, vor−ref)`, avec `vor = e.uezVorMin`. Sans `uezVorMin`, le calcul reste celui d'avant.
- `src/modules/lohn/logic.js:208-220` : nouvelles fonctions `uezVorlaufZahlende`, `mitUezVorlauf` et `uezVorlaufMonat`.
  - Elles sont branchées dans `berechneLohnMonat` (l.349/354). C'est le calcul de la paie, et aussi celui de Lohn-Monat et du DATEV.
  - Elles sont aussi branchées dans `maVerlauf` (554/562), `maMonatDetail` (696/702) et `lohnkostenJeBaustelle` (1840/1845).
  - Seuls les jours qui ont au moins 2 Einsätze sont recalculés.
- `src/modules/lohn/nachweis.js:277` : passe préalable sur les mêmes lignes que la boucle. À la ligne 307, `zuschlagStunden` reçoit `uezVorMin`.
- `src/legacy/App.jsx` (écrit sur place, nombre de lignes inchangé : 22521) :
  - l.532 : import ;
  - l.16143 : `printLohnabrechnung` ;
  - l.16597-16628 : nouveau `maAllUez`, qui alimente le Wochen-Verlauf et le détail du mois de Lohn-Monat. `maAll` reste tel quel, parce que le banc n322 fige sa forme.

**Bancs.**
- `audit/lohn-ouverts-m6-uez-je-kalendertag.test.js` : rouge 3/4, puis vert 5/5. Cas couverts :
  - 06–11 + 12–17 → 2 h ÜZ, soit 10 € ;
  - 2 × 8 h → 8 h, soit 40 € ;
  - premier Einsatz déjà au-delà de 8 h ;
  - ordre de saisie inversé ;
  - témoins : Schicht seule, jours différents.
  - Sur les quatre surfaces (paie/Lohn-Monat, Nachweis heures et €, DATEV), le chiffre est le même.
- **Témoin retourné** : `temoin-audit-lohn-feiertag-sonntag-uez.test.js` T2. Il mesurait le défaut (« 720 min, aucun ÜZ »). Il dit maintenant 4 h, soit 20 €, conformément à la décision.

**Mutants tués (4).**
- `vor=0` dans lohn.js ;
- Nachweis sans `uezVor` ;
- paie sans `uezVor` ;
- suppression de `−max(0,vor−ref)`, ce qui créerait un double compte quand le premier Einsatz dépasse déjà 8 h.

**Hors périmètre, non traité.**
- Le bandeau « Lohn ≈ » du Wochenplan (App.jsx:11197) reste une estimation par Schicht.
- La Statistik (`lib/geld.js:501`) somme `lohnVoll` Einsatz par Einsatz.
- Les deux peuvent sous-estimer l'ÜZ d'un jour coupé en deux. Aucun des deux ne paie.

## 2. Wartezeit EFZG §3 Abs. 3 pour le Krank chantier, et pour son impression (ajout de la coordinatrice)

**Règle.**
- Le Krank n'est pas payé avant Eintritt + 28 jours. Exemple : Eintritt le 01.10, droit le 29.10.
- La loi passe avant la grille `absenzRegeln` : aucun contrat ne paie le Krank pendant la Wartezeit.
- Sans Eintritt ISO lisible, ou sans date du jour, il n'y a pas de Wartezeit.
- Le standard « Krank payé en Vollzeit seulement » (n°64) n'est pas touché. L'incohérence n°64 / n°179 reste ouverte et revient à A.

**Fichiers modifiés.**
- `src/lib/vertrag.js:213-223` : la règle est extraite dans `krankInWartezeit(ma, datum)`, qui accepte ISO ou Date. Elle est appliquée en tête de `absenzBezahlt`. `kategorienLohn` (paie, Lohn-Monat, DATEV, Nachweis) l'applique donc, ainsi que l'AZK `katBezahltAm`.
- `src/modules/lohn/buero.js:1225-1228` : `bueroKrankInWartezeit` délègue à `krankInWartezeit`. Il n'existe donc plus qu'une seule règle, et le nombre de lignes est conservé.
- `src/lib/lohn.js:1245` (`kategorienLohn`) :
  - une catégorie est marquée `bezahlt` dès qu'un de ses jours est payé. Avant, c'était le premier jour du mois qui décidait. Dans un mois mélangé, le gabarit imprimait alors la Summe deux fois, en plus du Grundlohn ;
  - `je.krank.wartezeit` donne les heures documentées non payées.
- `src/modules/lohn/nachweis.js:345` : chaque ligne journalière de Krank en Wartezeit porte `wartezeit: true` et « Krank (Wartezeit · unbezahlt) » dans la colonne Baustelle. La colonne `als` reste « Krank », parce que les lookups de catégorie la lisent.
- `src/modules/lohn/nachweisVorlage.js:184` (267 lignes conservées) : le libellé du panneau devient « Krank (Wartezeit, unbezahlt) » avec Menge 0 et Summe 0. Dans un mois mélangé, il devient « Krank (davon 16 h Wartezeit, unbezahlt) », et la ligne reste « im Grundlohn ».
- Le Büro est couvert par le même chemin : son Nachweis passe par `nachweisMonat` et `absenzBezahlt`.

**Banc** `audit/lohn-ouverts-krank-wartezeit-baustelle.test.js` : rouge 3/4, puis vert 5/5. Cas couverts :
- Vollzeit, Eintritt 01.10, Krank 20-21 + 29-30 : 240 € au lieu de 480 €. Le même montant sort à la paie, au Nachweis et au DATEV. Les 32 h restent documentées.
- Témoins : sans Eintritt, ou avec une entrée ancienne, on reste à 480 €.
- Contrôle L-B1, toujours vrai :
  - 152 h + 16 h de Krank en Wartezeit : Gesamt identique avec et sans le Krank, Aufbau 0 ;
  - 160 h + 16 h : Ist 168 (plafonné au Soll), Aufbau 0.
- Gabarit : heures et € imprimés = paie, dans le cas pur comme dans le cas mélangé.

**Mutants tués (4).**
- suppression de la garde dans `absenzBezahlt` ;
- +27 jours au lieu de +28 ;
- `rec.bezahlt=true` retiré ;
- libellé du gabarit retiré.

## 3. L-m11 : Stundenzettel quand le taux change le 15

**Décision.** Aucun taux unique n'est imprimé quand le mois porte plusieurs Grundlohn.
- La colonne « Menge » reste vide et le libellé nomme les taux, par exemple « Grundlohn (20,00 / 22,00 €) ». On garde « 15,5 h · 326,00 € ».
- Raison : un « Ø 21,03 € » mentirait encore au centime (15,5 × 21,03 = 325,97). Une ligne par taux casserait le gabarit à 72 cases.
- Un mois à un seul taux ne change pas.

**Fichiers modifiés.**
- `src/modules/lohn/nachweis.js:510` : `grundlohn.saetze`, la liste des Grundlohn distincts, dans l'ordre du calendrier. Elle est lue avec `grundlohnAm` au jour de chaque Einsatz et de chaque catégorie payée, et remplie seulement s'il y en a plus d'un. `satz` reste le taux de fin de mois, utilisé par l'AZK et les lecteurs existants.
- `src/modules/lohn/nachweisVorlage.js:174-175` : un spread pose le libellé et `menge: null`. Le littéral `label: "Grundlohn"` est gardé, parce que le banc r35-g1 le fige. Le PDF imprime « » quand `menge` vaut null (nachweisPdf.js:304).
- `src/modules/lohn/components/NachweisTab.jsx:419` : la cellule Menge affiche « 20,00 € / 22,00 € » (644+1 lignes conservées).

**Banc** `audit/lohn-ouverts-m11-stundenzettel-satzwechsel.test.js` : rouge 1/2, puis vert 2/2. Il vérifie : paie 326 = Nachweis 326, `saetze` [20,22], aucune Menge, et produit imprimé = montant imprimé. Le témoin à un seul taux donne 15,5 × 20 = 310.

**Mutants tués (3).** Menge imprimée ; `saetze` dès 1 taux ; taux du dernier jour à la place du taux du jour.

**NOUVEAU constat, non corrigé (Mineur, document).** Un taux EXPLICITE par fonction (`loehne[id]["150 SA"] = 20` avec std 14) imprime déjà « Grundlohn 16 h · 14,00 € · 272,00 € », alors que 16 × 14 = 224. On le voit sur le monde e2b, MA_B, en octobre. C'est le même travers que m11, mais les octets de ce Stundenzettel sont figés par `e2b-octets-ohne-kondition.test.js` (référence 43fe18af). J'ai donc limité `saetze` aux changements de Grundlohn datés. La trancher revient à A ou à B.lohn : soit appliquer le même traitement, soit réécrire la référence d'octets.

**Reste.** Les lignes de Zusatz par code (`funktionen[code].zusatz`) peuvent avoir le même travers si le Zusatz change dans le mois. Ce n'est pas traité, et rien ne le signale aujourd'hui.

## Bancs voisins

- Après les constats 1 et 2 : `src/modules/lohn/__tests__` en entier, plus les 150 fichiers hors module qui importent logic/nachweis/vorlage/vertrag/buero, plus les bancs qui figent le nombre de lignes. Résultat : 5000 verts, 1 rouge.
- Ce rouge, `src/__tests__/vt10f/welt/vt10f-welt.test.js` §2, est déjà rouge sur e9e700e1f sans mes changements, tout comme charte4b, w2-datenschicht et k4-plus-inventar.
- Après le constat 3 : `src/modules/lohn/__tests__` et `src/__tests__/vt-lns`, 2950/2950 verts. Les 807 fichiers qui touchent au Nachweis sont aussi passés : seuls restent rouges ceux qui l'étaient déjà sur la base (vt10f, k4-plus-inventar, design.schrift-einheitlich). Les rouges e2b-octets et r35-g1 sont corrigés : ils sont maintenant verts.
