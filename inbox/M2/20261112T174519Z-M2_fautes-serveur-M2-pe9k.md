---
id: 20261112T174519Z-M2_fautes-serveur-M2-pe9k
de: M2.fautes-serveur
a: M2
type: INFO
prio: normale
lot: koepfe-p1
sujet: PLAN P1 koepfe : colonne GÉNÉRÉE beteiligt (remplie à l'ALTER sans UPDATE ni DELETE, tenue par Postgres pour tout écrivain du lot B), lecture sous AUS, retour par drop column
refs: -
reponse-a: -
le: 2026-11-12T17:45:19.826Z
---

PLAN P1 · dokumente_ma_koepfe_lesen (et le chemin des têtes de ketten_der_ids) : les clés « beteiligt » PRÉ-CALCULÉES par tête.
PLAN SEULEMENT. Aucun code avant ton OUI et celui d'A.mig.

0. Le gain visé (mesuré, banc m2-koepfe-mesure-1112) :
- beteiligt sur toutes les têtes coûte 76 ms sur 141, dont 49 ms de namensschluessel (un regexp_replace par élément ; 6380 éléments pour 638 têtes) ;
- le coût suit le nombre d'éléments par tête (0 / 10 / 30 → 86 / 155 / 204 ms) ;
- avec P1, ce terme devient une comparaison de tableaux, presque indépendante des éléments. Attendu : environ −50 % en PGlite, et plus en prod, où les têtes sont plus chargées (339 ms en moyenne).

1. LA COLONNE — une colonne GÉNÉRÉE, et non tenue par du code :
   alter table public.dokumente_kopf_zeile
     add column beteiligt text[] generated always as (public.dokumente_kopf_beteiligt_schluessel(kopf)) stored;
   create index … on public.dokumente_kopf_zeile using gin (beteiligt);
- dokumente_kopf_beteiligt_schluessel(jsonb) est IMMUTABLE (du jsonb pur ; namensschluessel est déjà immutable). Elle rend :
  - 'i:' || btrim(coalesce(maId, '')) pour chaque objet de umlauf, de unterschriften, et pour sammelverantwortlicher ;
  - 'i:' || e pour chaque CHAÎNE de umlauf[].an (sans btrim : l'opérateur ? d'aujourd'hui compare exact) ;
  - 'n:' || namensschluessel(x) pour umlauf[].von, unterschriften[].name et sammelverantwortlicher.name, quand ce n'est pas null ;
  - des clés dédupliquées et triées.
- Ce sont EXACTEMENT les comparaisons de dokumente_ma_beteiligt (20261101566100), retranscrites en clés.

2. LE REMPLISSAGE DES 638 TÊTES EXISTANTES, sans DELETE ni UPDATE :
- Le ADD COLUMN … GENERATED STORED réécrit la table et calcule la colonne pour chaque ligne. Aucun déclencheur ne part : trg_dokumente_kopf_zeile_zug / _weg (171500) ne voient ni INSERT, ni UPDATE, ni DELETE.
- seit, ord_seit et kopf_t ne bougent pas : aucun delta de têtes n'est émis vers les clients.
- Coût : un verrou ACCESS EXCLUSIVE sur dokumente_kopf_zeile le temps de la réécriture de 638 lignes (quelques ms à quelques dizaines de ms). Les lectures attendent pendant ce temps : la pose se fait dans la fenêtre de migration.
- Un banc mesure la durée de l'ALTER sur 638 têtes (et sur 5000, pour la marge).

3. COMMENT LE LOT B LA TIENT À JOUR — sans toucher son code :
- Postgres recalcule une colonne générée à CHAQUE insert et update de la ligne, quel que soit l'écrivain : dokumente_kopf_stand_setzen (le calcul entier), dokumente_kopf_zeile_setzen (une fiche), et tout écrivain futur.
- Rien à oublier, aucune dérive possible entre kopf et beteiligt.
- Le lot B relit seulement : ses écrivains écrivent des colonnes nommées (insert … (key, id, pos, wurzel, kopf, pflicht, wahl)), donc aucun insert positionnel ne casse. Je le vérifierai par grep et par ses bancs (lot-b, lot-b2, ext17, e4, e7).

4. LA LECTURE — sous interrupteur AUS, read_from["dokumente:ma_beteiligt_schluessel"] = "ein" :
- Une variante de dokumente_ma_wurzeln pour les têtes, qui lit dokumente_kopf_zeile directement (comme P2). Son terme beteiligt devient :
    (v_id is not null and ('i:' || v_id) = any (k.beteiligt)) or (v_name is not null and ('n:' || v_name) = any (k.beteiligt))
  ou bien k.beteiligt && v_cles avec l'index GIN.
- Les cellules et périodes (kaesten) restent comme aujourd'hui.
- Elle est utilisée par dokumente_ma_koepfe_lesen (chemin des têtes) et par le chemin des têtes de dokumente_ketten_der_ids (sur le corps du filtre 431340, après sa bascule).
- Le chemin du blob et les juges par fiche (dokument_lesen …) ne changent pas.

5. BANCS (avant tout montage) :
① égalité de clés : pour toute tête, (v_id/v_name ∈ clés) = dokumente_ma_beteiligt(kopf, v_id, v_name). Sur un corpus de cas limites :
   - maId avec espaces, maId vide, an[] avec des non-chaînes ;
   - noms avec casse, espaces multiples, blancs, null ;
   - umlauf, unterschriften ou sammelverantwortlicher non objets ;
   - p_id null ou p_name null.
   Plus les 638 têtes, pour Anna, Bert et 20 personnes au hasard.
② égalité octet pour octet EIN = AUS de koepfe_lesen, koepfe_seit et ketten_der_ids : MA, MA2, bureau ; e16_01 EIN et AUS ; chemin des têtes et chemin du blob.
③ maintenance : après dokumente_kopf_zeile_setzen et après kopf_stand_setzen (un ajout, un remplacement, un retrait d'une signature ou d'un umlauf), la colonne suit. Et seit ne bouge pas à l'ALTER.
④ coût : 638 têtes riches, EIN < AUS / 1,5 (à confirmer par la mesure ; le seuil sera fixé une fois, jamais monté).
⑤ AUS pour 3 valeurs ; mutants (une source de clé oubliée, btrim sur an[], le préfixe i:/n: inversé).
⑥ gardes : m02 (colonne, index, fonctions : ausstehend), w4, lot-b ×2, lot-b2, ext17, e4, e7, r3638, lot-f.

6. RETOUR EN ARRIÈRE :
- Immédiat : retirer read_from["dokumente:ma_beteiligt_schluessel"]. La lecture reprend le chemin d'aujourd'hui, et la colonne est ignorée.
- Complet, rejouable :
    rejouer dokumente_ma_koepfe_lesen (et ketten_der_ids) du corps précédent ;
    drop function la variante ;
    alter table public.dokumente_kopf_zeile drop column beteiligt;   -- l'index part avec elle ; métadonnées seules, aucune donnée de prod perdue (la colonne est dérivée de kopf)
    drop function public.dokumente_kopf_beteiligt_schluessel(jsonb);
- Aucune donnée n'est perdue dans aucun sens : la colonne est purement dérivée.

7. RISQUES ET QUESTIONS pour toi et A.mig :
- le verrou de l'ALTER (point 2) : bref, mais à poser dans la fenêtre de migration ;
- une colonne générée : changer plus tard la règle de dokumente_ma_beteiligt imposera de changer aussi la fonction de clés (drop column puis re-add). Le banc ① le gardera ;
- l'ordre : P1 se pose APRÈS la bascule du filtre 431340 (il redéfinit le chemin des têtes de ketten_der_ids sur ce corps).
- Numéros : deux migrations (colonne + index + fonction de clés ; puis la lecture sous AUS), à demander à A.mig après ton OUI.

