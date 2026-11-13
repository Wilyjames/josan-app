# RAPPORT M3.vitesse — W1 pour le train 37 (13.11)

Base : a/train36-1112 @ee18deeb2c (36 figé). Branche NEUVE m3/vitesse-w1-37-1112, commits neufs, aucune ligne de signature.

## Pourquoi W1 était rouge au navigateur (preuves-36, …zjqj)
- Mesure : Wochenplan, Dispo, `POST rpc/verlauf_seite` ×2, même avec la borne arrondie (l.215).
- CAUSE, lue dans le code et reproduite en banc node : les deux lectures n'ont pas le même DOMAINE.
  - src/components/RichtigstellungMarke.jsx:50 → `verlaufFuerMarke(verlaufListe)` (src/lib/verlaufMarke.js:54). Hors mode « tables » (le monde du banc navigateur : `read_from.verlauf` absent = « kv »), elle retombe sur `verlaufListe()` → `tabelleLesen({ domaene: null })`.
  - src/legacy/App.jsx:7031 (PlanEdit, style de planification) → `verlaufListe("plan")` → `tabelleLesen({ domaene: "plan" })`.
  - La clé du partage en vol (src/lib/verlaufTabelle.js:160) contient le domaine : deux clés, deux `verlauf_seite`. L'arrondi d'hier rendait seulement la borne égale.
  - La Marke est un ENFANT de l'écran : son useEffect part avant celui du parent, la lecture large est donc en vol quand « plan » arrive.

## Correction (src/lib/verlaufTabelle.js)
- l.215 (jeton M2 …gk11) : `liveGrenze` arrondie à la minute (les deux lecteurs ont la même borne).
- l.162-166 (`tabelleLesen`), extension du jeton accordée par M2 (…i8do) : un domaine précis se prend dans la lecture LARGE en vol (même fenêtre, sans ref) et se filtre comme le serveur. SQL 20261103177500 : `domaene = p OR domaene_roh = p`, rendu `coalesce(domaene_roh, domaene)`. Seules les lignes « app » portent un `domaene_roh`, donc « app » est exclu. Lecture large coupée (> 5000) ou en échec : sa propre lecture, comme avant. Pas de cache.

## Bancs (node, env -u, filtre-transitif)
- src/__tests__/m3-vitesse-w1-37/wochenplan-zwei-leser.test.js : serveur doublé qui filtre et pagine comme le SQL. Sur le 36 : ROUGE `[null, "plan"]`. Avec l.215 seule : ROUGE pareil (c'est le résultat de preuves-36). Avec l.215 + l.162-166 : VERT 4/4 (« plan » = sa propre lecture ; large coupée ; large en échec ; « app »).
- verlauf-seite-wochenplan-einmal.test.js (le banc d'hier) : VERT 3/3.
- verlauf-lohn-maske-unveraendert-pglite.test.js (masque de paie 431350, qui est dans le 36) : VERT 3/3.
- Navigateur : wochenplan-verlauf-seite-nav.test.js, sautée sans M3_NAV=1 ; scripts/r33/boot-bank/bank.mjs --vite-dev (repris de m3/perf-mesure-1111).

- Masque de paie (condition de l'extension) : src/__tests__/m2-verlauf-lohn-1112 (431350) et src/__tests__/m2-431410-1112 (431410) VERTS avec la correction (21/21 avec mes bancs, puis 11/11).

## POINT D'ARRÊT (13.11, 03:08Z)
- Fait : cause, banc rouge → vert, l.215 + l.162-166 posées (jetons …gk11 et …i8do), masque vert.
- En cours : remise W2 (bancs de paie sans/avec patch, branche m3/vitesse-w2-37-1112).
- Prochaine étape : bancs exigés du 37 sous le piège (TRAIN37-COMMUN.md) : lecteurs de verlaufTabelle.js, balayage-62, ensemble fixe ; puis RENDU à M2 et M3.
