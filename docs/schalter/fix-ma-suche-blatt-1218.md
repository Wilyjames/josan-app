# fix:ma_suche_blatt_1218

**Clé** : `read_from["fix:ma_suche_blatt_1218"]` — **défaut AN** (comme hier). Reprise 18.12.2026, fenêtre V2, lot
DÉFAUTS. Lue par `src/modules/ma-suche/mq.js` (`suchBlattAn`, getter `MQ_SUCHE.blatt`), utilisée par `MaC2SucheTor.jsx`.

**Le défaut** : `MQ_SUCHE.blatt` était câblé à `true` dans le code : le repli vers l'ancien composant `MaSearch` ne
pouvait se faire que par un nouveau déploiement.

**Défaut (clé absente, carte illisible, toute valeur ≠ « aus »)** : `true` — la feuille de la palette (`MaC2Suche`),
l'app d'hier à l'octet.

**« aus »** : `false` — le Tor monte le repli `MaSearch` (même props). Lu à chaque rendu du Tor.

**Bancs** : `src/modules/einsatzsteuerung/__tests__/planungspanel-1218.test.jsx` (③) et
`src/modules/ma-suche/__tests__/ma-c2-suche.test.jsx` (UTC et Europe/Berlin).

**Paie** : aucune.

**Retour** : retirer la clé (aucun état serveur).
