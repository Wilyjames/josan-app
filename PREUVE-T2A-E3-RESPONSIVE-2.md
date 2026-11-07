# PREUVE — T2-a e3 · correctif responsive 1960cdf8d (sur 3ca3b7f9b, B.dispo okfw) : **REJETÉ**
Le correctif de B.dispo ne touche que les libellés et les cartes de l'AntragModal (maPremium.js, +10/−3). Mes sondes le confirment : à 320, 375, 414, 768, 1024 et 1440, les quatre formulaires sont à 0 hors-colonne, 0 coupé et 0 inatteignable.
`.chat-fab` est inchangé (z-index 55, right 16, bottom 76).
- **MJ-R1 toujours ouvert.** Sur l'onglet Team, à 320, 375 et 414, un clic au centre du J (josan-knopf, z 35) tombe sur `ma-team.neu`. À 768, il tombe bien sur le J. Captures : 375-team-bas.png ; mesures : resultat.json.
- **MJ-R2 toujours ouvert.** Avec un AntragModal ouvert, un clic au centre du FAB tombe sur `ma-team.neu` à 320, 375, 768 et 1440 : fabZ 55, modalBgZ 50. Capture : 320-modal-fab.png.
Décision sur la question 3 de okfw (règle 2, rien n'est laissé à Wilfrid) : le destinataire de la Krankmeldung est la **Verwaltung**. C'est la table unique (EINREICHEN_ZIEL, MJ-D1, v16 « Urlaub/Krank/… → Verwaltung »), que l'encadré affiche déjà. L'aide d'App.jsx:22041, « Geht direkt an die Disposition », est fausse. Il faut un jeton A pour cette ligne.
