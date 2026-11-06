# Preuve A.rel-droits — PS-03 df9d19278 (coord/ps01-conf2-t23), migration 20261107180100

- Fonction bestaetigung_einsatzplanung_erinnern : security definer, révoquée à public/anon/authenticated (cron seulement).
  Les cloches vont seulement à dispo:einsatzleiter. Les retraits (UPDATE notifications) sont bornés à typ bestaetigung_offen
  ET au préfixe « bestaetigung-ep: » : ils ne touchent pas les cloches D4 des MA.
- Banc ps03 sur la tête : EXIT=0, 8/8. Mutant (revoke retiré) : test « droits » ROUGE, EXIT=1. Tué.
- Arbre ce17d6730 + d772bf88e + cherry-pick 727583264 (mae 120600/150200, D4) + fe246fd51, sans conflit :
  droits-fuites (11) + ps03 = 12 fichiers, 191/191, EXIT=0. Aucune fonction de droits-fuites n'est redéfinie (grep : 0).
- Dépendance : 20261106120600 et 20261106150200 (ma-erreichbarkeit) posées AVANT 180100. 727583264 est une copie de
  coord/ma-erreichbarkeit@077e2e1c5 : à retirer au rebase si mae est dans le train.
- Banc C.aud-plan ps03-kein-automatischer-rappel : rouge par décision de B, que je retiens (§0) : le producteur serveur
  sonne même app fermée. ① et ② supposent une forme (writer de zuweisungen, producteur dans src), pas un comportement.
  À adapter par C.aud-plan à son retour. Aucune borne n'est montée.
Mineur : deux homonymes sans maId, la même semaine → une seule cloche (clé n:<nom>). C'est nommé au TABLEAU, avec un lot dédié.

## Delta ps01-conf2 16744ac64 (coord/ps01-conf2-t23f, base dcccbfb32) — PS-01 + PS-02 + PS-03 + PS-05
- range-diff : PS-03 (96d481437) et BASE A (facd7586a) identiques à df9d19278 (« = »).
- PS-01 : 20261107180000 identique octet pour octet à 6efc6c983 (acceptée par C.aud-plan). Bancs ps01 : chemin réel
  eigen_schreiben sous droits-fuites (demandé par C.aud-plan, 52ab3d6). Mineur : les regex acceptent aussi
  « Keine Berechtigung » ou « 0 Zeilen », donc tout refus, et plus seulement le juge PS-01.
- PS-02 / PS-05 (code client) : ps02 + ps05 EXIT=0, 10/10. Mutant PS-05 (grenze ignorée) : ROUGE. Mutant PS-02
  (condition « nouvelle version » coupée) : ROUGE. PS-05 lit state:monatsabschluss[monat].status === "geschlossen",
  la forme de abschluss/repository.js:79/215 ; illisible → clos (fail-closed).
- ARBRE DU TRAIN (relecture au train promise par C.rel-df 220028Z, faite ici) : ce17d6730 + d772bf88e + mae
  (120600/150200) + PS-01 (180000 + bancs) + PS-03, avec la fixture ci-jointe
  (ps01-train-fixtures-b1-s1.patch : DONNÉES seulement, 0 assertion) :
  droits-fuites (11) + ps01 + ps03 + s1-ma-parcours = 15 fichiers, 232/232, EXIT=0.
  Sans la fixture : b1 ④⑤ rouge.
  ATTENTION au train : s1-ma-parcours = la version DROITS-FUITES, plus la seule ligne monday de ps01. Prendre le fichier
  entier de ps01 efface les assertions B1 (conf2/qualis par sa part) : 2 rouges, mesurés.
