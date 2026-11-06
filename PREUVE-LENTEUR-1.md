# PREUVE-LENTEUR-1 — coord/lenteur 0da52d588 → d27525c96 (points 2 et 3)

Relecteur adverse, session session_016ocQJcDkh2o27uyj4jkSRD, 06.11.2026.
Tête relue : **d27525c96** (la branche a avancé depuis jusqu'à c0e7a327d : non relu ici).

## VERDICT : REJETÉ (d27525c96) — un Majeur sur le point 3 ; le point 2 seul serait accepté.

## Identité
- `git diff 0da52d588 d27525c96 | git patch-id --stable` = `47ee7c44817515589ba23ad55908c288f30ae9ed` (annoncé 47ee7c448175 : conforme).
- `git merge-tree --write-tree 78c7a3e0d d27525c96` : rc 0, aucun conflit.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440. Aucun artefact LAUF 4 touché.
- Portes au code nu : `liens.mjs --plan --controle` 0 ; `refus-motif-leer.mjs` 0. `vite build` 0. ESLint (4 fichiers touchés) 0.

## Bancs (un fichier à la fois)
| Banc | base 0da52d588 | tête d27525c96 |
|---|---|---|
| lenteur-0611/l2-ma-schlank-prod-an (6) | 2 rouges | 6/6 |
| lenteur-0611/l3-premier-tic-cible (6) | 4 rouges | 6/6 |
| r355-ma-schlank-weiche (9) | — | 9/9 |
| lib/__tests__/egress-tout-version (8), tout-feinschliff (7) | — | 8/8, 7/7 |
| agenten-app-boot-in-einer-welle (4), agenten-r06 (15) | — | 4/4, 15/15 |
| **sonde du relecteur** `sondes/sonde-lecture-tombee.test.js` | **vert** | **ROUGE** |

## Mutants du relecteur (sondes/mut.sh)
versionsTout.js contre l3 : M1 inconnu pris pour à jour — tué ; M2 version changée ignorée — tué ; M3 pas d'horloge de passe complète — tué ; M4 relevé plein traité ciblé — tué ; **M5 `tabellen(sichtbar)` retiré du 1er tic — SURVIT** (aussi contre tout-feinschliff et egress-tout-version) ; M6 doublons — survit (équivalent : planifie dédoublonne).
maSchlank.js contre l2 : N1 tout hôte prod AN — tué ; N2 hôte jugé avant le secours env — tué ; N3 sans minuscules — tué ; N4 prod AUS — tué.

## Point 2 (22fa17d13) — maSchlank
- Décision : env `an`/`aus` d'abord (secours prioritaire, N2 tué), puis `produktion` → AN seulement si l'hôte ∈ HOSTS_PRODUKTION (josan-cockpit.de, www.), sinon AUS (localhost, vite preview, Capacitor). Staging inchangé (AN, merker `v2:ma_schlank` lisible).
- Rôle non-MA : la coque n'est prise que par `schaleNehmen` → `maSchlankFuer(role)` = `role === "mitarbeiter"` (AuthGate.jsx:1108). Rôle null/autre → App. Aucun rôle non-MA ne reçoit la coque.
- Secours : vérifié dans le code et par N2 ; c'est un **interrupteur de BUILD** (rebâtir + redéployer), pas un geste à chaud ; il éteint aussi staging (un seul build). Aucun merker possible en prod (`uebersteuerungLesen` = staging seul).
- Mesure refaite (build tête, Brotli q9) : index 97 488 + vendor-start 124 386 + MaSchlank 1 257 = **223 131 o br** ≈ 0,223 Mo (annoncé 0,224 : conforme). La chaîne `www.josan-cockpit.de` est bien dans le chunk d'entrée.
- Staging : staging est AN par défaut DEPUIS le 28.10 (pas OFF) ; il exerce donc la coque. Ce qu'il n'exerce PAS : la seule ligne neuve (`umgebung === "produktion" → istProdHost`) — elle ne s'évalue que sur l'hôte réel. Couverte par l2 (N1/N4 tués), pas par un déploiement.

## Point 3 (dd59e031d) — versionsTout, 1er tic ciblé
- Version inconnue (`gelesenVersion` null, `v` null, version du relevé null) → relue : correct (M1 tué). Upsert sans version : inchangé par ce lot (gardes n°428/SIM5 de storage.js).
- Fenêtre : 1er tic à T+2 min, `seit` = (curseur ou maintenant) − 10 min ; toute écriture postérieure à la lecture de démarrage est dans le relevé, sauf horloge d'écrivain en retard > ~8 min (rattrapée à T+32 au lieu de T+2 : Mineur).

### MAJEUR M-1 — une lecture TOMBÉE au démarrage n'est plus rattrapée avant T+32 min
`src/lib/versionsTout.js:60-71` (1er tic) ne relit que les clés PRÉSENTES dans le relevé (changées dans les 10 dernières minutes). Avant, le 1er tic faisait `planifie({})` : il relisait tout, donc aussi les clés dont la lecture de démarrage était tombée (`storage.js:495` : `mitLeseFrist` 30 s, coupure réseau → `versionen.delete`, valeur = MEM / miroir / repli). Aucune autre relecture automatique n'existe (`leseFehler.js` : seulement le bouton « Erneut laden »).
**Scénario** : MA sur mobile, la lecture de `state:msgs` (ou des 25 clés groupées `vorab.zust`) dépasse 30 s au démarrage ; personne n'écrit la clé ensuite. Base : écran juste à T+2 min. Tête : le MA voit le miroir (périmé, ou vide sans miroir) avec le bandeau « Lesefehler » jusqu'à T+32 min ; pendant ces 30 min, une clé jamais lue avec succès n'a ni `versionen` ni `zuletztBekannt` → l'écriture repart sans CAS (`storage.js:826`, chemin préexistant, fenêtre ×15). Prouvé par la sonde : verte sur la base, rouge sur la tête.
**Correctif simple** : au 1er tic, ajouter aux cibles les clés en Lesefehler (`leseFehlerFuer`) / lues sans version, ou garder `alles()` si une lecture de démarrage est tombée.

### Mineurs
- m-1 `src/lib/versionsTout.js:69` : `tabellen(sichtbar)` du 1er tic non couvert (M5 survit dans 3 bancs).
- m-2 `src/AuthGate.jsx:98` + `maSchlank.js:vorladenZiel` : en prod, un rôle non-MA sans merker (nouvel appareil, stockage vidé) ne précharge plus App avant le profil (avant : toujours) → premier écran plus lent pour lui une fois.
- m-3 `src/lib/maSchlank.js:28` : le secours est un rebuild ; à écrire tel quel dans LENTEUR.md (pas d'interrupteur à chaud en prod).
- m-4 LENTEUR.md « staging : schlank OFF » est faux pour le code : staging AN par défaut.
