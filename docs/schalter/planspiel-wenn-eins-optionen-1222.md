# planspiel:wenn_eins_optionen_1222 — Planspiel « Wenn? » : les possibilités côte à côte et la propagation dans la ville (C2-PS-WENN-EINS P2, 22.12.2026)

**Clé** : `read_from["planspiel:wenn_eins_optionen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/wennEins1222.js` (`optionenAn`), appelée par `host/wennSimulation1221.js`. Module chargé par
`import()` à l'ouverture de l'onglet : `host/WennEinsOptionen1222.jsx`, calcul `host/wennEinsOptionen1222.js`.

**Retour / Rückweg** : « aus » ou absente → le résultat simple de `planspiel:wenn_eins_1222`, à l'octet ; module jamais chargé. Retrait
complet : supprimer les deux fichiers et leurs appels (commentés « P2 ») dans `wennSimulation1221.js`, `WennEins1222.jsx`, `wennEinsModell1222.js`.

**Pourquoi** : le Chef (22.12) : « Les interactions sont vraiment nulles, pas dignes d'un jumeau numérique d'une grande entreprise. »
Concept 13 (« on compare deux scénarios côte à côte ») et 16 (« impact, options classées »).

**Dépend de** : `planspiel:wenn_eins_1222` (AUS : cette clé ne fait rien).

## Ce que fait la clé AN

- Deux ou trois possibilités côte à côte, chacune RECALCULÉE en entier par le moteur de Lage et du Wochenplan :
  - tout tient : « Ersatz », puis « Anderer Ersatz » (le même calcul sans les personnes déjà proposées) ;
  - des Schichten tombent : « Plan lassen » ou « Ersatz », « Tausch » (une personne tenue ailleurs est libérée), « Verstärkung » (ce qu'il
    faudrait de l'extérieur, jamais présenté comme acquis), « Ablehnen » ou « Absagen ». Trois au plus ; une possibilité sans effet n'est pas montrée.
- Pour chacune : Std. nicht möglich, Std. neu zu bestätigen, Std. abgesagt, personnes changées, renforts nécessaires.
- Une seule recommandée, règle écrite à l'écran : le moins d'heures non couvertes, puis sans aide extérieure, puis le moins de personnes changées.
- « Stunden je Bereich » : Auftrag, Personal, Bestätigung, Fahrzeug, Unterkunft, Material, avant et après. « Wer betroffen ist ».
- « In der Stadt zeigen » : événement → Einsatzleitung → services touchés → possibilité → chantiers → état final, un pas à la fois.
  La ville ne porte que des mots ; les chiffres sont dans le texte du pas.

## Limites (dites)

- « Tausch » : une seule personne libérée à la fois, 8 essais au plus ; le nombre essayé est affiché.
- Arrêt après 15 secondes de calcul ; l'écran dit alors que tout n'a pas été calculé.
- Fahrgemeinschaft, Leistungsnachweis, Rechnung et Lohn ne sont pas calculés, et l'écran le dit.
- La ville ne montre que les trois Projekte der Woche ; les autres chantiers sont dans la liste.

## Par Baustelle (audit AU-10.C5, C2-PS-INNEN-W2)

Table « Gewinn je Baustelle » : heures perdues sans solution, perdues avec elle, gain, pour chaque Baustelle touchée. Un poste resté
sans personne compte comme non couvert et se lit (« noch ohne Person »). Une phrase dit si quelqu'un de déjà planifié est déplacé, et qui.
Banc : `host/__tests__/wenn-eins-gewinn-1222.test.jsx`.

## Empfehlung

**Empfehlung: an** — lecture seule, avec `planspiel:wenn_eins_1222`.

## Bancs

`src/modules/planspiel1215/host/__tests__/wenn-eins-optionen-1222.test.jsx` (valeurs calculées à la main). Captures :
`scripts/planspiel-wenn-eins-1222/wenn-cap.mjs --schluessel=planspiel:wenn_eins_1222,planspiel:wenn_eins_optionen_1222` (données inventées).
