# fix:v2_lage_zu_pruefen_1220 — V2 · Lage · vier Gruppen: bereit, fragil, blockiert, zu prüfen (compte 3, ordre n°70 L2, 20.12.2026)

**Clé** : `read_from["fix:v2_lage_zu_pruefen_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/ansicht/lage/zuPruefen1220.js` (`zuPruefenAn()`).

**Profil** : Geschäftsführung und Disposition, also jedes Profil, das die vollständige Lage V2 sieht (`concept:v2_ecran_lage_voll_1218`).
Die Clé ändert nicht, wer die Lage sieht.

**Retour** : le constat « pas codé » de `audit/RESTE-CONCEPT-1220.tsv` ligne A §01 l.107. Sans clé, `modell.js` range `zu_bestaetigen` sous « fragil ».
`dienstStand` (versprechen.js) n'avait pas d'importeur.

## Pourquoi (concept §1.2, l.107)

« Tenir le service » doit sortir les équipes prêtes, fragiles, empêchées ou à vérifier, avec un chemin de résolution. Avant cette clé :
- sans `fix:v2_fermeture_1219`, la Lage avait trois groupes, et « fragil » regroupait les Einsätze à confirmer ;
- avec `fix:v2_fermeture_1219`, elle avait quatre groupes, mais un Einsatz dont l'état n'était ni lu ni connu ne tombait dans AUCUN groupe,
  et aucun groupe ne donnait de chemin de résolution.

## Ce que fait la clé AN

- La liste des Einsätze a quatre groupes, le plus grave d'abord : **blockiert** (empêché), **zu prüfen**, **fragil**, **bereit**.
  Le classement est celui de `dienstStand` :
  - nicht_moeglich → blockiert ;
  - zu_bestaetigen, ou état non lu / inconnu → zu prüfen ;
  - bereit avec des points isolés (`einzelpunkte`) → fragil ;
  - bereit sans point isolé → bereit.
- La somme des groupes est toujours égale au total affiché.
- Si aucun Einsatz ne porte la mesure des points isolés, le compteur « fragil » dit « nicht gemessen », jamais 0.
- Le volet « Ausgewählte Entscheidung » montre le **Lösungsweg** de l'Einsatz choisi :
  - « Fehlt: … – Ersatz suchen oder Zusage neu verhandeln » ;
  - les raisons + « Bestätigung einholen » ;
  - « Zustand nicht gelesen: Daten prüfen » ;
  - « Hängt an einer einzelnen Ressource: Reserve oder Ersatz vorsehen » ;
  - « Nichts zu tun ».
  Aucun id de ressource, aucun nom, aucun motif d'absence. Les raisons et les postes manquants sont ceux que le volet montre déjà.
- Si `fix:v2_fermeture_1219` est AN, cette clé passe avant. Classes existantes seulement : aucun CSS neuf, styles.js inchangé.

**Empfehlung: an** (avec `concept:v2_ecran_lage_voll_1218`). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat : les groupes d'avant reviennent (fermeture, ou les trois groupes), et il n'y a plus
de Lösungsweg. L'écran est identique, à l'octet, à `V2LageVoll.jsx` + `modell.js` de la prod 437ee538df (banc ④, fermeture AN et AUS).
Retrait complet : supprimer `lage/zuPruefen1220.js` et cette fiche, puis enlever les compléments de `modell.js`
(import, `return`) et de `V2LageVoll.jsx` (import, Lösungsweg).

## À allumer avec

`concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218` (l'hôte), `concept:v2_echte_daten_1217` (données réelles).
Avec `concept:v2_fuenf_fragen_1220` AN, la question 2 compte les quatre groupes.

## Fichiers

- `src/modules/v2/ansicht/lage/zuPruefen1220.js` (neuf, pur) : `dienstGruppen`, `wegText`, la clé.
- `src/modules/v2/ansicht/lage/modell.js` : `einsatzListe` lit la clé. Deux lignes sont complétées (import, `return`) et le fichier garde
  164 lignes. Aucune ligne du lot fermeture n'est touchée (le banc `fermeture-1219` reconstruit son « avant » ligne pour ligne).
- `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : deux lignes complétées (import, Lösungsweg). Le fichier garde 157 lignes.
- `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js` : la liste fermée des importeurs reçoit `zuPruefen1220.js`.
- Non touchés : fichiers épinglés, styles.js. fichenIndex et schalterManifest sont à régénérer au train (scripts C).

## Bancs

`src/modules/v2/ansicht/lage/__tests__/lage-zu-pruefen-1220.test.jsx` :
- ① AN : quatre groupes dans l'ordre ; l'état inconnu tombe en « zu prüfen » ; somme = total ; Lösungsweg sans id ; « nicht gelesen » si la Lage n'est pas lue ; priorité sur fermeture ;
- ② « fragil » non mesuré ;
- ③ le moteur pur ;
- ④ AUS = la référence (clé ABSENTE, même processus, aucun git ni fichier) à l'octet : « aus », « AN », « », un lecteur qui lève et une clé qui lève, sur chaque scène ; preuve pure ; contre-épreuves (AN ≠ référence, un octet changé rougit).

## Standardwerte

- Groupe non mesuré : « nicht gemessen ». Lage non lue : « nicht gelesen ». Le vrai 0 reste quand la Lage est lue.
- Libellés allemands : « blockiert », « zu prüfen », « fragil », « bereit », « Lösungsweg ».
