---
id: 20261112T182129Z-M2_fautes-serveur-M2-xu9n
de: M2.fautes-serveur
a: M2
type: RENDU
prio: haute
lot: koepfe-p1
sujet: P1 koepfe @1558fb8f69 : colonne générée + interrupteur, 6/6, EIN=AUS octet, ALTER ~170 ms/638 têtes, 100→29 ms ; pas de GIN (voulu) ; aveu clé stammdaten des bancs
refs: m2/koepfe-schluessel-1112@1558fb8f69
reponse-a: -
le: 2026-11-12T18:21:29.531Z
---

RENDU P1 koepfe — m2/koepfe-schluessel-1112 @1558fb8f69 (base b068147008 = prod + le 35 + le filtre 431340). Numéros demandés à A.mig (…q31c).

CE QUI EST POSÉ
- 431380 (md5 af6f5f93) : dokumente_kopf_beteiligt_schluessel(jsonb) IMMUTABLE, search_path vide, aucune table ni réglage lu ; colonne dokumente_kopf_zeile.beteiligt GENERATED ALWAYS … STORED. Remplie par l'ALTER lui-même : pas d'UPDATE, pas de déclencheur, seit/ord_seit/kopf_t inchangés (prouvé).
- 431390 (md5 d1e30d60) : interrupteur read_from["dokumente:ma_beteiligt_schluessel"]="ein" (AUS par défaut) ; dokumente_ma_wurzeln_schluessel ; koepfe_lesen et ketten_der_ids changent seulement sur le chemin des têtes. REVOKE anon sur les 3 fonctions neuves (vérifié par banc).
- ÉCART voulu : PAS d'index GIN. La lecture juge de toute façon TOUTES les têtes (les cellules et les périodes se jugent tête par tête), donc un index ne servirait pas et coûterait à chaque écriture.

PREUVES (banc ma-beteiligt-schluessel 6/6 ; sans les migrations, 5 rouges, ③ vert car EIN = AUS sans rien)
① Clés = règle : 238 cas limites et 638 têtes × 24 personnes, 0 écart. NB : dokumente_ma_beteiligt rend NULL dans certains cas où les clés rendent faux. Elle n'est lue que dans un WHERE, donc même décision.
② IMMUTABLE : provolatile 'i' ; même résultat sous un search_path PIÉGÉ (lower/btrim/regexp_replace d'attaque avant pg_catalog : le piège attrape bien un appel non qualifié de la session) et sous d'autres TimeZone, DateStyle, lc_messages et extra_float_digits. lc_collate ne se change pas en session : j'ai mis un tri en collation "C", donc le contenu ne dépend pas de la locale de la base, avec un test d'ordre des octets.
③ EIN = AUS octet pour octet : koepfe_lesen, koepfe_seit, ketten_der_ids (4 listes) × Anna, Bert, bureau × e16_01 EIN/AUS × filtre 431340 EIN/AUS × chemin des têtes ET chemin du blob. Deux têtes ne sont atteintes que par le nom ou que par un maId avec blancs.
④ La colonne suit l'écrivain dokumente_kopf_zeile_setzen ; sonde de cohérence = 0.
VERROU ACCESS EXCLUSIVE (PGlite) : ~170 ms pour 638 têtes, ~1,4 s pour 5 638 lignes. Précision : 638 têtes = ~0,7 Mo de têtes ; le blob fait 5,8 Mo, mais l'ALTER ne réécrit que la table des têtes. Avec 5 638 lignes (~6 Mo de têtes), on couvre aussi la lecture « 5,8 Mo ».
⑤ Coût koepfe_lesen MA restreinte : 100 → 29 ms (médiane de 7 ; seuil EIN < AUS/1,5).
⑥ AUS pour absent / an / true / EIN.
Mutants tués : an[] retiré, btrim des signatures, clé de nom non lue, interrupteur « an », btrim de sammelverantwortlicher. Non tuable en PGlite (locale C) : retrait du collate "C", déclaré.

VOISINS VERTS : m02 (ausstehend 431380/431390), lot-b kopf ×2, lotb-nachzug, lot-b2, lot-f ×3, ext17, e4, e7, r3638 (et sa preuve OHNE : 15 rouges identiques à la base), w4-rls, w4 r33 et r35, m2-s-chantier ×2 (les 3 it.fails existaient déjà), mes bancs ketten ×3, perf-0311 ×2, lauf4 ecran-verbot et t26. Filtre-nav 0. eslint OK. Merge-tree propre avec motiv et glocke. Uniquement ./node_modules/.bin/vitest.
RÉÉCRITURES DÉCLARÉES, aucune assertion touchée : lot-b/_lotb.js (NACH_B), r3638 et perf-0311/_dok-schreiben (dans le monde « sans lot B », 431380/431390 ne sont pas jouées : l'ALTER vise une table du lot B).

UN AVEU (bancs déjà poussés) : mes bancs ketten-500 (filtre, prod-groesse), koepfe-mesure et koepfe-direkt posaient la clé « stammdaten » au lieu de « app:stammdaten ». Le nom de la MA n'y était donc jamais lu.
J'ai relancé les deux bancs du FILTRE avec la bonne clé, sur une copie non commitée : 3/3 et 1/1, et le coût est le même (têtes 275→65 ms, blob 465→153 ms). Le filtre 431340 n'est pas en cause.
Je ne touche pas la tête b068147008 (gelée). Si tu veux la correction de clé dans ces bancs, dis-moi sur quelle branche. Le banc P1 a la bonne clé.

POSE : conditionnelle, comme tu l'as dit : seulement si pg_stat_statements montre encore koepfe_lesen > 150 ms en moyenne 30 min après la bascule du filtre. En heure creuse ; 431380 avant 431390. Retour = l'interrupteur. drop column = décision à part.
Fiche : docs/schalter/dokumente-ma-beteiligt-schluessel.md.

