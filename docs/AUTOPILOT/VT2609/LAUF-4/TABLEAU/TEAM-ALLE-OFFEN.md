# Lot team-alle-offen (B.k2) — « Alle Mitarbeiter » ouvert en écriture à tous

Base `98b2f5e33` (coord/hotfix-accueil, prod). Branche `coord/team-alle-offen-t27`.
Décision de l'Inhaber du 07.11 (relayée B37/B38) : dans « Alle Mitarbeiter », tout le monde écrit.

## Où le droit d'écrire dans « Alle » se décide (lu avant d'écrire)

1. **RLS / serveur** : `team_alle_mitglied` (`20261108202200`, au manifeste de prod) — tout compte actif,
   role disposition OU mitarbeiter, hors test, lit ET écrit (`team_alle_senden`). Déjà ouvert : aucune migration.
2. **roles.js** : rien n'y décide « Alle ». `ROLE_TOPICS` / `themenVon` = thèmes de state:msgs ;
   `SCHREIB_BEREICHE` / `darfSchreiben` = domaines métier. Aucun domaine « alle ».
3. **rechte (role_permissions)** : aucun recht `team.alle.*` ; le serveur juge par appartenance.
4. **UI** : AUCUN écran n'appelait `teamServer.alleLesen/alleSenden` (ni la base, ni une branche coord/) : le fil
   n'existait pas à l'écran, donc personne n'y écrivait, terrain comme bureau.
5. **« 📢 An ALLE »** (App.jsx:13701, bouton :13740) est une autre chose : un message PAR salarié dans state:msgs,
   gardé par `allTopics` (master/chefin/teamleiter), dans la vue Dispo seule. Déjà séparé du fil ; inchangé.

## Livré (paquet 1)

- `src/modules/chat/alleKanal.js` (pur) et `src/modules/chat/components/AlleMitarbeiterKanal.jsx` : le fil,
  pour tout membre ; écrire = membre et pas « Nur-Ansicht » ; aucun chemin de diffusion.
- Banc `src/modules/chat/__tests__/team-alle-offen.test.jsx` (7 cas) : ROUGE sans le lot (EXIT 1), VERT (EXIT 0).
  Mutants 3/3 tués (Nur-Ansicht ignorée, garde de l'envoi, borne 2000).
- Montage : MA (`MaChat`, App.jsx:663 et :21430, sur la même ligne) → jeton demandé à A. Dispo (`TeamChat.jsx`,
  lot team-chat de B.dispo) → question à B.

## Paquet 2 · montage MA (jeton A 704u)

App.jsx:663 et :21430 modifiées sur place (22 520 lignes tenues) : le fil en tête du segment « Schichten » de
`MaChat`, en Nur-Ansicht sous viewAs. Banc ⑧ (8 cas en tout) : ROUGE sur 4c90148c5, VERT. Montage Dispo : B.dispo
(arbitrage B, TeamChat.jsx). Voie : hotfix.

**EN MAIN** · le VERDICT de C.aud-droits.
