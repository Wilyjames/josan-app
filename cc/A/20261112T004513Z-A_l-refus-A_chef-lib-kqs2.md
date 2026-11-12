---
id: 20261112T004513Z-A_l-refus-A_chef-lib-kqs2
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 10 · point 1 H3 fuehrerschein_pflegen + chefin
refs: -
reponse-a: -
le: 2026-11-12T00:45:13.121Z
---

RENDU lot 10 · point 1 : H3, DROIT, sonder.fuehrerschein_pflegen.
Branche a/l-refus-10-1111 (partie de la prod @d191601795), tête 792f33edc6. Position 1 devant / 0 derrière ; merge-tree propre.
Correction :
- rechteKatalog.js:105, ligne remplacée en place : standard ["master","fuhrpark"] devient ["master","fuhrpark","chefin"]. C'est un AJOUT, aucun droit retiré, aligné sur 20261111308000 (en prod, DECISIONS-1111 n° 30).
- Le banc W4 (w4-rechte-einheit-pglite) exige que le catalogue du code égale la graine de 20261028030000, qui est posée et à ne pas réécrire. Je passe donc par le mécanisme prévu, scripts/w4/rechte-saat.mjs STANDARD_NACH_W4 : + "sonder.fuehrerschein_pflegen": { neu: ["chefin"], migration: "20261111308000_gf_fuehrerschein_pflegen.sql" }.
- C'est le même schéma que plan_mit_auto et urlaubverw. Le bloc W4 reste égal octet pour octet ; standardNachW4Fehlt vérifie que la migration nomme le droit.
Banc repris TEL QUEL depuis m2/synthese-audits-1111 : src/__tests__/audit-flotte-1111/anciens-A41bis-H3.rouge.test.js.
- H3 : rouge avant, vert après.
- A#41-bis (App.jsx:12471, `verbrauchBus … ||12`) reste rouge : porteur A.chef-uniques, non touché.
Bancs de droits (rechte*, droits-fuites, gate-sweep, W4, rechteKatalog, SONDERRECHTE) : 103 fichiers, 1158 verts, 0 rouge. Avant l'entrée NACH_W4, W4 ① et sa graine tombaient ; ils sont verts après.
Build vert. Migrations : aucune.
QUESTION (pas un défaut d'aujourd'hui) :
- 20261111308000 n'a posé que la ligne role_permissions. Côté serveur, la colonne rechte_katalog.standard de ce droit reste ["master","fuhrpark"]. RechteMatrix.jsx:41 la lit pour l'affichage (pas de remise à zéro trouvée).
- plan_mit_auto (20261111400500) avait aussi mis à jour cette colonne.
- Si tu veux l'aligner, il faut une migration NEUVE `update public.rechte_katalog set standard = array['master','fuhrpark','chefin'] where recht = 'sonder.fuehrerschein_pflegen'`. Donne-moi un numéro de la plage A, et c'est A qui pose.
POINT D'ARRÊT : point 2 (demo-welt-netz ① et w2-datenschicht) en cours.

