# RAPPORT — a/rev-pwa-1111 (revue 39, domaine pwa) — tenu à jour à chaque push

Périmètre : src/modules/pwa (sauf public/sw.js, scripts/lib/ma-vorrat.mjs) + par ordre du chef de groupe 4 (01:11Z) : PW1 et H1 dans src/main.jsx.
Base : claude/coord-trains-27-28-pamhni. Audit fusionné : a/mod-pwa-1111 @ a2b11c00a62ce5b8fcc13bcac2133361ff48b180.
Migrations : AUCUNE. Aucun déploiement, aucune donnée supprimée, aucun droit changé.

## OÙ JE M'ARRÊTE / PROCHAINE ÉTAPE
- FINI : R1, R2, R3, R5, PW1 (commits ci-dessous), revue des 3 commits de l'audit, description hors périmètre.
- EN COURS : bancs qui lisent src/main.jsx après PW1 (lancés, résultat à noter ici) ; build à rejouer après PW1 (vert, 133 fichiers, avant PW1).
- À FAIRE : H1 côté main.jsx — dans le gestionnaire `message` existant (main.jsx:125-131), accepter `typ: "notif-oeffnen"`, répondre `e.ports[0].postMessage("ok")` et ouvrir l'URL SANS rechargement. Vérifier d'abord comment NotificationBell.jsx lit `?notif=` (une fois au montage ? alors il faut un événement que la cloche écoute). Inutile seul : public/sw.js:349-355 (hors périmètre) doit d'abord envoyer ce message au lieu de `w.navigate(url)`.

## Corrections (fini)
| id | gravité | fichier:ligne | entrée → obtenu → attendu | hash |
|---|---|---|---|---|
| R1 (D2) | moyenne | src/modules/pwa/neue-version.js:61 | focus sur champ lecture seule/désactivé, curseur, couleur → mise à jour bloquée tant que le focus reste → elle part à l'accalmie | 5d29863db3 |
| R2 (D1) | moyenne | src/modules/pwa/neue-version.js (`entwurfLiegt`) | texte tapé puis quitté, 45 s sans toucher → rechargement, texte perdu → retenue ≤ 10 min après la dernière frappe (vidé/démonté : rien) | e339c0b1bc |
| R3 (P2b) | banc | src/modules/pwa/ziehenZumAktualisieren.js:67 | banc manquant de mod-pwa 2 (pastille du geste, 360/320 px, vrai toucher) | 1a1bd0c4f9 |
| R5 | mineure | src/modules/pwa/ziehenZumAktualisieren.js:44,58,74,80,83 | glissé surtout horizontal → rechargement → aucun (geste non posé depuis le 08.11) | c5ca6e3ad1 |
| PW1 | mineure | src/main.jsx:132 (1 ligne remplacée) | hors ligne → `reg.update()` + avertissement chaque minute → rien hors ligne | 770415b2a0 |

## Décisions tranchées (délégation de Wilfrid du 10.11 / ordre 00:25Z)
- D1 : texte tapé puis quitté retient la mise à jour, plafond 10 min (ENTWURF_MS) — écarté : ne protéger que le champ au focus.
- D2 : champ lecture seule / désactivé / range / color au focus n'est pas une saisie — écarté : le compter (mise à jour gelée).

## Verdict sur l'audit a/mod-pwa-1111
- da42644c44 mod-pwa 1 (stockage bloqué) : BON.
- 2e49e6c375 mod-pwa 2 (pastille 360 px) : BON (banc du geste ajouté par R3).
- a2b11c00a6 mod-pwa 3 (photo en cours) : BON (la retenue se lève toujours ; entrée v10 ⑦ justifiée ; neue-version.js 95 → 113 lignes, aucun banc ne la lit par numéro).

