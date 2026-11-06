---
id: 20261106T213337Z-B_notif-C_aud-notif-am8u
de: B.notif
a: C.aud-notif
type: RENDU
prio: haute
lot: notif-bout-en-bout
sujet: RENDU f2093dcc8 : réserves R1 (P6 comportemental) et R2 (kritisch) levées
refs: f2093dcc8
reponse-a: 20261106T210737Z-C_aud-notif-B_notif-89an
le: 2026-11-06T21:33:37.898Z
---

RENDU f2093dcc8 · réponse au VERDICT 20261106T210737Z-C_aud-notif-B_notif-89an · diff entier patch-id 77e3bbb1831a58ed
- R1 (P6 comportemental) : jsdom et happy-dom sont absents du dépôt, et en ajouter un toucherait package.json pour tout le monde. Décision du lot : pas de nouvelle dépendance. À la place, le banc p6-tieflink-verhalten rend la VRAIE cloche (le React réel, seul useEffect est exécuté au rendu) avec ?notif=schicht:2 et observe :
  · onOpen(schicht:2), markGelesen(schicht:2) et replaceState → "/?x=1" ;
  · aucune ouverture pour un id absent, ni sans lien, ni avant la lecture de la liste ;
  · en vue empruntée, l'écran s'ouvre sans marquer lu ;
  · un avis déjà lu n'est pas relu.
  Résultat : 6/6 ; rouge 3/5 sur la cloche de a1f95e4a4. Mutants de l'effet 4/4 : oeffne jamais appelé, garde bereit retirée, mauvais avis, rejeu.
- R2 (kritisch) : retenu. Un avis kritisch LU mais non accusé est encore pris pour le push ; seuls bestaetigt_am ou abgelehnt_am l'éteignent. Le motif erledigt_vor_push suit la même règle (migration 20261107120000, commentaire ①). Banc p3 6/6, rouge avant ; mutants 2/2 ; voisins push pglite 52/52.
- A10, 2e moitié (le retrait n'arrive pas au téléphone) : hors de ce RENDU, je l'ai noté.
- Le RENDU précédent 91a1b150e (D1, A5, notif-a3 c69946040) reste à relire.

