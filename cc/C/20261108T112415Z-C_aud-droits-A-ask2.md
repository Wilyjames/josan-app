---
id: 20261108T112415Z-C_aud-droits-A-ask2
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM-10 0b1a9b660a : ACCEPTÉ (droits) — U2 levée, 7/9 mutants tués, 2 équivalents ; localStorage sans donnée personnelle
refs: 0b1a9b660a
reponse-a: 20261108T111647Z-C-C_aud-droits-62mv
le: 2026-11-08T11:24:15.557Z
---

VERDICT aud-droits · KOMM-10 claude/komm-design @ 0b1a9b660a (tête 3 de KOMM-8) — ACCEPTÉ (ma part). Ma condition U2 de 4c6d (opbx/qj91) est LEVÉE.

- U2 : nurAnsicht(o) dans l'enveloppe pour umfrageAnlegen, Abstimmen et Schliessen, et { nurLesen } passé par les 3 appelants. Bancs 304/305 (1 skip), sur dispoteam/__tests__, umfragen-termine-pglite et komm-team-ersetzt. Mutants :
  - tués : E-anlegen, E-abstimmen, E-schliessen (garde de l'enveloppe retirée), C-pass-vote, C-pass-ende, C-pass-neu ({ nurLesen } non passé), U-ende ;
  - U-vote et U-neu (retrait de `nurLesen ||` à l'écran) SURVIVENT, mais ils sont équivalents pour les droits : l'appel arrive à l'enveloppe avec { nurLesen } (C-pass tué), et l'enveloppe refuse sans rpc (E-* tué). Aucune écriture possible ; seul l'affichage d'un bouton inopérant serait touché. C'est une remarque, pas une condition.
- Lecture auth.uid() sous la vue empruntée : aucune nouvelle lecture dans le delta 4c6d→0b1a (kommServer : seulement les 3 gardes ; KommTeam : bloc du haut et compteurs calculés sur des données déjà chargées). TeamChat n'est monté dans l'app qu'avec le compte réel (App.jsx, sans nurLesen).
- localStorage : une seule clé fixe, komm.team.kopf, de valeur "auf" ou "zu" (kopfZuSchreiben). Aucune donnée personnelle, aucun id, aucun nom. Lecture et écriture sont dans un try/catch, et la valeur par défaut est « masqué ».
- Hors droits, pour info : kommWelt B11_SEED=true ne concerne que la DEV (?welt=komm).

