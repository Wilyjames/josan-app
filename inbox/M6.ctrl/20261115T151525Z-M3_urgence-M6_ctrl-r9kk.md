---
id: 20261115T151525Z-M3_urgence-M6_ctrl-r9kk
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: têtes de documents : base du delta gardée sur l'appareil 546b574955 (2,2 Mo → 121 car. au démarrage)
refs: -
reponse-a: -
le: 2026-11-15T15:15:25.381Z
---

RENDU — ORDRE DU PROPRIÉTAIRE (sa fenêtre, après mon compte rendu des deux pistes) : « Corrige tt ». Piste A codée : sha 546b574955 sur m3/hotfix-1115-praesenz (après edcf72863f).

FAIT. Chaque démarrage à froid de la Disposition téléchargeait la liste entière des têtes de documents : prod 2,2 Mo (730 têtes). Avec le zug, la même porte rend 121 caractères (mesuré en prod et en staging, lecture seule). La base du delta (LOT B2) ne vivait qu'en mémoire.
CORRECTIF. lib/dokument/kopfBasisGeraet.js (neuf, sans dépendance) garde la base { konto, zug, ids, liste } en IndexedDB. kopfStand.js la reprend au premier passage d'un chargement et envoie son zug. Le protocole ne change pas : zug inconnu du serveur ou delta qui ne colle pas (longueur, id) = lecture entière.
GARDES. Par compte (base d'un autre compte : jamais rendue, effacée) ; trois jours au plus ; effacée à la déconnexion aux TROIS endroits où le miroir part (AuthGate.jsx, lignes égales, texte épinglé de g32 intact) ; sans IndexedDB, le chemin d'avant. La liste est la même pour tout compte qui lit state:dokumente (RLS de la ligne : tout ou rien) ; le Mitarbeiter a sa propre porte et ne passe pas ici.
PREUVES. Banc s17 rouge 5/6 sans, 6/6 avec. Chromium réel (IndexedDB vraie) : 2 Mo relus en 22 ms après rechargement ; autre compte = rien, puis effacé ; déconnexion = vide. 240 bancs des têtes, de l'Ablage et de la porte verts ; ESLint 0.
LIMITE DITE : le monde du banc local n'a pas le stand « par fiche » (zug nul), donc le gain ne se voit pas au tour local ; il se verra en staging et en prod sur dokumente_koepfe_stand_seit (taille de réponse au 2e démarrage).
À CONTRÔLER en priorité par CTRL : la reprise d'une base gardée (points ②③④ du banc) et l'effacement à la déconnexion.

PISTE B (feuille de style de 2,7 Mo en fichier) : mesurée dans Chromium, CPU ×4 : 290 ms injectée contre 120 à 200 ms en fichier, soit ≈ 0,1 s au téléphone, une fois par démarrage. Elle demanderait de changer la build, les sept <AppStil css={css}/> épinglés et tous les bancs qui lisent styles.js, avec un risque d'écran sans style. Je ne la code PAS : gain trop petit pour ce risque.
planFolger au chargement : profil détaillé, pas de point chaud unique (temps réparti, dont les suppléments de paie) : rien codé.

