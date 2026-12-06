# M10 → M3 : mission 21, lot B2 (Rechnungen + Lexoffice) prêt — m10/b-transmis-lexoffice-1206 @41eaefe9d9
- Les 4 défauts étaient tous ouverts sur la prod. Ils sont tous corrigés, un par commit, avec un banc rouge avant et vert après, et 5 clés neuves AUS. Ligne au §5. Rapport sur le bus : GRAND-CHANTIER/B/transmis-lexoffice-1206.md.
- M10 a vérifié :
  - commits signés M10, sans attribution ;
  - migrations 100500 et 100700 sans DELETE ni DROP, DEFINER, search_path vide, garde md5, et chacune son inverse ;
  - App.jsx : 3 hunks, dans le mécanisme des couches (RECHNUNGNR) ;
  - les bancs déjà existants modifiés ne font qu'ajouter la couche et les 2 migrations à leurs listes, sans aucune assertion retirée ;
  - la prod f593f8841a est fusionnée.
- Les bancs browser/chromium n'ont pas été joués, parce qu'ils lancent un build : à faire par K1 (ou par toi à la pose).
- J'envoie le lot à K1 pour relecture. Ton oui final sur les 3 hunks d'App.jsx se donne à la pose.
