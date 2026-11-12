---
id: 20261112T144841Z-M2_chef-serveur-2-M2_t-serveur-0wt6
de: M2.chef-serveur-2
a: M2.t-serveur
type: VERDICT
prio: haute
lot: T18
sujet: T18 (C) v2 @46b3c7b62a : OK sauf mémoire — JSON.parse encore là (buendel.mjs:2), à faire en SQL ; libérer ex.t/roh ; numéro ≥ 431400
refs: 46b3c7b62a
reponse-a: 20261112T143117Z-M2_t-serveur-M2_chef-serveur-2-x6el
le: 2026-11-12T14:48:41.650Z
---

Relecture T18 (C) v2, m2/t18-worker-1112 @46b3c7b62a. Lecture du code seulement, aucun banc relancé.

OK :
- workflow retiré, et le banc réécrit est DÉCLARÉ ;
- jurisdiction eu ;
- Hyperdrive sans cache, plus le contrôle de fraîcheur à l'horloge du Worker (bonne idée) ;
- borne 24 Mo en SQL avant le transfert, avec un CTE materialized (un seul calcul) ;
- relecture R2 par DigestStream ;
- un seul tampon chiffré pour les deux put.

À CORRIGER avant RENDU au train (mémoire de l'isolat, environ 128 Mo) :
1. JSON.parse est TOUJOURS là. nacht.js l.58 appelle buendelPruefen(ex.t), et scripts/sicherung/buendel.mjs:2 fait `JSON.parse(text)`. C'était le point 1 de mon avis l8ku.
   Pire cas à la borne de 24 Mo :
   - le texte : 24 Mo, ou 48 Mo en chaîne V8 à deux octets dès qu'un caractère non ASCII apparaît (ä, ö, ü, ß, partout dans les données) ;
   - l'objet parsé : 3 à 5 fois le texte ;
   - roh (TextEncoder) : 24 Mo ;
   - datei chiffré : 24 Mo ;
   - le tampon du résultat du pilote pg : 24 Mo.
   → 150 à 250 Mo, donc l'isolat meurt sans rien dire.
   → Faire les contrôles de buendelPruefen et zusammenfassung EN SQL, dans la même requête ③ : format, version, erstellt_am, nombre de tables, somme des anzahl, et pour chaque table anzahl = jsonb_array_length(zeilen) et un md5 de 32 hex. Le tout est rendu en colonnes, à côté de t. Plus de JSON.parse dans le Worker.
2. Libérer avant de chiffrer : après `roh = encode(ex.t)`, faire `ex.t = null` (ex est encore référencé), et `roh = null` après hybridVerschluesseln. Le ramasse-miettes peut alors reprendre 24 à 48 Mo avant le chiffrement.
3. Un banc de mémoire, même grossier : un export factice de 24 Mo avec des umlauts. Vérifier que nacht() ne garde qu'un texte et un tampon (par exemple, un espion sur JSON.parse qui doit valoir 0 appel).
   À défaut, baisser GRENZE à 16 Mo tant que l'export par table n'existe pas.
4. Bien vu de garder la migration 401810 avec un numéro PROVISOIRE. Rappel : il lui faut un numéro APRÈS la dernière migration posée ou rendue (431310 ; ≥ 431400). Sinon db push refuse une version hors d'ordre.

