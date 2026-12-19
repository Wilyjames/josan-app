# Interrupteur `read_from["ma:heute_karte"]` — carte « Heute » du démarrage allégé (M3.ma-a, 14.11.2026)

Item : P3 P59 (train 41), couloir C-MA-a. Source `feat/qcm-m2 @f7c48f8e4c` (QCM MSK.A), réécrit sur le gel 39.
Clé **client** : lue par `src/legacy/App.jsx` (`readFromKarte`), posée par personne au serveur — **aucune migration**.
Code : `src/modules/einsatzsteuerung/maHeuteKarte.js` (écriture, porte `heuteKarteSchreiben`), `src/ma/maSchale.js` (lecture).
Banc : `src/__tests__/qcm/mska-heute-und-naechste-schicht.test.js`.

## Ce que c'est
Au démarrage allégé, le salarié attendait que toute l'application soit là pour savoir où il travaille aujourd'hui.
L'application complète dépose une petite carte sur le téléphone — « Heute » et la prochaine mission — et la coque la lit tout de suite.

## AUS (défaut : pas de champ dans `app_config.read_from`)
**Rien n'est déposé** sur le téléphone. La coque ne trouve donc rien et montre exactement ce qu'elle montrait avant MSK.A.
Une lecture de la clé qui échoue vaut AUS.

## EIN (`"an"`)
L'application complète dépose la carte à chaque fois que le plan du salarié change.

La carte n'est **jamais** déposée en vue empruntée (`nurLesen` ou `viewAs`) : elle porte le compte CONNECTÉ, et sous une vue
empruntée elle appartiendrait au mauvais — c'est le cas « téléphone partagé », celui d'un téléphone de chantier qui passe de main en main.

À la lecture, la coque ne montre la carte que si elle nomme le compte connecté ET le jour même. Toute autre carte — celle du
précédent, celle d'hier, une sans compte, une d'une version à venir — est jetée. Dans le doute, rien : une mauvaise mission
est pire que pas de mission.

## Prérequis à l'allumage
Les lignes de `src/ma/MaSchlank.jsx` (l'écran qui montre la carte) ont un écrivain unique, M4 PERF : tant qu'elles ne sont pas
posées, allumer la clé ne fait que déposer une carte que personne n'affiche — sans risque, mais sans effet.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19591` (`heuteKarteSchalterLesen`).
