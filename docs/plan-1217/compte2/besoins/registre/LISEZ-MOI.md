# besoins/registre — preuves `--tests` du compte 2 pour `scripts/v2-registre/registre.mjs` (I77 → I98 → I111)

Mesurées sur la TÊTE de `reprise/pose-1218-n-essai` @436faa2846, chaque banc seul (`--maxWorkers=1`), TZ=UTC et TZ=Europe/Berlin,
grep `failed|skipped|:: *$` vide. Détail et causes des rouges : `docs/plan-1217/audit/BANCS-MANQUANTS-N.md`.

- `tests-c2-utc.txt` / `tests-c2-berlin.txt` — **63 bancs verts sur la tête** (mêmes 63 dans les deux fichiers) :
  51 des 68 preuves d'I98 rejouées sur la tête pure (version du banc de la tête) + 12 bancs de `c2-sicht-ma-n` (b781c1299d) déjà
  identiques sur la tête. Ce sont les seules à passer à `--tests` pour un registre dont `--prod` est la pose n.
- `tests-c2-hors-tete-{utc,berlin}.txt` — **17 bancs verts HORS de la tête** (fichier absent de la tête, ne comptent pas pour la pose n) :
  14 preuves d'I98 (mesurées par I98 sur sa branche 70aa71a330) + 3 mesurées sur tête + fichiers absents de leur branche
  (`c2-sicht-ma/sicht-ma-n`, `c2-garde-hotes-1219`, `ansicht/pilot/meine-profile-rein-1219`). À joindre quand les lots seront posés.
- Retirés des 68 d'I98 car ROUGES sur la tête (préexistants à la tête, bancs de forme d'hôte après fusions de la pose) :
  `ansicht/karte/liste-karte-1219`, `ansicht/maoptionen/ma-optionen-1219`, `ansicht/tafel/tafel-1219`. Sans eux le registre dit
  karte/maoptionen/tafel « getestet » (il ne bloque que sur un rouge qu'il LIT) ; avec eux lus : « integriert ».
- Patch `01-fiches-profil-parallel-vertraege.patch` : **sans objet sur la tête** — les lignes **Profil** des deux fiches y sont déjà
  (276014a48f, compte 1) ; le patch ne s'applique plus.
- Commande (compte 1) : `node scripts/v2-registre/registre.mjs --prod <pose en prod> --integration <suivante> --tests docs/plan-1217/compte2/besoins/registre/tests-c2-utc.txt,docs/plan-1217/compte2/besoins/registre/tests-c2-berlin.txt`
