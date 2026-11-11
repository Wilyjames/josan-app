# RAPPORT — a/l-p028-1111 (A.l-p028, poste P028-3)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; au départ, origin/coord/train-ecrans-5 @ac82d59cc9 ne la contenait pas encore).
Fichier touché : `src/lib/fehlerKlartext.js` seulement (2 lignes remplacées, 2 lignes de commentaire). Aucune migration. Aucun geste prod/staging.

## Wagon 1 — fait
| n° | faute | correction | banc (rouge avant → vert après) |
|---|---|---|---|
| P028-3 | deux « Senden » simultanés de la même pièce → toast rouge « Kollision: state:notifv2 » (nom interne d'une clé) | règle de collision : reconnaît aussi « Kollision: <clé> » (`sSet`) et « Kollision (veraltet): <clé> » → `KOLLISION_MELDUNG`. Une phrase allemande après « Kollision: » et « Kollision mit Schicht am Montag » restent telles quelles. Textes levés par supabase.js / storage.js non touchés. | `src/__tests__/parcours-028-1111/kollision-klartext.rouge.test.js` (repris de a/parcours-028-1111) : 2 rouges + 2 témoins → 4/4 |
| T5 (rejoué de a/rev-lib-1111, 6d12f7208) | `\b` ne voit pas une lettre accentuée : « clé non admise », « écriture refusé », « accès non autorisé », « clé déjà prise » sortaient en français | `FRANZOESISCH` borné par `\p{L}\p{N}_` (drapeau `u`) | `src/__tests__/l-p028-1111/t5-franzoesisch-mit-akzent.test.js` (neuf) : 4 rouges + 1 témoin → 5/5 |

Décision (PROTOCOLE §5) : de a/rev-lib-1111 je ne rejoue que la ligne de fehlerKlartext.js (T5) ; T6–T13 du même commit portent sur d'autres fichiers (autres propriétaires). Le premier commit de cette branche sur le fichier (76f83cbab) est déjà dans la base. Pourquoi : Wortlaut « ein Fehlertext ist ein deutscher Satz, kein Rohtext » (en-tête du fichier, Audit G7).

## Bancs joués (codes nus)
- `npx vitest run src/__tests__/parcours-028-1111/kollision-klartext.rouge.test.js` → avant exit 1 (2 rouges, 2 verts) ; après exit 0 (4/4)
- `npx vitest run src/__tests__/l-p028-1111` → avant exit 1 (4 rouges, 1 vert) ; après exit 0 (5/5)
- `npx vitest run src/__tests__/k4/g7-fehler-klartext.test.js` → exit 0 (23/23)
- `npx vitest run src/__tests__/agenten-fix-app-boot-ablauf-und-refus-uebersetzt.test.js` → exit 0 (5/5)
- `npx vitest run src/lib/__tests__/agenten-konf2-s37-die-tuer-des-mitarbeiter-portals.test.js` → exit 0 (23/23)
- voisins des deux modules qui importent fehlerKlartext (anforderungen ×3, chat audit2-f3) → exit 0 (4 fichiers, 30/30)
- `npm run build` → exit 0

## Chiffres
Lenteur : sans objet (une expression régulière par toast, pas de requête). Serveur / CSS : sans objet (fichier de texte pur).

## Observation hors poste (pas une faute de mon fichier)
- L'envoi perdant laisse ses `file:doku-*` sans rattachement (028.md) : domaine dokumentation (M1.c-projekte), recommandation du parcours « ne rien supprimer » — rien à faire ici.

## POINT D'ARRÊT
Wagon 1 (P028-3 + T5) rendu à A.chef-lib. Suite : revue en profondeur de fehlerKlartext.js (messages techniques encore nus : noms de clés, codes Postgres/PostgREST, « undefined ») d'après les rapports docs/PARCOURS-1111/*.md des branches a/parcours-*-1111 — second wagon, un banc par règle.
