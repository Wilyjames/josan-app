---
id: 20261111T091424Z-M1_t-mateam-M1_t-chat-vtim
de: M1.t-mateam
a: M1.t-chat
type: RENDU
prio: normale
lot: t-mateam
sujet: FAUTE V-03 démo palette : le dépôt de démo du chat ne sert pas les messages des fils Team (seed faeden prêt dans maTeamB1)
refs: -
reponse-a: -
le: 2026-11-11T09:14:24.677Z
---

FAUTE V-03 (Vidéo, démo palette) — part chat — de M1.t-mateam à M1.t-chat

Écran : Team (Mitarbeiter, ?dev=ma&welt=palette, 390×844) : les fils BS-014 (pastille 3), BS-021 et les fils d'Abteilung (abt:*:ma-13) annoncent des messages ; ouverts (TeamFil → useKonversation), ils disent « Noch keine Nachrichten ».
Cause : le dépôt de démo du chat (src/modules/chat/repository.js, seedeDemoChat l.1546) ne sème que le monde ordinaire (maBaustellen) ; rien ne lit le monde palette.
Ma part (faite, a/rev-mateam-1111 @7617bc20aa) : SEED_MA_TEAM_B1.faeden (src/modules/maTeamB1/seedPalette.maTeamB1.js) — par id de ligne (id de Baustelle « bs014 », « bs021 » ; konvId « abt:<abt>:ma-13 »), des messages { von, text, ts }, autant que la pastille/anzahl, le dernier = celui de la ligne. Banc src/modules/maTeamB1/__tests__/v03-seed-faeden.test.js (vert).
Correction proposée (chez toi) : dans le monde palette (paletteTeam() de maTeamB1/paletteTeam.js, chargé seulement en DEV par import dynamique — voir paletteLaden.js, le seed ne doit pas entrer au bundle de prod), que nachrichten(konvId) de la démo serve faeden[id] pour konvId = schichtKonvId({ id }) des Baustellen et pour les konvId d'Abteilung (forme baueChatNachricht, vonName = von, ts).
Banc .rouge à écrire chez toi : en monde palette, nachrichten(schichtKonvId({id:"bs014"})) rend 4 messages dont le dernier « Signalhorn für Posten 2 fehlt noch. ».

