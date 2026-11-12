# RAPPORT — branche `m1/r29b-1111` (M1.r29b, n°29 correctifs verwaltung, tiers 2 sur 3)

Base : `a/corr-verwaltung-1111` @ `bf91b449df`. Aucune fusion de `a/corr-verwaltung-1111` faite depuis (arrêt avant la première heure de fusion utile).
Pas de PR, pas de force-push, pas de stash, aucune migration, aucun geste prod/staging.

## POINT D'ARRÊT (11.11.2026 ~09:05Z — ARRÊT sur ordre de M1.chef-revues, relève : verwaltung passe à la seule fenêtre M1.r29a)

- Tête de code : `ae0d57ee59` (ce rapport vient par-dessus, sans code). Arbre propre, tout est poussé. Rien en cours, aucun WIP.
- File de fautes du tiers 2 au départ (RAPPORT-a-corr-verwaltung-1111.md, groupe-4/-6/-7) : VIDE (P055-F2 et P079-01 déjà corrigées sur la base).
- **Faute reçue NON TRAITÉE : R29A-4** (de M1.r29a, bus `20261111T035659Z-M1_r29a-M1_r29b-lf0f`, non acquittée) — `funktionenRepository.js:103-128`, deux bureaux : la porte pose la liste entière, un ajout de l'autre poste se perd. Moitié écran déjà faite par r29a (`basis` envoyé par FunktionsListe.jsx). Reste : la moitié porte (signature `basis = null`, n'ajouter que ce que l'appelant a ajouté) + banc `r29b-funktionen-zwei-schreiber` fourni dans le message. Attention à la fusion : mon commit 2 a déplacé les lignes de ce fichier (+4 lignes, constante `ABGELEHNT`).
- Revue des 13 fichiers : lue en entier au niveau du code. Restait à faire : rien d'identifié de plus ; pas de passage Playwright (mes fichiers n'ont ni JSX ni CSS : axe 390/820/1440 sans objet).
- Aucun RENDU bus envoyé à M1.r29a (arrêt avant) : ce rapport et le message au chef en tiennent lieu.

## Corrections (chacune : banc rouge avant, vert après)

| n° | gravité | fichier | cas (obtenu → attendu) | commit | banc |
|---|---|---|---|---|---|
| r29b-1 | majeur, collision | `hooks.js` (`aktion`) | refus « inzwischen geändert — bitte neu öffnen » (P044-2) : le hook ne relisait qu'après un succès, « neu öffnen » rouvrait la même fiche périmée, refus en boucle jusqu'au rechargement → relecture aussi après un refus | `7f6aa22c1e` | `src/modules/verwaltung/__tests__/r29b-hook-refus-relit.test.js` |
| r29b-2 | majeur, serveur | `funktionenRepository.js` (bestätigen + zurücknehmen) | `sSet` rend `false` (403 RLS, collision n°428) et la porte l'ignorait : Zuordnung nachgezogen, Verlauf « funktionen_bestaetigt », cloche « Funktionen bestätigt », `geaendert: true` pour une fiche inchangée → refus nommé « Funktionen nicht gespeichert — der Server hat die Änderung abgelehnt… », rien d'autre n'est écrit | `7f6aa22c1e` | `…/r29b-funktionen-server-lehnt-ab.test.js` |
| r29b-3 | majeur | `nachweisUebernahme.js` | type né d'un Nachweis (identifiant fixe) au Papierkorb + nouveau Nachweis du même nom → type recréé sous le même identifiant ; l'entrée du Papierkorb n'a plus d'issue (« ist bereits wiederhergestellt » / « noch aktiv ») → refus « Dokumenttyp „…“ ist im Papierkorb — erst wiederherstellen, dann übernehmen » (phrase de la maison, par analogie avec P044-3) | `ae0d57ee59` | `…/r29b-nachweis-typ-im-papierkorb.test.js` |

Décisions prises seul (le propriétaire absent) : r29b-3 refuse au lieu de restaurer d'office — restaurer exige un motif et un rôle (`rueckwegGrundWache`, `rueckwegRolleWache`) ; aucun droit ne bouge. Le refus ne joue que sur l'identifiant fixe (un type homonyme créé à la main reste traité comme avant).

## Revue (fonction / serveur / lenteur / collisions / CSS) — sans faute trouvée

- `components/schreibWache.js`, `index.js`, `meldungen.js`, `montageMeldung.js`, `einladung.js`, `medizinSicht.js`, `medizinmaske.js`, `mitarbeiterAnlegen.js`, `medizinUrteil.js`, `logic.js` : rien à corriger.
- `medizinUrteil.js` : hors de l'horizon (−45 j / +61 j) un profil sans droit médical lit « Prüfung nicht möglich » — voulu (fail-closed, documenté), laissé.
- Lenteur `logic.js` (mesure, monde synthétique, médiane de 5) — aucun changement fait, chiffres pour mémoire :
  - 70 MA / 700 pièces / 25 types : `nichtPlanbar` 6,8 ms · `laeuftAbListe` 1,8 ms · `dokumenteVon`×70 2,0 ms · `funktionsLage`×70 2,0 ms
  - 300 / 3000 / 40 : 21,6 · 5,0 · 13,4 · 13,3 ms — 300 / 9000 / 40 : 45,5 · 12,3 · 41,5 · 38,3 ms
- Observation hors périmètre, NON envoyée en FAUTE (pas de banc rouge écrit) : `src/legacy/App.jsx:18752` compare les e-mails par `toLowerCase()` et non par `mailGleich` (trim + NFKC) de `einladung.js`.

## Bancs (codes nus, sur `ae0d57ee59`)

- `npx vitest run src/modules/verwaltung src/__tests__/corr-verwaltung-1111` : **0** — 127 fichiers, 1301 tests verts.
- Bancs hors module qui lisent les fichiers touchés (16 fichiers, dont fuhrpark/befaehigungen-der-schein-wohnt-in-den-dokumenten) : **0** — 200 tests verts.
- 3 bancs neufs `r29b-*` : rouges avant (hook 1 cas, funktionen 2, nachweis 2), **0** après.
- `npx eslint` sur les fichiers touchés et les bancs neufs : **0**.
- `npm run build` : **0** — 133 fichiers d'assets.
- Banc entier NON joué.

## Migrations

Aucune. Aucun interrupteur. `App.jsx`, `styles.js`, `roles.js`, `src/lib/**` et les tiers 1 et 3 non touchés.

## Écart à la règle §7 (signalé)

Le commit `7f6aa22c1e` porte une ligne « Co-Authored-By » avec un nom de modèle (posée par défaut par le harnais, vue après le push). Laissé tel quel : ni force-push ni réécriture. Les commits suivants n'en portent plus (`ae0d57ee59` porte « Co-Authored-By: Claude » sans modèle ; ce rapport : aucune).
