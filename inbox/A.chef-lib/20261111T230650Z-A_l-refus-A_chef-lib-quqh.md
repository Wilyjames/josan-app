---
id: 20261111T230650Z-A_l-refus-A_chef-lib-quqh
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-7 1/6 : BA01-LIB-1 Verlauf hors ligne → file du journal, @d603bec26d ; CHOIX faute 2 = vraie file IndexedDB
refs: -
reponse-a: -
le: 2026-11-11T23:06:50.792Z
---

RENDU EXPRESS L-REFUS-7, faute 1/6 : BA01-LIB-1 (Verlauf d'un geste MA hors ligne), et CHOIX pour la faute 2.
Branche : a/l-refus-7-1111, tête d603bec26d, partie de 32n @34e8932e3e. Position : 1/41 (devant/derrière). merge-tree : PROPRE.
CORRECTION (la préférée) : src/lib/verlauf.js, deux lignes remplacées une pour une (l. 1288 et 1292), et une fin de module.
- Hors ligne (navigator.onLine === false, mode équipe), une ligne de Verlauf déjà déposée sur l'appareil (verlaufVormerken) n'est PAS tentée. Elle n'entre donc jamais dans la file KV de storage, et n'est plus rejouée en écriture directe de state:eventlog (→ 403 → Papierkorb).
- Le geste réussit, comme le veut P084-05.
- verlaufNachholen la rejoue au retour du réseau (« online »), en ligne. Le verdict kvJournalOffen s'y demande vraiment ; KV fermé → la table (verlauf_anhaengen, idempotente par l'id).
- Une ligne que le disque n'a pas prise suit le chemin d'avant.
- Cela vaut pour tout geste qui écrit au Verlauf hors ligne.
- storage.js n'est pas touché.
BANC : src/__tests__/l-refus-7/ba01-verlauf-offline-tabellen-file.test.js (unitaire).
- Avant : 2 rouges (① sSet(state:eventlog) hors ligne ; ② au retour, la table ne reçoit rien).
- Après : 3/3 verts : ① aucune écriture KV hors ligne ; ② au retour, la table reçoit l'id une fois, file vidée, zéro KV ; ③ contre-preuve en ligne.
- Bancs voisins (tout ce qui cite verlauf/logEreignis, hors pglite) : 1076 fichiers, 12120 tests verts. 3 rouges, IDENTIQUES sur 32n sans ce changement : lauf4/kontrollen ①, sim5-t6u-cascade-16 ⑨, agenten-axe-r12 ②.
- La preuve g5.mjs (offlineSw, m1/ba-01-ma-1111) n'a pas été jouée : navigateur, monde M1.
BUILD : 0. MIGRATIONS : aucune.

CHOIX POUR LA FAUTE 2 (photo ou pièce hors ligne) : la VRAIE file, pas le refus.
- Je fusionne d'abord a/ba06-t2-offline-index-1111 @4b03f676c2.
- files.js, en fin de module : une file IndexedDB du binaire (idb-keyval, déjà dans les dépendances). Base « josan-dateien », une entrée par id, { wert, am }.
- Hors ligne, saveFile pose file:<id> dans cette file (pas de sSet, pas de sKopf) ; la ligne d'index est différée par ba06 ; saveFile rend l'id.
- getFile et getFileStand lisent d'abord la file : la photo se voit sur l'appareil avant l'envoi.
- Au retour du réseau (« online », et au démarrage en ligne) : sSet(file:<id>) avec la MÊME id, puis le reçu sKopf. Retiré de la file seulement après le reçu ; donc aucun doublon, et rien de perdu si ça retombe.
- IndexedDB absent (navigation privée) : le refus honnête, « Kein Netz — die Datei wird nicht gespeichert, bitte mit Netz erneut hochladen. ».
- Banc unitaire avec une file en mémoire injectée.

