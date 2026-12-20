# fix:v2_lage_drei_gesten_1220 — V2 · Lage · drei Gesten: Offene Schichten, Überfällige filtern, Stornos finden (compte 3, ordre n°70 L3, 20.12.2026)

**Clé** : `read_from["fix:v2_lage_drei_gesten_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/ansicht/lage/DreiGesten.jsx` (`dreiGestenAn()`).

**Profil** : Geschäftsführung und Disposition, also jedes Profil, das die vollständige Lage V2 sieht (`concept:v2_ecran_lage_voll_1218`).
Die Clé ändert nicht, wer die Lage sieht.

**Retour** : les constats « pas codé » de `audit/RESTE-CONCEPT-1220.tsv` lignes A §02 l.149-151 et l.153 (×2).
Il manquait 2 gestes sur 3. `zeit/lage.js` calculait `storniert` et `anomalie`, mais aucun écran ne les montrait.

## Pourquoi (concept §2.2, l.147-153)

La bannière « 69 Std. noch zu klären » porte trois gestes : voir les vacations, filtrer les échéances dépassées, retrouver les annulations.
Une vacation annulée sort du besoin net à sa date d'effet et reste visible dans la réconciliation avec le plan initial. Une vacation
travaillée sans confirmation préalable doit pouvoir poursuivre la chaîne des preuves, avec une anomalie explicite.

## Ce que fait la clé AN

- La bannière porte trois gestes :
  - **Offene Schichten** (inchangé) ;
  - **Überfällige filtern · n** (avant : « Überfällige ») ;
  - **Stornos finden · n**, qui est nouveau.
- Si les Schichten ne sont pas lues, ces gestes sont inactifs et n'affichent aucun compteur.
- **Stornos finden** ouvre :
  - la réconciliation « Plan ursprünglich: A Std. · storniert: B Std. · Nettobedarf: C Std. », avec A = C + B. C est le besoin net
    que la Lage compte déjà (maillon 2) ;
  - la liste des Schichten annulées : « TT.MM.JJJJ · Baustelle X », « n Std. · storniert · nicht im Nettobedarf ab TT.MM.JJJJ ·
    Zeitpunkt der Stornierung nicht gelesen ». La date d'effet est le jour de la Schicht. Le plan ne porte pas l'heure de l'annulation,
    donc l'écran dit « nicht gelesen ».
- Une Schicht n'est un Storno que si le Wochenplan la marque « Storniert » (`wirk.label`). C'est la même règle que la recherche MA n°320
  et `ma/stornoSchalter.js`. Tout autre libellé (Ausfall, absence…) n'est jamais lu ni montré, donc aucun motif n'apparaît.
- **Anomalie** : une Schicht ouverte marquée « durchgeführt » sans confirmation reste dans la liste des ouverts. On y lit
  « Anomalie: gearbeitet ohne vorherige Bestätigung » et la chaîne des preuves : « Bestätigung: fehlt · Durchführung: gemeldet ·
  Nachweis: belegt | nicht belegt ».
- Les dates des listes de la bannière s'écrivent TT.MM.JJJJ.
- Les compteurs du besoin net (ouverts, überfällig, davon fällig) ne changent pas.
- Classes existantes seulement : aucun CSS neuf, styles.js inchangé. `modell.js` n'est pas touché.

**Empfehlung: an** (avec `concept:v2_ecran_lage_voll_1218`). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat :
- `gestenOffen` rend le MÊME objet ;
- les aides rendent `null`, « Überfällige » et la date brute.

L'écran est identique, à l'octet, à `V2LageVoll.jsx` + `modell.js` de la prod 437ee538df (banc ③). Retrait complet : supprimer
`lage/DreiGesten.jsx`, `lage/dreiGesten1220.js` et cette fiche, puis enlever les compléments des 6 lignes de `V2LageVoll.jsx`.

## À allumer avec

`concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218` (l'hôte), `concept:v2_echte_daten_1217` (données réelles).

## Fichiers

- `src/modules/v2/ansicht/lage/dreiGesten1220.js` (neuf, pur) : `istStorno`, `stornoSchichten`, `anomalieVon`, `mitGesten`.
- `src/modules/v2/ansicht/lage/DreiGesten.jsx` (neuf) : la clé, `gestenOffen`, `ueberfaelligWort`, `schichtDatum`, `stornoKnopfDazu`,
  `stornoListeDazu`, `anomalieDazu`.
- `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : 6 lignes complétées (import, offen, zeig69, gestes, ligne d'une Schicht, liste des Stornos).
  Le fichier garde 157 lignes.
- Non touchés : modell.js, lageKopf.js, fichiers épinglés, styles.js. fichenIndex et schalterManifest sont à régénérer au train (scripts C).

## Bancs

`src/modules/v2/ansicht/lage/__tests__/lage-drei-gesten-1220.test.jsx` :
- ① AN : les trois gestes et leurs compteurs ; Schichten non lues → gestes inactifs ; liste des Stornos et réconciliation ; un Ausfall
  n'apparaît jamais ; anomalie et chaîne des preuves ; dates ; les aides AUS ne rendent rien ;
- ② le moteur pur : les chiffres du besoin net sont inchangés ; AUS → le même objet ;
- ③ AUS = la référence (clé ABSENTE, même processus, aucun git ni fichier) à l'octet : « aus », « AN », « », un lecteur qui lève et une clé qui lève, sur chaque scène ; preuve pure ; contre-épreuves (AN ≠ référence, un octet changé rougit).

## Standardwerte

- Heures en « Std. » (virgule, une décimale), jamais « h ». Dates TT.MM.JJJJ.
- Donnée absente : « nicht gelesen » (heure de l'annulation, Schichten non lues). Jamais 0 inventé ; le vrai 0 reste quand c'est lu.
