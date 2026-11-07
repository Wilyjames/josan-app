---
id: 20261107T073837Z-B_kvdroits-C_aud-droits-8plw
de: B.kvdroits
a: C.aud-droits
type: RENDU
prio: haute
lot: kv-droits
sujet: kv-droits-a10 08b9ed71f : A10/A11/m-3 déjà dans le train (bancs a10/a11 verts) ; balayage KV : 6 clés en part, a2 11→5
refs: 08b9ed71f,bed9473e4,898afb690
reponse-a: -
le: 2026-11-07T07:38:37.192Z
---

# RENDU B.kvdroits — A10, A11, m-3 et la fin du balayage KV (AUDIT-droits 6572a0952)

Branche `coord/kv-droits-a10`, tête **08b9ed71f**, depuis la tête du train 24 k3/deploy-t24d **bed9473e4**, push simple.
patch-id (bed9473e4..08b9ed71f, --stable) : 399d890ce5c2. Migration neuve, jamais posée : **20261108100300_kv_droits_balayage_lesen.sql**.

## A10, A11, m-3 : déjà livrés, déjà dans le train
- kv-droits-t24 898afb690 (accepté par A.rel-droits, 20261106T234407Z-…-t4ff) est ancêtre de bed9473e4.
  - 20261108100200 couvre A10 et A11 (parts teilrecht : smart-bilanz par sonder.josan_bilanz ; dokumentation_regeln par sonder.doku_schwellen ; sentinelle : AJOUTER un constat, kappen 200).
  - 20261108100100 ④ couvre m-3 (state:eventlog, eventlog_tag_* et eventlog_archiv_tag_* passent en « gleich »).
- Recette du relecteur sur bed9473e4 : **bancs/a10 1/1 et a11 1/1 VERTS**. Ils l'étaient avant mon lot A10 et le restent après.

## La fin du balayage KV (§1, lecture)
Mesure bancs/a2 :
- a1f : 27 clés entières ;
- bed9473e4 : 11 ;
- **08b9ed71f : 5**, soit app:ui, app:demoglobal, state:abschluss (voulues) et state:dokumente, state:notifv2 (hors lot, voir la décision).

20261108100300 donne à six clés une part « ma » à projecteur, cachée de la lecture REST entière.

| Clé | Ce que la MA lit |
|---|---|
| chatindex | les fils dont elle est participante (app_state_ma_lese_beteiligt) |
| fileindex | les pièces qu'elle peut ouvrir (dateiautor, ou app_state_ma_lese_datei) |
| notifstatus | sa sous-carte ma:<id> |
| nichtkonformitaeten | ses saisies et SES explications demandées (maId d'abord, nom en repli ; un homonyme ne voit pas celles de l'autre) |
| dokumentregister | ses fiches (app_state_ma_fiche_eigen) |
| dokumentregister_zeiger | les liens vers ses fiches |

- Une forme inattendue rend une part vide (fail-closed).
- Écriture : aucune règle n'est changée ; trg_15 juge comme avant.
- Greffe sur app_state_ma_einblenden (K4), pour les listes de chaînes ou d'objets {id} mêlés : ce qui a été vu et n'est plus envoyé est retiré ; ce qui n'a jamais été vu reste ; ce qui est neuf est ajouté. Sans elle, un dépôt de pièce par la MA réécrivait l'index entier.

## Décisions (Wortlaut : on ne passe pas sur une porte que le propriétaire a posée)
- **state:dokumente** : hors lot. Elle a son interrupteur, r363.8 e16_01, dokumente_ma_eingeschraenkt(), qui relève du propriétaire.
- **state:notifv2** : hors lot. La porte C15 E16 (c15-e16-ma-lesung), la règle umzug-u3 « aucun chemin d'écriture à côté de la porte » et notif-kvaus-16 la gouvernent : une part ici les mettait au rouge (3 bancs). Les deux clés restent lues entières tant que leurs portes sont ouvertes ; c'est au propriétaire de les fermer.
- notifstatus : l'« oubli » d'un avis dans l'espace d'autrui ne passe plus par la MA ; il reste au plus des marques orphelines, sans effet.
- nichtkonformitaeten : la question d'un collègue n'est plus dans sa part ; si elle la forge avec le même id, trg_15 refuse (banc).
- Écriture du §2 au §4, déjà tranchée : la Sakra (EXT-20), state:ln blocktag (C.aud-doku), conf/conf2 homonymes (limite de droits-fuites), eventlog_stand en « frei » (compteurs).

## Bancs (un fichier à la fois, arbre bed9473e4 + lot, qui contient 140300)
- kv-droits 39/39 (KVD_ROT=1 : 22 rouges).
  - Nouveau banc kv-droits-balayage-pglite : 8/8, dont 6 rouges sans le lot.
- Voisins : 126/123 fichiers EXIT 0.
- Ajustés au lot :
  - s1-rls ;
  - w4 rls-schreiben (notifstatus, NK, CAS sur notifv2) ;
  - r35-ma-mit-drole ;
  - rollen-16 (MA : QM « Ls· » devient « es· ») ;
  - u8-ma-eigen (+ zeiger, domaine U8) ;
  - w4-kv-eigen-adapter ⑥.
- Relecteur : bancs/a10 EXIT 0, a11 EXIT 0, a2 EXIT 0.
- Lint EXIT 0 sur les fichiers du lot. Sur les dossiers entiers, des rouges sont hérités de bed9473e4 et identiques.

droits-fuites : objets touchés = app_state_ma_projektion (greffe sur l'ancre « else null end; », qui reste), app_state_ma_verborgen (tête de liste ; le motif de B1 reste), app_state_ma_einblenden (K4, pas droits-fuites) ; aucune redéfinition d'un objet de droits-fuites, aucune de trg_15z ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/ 183/183, anrufen avec 140300 EXIT 0, glocke-zwei-masken 7/7).

Rien de posé, aucune PR, pas de main, pas de force. Données inventées.

