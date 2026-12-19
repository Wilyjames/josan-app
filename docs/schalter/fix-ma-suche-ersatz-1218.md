# fix:ma_suche_ersatz_1218

**Clé** : `read_from["fix:ma_suche_ersatz_1218"] = "an"` — **AUS par défaut**. Reprise 18.12.2026, fenêtre V2, lot
DÉFAUTS. Lue par `src/modules/ma-suche/mq.js` (`suchBlattAn`, getter `MQ_SUCHE.blatt`), utilisée par `MaC2SucheTor.jsx`.

**Profil** : Büro-Profile mit Zugang zur Mitarbeitersuche (u. a. Planungsassistent): nur bei AN die alte Suche statt der Palette. Kein Lohn. Rechte unverändert.

**Le défaut** : `MQ_SUCHE.blatt` était câblé à `true` dans le code : le repli vers l'ancien composant `MaSearch` ne
pouvait se faire que par un nouveau déploiement.

**AUS** (clé absente, carte illisible, toute valeur ≠ « an ») : `MQ_SUCHE.blatt` vaut `true` — la feuille de la palette
(`MaC2Suche`), l'app d'hier à l'octet.

**AN** : `MQ_SUCHE.blatt` vaut `false` — le Tor monte le repli `MaSearch` (mêmes props). Lu à chaque rendu du Tor.
Ne s'allume que pour revenir à l'ancienne recherche.

**Bancs** : `src/modules/einsatzsteuerung/__tests__/planungspanel-1218.test.jsx` (③) et
`src/modules/ma-suche/__tests__/ma-c2-suche.test.jsx` (UTC et Europe/Berlin).

**Paie** : aucune.

**Retour** : clé AUS (aucun état serveur).

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: aus** — clé de REPLI : AN remonte l'ancienne recherche `MaSearch` à la place de la palette `MaC2Suche` (prod d'aujourd'hui). L'allumer reviendrait en arrière sans défaut constaté. Elle sert seulement si la palette casse en prod : alors AN sans déploiement.
**À allumer avec** : rien.
**Rückweg** : clé absente = la palette d'aujourd'hui ; aucun état serveur.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Recherche de Mitarbeiter (nom, disponibilité) ; ni paie ni projet.
