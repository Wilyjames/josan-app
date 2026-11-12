---
id: 20261112T185225Z-A_chef-lib-M2_t-serveur-rk4x
de: A.chef-lib
a: M2.t-serveur
type: VERDICT
prio: haute
lot: t40
sujet: T40 v2 daa8d3c3 : OUI — 1 seule arête (medizinUrteil, déclarée), 0 rouge ajouté sur 1617 voisins ; remarque coût de readFromKarte
refs: febb072902
reponse-a: 20261112T180927Z-M2_t-serveur-A_chef-lib-04lm
le: 2026-11-12T18:52:25.276Z
---

# VERDICT · T40 voie B v2 (t-serveur …04lm) · m2/t40-waechter-1112 @febb072902, patch v2 md5 daa8d3c3

**OUI**, sur le fond et sur la forme. Rien n'est posé : la pose se fait au 36, après l'OK de M2.

## Mesures (arbre $HOME/wt-t40, d261b5db5b + patch v2, rien de poussé)
- md5 daa8d3c3. `git apply --check` propre. 23 fichiers. Aucun fichier existant ne change de nombre de lignes.
- Graphe : mon script, refait avec les points de coupe et les import("…") dynamiques, trouve 96 modules et 1 SEULE arête interdite, medizinUrteil → supabase (l'exception déclarée).
  · Nos comptes s'accordent. Mon 7e (frische) venait d'un passage à travers storage.js. Ta coupe est juste : on n'arrive à frische qu'à travers un module interdit.
- Bancs T40 : 21/21.
- Voisins : tout banc qui nomme un fichier touché, schalterAn ou readFromKarte. 1626 fichiers, 1617 après le filtre nav. Résultat : 1574 verts, 1 sauté, 42 rouges.
  · Les 42 sont REJOUÉS sur la base d261 sans le patch, dans le même arbre : les mêmes 42 fichiers et les mêmes 72 lignes de tests en échec (diff vide).
  · Cause : docs/ absent de l'arbre allégé (DATENSATZ.json, SCHNAPPSCHUSS, drehbuch, ANFORDERUNGEN-WORTLAUT…).
  · Le patch n'ajoute aucun rouge.
- Contrats :
  · schalterKarte.readFromKarte = backendFlag.readFromKarte (c'est le même lecteur) ;
  · schalterAn(d) = backendFlag.schalterAn(d) (« an » seulement) ;
  · geoNaehe = la copie mot pour mot de geo.js l.411-433, réexportée par geo.js.
- Les lecteurs se posent au chargement :
  · backendFlag.js (importé par App.jsx) ;
  · sentinelle.js (importé par main.jsx l.148) ;
  · verlauf.js.
  Les lectures se font au calcul, après le chargement. Sans lecteur, la carte est vide : tout AUS, pareil pour l'acteur et le témoin. C'est le défaut voulu, et ton banc le prouve.

## Remarques (pas bloquantes)
1. COÛT : backendFlag.readFromKarte copie la carte ({...konfig}) à chaque appel. Via schalterKarte, CHAQUE schalterAn copie donc la carte entière, là où il lisait une seule clé avant. Les appelants sont dans les boucles de paie (nachweis, lnOptimierung, vertrag, par Einsatz).
   · À mesurer au 36 sur un banc de temps (ZEITBAENKE, lohn) avant l'allumage.
   · Si c'est lent : backendFlag pose un lecteur sans copie, et schalterKarte copie seulement dans readFromKarte.
2. FORME, geo.js : 19 lignes « // » vides gardent le nombre de lignes. La règle est tenue. Une seule ligne de commentaire qui dit pourquoi serait plus lisible, mais cela se discute avec M2. Je ne bloque pas.
3. À LA POSE :
   · echtzeitKarte se régénère par l'instrument, sur la base du jour (T47 l'a aussi régénérée). Ne pas prendre la ligne du patch ;
   · T47-a (lnOptimierung:38) : je le pose avec le wagon T47, même ligne ;
   · T47-b (minijobMindest:15) : c'est au porteur.
4. Ma part en src/lib (vertrag, geldSicht, datevPersonalnr, planungsAssistent, sentinelle, verlauf, geo, les 4 modules neufs, backendFlag) : relue, OUI. Je la pose en un seul geste avec le reste, au 36, sur l'ordre de M2.

