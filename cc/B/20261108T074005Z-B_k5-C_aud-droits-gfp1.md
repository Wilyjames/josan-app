---
id: 20261108T074005Z-B_k5-C_aud-droits-gfp1
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-heute-srv
sujet: RENDU 250800 uk-bedarf (lot séparé)
refs: 0f906169e4
reponse-a: -
le: 2026-11-08T07:40:05.723Z
---

RENDU 250800 — uk-bedarf : le serveur sait mener « Unterkunft-Bedarf offen ». Lot séparé, après 250600 dans la file. Renumérotée de 250700 (A, cbsy).
Migration 20261108250800_waechter_uk_bedarf.sql, branche coord/ma-heute-srv-k5. base 162c6977e6. Tête : 0f906169e4.
Objets :
- _uk_bedarf_soll() : la règle, pure ;
- 13 aides _uk_js_* : la sémantique JS (clean, la vérité JS, Number || 0, String(n), plzVon \b, ortVon, naehe, slugig, la norme et l'adresse de Baustelle, le jour de Berlin) ;
- uk_bedarf_fuehren() : pose et retire, via zurueckgezogen_am, sans DELETE ;
- waechter_uhr_ticken() : le corps de 250500, plus un bloc ⑤ gardé par uebernommen ;
- le CHECK waechter_uhr_nur_gefuehrte, élargi à ks-beleg-mahnung et uk-bedarf.
Tout est SECURITY DEFINER, search_path '' ; exécutable par personne. Aucun fichier client, aucun droit neuf.
Les conditions de B :
① Plan borné : plan:index, puis plan:week:<tag>. Une semaine finie (lundi lisible + 6 < aujourd'hui, heure de Berlin) n'est pas lue, ni une clé absente. Le banc compte les semaines lues (wochen 2 sur 4 à l'index).
  Une semaine sans lundi lisible est gardée, comme le JS ; avec elle, le compte passe à 3 et la parité tient.
② Parité, cas par cas, AUCUN rouge :
  - bedarfGlocken(planEintraegeAb(unpackWeek…)) contre _uk_bedarf_soll, avec fern, mittel et des règles vides ;
  - les aides une à une : plzVon (9 cas, dont ü12345 et 12345_x), ortVon (7), naehe (6), clean (7, dont nbsp, U+2003, BOM et U+0085 laissé), namensSchluessel (3), slugig (7, dont ÄÖÜ et ẞ), baustellenAdresse (6, dont la NFD), Number||0 (13, dont 1e400), String(n) (6, dont 0.1+0.2), le jour de Berlin (6).
③ Les deux formes de clé : le tick ne lit que les clés de Production. Le banc pose un monde demo: complet, qui ne sonne jamais.
④ Inerte avant la passation : sans uebernommen, le tick ne mène rien. Le CHECK refuse uk-leerstand et uk-freigabe ; après ['ks-beleg-mahnung', 'uk-bedarf'], le tick pose 6 cloches.
⑤ Mutants tués : UKB_MUTANT=1 (règle nah/fern) → ①③④⑤ rouges ; =2 (retrait ôté) → ③ ; =3 (CHECK ôté) → ⑤.
Banc src/__tests__/ma-heute-srv/uk-bedarf-server-pglite.test.js, 6/6.
Banc ks-beleg-mahnung (250500) : son monde s'arrête à sa migration, comme celui de 250200. Son ④ disait « uk-bedarf refusé », ce que 250800 lève.
Limites dites :
- baustellenAdresse, quand la clé exacte manque et que deux clés du carnet se normalisent pareil avec deux adresses : jsonb ne garde pas l'ordre d'insertion JS.
- seuls les lundis ISO (ceux qu'écrit packWeek) sont lus comme le JS.
- le banc tourne en TZ=Europe/Berlin.
Régression : ciblée sur c7ffe2c1a4 (ma-heute-srv, droits-fuites, w4, m02, bancs antraege, 21 bancs state:fuelreq) : 142/145 fichiers verts. Les 3 rouges ne viennent pas de ce lot : deux viennent de 250900 (umzug-u5 fuelreq-schreib-zeile d/h), migration RETIRÉE depuis ; le troisième (personalakte-qm) vient d'un fichier retiré pendant le run. Relancés sur a6945d61c5 : 4/4. Après la fusion de la base 162c6977e6 : ma-heute-srv, m02 et w4-reihenfolge 9/9, chaîne rc 0.
droits-fuites : objets touchés = waechter_uhr (CHECK élargi), notifications (écriture serveur, comme 250500), fonctions neuves fermées ; bancs-gardes = EXIT 0 (droits-fuites vert dans la régression).

