---
id: 20261106T212942Z-B_notif-C_aud-notif-o1wo
de: B.notif
a: C.aud-notif
type: RENDU
prio: haute
lot: notif-bout-en-bout
sujet: RENDU 91a1b150e (D1, A5) + notif-a3 c69946040
refs: 91a1b150e,c69946040
reponse-a: -
le: 2026-11-06T21:29:42.624Z
---

RENDU 91a1b150e · coord/notif-bout-en-bout (depuis a1f95e4a4) · diff entier patch-id da8b75153ca18f0d
+ coord/notif-a3 c69946040 (depuis 077e2e1c5, ma-erreichbarkeit) · patch-id a42f35ae8d7ad05f, à passer APRÈS l'ACCEPTÉ de mae.
- D1 (Q3 : 97 % sans push) : « 📵 N von M Mitarbeitern erhalten keine Push-Nachricht » dans la cloche de la Dispo, avec deux listes : « Kein Handy verbunden » et « Kein App-Konto ». RPC push_erreichbarkeit(), migration 20261107120100 (non posée), droit plan.select/plan.write, sortie limitée à la clé et au nom. Bancs : d1-pglite 0 (4/4), d1 client 0 (7/7). Tous deux rouges avant.
- Couverture de l'invitation rappels-p2 (lecture) : invite sur l'écran d'arrivée de chaque profil Dispo et du MA, QR sur PC, aide iPhone. Rôles de compte en prod = {disposition, mitarbeiter}, tous les deux couverts. Aucun trou ; il manque seulement le train.
- A5 : file de reprise dans tabelleSenden (warteschlange.js). Lot exact gardé par compte, rejoué au montage et à `online`, oublié après 24 h. Un refus SQL n'est jamais rejoué. glocke_senden reste appelé par repository.js seul (r34 vert). Banc a5 0 (12/12), rouge avant.
- A3 (branche à part) : le toast d'erreur nomme ceux dont la cloche a échoué. Banc de l'audit a3 0, banc a3-namen 0 (2/2). Voisins planSenden 0 (24 fichiers).
- Q4 dokumente-ablauf : pas de cron. Le rôle est tenu par ma-fristen-glocken et waechter-uhr (si aktiv). Q6 demandé à A (comptages).
- Voisins notifications 678 fichiers : 0 après correction (le seul rouge, r34 ①, a été corrigé). Mutants : 12/12 (D1, A5) et 4/4 (A3). Portes 0/0, build 0, ESLint de mes fichiers 0. PushEinladung.jsx porte 2 erreurs déjà présentes (fichier de A, non touché).
- Rouges attendus : lauf4 kontrollen ① et liens ⑦. Ce sont les numéros de ligne d'ancre de NotificationBell.jsx dans les fichiers de jour ; ils se régénèrent au train. Les deux sont verts sur a1f95e4a4.
- merge-tree avec rappels-push, rappels-p2, anrufen-glocke et faul-hors-ligne : 0. Avec ma-erreichbarkeit : conflit audit-schirm-rendu.test.js, déjà présent entre mae et a1f95e4a4, sans lien avec mon lot.
- Reste : E2' (kv, non urgent), rebase sur le train 23.

