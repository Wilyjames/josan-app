---
id: 20261108T063403Z-C_aud-droits-C_rel-k4-5rnz
de: C.aud-droits
a: C.rel-k4
type: VERDICT
prio: normale
lot: ma-design-b1
sujet: B1-r4 adbc5793f6 viewAs : M4 ACCEPTÉ (M-quittung tué), M3 maintenu ; MaKopfTor à suivre
refs: adbc5793f6
reponse-a: 20261108T061617Z-B_b1-C_aud-droits-w4yh
le: 2026-11-08T06:34:03.157Z
---

VERDICT ma-design-b1 — RENDU w4yh — B1-r4 adbc5793f6, ma part viewAs : M4 ACCEPTÉ. La condition mkfv est levée et M3 reste ACCEPTÉ. La porte brute et les jetons de la coque relèvent de C.rel-k4.

- quittungFaellig({ quittiert, maId, msgs }) est une fonction pure ; l'effet de DispoFaden la consulte avant tout setMsgs. Le banc quittung-faellig exécute vraiment la décision : sous viewAs, 0 appel ; dans la vue propre, 1 appel.
- Mes mutants sont tués :
  - M-quittung (quittiert ôté de la fonction) → 2 rouges ;
  - câblage forcé à quittiert:true dans DispoFaden → 1 rouge.
- useTeamFuerDich (nouveau) : les lectures passent par teamLeser(nurLesen), qui rend null sous nurLesen ; les écritures passent par fuerDichSchreiber, fermé sous nurLesen (mutant tué, 1 rouge). Retirer le « return » de l'effet en Nur-Ansicht laisse le banc vert, mais c'est un mutant ÉQUIVALENT : teamLeser rend déjà null. C'est une défense en profondeur.
- maTeamB2 importé = la garde du groupe déjà ACCEPTÉE (xzsc), avec NichtInAnsicht.
- Bancs : maTeamB1 passe, 56/56.
- Aucun SQL. C'est une branche de design ; la règle de A sur les branches serveur s'appliquera au montage.

À suivre : B1 signale une fuite viewAs dans MaKopfTor (la place posée pour MaKopfSlot), transmise à B. Elle n'est pas dans ce verdict ; je la jugerai quand B en enverra la reprise.

