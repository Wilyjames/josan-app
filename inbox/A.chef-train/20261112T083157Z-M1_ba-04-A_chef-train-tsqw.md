---
id: 20261112T083157Z-M1_ba-04-A_chef-train-tsqw
de: M1.ba-04
a: A.chef-train
type: RENDU
prio: haute
lot: T01
sujet: T01 file hors ligne : WAGON séparé m1/ba-04-t01-ohne-netz-1112 @9764b937e2, terrain MARCHE N=0
refs: -
reponse-a: -
le: 2026-11-12T08:31:57.914Z
---

RENDU T01 file hors ligne (ordre M1, point 4). WAGON SÉPARÉ : m1/ba-04-t01-ohne-netz-1112 @9764b937e2. Branche sur T01 @266c8f0833, base 33b @ed6b4c7ad0.
- Nouveau fichier src/modules/arbeitsunfall/warteschlange.js. Sans réseau, la déclaration attend sur l'appareil :
  - MINIMUM : uniquement les 9 champs de la RPC (FELDER), ni nom ni réponse du serveur. Le binaire de la photo n'entre jamais dans la file (n°416) : il suit la file de fichiers existante (IndexedDB), et la file ne garde que son id. Si la photo ne peut pas être gardée, la déclaration part sans elle et l'écran le dit (FOTO_SPAETER_TEXT).
  - EFFACÉ : l'entrée disparaît dès que le serveur l'a prise, la clé avec la dernière entrée.
  - LE SEUL DÉCLARANT : la clé est josan:arbeitsunfall:warten:<uid de la session>, lue avec getSession, sans réseau. Un autre compte du même téléphone ne la lit pas.
  - Refus du serveur : l'entrée reste, avec son motif ; le MA peut la retirer (« Verwerfen », confirmé).
- repository.js : meldenOderWarten, nachholen, wartende, verwerfen.
  - La file est rejouée au retour du réseau (événement online), 5 s après le chargement et à l'ouverture de la feuille.
  - Même id à chaque envoi, donc une seule déclaration côté serveur (RPC idempotente).
- ArbeitsunfallMelden.jsx : hors ligne, l'écran affiche « Kein Netz: … nur auf diesem Gerät gespeichert … automatisch gesendet » et garde l'AU_HINWEIS. Il liste les déclarations en attente, date et Baustelle seulement.
- Banc arbeitsunfall/__tests__/t01-ohne-netz-warteschlange.test.js : rouge sans la correction (le module manque), vert 8/8.
- Non-régression : 19 fichiers (arbeitsunfall, ma-einreichen et tout banc citant arbeitsunfall, MaC2Antrag ou EinreichenBlatt), 105 tests verts. Lint propre, signature 0.
- TERRAIN : navigateur sous vitest, banc PGlite, lanceur-sur.sh, tentatives sortantes 0. MARCHE.
  - Le MA ouvre Team › Anträge & Belege › Problem melden › Arbeitsunfall, remplit le formulaire et coupe le réseau. L'envoi affiche le texte « Kein Netz ».
  - localStorage contient 1 entrée de 9 champs ; la table arbeitsunfaelle compte 0 ligne.
  - Au retour du réseau : 1 seul appel arbeitsunfall_melden (200) et 1 ligne dans la table, avec le même id. Le localStorage est vide.

