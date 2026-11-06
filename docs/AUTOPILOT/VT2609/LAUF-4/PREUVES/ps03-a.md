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
