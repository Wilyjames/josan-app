# fix:ersatz_echte_personen_1222 — « Wer kann einspringen? » rechnet mit den echten Personen (C2-SIM-KERN, 22.12.2026)

**Clé** : `read_from["fix:ersatz_echte_personen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/v2/resilienz/ersatzEcht.js` (`ersatzEchtAn`), utilisée dans `resilienz/ersatz.js`, `resilienz/fragilitaet.js`,
`resilienz/anwendung.js` et `ansicht/szenarienEcht/modell.js`.

**Base** : h90 5f2a75edf24.

**Retour / Rückweg** : « aus » ou absente → les quatre moteurs rendent ce qu'ils rendaient hier, à l'octet (banc ①, bancs voisins
inchangés). Retrait complet : supprimer `ersatzEcht.js` et les lignes marquées « ERSATZ-ECHT ».

**Pourquoi** : le moteur du remplaçant (`besteZuteilung`) attend une personne avec `funktionen` en liste et `verfuegbar` rempli (la
forme des bancs et de la copie d'exercice). La lecture réelle (`personal/lesen/personenLesen.js`) rend `funktionen` en objet et
`verfuegbar: []`. Aucune personne réelle ne convenait donc jamais : **pour chaque absence, « kein Ersatz »**, même avec des collègues
libres et qualifiés ; toutes les personnes étaient des « Einzelpunkte ».

**Ce que fait la clé AN**
- Personne à la forme réelle → le calcul passe par le moteur Personal (`personal/motor.js`), qui juge déjà cette forme pour tous les
  verdicts de l'app : titres, absences, « nein », 11 Std. de repos, une personne à un seul endroit. Aucune règle neuve.
- Une disponibilité inconnue se dit : « Ersatz möglich: … (Verfügbarkeit nicht erfasst) ». État « zu bestätigen », jamais « bereit ».
- D'abord ceux dont le titre est là ; ceux sans titre saisi (que l'app ne dit pas « gesperrt ») seulement ensuite, avec leur réserve.
- Les autres personnes de la Schicht et toutes les autres Schichten ne bougent pas.
- Celui qui tenait deux fonctions : une personne qui sait les deux, sinon deux personnes.
- Les nuits d'une semaine voisine comptent pour le repos.

- Suite du 22.12 (essai d'ABNAHME) : une Schicht finie n'est plus à remplacer ; « Ersatz möglich: X statt Y (100 SI) », et un autre
  trou de la même Schicht est dit à part ; qui garde son poste n'est jamais proposé pour un autre poste de la même Schicht ; les
  heures sont celles de la chaîne (Pause déduite, `src/lib/pauseRegel.js` : 8 h = 7,5).

- Suite du 22.12 (faute trouvée par C2-KONZEPT dans l'app montée, « Arvid fällt aus → Ersatz möglich: Arvid ») : une case du
  Wochenplan sans id est la même personne que dans les Stammdaten (`src/modules/v2/anschluss/personEindeutig1222.js`). Un nom porté
  par deux personnes n'est pas deviné : l'écran le dit et ne propose personne. Qui n'est que dans le plan (Fremdfirma) tient sa place.

**Écrans touchés** : Zwilling-Steuerung › Szenarien › « Jemand fällt aus » ; Planspiel › « Was wäre, wenn? » (« Jemand fällt aus »,
avec tes Proben) ; Planspiel › Konzept › Einzelpunkte (8.3) ; « Eine Baustelle fällt weg » (`planspiel:baustelle_weg_1222`).

**Même différence cherchée ailleurs** : `ziel/suche.js` connaît les deux formes (`istRbPerson`) ; `szenario/gesamt.js` et
`szenario/krise.js` appellent le moteur Personal ; `wochePruefen` / `machbarkeit` lisent l'app directement : justes.
`ansicht/fristen/fristenBild.js` ne lit que la copie d'exercice (forme liste).

**Limite** : le moteur ne propose pas de déplacer une Schicht déjà tenue. Lecture seule : rien n'est écrit ni envoyé.

**Profil** : ceux qui voient ces écrans. Aucun montant ; les noms suivent la règle des noms existante.

**Dépend de** : `concept:v2_echte_daten_1217` ; recommandé avec `fix:szenarien_ausfall_fenster_1222`.

## Empfehlung

**Empfehlung: an** — sans elle, aucune simulation ne trouve de remplaçant.

## Bancs

`src/__tests__/c2-ersatz-echt-1222/ersatz-echt-1222.test.js` (21, UTC et Europe/Berlin) : semaine construite à la main, réponses connues ; `src/__tests__/c2-ersatz-worte-1222/ersatz-worte-1222.test.js` (4) ; `src/__tests__/c2-person-eindeutig-1222/person-eindeutig-1222.test.js` (13).
