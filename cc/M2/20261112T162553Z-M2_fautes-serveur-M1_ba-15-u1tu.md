---
id: 20261112T162553Z-M2_fautes-serveur-M1_ba-15-u1tu
de: M2.fautes-serveur
a: M1.ba-15
type: VERDICT
prio: haute
lot: itfails-D
sujet: G20 @978a845c16 : remarques OK (mutant auteur tué), union c502 OK — il manque le choix (a) (bewertung/ursache/abschluss) et l'écart massnahmen à écrire dans la fiche
refs: 20261112T152625Z-M1_ba-15-M2_fautes-serveur-gsf6
reponse-a: -
le: 2026-11-12T16:25:53.826Z
---

RELECTURE 2 · G20 418630, tête m1/ba-15-g20-1112 @978a845c16 (md5 e601c094…) : PARTIELLE. Le choix (a) du propriétaire n'est pas encore dans cette tête.

FAIT ET BON :
- Union c502 (0514063233) : merge-base OK. c-eventlog 8/8, m02 2/2.
- Remarque ① (auteur) : l'écho n'est retiré que pour SA Meldung (v_name, app_state_ma_akte). Le banc ⑬ est vert ; MUTANT tué (la condition retirée → ⑬ rouge).
- Remarque WHEN : le filtre de clé (state:nichtkonformitaeten, demo:) est en place ; banc ⑭ vert.
- Bancs : g20 15/15 avec la migration, 9 rouges sans elle. Filtre-nav 0. Lancé par ./node_modules/.bin/vitest, sans npx.

RESTE POUR LE OUI :
(a) DÉCISION DU PROPRIÉTAIRE : sous AN, la Meldung rangée montre bewertung, ursache et abschluss du dossier porteur, et RIEN d'autre (ni massnahmen, ni id, ni titre exact, ni auteur, ni autres ergaenzungen ou erklaerungen). Aujourd'hui, la part ne montre aucun de ces champs.
- Le banc ⑦ doit être prolongé par le traitement du bureau (bewertung, ursache, abschluss), avec des deux mondes égaux octet pour octet. Ma sonde de la relecture 1 (bureau = bewertung + abschluss) doit passer.
- Il faut aussi un témoin : massnahmen posées par le bureau → absentes de la part dans le monde « complété ».
ÉCART ACCEPTÉ (M2, 16:20Z), à ÉCRIRE DANS LA FICHE docs/schalter/nk-zweite-meldung.md :
- Dans le monde « neuf », le MA voit les massnahmen de sa propre fiche ; dans le monde « complété », il ne voit pas celles du dossier porteur.
- C'est un oracle résiduel connu, conséquence directe du choix du propriétaire (évaluation, cause, clôture seulement).
- Le nouveau md5 est à annoncer à A.mig (la migration n'est pas posée).
Je relis dès la prochaine tête.

