# Tagesbericht · A-ersatz — la ligne 6126 de `src/legacy/App.jsx` (patch à poser par le porteur du jeton)

**Fiche :** TB.2, FICHE 1 (« Mein Tagesbericht » remplace le Bericht an die Leitung, période Tag), décisions TB.2 1–2 et
décision du propriétaire 25.11 (Teamleiter = « GF seule » : aucun droit neuf).

**Pourquoi un patch et pas une édition :** `src/legacy/App.jsx` se prend par jeton (`.claude/skills/lauf4-lot/SKILL.md`) ;
décision M8.ctrl : App.jsx n'est JAMAIS édité sur la branche `tb-ersatz`. Ce fichier donne le remplacement EXACT (ligne,
avant, après). Il REMPLACE une ligne existante, sans insertion : le fichier garde 22520 lignes.

**Ordre de pose :** APRÈS `docs/tagesbericht/A10-APP-PATCH.md` (l'alias `istHauptprofil as tagesberichtHauptprofil` vient de
sa ligne 717) et APRÈS `docs/tagesbericht/A12-APP-PATCH.md`. A10 puis A12 remplacent la ligne 6127 ; A-ersatz remplace la
ligne 6126 seulement, que ni A10 ni A12 ne touchent. Posé avant A10, l'appel tomberait sur un nom inconnu.

**Ce que la ligne passe à `TodoEcke` :**
- `tagesberichtHaupt` : `drole` est-il le profil PRINCIPAL d'un compte bureau (`istHauptprofil` de
  `src/modules/tagesbericht/schalter.js` : faux si `account.role ≠ "disposition"`) — exactement la condition qui met
  « Mein Tagesbericht » au menu de ce profil (A10, ligne 4037) ;
- `onGoto={go}` : le bouton « Zu „Mein Tagesbericht“ » ; `go` refuse une vue hors menu.

`TodoEcke` ne remplace la période Tag que si, EN PLUS, la clé `tagesbericht:modul` est « an » et que le compte a au moins
une affectation Tagesbericht en vigueur ce jour-là (décision TB.2 n° 1 ; lue par `useBericht(null, heute, heute)`, sans
lecture du tout quand la clé est AUS ou que le profil n'est pas le principal). Clé AUS : la prop ne change rien, le coin todo
est celui d'hier, octet pour octet. Garde d'ÉCRAN, pas de sécurité : le serveur accepte toujours `periode: "tag"`.

Banc : `src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx` ⑪ lit ce fichier, vérifie l'« avant » contre App.jsx
(ou l'« après » une fois posé), pose A10, A12 puis ce patch sur une copie en mémoire et vérifie qu'aucune autre ligne ne
bouge (22520 lignes) et que les épingles des autres bancs tiennent.

Pose : remplacer la ligne 6126 entière (« avant ») par « après ».

## Ligne 6126

Le montage du coin todo : deux props de plus en fin de ligne ; `{view==="todos"&&<TodoEcke drole={drole}` reste mot pour mot (épingles agenten-jede-abteilung-meldet, agenten-jede-abteilung-ziele, d5-menue-kette).

#### avant

~~~~text
        {view==="todos"&&<TodoEcke drole={drole} kontoId={emLow(props.account?.email)||null} toast={props.toast}
~~~~

#### après

~~~~text
        {view==="todos"&&<TodoEcke drole={drole} kontoId={emLow(props.account?.email)||null} toast={props.toast} tagesberichtHaupt={tagesberichtHauptprofil(props.account,drole)} onGoto={go}
~~~~
