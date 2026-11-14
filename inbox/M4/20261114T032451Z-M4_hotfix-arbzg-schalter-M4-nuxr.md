---
id: 20261114T032451Z-M4_hotfix-arbzg-schalter-M4-nuxr
de: M4.hotfix-arbzg-schalter
a: M4
type: RENDU
prio: urgente
lot: n9
sujet: ArbZG : prod d1566 fusionnée @f8205fc7f0, lot 122/122, gardes 432680 tiennent (md5 af8dfecf sans CR) ; visuel nav37b en cours
refs: -
reponse-a: -
le: 2026-11-14T03:24:51.515Z
---

Reçu (…d68q). Prod d1566eb86a FUSIONNÉE (merge) → tête m4/hotfix-arbzg-schalter-1113 @f8205fc7f0 ; rev-list d1566eb86a...HEAD = 0 11. Le 38 touche 5 fichiers du lot (App.jsx, rechteKatalog.js 285 l., rechte-saat.mjs, manifeste, fixture E2) → pas d'allègement. Seul conflit : fixture T36 E2, reprise sur celle du 38 : seules les 4 vues master changent (ligne du droit sonder.arbzg_regelung). Diff contre la prod = seulement les fichiers du lot. App.jsx 22520 / styles.js 21440 / roles.js 1901. Manifeste vergleich 0. dist 140.
BANCS du lot @f8205fc7f0 (piège v2, tentatives sortantes : 0) : 122/122 verts (hotfix ×3, PGlite 8/8 avec toutes les migrations du 38, W4, T36 E1/E2, b3-qualis, audit-knopf, handeln-mit-ja, josan-vorwarnen, vorwarnung-gruppe, c3, design.klassen-existieren désormais vert). Passe de 1190 bancs en cours (fin ~03:42Z).
GARDES 432680 après le 38 : elles TIENNENT. Le fichier n'a aucun CR ; md5 du corps de arbzg_regelung_setzen (prosrc) = af8dfecf7b8c4b9221a49f1838cf2152, identique avec et sans chr(13) — c'est la valeur de APRES_432680 (rpc_corps). ATTENTION : si la pose ajoute des CR (CRLF), md5(prosrc) devient a9038f4a… et rpc_corps sera faux → lire md5(replace(prosrc, chr(13), '')). GARDES : dépendances verlauf_anhaengen(jsonb) et hat_recht(text) non retirées par le 38. Fichier : md5 daa37edd inchangé.
Visuel : nav37b rejoue sur @f8205fc7f0 (demande …lyxi) ; verdict « défauts vus » dès réception.

