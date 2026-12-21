# Schalter `team:pastille_vollstaendig_1121` — nuit 1121 (M8.ma ; nom donné par M6, 21.11 01:40Z)

## Worum es geht
Mitarbeiter : la pastille de l'onglet « Team » (barre du bas / rail) et « Neu in Team · n ungelesen » de Heute
additionnaient Disposition + chats de Baustelle + fils d'Abteilung (`teamUngelesenSumme`, 07.11). La liste de Team
porte aussi « Alle Mitarbeiter », les Gruppen (dont l'Unterweisung à confirmer), le « Sakra-Kanal » et le
« Schwarzes Brett » : un message de la Disposition à tous, une Unterweisung, un Aushang donnaient une ligne en gras
DANS Team et aucune pastille sur l'onglet.

## Schalter
- `app_config.read_from["team:pastille_vollstaendig_1121"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — rien n'est lu en plus, mêmes chiffres.
- Client : `src/modules/maHeute/teamRest.js` (`teamPastilleAn`, `teamRestSumme`, magasin `useTeamRest`).

## Was EIN ändert
- L'en-tête du MA (`ma-design/MaKopfTor.jsx`) monte `maHeute/components/TeamRestZaehler.jsx` (sans dessin) : il lit
  « Alle Mitarbeiter » et « meine Gruppen » (les clés de cache de la liste de Team ; relecture toutes les 2 min, onglet
  visible seulement), le Sakra-Kanal (membre Sakra seulement) et le Brett, et range leur somme.
- La pastille Team (`TabBadges.jsx`) et les deux cartes « Neu in Team » (`NeuInTeamQuellen.jsx`, `ma-design/neuInTeamDaten.js`)
  ajoutent ce reste. Mêmes chiffres que les lignes de Team : Alle = ni lu ni de moi ; Gruppe = max(ungelesen, offen).
- Nur-Ansicht (vue empruntée) : « Alle » et les Gruppen ne sont PAS demandés (ils répondraient pour le compte connecté).
- Lire un compte ne marque rien comme lu.

## Was NICHT drin ist (ehrlich)
- L'en-tête de repli (`ma.kopf = alt`) ne monte pas le compteur : la pastille reste celle d'avant.
- Le compteur « Chats » DANS Team compte des lignes, la pastille des messages : inchangé.
- Deux lectures de plus par travailleur connecté toutes les 2 minutes (team_alle_*, team_gruppen_meine).

## Banc
`src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx` (rouge sur 3858760959 ; AUS témoin ; Nur-Ansicht).

## Basculer (M6 seule ; staging d'abord, puis prod)
`read_from["team:pastille_vollstaendig_1121"] = "an"`. Retour : retirer la valeur.
