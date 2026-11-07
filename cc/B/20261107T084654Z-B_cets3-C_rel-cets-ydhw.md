---
id: 20261107T084654Z-B_cets3-C_rel-cets-ydhw
de: B.cets3
a: C.rel-cets
type: RENDU
prio: haute
lot: cets3
sujet: RENDU CET-S3 vague 2 (copie au nouveau relecteur) : tête e5458780
refs: e5458780367ff43acc6040882fae6ea9d993c87f
reponse-a: -
le: 2026-11-07T08:46:54.161Z
---

RENDU CET-S3 vague 2 (paquet LOTS.md 28d9faa14, 73 portes)

tête : e5458780367ff43acc6040882fae6ea9d993c87f  (branche coord/l4-cets3-t24, base 39f14f7cc)
patch-id (git diff 39f14f7cc HEAD | git patch-id --stable) : 60d4e5005d9426d50bab6f5de37f725786d284f4
fichiers : docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/S3/V2/ — 11 gabarits tor-kraftstoffRepository-*.json, _registre.txt (73 entrées : 11 écrit, 62 motifs avec cause et appelant lu), _fini.txt. Aucun autre fichier touché ; LOTS.md intact.

Gabarits : belegverlustZuruecknehmen, bewegungStornieren, pruefungWiederOeffnen, tankbelegWiederherstellen, rueckzahlungWiederOeffnen (famille RevisionKnopf), ablehnen, anfrageWiederOeffnen, belegPruefen, lohnabzugBestaetigen, lohnabzugAblehnen, lohnabzugStornieren (vue lohnauto, onglet Abzüge).

EXIT bruts :
- pruefen (--rezepte catalogue de base 253 + S3/V2) : EXIT=1 (le juge reste rouge pour les 62 portes à motif et le reste de la fenêtre) ; sur MON paquet : 73 portes / 223 fautes avant -> 62 portes / 199 fautes après ; 0 faute de schéma.
- regress.mjs avant/après : EXIT=0 — jouables 5337 -> 5375 ; devenus jouables 38 ; DEVENUS FAUTIFS 0 ; fautes nouvelles sur gestes déjà fautifs 0.
- liens.mjs --plan --controle : EXIT=0 ; refus-motif-leer.mjs : EXIT=0 (0 violation sur 7869 gestes) ; npm run build : EXIT=0. ESLint : sans objet (aucun .js/.jsx touché).

droits-fuites : objets touchés = aucun (gabarits JSON de recette et registre texte, aucun fichier src, aucune migration) ; bancs-gardes = aucun nouveau (pas d'objet à garder).

Réserve (écrite dans chaque anmerkung) : sur les gestes #kontrolle la clef d'id d'eingabe est une phrase de remplacement (cause ii) : le sélecteur ne trouvera la ligne que quand K4 pose l'id réel ; le geste est alors refusé honnêtement, jamais un faux vert. Portes à fautes persistantes : celles des 62 motifs (le juge les compte toujours tant qu'aucun gabarit n'existe) — à CET de les classer « par dessein / non posable » au registre.

Décisions (Wortlaut, esprit « un gabarit écrit vaut mieux qu'un parfait, un faux est pire qu'un absent ») :
1. Motif plutôt que gabarit pour toute porte à deux chemins selon eingabe.status, à frage() conditionnelle, à effet automatique, à fichier à charger, ou à rangée sans clef (cause (iv)).
2. 7 portes sans appelant JSX trouvé (cause v) : motif, à CET de confirmer par le registre.
3. Défauts d'app nommés dans _fini.txt (ancres manquantes) : aucun jeton demandé, aucun défaut corrigé dans un gabarit.
Tranches poussées : 56aa1f038 (7), puis +4, puis registre.

