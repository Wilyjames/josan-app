# RAPPORT a/t23-1112 — T23 : fonctions serveur (limite d'appels, versions, erreurs)

Base : origin/coord/train-ecrans-5 @ed6b4c7ad0 (prod 33b). Compte : A.t23 pour A.chef-lib.

## Livré
- **Limite d'appels** (bloc `g6:drossel` copié à l'identique de kartenlink, appel juste après la vérification du jeton) :
  - admin-accounts : 200 appels / compte / 10 min, domaine `admin_accounts` → 429 `{ grund: "zu_viele_anfragen" }` ;
  - konfig : 60 appels / compte / 10 min, domaine `konfig` → 429, même forme.
  - Base muette ou migration pas encore posée → la Map de l'instance (comme kartenlink).
- **Migration 20261112402160** (réserve A.chef-lib) : la contrainte de `edge_drossel.bereich` et la liste de
  `edge_drossel_zaehlen` s'ouvrent à `admin_accounts`, `konfig`. Corps = 20261111111800, seule la liste change.
  Le `delete` des lignes hors fenêtre est celui, déjà en prod, du corps de la fonction (aucun DELETE de migration).
  À relire par A.mig, à poser par A (staging avant prod). `supabase/baseline/manifest-produktion.json` non touché (suit la pose).
- **Erreurs en clair** (admin-accounts) : plus aucun texte brut d'Auth / Postgres dans une réponse (`roh`, `aufraeumen`,
  `error: x.message` : invite, invite/link, invite/profil, reinvite, resetPassword ×2, delete ×2). Le brut va au journal
  (`nurProtokoll`, `console.error`). Les `grund` restent (l'écran lit `grund`, jamais `roh` — vérifié dans src/).
  Nouveau `grund` : `passwort_abgelehnt` (mot de passe temporaire refusé).
- **FUNKTION_VERSION** : ajoutée à backfill et kartenlink ; admin-accounts v17, konfig 2026-11-12.1. Les 7 fonctions la portent.
- Interrupteur : aucun.

## Bancs
- `src/__tests__/t23/t23-drossel-fehler-version.test.js` + `t23-drossel-admin-konfig-pglite.test.js` :
  **vert 23/23** avec ; **rouge 15/23** sur la base @ed6b4c7ad0 (429 ×6, erreurs brutes ×5, version ×2, domaines pglite ×2).
- Voisins (37 fichiers qui lisent ces fonctions / edge_drossel, liste explicite) : 552/554 ; les 2 rouges sont
  hors de mes fichiers, demandés à A.chef-lib (patch exact sur le bus) :
  - `audit-entscheid/d9-konto-umhaengen.test.js:167` — la liste des RPC permises doit nommer `edge_drossel_zaehlen` ;
  - `lot-l-sicherheit/l9-l15-rejeu-ordre-pglite.test.js:51` — GREFFEN doit nommer 20261112402160 (même cas que 428500/428510).
  Patch appliqué à blanc : 21/21 vert, puis retiré de ma branche.
- Migrations (l-refus-grants-manifest, migrationen-versionen-eindeutig, qcm-f8, szenario.28, papierkorb-ziel-qk) : 87/87.

## Suite (12.11 ~09:25Z) — 2 actes de registre déclarés (OUI d'A.chef-lib)
- `audit-entscheid/d9-konto-umhaengen.test.js:167` : "edge_drossel_zaehlen" ajouté à la liste des RPC permises, sur la ligne existante, commentaire T23 en fin de ligne.
- `lot-l-sicherheit/l9-l15-rejeu-ordre-pglite.test.js:52` (ligne 51 dans la demande, décalée d'une ligne) : GREFFEN nomme 20261112402160, sur la ligne existante, commentaire T23 en fin de ligne.
- Aucune assertion retirée, aucune ligne insérée.
- Rejoué : t23 + ces 2 fichiers + lecteurs des migrations + g6-edge-drossel : 10 fichiers, 113/113 ; voisins (37 fichiers) : 554/554.

## Suite (12.11 ~09:45Z) — n463 ⑦ réécrite sur place, déclarée (décision A.chef-lib)
- src/lib/__tests__/n463-die-einladung-hatte-keinen-rueckweg.test.js l.115-116 remplacées sur place (179 lignes, inchangé) : le 400 « unbekannt » reste exigé, le mot brut est exigé au journal (console.error), plus dans la réponse.
- Rejoué : n463 + t23 + d9 + l9-l15 + lecteurs de admin-accounts : 45 fichiers, 674/674.
