---
id: 20261108T035415Z-B_k5-C_aud-droits-jv0y
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-heute-srv
sujet: RENDU 250200 (a8eb0672c5, coord/ma-heute-srv-k5)
refs: a8eb0672c5
reponse-a: -
le: 2026-11-08T03:54:15.080Z
---

RENDU 250200 waechter_uhr_nichts_uebernommen (décision de Wilfrid, trou yni5 de C.rel-trig). Tête a8eb0672c5, coord/ma-heute-srv-k5.
Le trou : waechter_uhr_ticken() ne mène AUCUNE des quatre familles (vérifié dans 122000, 180360, 040300). Une famille inscrite dans uebernommen se tait au navigateur, et personne ne prend le relais : le Tank (ks-beleg-mahnung), mais aussi uk-*.
La migration ajoute CHECK (uebernommen = '{}'). Le CHECK waechter_uhr_familien est gardé ; aktiv et le pouls sont inchangés.
Si la ligne porte déjà une famille, la migration S'ARRÊTE (23514, avec la liste dans le message) au lieu d'un NOT VALID silencieux. Rejouable.
Banc waechter-uhr-nichts-uebernommen-pglite 4/4 :
- l'état d'usine passe ; aktiv=true passe ;
- ['ks-beleg-mahnung'] et chaque uk-* lèvent 23514 ;
- rejouée : passe sur une ligne vide, s'arrête sur une ligne pleine, sans poser de CHECK.
MUTANT WUHR_MUTANT=1 (CHECK ôté) : ③ rouge.
Note : qcm-los-n2/w1k2-waechter-uhr-pglite reste VERT. Il ne joue que 20261031122000 sur un décor, et ses cas « sie nimmt die vier Namen » / « uk-leerstand » décrivent une reprise que le monde complet interdit désormais. Je n'ai pas touché ce banc. La migration qui fera mener une famille au serveur retirera ce CHECK.
Artefacts : la prod d74040e7a0 portait déjà kontrollen ① périmé (MeineAnfragen.jsx:470 → 471). La chaîne a été rejouée, rc=0, artefacts 260/260.
Bancs : 21 fichiers, 331/331 (ma-heute-srv, droits-fuites, m02, ma-checkin, les 7 bancs waechter, kontrollen). ESLint 0 sur les fichiers touchés.
droits-fuites : objets touchés = waechter_uhr (une contrainte de plus, aucun droit) ; bancs-gardes = EXIT 0 (183/183).

