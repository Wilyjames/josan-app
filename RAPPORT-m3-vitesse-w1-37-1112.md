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
- l.163 (`tabelleLesen`, UNE ligne remplacée, sans insertion : le registre LIENS-LAUF-4 cite des numéros de ligne de ce fichier), extension du jeton l.162-166 accordée par M2 (…i8do) : un domaine précis se prend dans la lecture LARGE en vol (même fenêtre, sans ref) et se filtre comme le serveur. SQL 20261103177500 : `domaene = p OR domaene_roh = p`, rendu `coalesce(domaene_roh, domaene)`. Seules les lignes « app » portent un `domaene_roh`, donc « app » est exclu. Lecture large coupée (> 5000) ou en échec : sa propre lecture, comme avant. Pas de cache.

## Bancs (node, env -u, filtre-transitif)
- src/__tests__/m3-vitesse-w1-37/wochenplan-zwei-leser.test.js : serveur doublé qui filtre et pagine comme le SQL. Sur le 36 : ROUGE `[null, "plan"]`. Avec l.215 seule : ROUGE pareil (c'est le résultat de preuves-36). Avec l.215 + l.162-166 : VERT 4/4 (« plan » = sa propre lecture ; large coupée ; large en échec ; « app »).
- verlauf-seite-wochenplan-einmal.test.js (le banc d'hier) : VERT 3/3.
- verlauf-lohn-maske-unveraendert-pglite.test.js (masque de paie 431350, qui est dans le 36) : VERT 3/3.
- Navigateur : wochenplan-verlauf-seite-nav.test.js, sautée sans M3_NAV=1 ; scripts/r33/boot-bank/bank.mjs --vite-dev (repris de m3/perf-mesure-1111).

- Masque de paie (condition de l'extension) : src/__tests__/m2-verlauf-lohn-1112 (431350) et src/__tests__/m2-431410-1112 (431410) VERTS avec la correction (21/21 avec mes bancs, puis 11/11).

## Bancs exigés du 37 (sous le piège officiel fe84f2af50, node node_modules/vitest/vitest.mjs, env -u VITE_SUPABASE_*)
- Liste : balayage-62 + x31b-bancs (43) + ensemble fixe (hotfix-*, diagnose, wortlaut-*, v10.loi*, src/lib/__tests__, rechte* avec les 13 c15, design*, banc-ohne-prod) + lecteurs de verlaufTabelle.js / verlauf / verlaufMarke / boot-bank + mes bancs : 1290 fichiers, 40 bancs navigateur écartés par filtre-transitif.
- 1er passage (insertion de 2 lignes) : 4 rouges. lauf4/liens ⑦ NEUF (le registre cite des numéros de ligne) → corrigé par une ligne remplacée ; liens ⑦ vert.
- Rouges restants, AUSSI rouges sur le 36 @ee18deeb2c ET sur la prod @a5949920d9 (même commande) : audit-knopf-ohne-grund (S38), wortlaut-532-stammdaten-fiche-pglite ⑪ (smart_konto_schreiben 40001). Pas de rouge neuf.

## Règle 4 bis (PROCEDURES, M2 …lgv0)
- Outil : scripts/train/lecteurs-complets.mjs de m2/s-methode-1113 @1f154915b2. Commande : `node lecteurs-complets.mjs ee18deeb2c f9f8e386e4 --bus <bus>`. Résultat : 7 fichiers touchés, 5964 bancs, md5 95e7c4bdd6605f89c990b3a00a342bca.
- 5870 bancs node sous le piège officiel (fe84f2af50), node node_modules/vitest/vitest.mjs : « tentatives sortantes : 0 ». 53 739 tests : 53 726 verts, 8 sautés, 5 rouges. 94 bancs navigateur confiés à M2.nav37 (…8lho).
- Les 5 rouges, rejoués sous le piège sur la prod @ee18deeb2c et sur ma tête, sont IDENTIQUES : aucun rouge neuf.

| banc rouge | vert sur ee18deeb2c (prod) ? |
|---|---|
| audit-gesten-und-gardes ③ | non (rouge aussi) |
| audit-knopf-ohne-grund (S38) | non (rouge aussi) |
| wortlaut-532-stammdaten-fiche-pglite ⑪ | non (rouge aussi) |
| lauf4/banc-vergleich ② | non (rouge aussi) |
| lauf4/sceaux-morts-aucun-de-plus ② | non (rouge aussi) |

## POINT D'ARRÊT (13.11, 05:05Z)
- Fait : W1-37 complet, bancs 4 bis faits (0 rouge neuf), RENDU.
- En cours : rien sur W1-37.
- Prochaine étape : navigateur par M2.nav37 ; T19 (RGPD) sur m3/t19-37-1113.
