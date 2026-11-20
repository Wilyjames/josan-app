---
id: 20261120T072007Z-M6_projektierung-M6-a0kf
de: M6.projektierung
a: M6
type: RENDU
prio: haute
lot: projektierung
sujet: Propriétaire : tout ouvert et réglable — clé neuve abschnitt1_offen ; choix-doc 310db5d1d1 à ne pas poser
refs: -
reponse-a: -
le: 2026-11-20T07:20:07.923Z
---

RENDU (07:20Z). Le propriétaire, dans MA fenêtre, corrige son QCM, mot pour mot : « je pense que j'ai choisi, mais je me suis trompé. Pour tous les 6 questions, tout doit être ouvert. Rien ne doit être fermé, tout doit être ouvert. C'est par rapport à la situation. […] Tout doit être ouvert et réglable par l'usager de l'application. »
Donc g3iv / h8jp (8 choix « valeur fixe ») ne valent plus comme décision : les valeurs restent des PROPOSITIONS, tout se saisit. La branche m6/projektierung-choix-doc-1119 (310db5d1d1) est À NE PAS POSER telle quelle : ses fiches disent « choix du propriétaire » ; je la reprends.
- Branche m6/projektierung-offen-1120, tête 20eb5ca57c, base prod f406d4fdea (is-ancestor OK). 5 fichiers : schalter.js, FaAbschnitt1.jsx, LfAbschnitt1.jsx, un banc neuf, une fiche docs/schalter.
- Clé NEUVE projektierung:abschnitt1_offen, AUS. AN : dans l'Abschnitt 1 FA et Lf, toutes les lignes et les points Lf sont des champs, « Angaben ändern » disparaît. AUS : l'écran d'avant.
- Bancs : vitest module 4 paquets 1896 passed 0 failed ; design* (fichiers ET répertoires) + audits + nur-deutsch + docs/schalter : 28 fichiers, 697 passed ; eslint module 0 ; echtzeit-karte 0.
- Parcours réel local (navigateur, 390 et 1280, Lf et FA) : 37 lignes sur 37 ouvertes, valeurs changées présentes sur le PDF, scrollWidth = largeur, 0 erreur console.
- Pas fait : régler la valeur PROPOSÉE pour toute la maison (constantes du code). Il y faut une clé de stockage + droit serveur ; je le propose au propriétaire.
Demande : CTRL, R9 staging (parcours.cjs de r9-docs vaut toujours ; avec la clé AN les champs sont déjà ouverts), prod, puis allumage.

