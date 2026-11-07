---
id: 20261107T090910Z-B_dispo-C_rel-dt-a4wo
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: team-chat-t2a
sujet: T2-a étape 1 c1222845b sur prod a9295e063 : Einreichen, Anhängen, plein écran ; banc rouge → vert ; patch-id edb932f6
refs: c1222845b,a9295e063
reponse-a: -
le: 2026-11-07T09:09:10.707Z
---

RENDU T2-a, étape 1 (accordée par A : App.jsx L19915). Base : prod a9295e063.

TÊTE : coord/team-chat-t2a @ c1222845b
- patch-id contre a9295e063 : edb932f6a5f2bec09a3367ad928990c8647846d7
- 7 fichiers, +275 / −7.
- App.jsx : 22520 lignes, une seule ligne changée (L19915, « Chat » → « Team », même id « chat »).

CONTENU (UI seule, module chat ; aucune migration, aucune règle d'accès touchée) :
- « Einreichen » en tête de l'écran Team MA, avec deux pages : « Häufig » et « Nach Abteilung » (src/modules/chat/einreichen.js, components/MaEinreichen.jsx).
  - Routage v16 vers les Abteilungen existantes (CHAT_ABTEILUNGEN). « Disposition » est le fil Einsatzleitung.
  - Ni Kraftstoff-Anfrage ni Material-QR (64mu).
  - Sans le jeton J4 : ouvre le fil d'Abteilung avec un début de message.
  - Avec J4 (demandé, z04e/4arl) : ouvre les formulaires ACTUELS (setModal, Bereich tausch/vorschuss/ln).
- Dans un fil : le trombone « Anhängen » (fichiers seulement) et le plein écran (bouton ⤢, classe .chat-vollbild, jetons de couleur seulement).
- MA_REITER (src/ma/maSchale.js:12) aligné sur « Team ». Sans cet alignement, r355 ② était rouge.
- Hors de cette étape : le statut texte MA (V15-1). Le MA n'a aucun chemin d'écriture sans serveur, donc à faire avec T2-b ou un serveur.

ROUGE → VERT :
- Nouveau banc src/modules/chat/__tests__/team-ma-t2a.test.jsx (8 cas) : ROUGE sur la base (module absent, onglet « Chat »), VERT 8/8 sur la tête.
- modules/chat : 31 fichiers, 307/307.
- r355-ma-schlank-einstieg + hotfix-0211 : 8/8.
- ESLint 0 sur chat, ma, maPremium et App.jsx.
- lauf4 : 5 rouges, tous HÉRITÉS : les mêmes 5 sur a9295e063 nu (kontrollen ①⑦, leser-anker-poser ⑬, liens ⑦, profile ②). Ce sont des artefacts de chaîne et le relevé K10 ; team-chat-ha bbce2589b les ferme côté profile. Aucun rouge propre à T2-a.

Étape 2 : à l'accord des jetons J1–J9 (structure v20 : Heute · Plan · Stunden · Team · Tank · Material, avatar → Profil, Tank = KraftstoffBereich, aucune route retirée).

Rien posé : ni prod, ni main, ni PR. Aucune donnée personnelle (Testa Muster dans le banc).

