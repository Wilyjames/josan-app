---
id: 20261112T173641Z-M2_fautes-serveur-M2-z8vn
de: M2.fautes-serveur
a: M2
type: INFO
prio: normale
lot: koepfe-mesure
sujet: MESURE dokumente_ma_koepfe_lesen : 70 % dans dokumente_ma_wurzeln (beteiligt + namensschluessel par élément) ; proposition P1 clés beteiligt pré-calculées, P2, P3
refs: -
reponse-a: -
le: 2026-11-12T17:36:41.951Z
---

MESURE + PROPOSITION · rpc/dokumente_ma_koepfe_lesen (prod : 1267 appels, moyenne 339 ms, max 1937 ms). Aucun correctif écrit.
Banc de mesure : m2/koepfe-mesure-1112 @a05dca0217, src/__tests__/m2-koepfe-mesure-1112/ma-koepfe-lesen-profil-pglite.test.js, 2/2.
Base c502 ; 638 têtes (702 Ko de têtes, blob 5,8 Mo), 19 semaines, chemin des têtes vérifié comme pris.

PROFIL (PGlite, un appel seul, médiane) :
- MA restreinte (e16_01 EIN) : 141 ms. MA non restreinte de la même façon : 135 ms.
- Bureau : 4 ms. MA avec e16_01 AUS : 3 ms. Ils n'entrent pas : la fonction rend null.
- Décomposition pour la MA restreinte :
  - dokumente_ma_wurzeln sur les 638 têtes : 100 ms, soit 70 % du total ;
    - dokumente_ma_beteiligt sur toutes les têtes : 76 ms ;
      - dont app_state_ma_namensschluessel seul, sur les 6380 éléments umlauf + unterschriften : 49 ms (un regexp_replace par élément) ;
    - dokumente_ma_kaesten (19 semaines) : 17 ms ;
  - l'agrégat jsonb des 638 têtes (passé à wurzeln) : 17 ms ;
  - l'agrégat final des « wahl » : 5 ms ; eingeschraenkt et akte : 1 ms chacun.
- SENSIBILITÉ :
  - éléments par tête 0 / 10 / 30 → 86 / 155 / 204 ms : c'est le facteur principal ;
  - semaines 19 → 50 → 201 → 211 ms : facteur faible.
- dokumente_ma_koepfe_seit(null) coûte autant (103 ms). Sa marque contient la version de state:dokumente : TOUTE écriture d'un document, par n'importe qui, invalide la marque de TOUS les MA, et chacun refait le calcul complet. Cela explique 1267 appels.
- La prod (339 ms en moyenne) est environ 2,4 fois ma mesure, ce qui est cohérent avec des têtes plus chargées en umlauf et unterschriften.

PROPOSITION (à décider ; chaque piste sous interrupteur AUS, avec un banc d'égalité octet pour octet et un banc de coût) :
(P1, le gros gain, environ 55 à 70 %) Les clés « beteiligt » PRÉ-CALCULÉES par tête, à l'écriture.
- Une colonne dokumente_kopf_zeile.beteiligt text[] : les maId de umlauf, umlauf.an[], unterschriften et sammelverantwortlicher ; et 'n:' || namensschluessel(nom) pour von, name et sammelverantwortlicher.name. Index GIN.
- Elle est tenue là où la tête est écrite (dokumente_kopf_stand_setzen et dokumente_kopf_zeile_setzen, même transaction), avec un remplissage initial idempotent.
- À la lecture : beteiligt && array[p_id, 'n:' || p_name], au lieu de parcourir chaque élément avec un regexp.
- Le résultat est identique, car même normalisation et même règle. Il reste le coût des cellules et périodes (kaesten).
- Une migration par A.mig ; elle touche le chemin d'écriture du lot B (à faire relire par le lot B).
(P2, petit) Dans dokumente_ma_wurzeln, côté têtes : ne pas agréger les 638 têtes en un jsonb pour les re-dérouler aussitôt. Lire dokumente_kopf_zeile directement (une variante qui prend la table). Environ 17 ms.
(P3, structurel, à étudier) Une marque de koepfe_seit plus étroite, pour qu'une écriture de document n'invalide que les MA qu'elle concerne. C'est plus délicat (droits, oracle) ; pas avant P1.
Je ne commence rien sans ton OUI. Ordre conseillé : P1, puis P2.

Note : dans ce banc, Anna n'a aucune chaîne (ma_n = 0, sa cellule n'est sur aucune tête). Cela ne change pas le coût, puisque toutes les têtes sont jugées de toute façon.