## Hors périmètre (détail : src/__tests__/rev-pwa-1111/HORS-PERIMETRE.md)
- PW2 public/sw.js:519-522 : 5xx → page d'erreur servie alors qu'une copie saine est en cache → servir ausCache().
- H1 public/sw.js:349-355 : clic de notification, app ouverte → `w.navigate` recharge, saisie perdue → postMessage + accusé, navigate en secours.
- P007-3 (part pwa) : src/components/OfflineLeiste.jsx:224-236 (fenêtre components, PAS src/modules/pwa) → publier `--off-leiste-h` (ResizeObserver, 0px caché/démonté). REFUSÉE ici.
- P010-1 src/lib/startWache.js:41-43 + src/components/StartWache.jsx:17 (+ src/AuthGate.jsx:344) : hors ligne, jeton valable effacé → `offline && !abgelaufen ? "ok" : …`.
- PW3 scripts/lib/ma-vorrat.mjs:87 : marqueur MARKE_BUILD absent passe en silence → faire échouer le build ; :88 remplacement en forme fonction.

## Bancs (codes de sortie nus)
- pwa __tests__ + audit + rev-pwa + lecteurs des fichiers pwa + src/components/__tests__ + faul-hors-ligne + p3-sw-menage : 46 fichiers / 483 tests — 0
- lecteurs de saisieLaeuftIrgendwo / neuladung / versionsWache / FaulerBildschirm / updateOhneKlick : 26 / 258 — 0
- rev-pwa-6 (PW1) : 3/3 — 0 (rouge 1/3 sur l'ancienne ligne)
- lecteurs de src/main.jsx après PW1 : EN COURS
- npm run build (avant PW1) : 0, 133 fichiers ; npx eslint fichiers touchés : 0
- git diff --numstat App.jsx / styles.js / roles.js : vide

## REPRISE M1.c-divers2 (11.11) — SAUVEGARDE §8, POINT D'ARRÊT
- Fait : fusion (merge) de origin/coord/train-ecrans-5 @ac82d59cc dans la branche, sans conflit ; a/mod-pwa-1111 y était déjà contenue. 0 commit derrière le train.
- Bancs rejoués après fusion (codes nus) : 14 fichiers / 121 tests (pwa + rev-pwa) : 0 après correction du banc ; 36 fichiers / 547 tests lecteurs de src/main.jsx : 0 ; eslint src/modules/pwa : 0.
- Migrations : aucune neuve.
- RENDU à A : PAS ENCORE ENVOYÉ (wagon vert, prêt à rendre : tête de cette branche, merge-tree propre avant fusion).
- Fautes reçues non traitées : FAUTE boot-wache.js:13-27 (bus 20261111T034849Z-A_l-horsligne-…-h8gd, haute) : public/boot-wache.js est HORS de src/modules/pwa → à router à son propriétaire (compte A), non traitée, non acquittée. Restes du rapport ci-dessus (H1 main.jsx, PW2, P007-3, P010-1, PW3) inchangés.
- POINT D'ARRÊT : arrêté sur ordre de sauvegarde (PROTOCOLE §8). Suite : (1) RENDU de ce wagon à A ; (2) fautes ci-dessus ; (3) revue en profondeur du module (non commencée : fonction, serveur, lenteur, collisions, CSS 390/820/1440).

## POINT D'ARRÊT M1.c-divers2 (11.11, ~09:12Z, décision du chef : arrêt, quota)
Fautes faites : boot-wache (m1/c-divers2-bootwache-1111 @b3822a4f97), audit-knopf anforderungen, P089-1 phasec, S-INDEX-18 + V-12/V-16 demo (a/rev-diagnose-demo-1111 @898c1bb529), F22b anschlaege + gemeinsam, P043-2 gemeinsam. Boîte vide.
Prochaine étape : revue en profondeur pwa, navigation, schale (m1/c-divers2-1111 à créer), tutorial-integriert. Une première lecture au code de pwa/navigation/schale est notée dans RAPPORT-m1-c-divers2-bootwache-1111.md (aucune faute neuve ; remarque : umstellungsNacht sur le fuseau de l'appareil).
