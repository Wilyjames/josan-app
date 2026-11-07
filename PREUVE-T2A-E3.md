# PREUVE — coord/team-chat-t2a-e3 2d93e2d27 (T2-a étape 3, B.dispo 94sh) : **ACCEPTÉ**
Base 98b2f5e33 (merge-base exacte) ; patch-id `4ace94c60f93` = annoncé. Prod actuelle ebcbd57af (contient 98b2f5e33 et d04b54d73) : merge-tree sans conflit de source (seuls JSON LAUF-4 générés).
- App.jsx 22520 → 22520 : 12 lignes remplacées = L593 + les 11 accordées (21987, 22021-23, 22027, 22032-33, 22035, 22055, 22062, 22082), toutes dans AntragModal ; ok() non touché.
- L593 importe 4 noms (antragZiel, antragWochentag, antragSpanne, ANTRAG_SENDEN) au lieu d'1 : remplacement pur de la même ligne, fonctions pures de antraege/logic.js. Décision C.rel-dt : conforme à l'esprit du jeton (aucune ligne ajoutée, aucune logique), accepté.
- E2 : JosanWahl racine `div.jw`, la grille `.antrag-art` est sa sœur directe → `.maapp .modal .jw:has(+.antrag-art)` le masque ; AntragModal n'est rendu que dans MA (`div.maapp`, L19780).
- Droits : aucun SQL/RLS/RPC ; ENTSCHEID_RECHT lu, non modifié.
- Chaîne : portes liens/refus 0 ; seul kontrollen ⑦ hérité. ESLint 0, build 0, invariants 22520/1901/21440.
- Bancs (chat, antraege, team-chat-t2, droits-fuites, h3-telefon-474, r35 view-as, r355, be-semoirs, i18n) : 116 fichiers, 1288/1288.
- Mutants 5/5 tués : E1 tausch→schicht_tausch retiré ; E2 samedi compté ouvré ; E3 mot d'envoi « Senden » ; E4 « Hier im Chat » supprimé ; E5 jour de semaine décalé.
## Mineurs
- m-E3a App.jsx:21987 : « Entscheidet » s'affiche aussi pour krank (une Meldung, pas une décision) ; libellé à revoir (« Bearbeitet »).
- m-E3b : « Entscheidet » montre les profils PAR DÉFAUT d'ENTSCHEID_RECHT ; si la Matrix les change, l'écran ment (le serveur reste juge).
- m-E3c : « davon N Arbeitstage » ne retire pas les Feiertage ; peut différer du décompte Urlaubskonto (abwesenheit).
