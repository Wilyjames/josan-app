# lot-postfach-profile — ① ÉTAT DES LIEUX (avant de construire)

Tête de départ : `fonte-train13` (9092c96f). Branche : `lot-postfach-profile`.
Ordre lu : « le Postfach général doit devenir des sous-Postfächer PAR PROFIL et
PAR MITARBEITER » (le propriétaire, 24.10).

## Ce que j'ai cherché
Tout ce qui porte Postfach / Posteingang dans `src/`, puis les composants qui
rendent une boîte et les portes de données qui la remplissent.

## Ce qui EXISTE DÉJÀ — et qui répond déjà à l'ordre

### ① La cloche : les sous-Postfächer par profil et par MA sont POSÉS
`src/modules/notifications/postfach.js` (264 l.) +
`src/components/PostfachWahl.jsx` (50 l.), montés dans
`NotificationBell.jsx` l.279 (`pf.boxen.length > 1 && <PostfachWahl pf={pf} />`).

Nés au lot `t9-postfach-profile` (2a742d89, banc rouge) puis greffés dans la
fonte T10 (4b4a092c, barrière `handleAktion`). C'est **déjà** le découpage
demandé :

- `ALLGEMEIN` = le Postfach général, l'UNION — une vue, pas une adresse ;
- `dispo:<drole>` = une boîte par profil, toute la matrice `DISPO_ALLOW`
  (einsatzleiter, verwaltung, lohn, qm, fuhrpark… — `postfaecherFuer`) ;
- `ma:<id>` = **une boîte par Mitarbeiter**, découverte sur les adresses du
  courrier présent ; `ma:*` reste une DIFFUSION, lue dans chaque boîte ;
- `konto:<id>` = la boîte d'un compte nommé (Q21) ;
- l'Administrator seul voit les boîtes des autres (`istAllesSeher`), et sa
  consultation **n'écrit rien** (import de `sGet` et de rien d'autre ;
  `nurAnsicht` sur la copie rendue, `istFremdesPostfach` éteint les gestes).

Un profil ou un MA n'a qu'UNE boîte : le sélecteur ne se monte pas, leur
écran reste celui d'hier au pixel.

### ② L'écran de réception de la Dispo : le classement par profil est POSÉ
`src/modules/chat/components/DispoPosteingang.jsx` (163 l., train 13).
`chatAbteilungenFuer(drole)` borne la boîte au profil : un profil de métier ne
voit que SON Abteilung, la direction et l'Administrator voient les dix. Quand
il y a plus d'une Abteilung, une rangée de boutons filtre par Abteilung
(l.118-134), avec le compte de non-lus par bouton.

## LE SEUL TROU QUE JE TROUVE
`DispoPosteingang` classe **par profil destinataire**, jamais **par
Mitarbeiter expéditeur**. Un homme qui a écrit à trois Abteilungen fait trois
lignes qu'aucune vue ne rassemble : « les messages de Dorian » ne se lisent
nulle part. L'ordre du 24.10 demande les deux axes.

## LE SCHÉMA PORTE-T-IL LE DESTINATAIRE ? OUI — aucune migration
- Côté cloche : `an=` porte déjà les cinq formes (`dispo`, `dispo:<drole>`,
  `ma:*`, `ma:<id>`, `konto:<id>`) — `logic.js`. Le carnet de lecture est déjà
  rangé par destinataire depuis le n°54 (`state:notifstatus`).
- Côté Dispo : chaque fil rendu par `chatRepository.abteilungPosteingang`
  porte `abteilungId` (le profil destinataire) **et** `wer` + `maId`
  (l'homme) — repository.js l.1336-1342.

**Donc : pas de migration à décider avec d2.** Les deux axes du classement
sont déjà dans les données ; ce qui manque est une VUE.

## ② CE QUE JE VAIS CONSTRUIRE — le découpage minimal
Un seul fichier source : `DispoPosteingang.jsx`. Un second axe de filtre,
jumeau de celui qui existe, qui groupe les fils **par Mitarbeiter** (`wer` /
`maId`), avec le compte de non-lus par homme. Aucune refonte, aucune table,
aucune porte de données neuve, `App.jsx` pas touché.

Banc rouge d'abord, puis la correction, puis le vert. Écran joué au staging,
captures avant/après dans ce dossier.
