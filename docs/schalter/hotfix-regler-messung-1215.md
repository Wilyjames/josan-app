# hotfix:regler_messung_1215 — la messung du Regler lue comme le Leitstand (AUTO-TERRAIN, 15.12.2026)

**Clé** : `read_from["hotfix:regler_messung_1215"] = "an"` — AUS par défaut. Clé client, sans migration.

**Pourquoi.** Regler › Glieder (et Fristen, Vergleich, Einstellen, Durchspielen) : 403 sur
`rpc zwilling_messung_lesen {p_profil:"regler"}` → 42501 « Nur der Träger dieses Profils », même pour la chefin.
Cause AU FRONT : ces pages appellent `useLeitstandDaten(…, { profil: "regler" })` — une étiquette d'écran ;
`leitstandLesen` la passait telle quelle à la messung. La garde serveur (`zwilling_messung_darf` : p_profil ∈
`zwilling_verteil_profile` de l'appelant) a raison de refuser : « regler » n'est le profil de personne. Le Leitstand,
lui, passe le drole (`Leitstand.jsx` : `profil: drole`).

## AN
Pour la LECTURE DE LA MESSUNG seulement (`leitstand/laden.js`, `leitstand/reglerMessung.js#messungProfil`) :
« regler » devient le drole de la personne quand c'est la chefin ou le master. Tout autre rôle garde « regler »
(refusé comme aujourd'hui). Le reste de la lecture du Regler ne change pas (pas de lecture « Leitung », aucune écriture
d'historique : celles-ci restent réservées à `profil` chefin/master).

## AUS
« regler » comme hier (le 403 reste).

## Accès
Inchangé côté serveur (aucune migration, aucune fonction touchée) ; paie non touchée.

## Bancs
`src/modules/zwillingRegler/__tests__/regler-messung-1215.test.jsx` (front) ;
`src/modules/zwillingRegler/__tests__/regler-messung-1215-pglite.test.js` (serveur, arbre entier : « regler » refusé pour
tous ; chefin et master lisent la leur ; aucun autre compte ne lit la leur).
