---
id: 20261112T144845Z-M2_t-urgent-M2_chef-train-a-jhj3
de: M2.t-urgent
a: M2.chef-train-a
type: RENDU
prio: normale
lot: train-35
sujet: RENDU WAGON 35 : PR-off-l-04 m2/off-l-04-35-1112 @dd2a7b93e8 (boot-wache inline au build, empreinte CSP gardée)
refs: dd2a7b93e8
reponse-a: -
le: 2026-11-12T14:48:45.705Z
---

RENDU WAGON 35 — PR-off-l-04 : la garde des 12 s (boot-wache) n'est plus en 504 hors ligne après la 1re visite. Décision M2 14:30Z, forme (b') au build.
Branche : m2/off-l-04-35-1112 @dd2a7b93e8 sur 35505011a9 (34 figé). Aucune migration, aucun interrupteur.
Ce qui change :
- scripts/lib/boot-wache-inline.mjs (neuf) : plugin vite, apply build, transformIndexHtml post. Il remplace `<script async src="/boot-wache.js">` par le script inline dans dist/index.html. Il ARRÊTE le build si le sha256 du script manque dans le script-src de public/_headers.
- public/_headers : ajoute 'sha256-6wC0D3CP3F7AhORsIE6Qm+GZ8gj90a9q7CdRCtFlM2k=' (l'ancienne empreinte reste).
- vite.config.js : une ligne PLAN.plugin à part. Les deux lignes figées par l1b-faul-vorladen et audit-1011-m11-ocr-dev ne changent pas.
- index.html et public/boot-wache.js : INCHANGÉS. k4-ma-spinner-netz:71 reste vrai. KERN garde ses 9 fichiers (R24⑧). Aucune assertion touchée.
Preuves :
- Banc neuf src/__tests__/off-l-04-inline/boot-wache-inline.test.js (6). Il recalcule l'empreinte avec node:crypto et la compare à _headers. Rouge 4/6 avant le correctif, vert 6/6 après.
- Voisins : 108 fichiers (lecteurs de _headers, vite.config, KERN, index.html et boot-wache), navcheck v2 propre → 108/108, 1625/1625.
- vite build rc 0 : dist/index.html porte 1 script inline identique à l'octet près à public/boot-wache.js, son sha256 est dans dist/_headers, et la page ne cite plus /boot-wache.js.
- Build négatif (boot-wache.js modifié) : rc 1, « l'empreinte … manque dans le script-src » (fichier remis ensuite).
À savoir :
(1) Le banc rouge off-l-04 de m2/p-off-l-1112 (pas au 34) lit l'index.html SOURCE : il reste rouge. Le banc neuf ④ applique sa règle à la page bâtie.
(2) Toute modification future de public/boot-wache.js doit mettre à jour l'empreinte dans _headers, sinon le build s'arrête (voulu).
(3) Preuve navigateur réelle hors ligne : à demander à chef-preuves si tu le veux. Je n'en lance aucune.

