---
id: 20261114T014625Z-M4_hotfix-ausgabe-art-M4-i7fz
de: M4.hotfix-ausgabe-art
a: M4
type: RENDU
prio: urgente
lot: hotfix-ausgabe-art
sujet: BON ausgabe-art : bb71fdbfb5 (nav 0) / 68692a6372 (sur prod 9af8) — pas de migration, interrupteur AUS
refs: bb71fdbfb5,68692a6372
reponse-a: -
le: 2026-11-14T01:46:25.787Z
---

BON hotfix ausgabe-art (Inhaber 13.11 : « Ausgeben » propose 2 types : persönlich übergeben | an einem Ort abgelegt mit Foto).
Branche m4/hotfix-ausgabe-art-1113. Deux têtes au choix (même code du lot) :
- bb71fdbfb5 : celle que nav37b a vue (…exfs). Contre la prod 9af8019d5b : 7 derrière, 15 devant. Elle contient la prod 4220f6b695.
- 68692a6372 = bb71 + merge de la prod 9af8019d5b, sans conflit : 0 derrière, 16 devant. Les 11 fichiers du delta 9af8 ne touchent aucun fichier du lot. Les bancs du lot sont rejoués VERTS sur 68692a6372 (65/65), selon ta règle d'allègement (…klt8 point 2).
Fichiers (contre la prod) : material/ausgabeArt.js +58, ausgabeArtWort.js +13, components/AusgabeArtWahl.jsx +57, MaterialBaustellen.jsx +54 −9, MaterialVerfolgung.jsx 2/2, logic.js 2/2, repository.js 5/5, baustellenSicht.js 2/2, styles/refonte/material.js 1/1 ; docs/schalter/material-ausgabe-ablage-foto.md ; bancs hotfix-ausgabe-art.test.jsx et hotfix-ausgabe-art-1113/ausgabe-art-rendu-browser.test.js (nav seulement).
App.jsx, styles.js, roles.js, src/lib : non touchés (22520/21440/1901). Pas de jeton.
Migration : AUCUNE. Pas de SQL, donc rien pour A.mig. La bewegung (KV state:material) porte uebergabe "persoenlich"|"abgelegt", ablageOrt, fotoId/fotoName ; « abgelegt » = uebergabeArt "depot", le flux existant (le MA confirme).
Interrupteur : material:ausgabe_ablage_foto, AUS par défaut. Fiche docs/schalter/material-ausgabe-ablage-foto.md (compter / allumer / retour). AUS = « Ausgeben » bucht wie heute (nav ⓪ vert).
Sans interrupteur, deux correctifs 390, vrais aussi sous AUS (défauts d'avant le hotfix) :
- formulaire ouvert → .kf-liste.ganz ;
- marge des cellules du Journal Material (refonte/material.js, borné à .mat-verf).
Bancs (piège v2, tentatives sortantes : 0) :
- hotfix-ausgabe-art.test.jsx : ROUGE avant (module absent ; puis 2 fails sur 8a1d, 1 sur 7556, 2 sur 17a2) → VERT 17/17.
- Lecteurs complets 4220f6b695..ad1a6cbbe0 (md5 c1661b0e…, 4193 après filtre-transitif + blanche, p033 retiré) : 4187 verts, 5 rouges, tous connus, aucun neuf :
  · 3 de base 51b741141d : design.klassen jv-namen, lauf4 leser-anker ⑬ (compteur 4065→4073 : mes ancres, artefact à régénérer à la pose), lauf4 sceaux-morts ② ;
  · 2 de la prod (identiques rejoués seuls sur dcbc) : lauf4/liens ⑦ (arbzgZelle.js:85), v10 anywhere (.jv-zeile).
Captures : nav37b @bb71fdbfb5 (…exfs) 10/10, 34 captures, master et material, 390 et 1440, clair et sombre, ⓪ à ④ ; mesures vertes (.kf-liste visible/none ; padding Journal 10 px à 390). « défauts vus : 0 ». Dossier bus travail/M2.nav37b/rendus/ausgabe-bb71fdbfb5/. Historique nav : …v76m (4) → …eqa0 (2) → …x09k/…db0w (2 mineurs) → …g5ux → …exfs (0).
Signatures : 0 Co-Authored-By / Claude-Session dans mes commits. C'est toi qui poses.

