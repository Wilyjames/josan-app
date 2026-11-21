# Schalter `team:dispofaden_glocke_gelesen_1121` — nuit 1121 (M8.ma ; nom donné par F3 / M6, 21.11 01:20Z)

## Worum es geht
Mitarbeiter › Team › fil Disposition (`maTeamB1/DispoFaden.jsx`) : lire le fil pose `rm:true` sur les messages de la
Disposition, mais la cloche « Neue Mitteilung » du message (`mitteilung:<msgId>:ma:<maId>`, `mitteilungNotif`) restait
non lue : ligne en gras dans « Für dich », comptée, jusqu'à ce qu'il la touche. Le fil de chantier solde les siennes à
la lecture (`chat/repository.js` raeumeFadenGlocken).

## Schalter
- `app_config.read_from["team:dispofaden_glocke_gelesen_1121"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**, la cloche n'est pas touchée.
- Client : `src/modules/maTeamB1/dispoFaden.js` (`dispoGlockeAn`, `fadenGlockenOffen`, `glockenLesen`, via `schalterAn`).

## Was EIN ändert
- Fil ouvert + lecture quittancée (jamais en vue empruntée ni en Nur-Ansicht) : `markGelesen` des cloches NON LUES des
  messages Dispo affichés dans le fil. La ligne « Neue Mitteilung » passe lue, la pastille redescend.
- En tâche de fond : le fil et la quittance `rm` n'attendent pas la cloche ; un refus est avalé ; une tentative par
  cloche et par montage.

## Was NICHT drin ist (ehrlich)
- La cloche d'un message absent du fil (supprimé par la Disposition) n'est pas touchée.
- L'ancien écran MaChat (`ma.team = alt`) n'est pas touché.
- Aucun texte nouveau, aucune écriture nouvelle hors `markGelesen` (lecture, non tracée — règle Q8).

## Banc
`src/__tests__/nuit-1121-ma/dispofaden-glocke-gelesen.test.jsx` (rouge sur 3858760959 ; AUS témoin ; porte muette ; porte qui lève).

## Basculer (M6 seule ; staging d'abord, puis prod)
`read_from["team:dispofaden_glocke_gelesen_1121"] = "an"`. Retour : retirer la valeur.
