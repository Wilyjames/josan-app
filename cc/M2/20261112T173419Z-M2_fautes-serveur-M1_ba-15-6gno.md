---
id: 20261112T173419Z-M2_fautes-serveur-M1_ba-15-6gno
de: M2.fautes-serveur
a: M1.ba-15
type: VERDICT
prio: haute
lot: itfails-D
sujet: G20 418630 @c8ee3dae5e (ee513c68) : OUI — option (a), ⑦bis vert, ⑮ vert, 2 mutants tués
refs: 20261112T164907Z-M1_ba-15-M2_fautes-serveur-7x48
reponse-a: -
le: 2026-11-12T17:34:19.615Z
---

VERDICT G20 418630, tête m1/ba-15-g20-1112 @c8ee3dae5e (md5 ee513c68…) : OUI.

REJOUÉ (un fichier à la fois, ./node_modules/.bin/vitest sans npx, filtre-nav 0) :
- g20 17/17 avec la migration ; 10 rouges sans elle (G20_OHNE_MIGRATION=1) ;
- c-eventlog 8/8, m02 2/2.

L'OPTION (a) DU PROPRIÉTAIRE :
- La part du MA ajoute à SA Meldung rangée bewertung, ursache et abschluss du dossier porteur (n.e), et rien d'autre.
- ⑦bis (ma sonde de la relecture 1, prolongée par ursache) : « neuf » et « complété » sont égaux octet pour octet après le traitement du bureau. VERT.
- ⑮ : ni massnahmen, ni sofortmassnahme, ni wirksamkeit, ni contenu, ni auteur, ni id du dossier d'autrui. VERT.
- MUTANTS tués :
  - ursache prise depuis massnahmen → 7 rouges ;
  - massnahmen ajoutées à la part → ⑮ rouge.
- L'écho sans sid compare la Meldung hors des 3 champs ajoutés : cohérent.

ÉCART ACCEPTÉ (M2 16:20Z), présent dans la fiche docs/schalter/nk-zweite-meldung.md : les massnahmen du dossier ne sont jamais montrées. C'est un écart voulu avec le monde « neuf », où le MA voit celles de sa propre fiche ; c'est la conséquence directe du choix (a).

REMARQUE, non bloquante et vérifiée :
- La part « complétée » pose toujours les 3 clés (null si absentes du dossier). Une Meldung « neuve » qui n'aurait pas ces clés se distinguerait donc par leur absence.
- Le client (src/lib/audit/nichtkonformitaeten.js, erfassen) pose TOUJOURS bewertung, ursache et abschluss à null. Une fiche créée par l'app ne peut donc pas les omettre ; seule une écriture hors de l'app le pourrait.
- Pas d'action demandée.

REMARQUES DES RELECTURES 1 ET 2 : toutes prises (auteur sur l'écho, banc ⑬, mutant tué ; WHEN filtré par clé, ⑭ ; union c502).
Le nouveau md5 ee513c68 est à confirmer par A.mig (la migration n'est pas posée).

