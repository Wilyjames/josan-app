# A5 · Mitteilungen, Chat, cloche — inventaire

| Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|
| Umfrage ou Termin en premier message d'un fil : refusé | app montée 390 : 403, « Dafür fehlt die Berechtigung. », rien en base | 9983052f36e, `chat/fadenZuerst.js` | app montée 390 : carte affichée, vote et Zusage écrits, pas de 403 ; banc `a5-erste-nachricht-1223` | FAIT (360 et 1440 non regardés) |
| Sprachnachricht en premier message : même ordre d'écriture | lecture du code | 9983052f36e | banc seulement, pas essayé dans l'app | FAIT |
| Message privé d'une Baustelle absent de la liste du collègue | app montée 390 : rien chez le destinataire | 9563903711d, `chat/privatFaeden.js` | app montée 360, 390, 1440 : ligne et fil ; un tiers ne voit rien | FAIT |
| Cloche de ce message refusée : fait inconnu du serveur | `glocke_senden` 403, 0 ligne | migration 20261223540000, non posée | PGlite 11 cas (dont 7 refus) ; app montée : 1 cloche au bon destinataire | FAIT, pose à COORD2 |
| Cloche refusée : identifiant coupé à 160 signes | app montée : 403 encore, migration jouée | 9563903711d, `chatNotifBasis` | même parcours : 0 refus, 1 cloche ; banc `a5-privat-1223` | FAIT |
| Clic sur « Neue Nachricht » : ouvrait la liste, pas le fil | lecture du code | 9563903711d, `maTeamStart` | app montée 390 : le fil s'ouvre | FAIT |
| Clic sur « Neue Mitteilung » : même défaut | lecture du code | 9563903711d | banc seulement | FAIT |
| Carte « Neu in Team » : comptait six fils, la pastille tous | lecture du code | 9563903711d | banc de l'autre carte seulement | FAIT |
| Clic d'une cloche vers une vue hors du menu du profil | lecture du code : `sicheresZiel` remplace la vue | | | MANQUE |
| Push, double cloche, Postfach, écrans du bureau, Brett, Gruppen, réglages, vitesse | pas encore regardés | | | MANQUE |

## Vu ailleurs, pas à moi
- 🎤 décentré dans le rond vert du fil Team (CSS-TELEFON).
- `bautagebuch_liste` 403 à l'ouverture d'un Mitarbeiter, sur le banc (SRV1).
