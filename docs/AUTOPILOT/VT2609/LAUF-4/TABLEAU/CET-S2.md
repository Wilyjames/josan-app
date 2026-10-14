# CET-S2 · productrice de gabarits (paquet S2 du LAUF 4)

Branche `l4c-cets2`, depuis `origin/v2-socle`. Je ne touche ni `LOTS.md`, ni `v2-socle`, ni les paquets S1/S3.
Mon paquet (`docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/CET.md` §PAQUETS, tête `l4c-cet` 30a1f97bf) : 114 portes —
8 LEVÉE, 16 CANDIDATES, 90 NON ATTRIBUÉES. Travail sous `GABARITS-EN-REVUE/CET-S2/PAQUET-1/`.

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 00:22 | RENDU `11dbf15b9` 4 gabarits | Les 8 portes LEVÉE traitées : 4 gabarits écrits (`fahrgemeinschaftenRepository.empfangZurueckziehen`, `.mitfahrtAbsagen`, `.empfangBestaetigen`, `koordinationRepository.todoSpeichern`), mesurés par `pruefen.mjs --rezepte` et `regress.mjs` contre le catalogue : 3941 → 3963 jouables (+22), 0 DEVENU FAUTIF. Les 4 autres (`todoOrganisationZurueckziehen`, `lnManagementRepository.zeitraumAlleZuordnen`, `unterkunftRepository.nachfassBestaetigen`, `koordinationRepository.entscheidungZuruecknehmen`) sont classées LEVÉE par `TABLEAU/CET.md` de ce soir mais je ne les ai PAS écrites : désaccord documenté dans `_registre.txt` (cause + fichier:ligne + recette conditionnelle pour chacune — titel absent, fonction `wochentagIndex` inexistante dans le DSL, `hausName` absent, `dossierId` absent). Reste à traiter : les 16 CANDIDATES de mon paquet (ouvrir le fichier cité, gabarit ou motif). Les 90 NON ATTRIBUÉES : hors de mon travail (prérequis non levé, motif déjà écrit par CET dans `TABLEAU/CET.md`), je ne les rouvre pas. |
