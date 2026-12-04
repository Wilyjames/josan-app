PASSATION A4 (t16-verteilung) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Je n'ai rien écrit sur le disque depuis ton message ; je n'ai ni committé ni poussé (branche `m10/a-t16-verteilung-1204` = base ecb654f141, tout mon travail est en fichiers NON SUIVIS dans `/home/user/wt/t16-verteilung`). Aucun rapport écrit dans `/home/user/rapports/A/`.

**1. Fichiers**
Écrits en entier, mais JAMAIS exécutés avec succès (aucun n'est prouvé) :
- `supabase/migrations/20261204200500_netz_verteilung.sql` (682 lignes : table `netz_verteilung_versionen`, 10 fonctions `netz_verteilung_*` : an, leitung, liste, lohn_funktion, lohn_schritte, zustand, abbild, lesen, uebernehmen(jsonb,text,text,jsonb,boolean), zurueck(int,text)). Aucune fonction existante redéfinie.
- `supabase/rollback/20261204200500_netz_verteilung_inverse.sql`
- `src/modules/tagesbericht/zwillingVerteilung.js` (clé `zwilling:verteilung_1204`, gardes, textes, simulation pure)
- `src/modules/tagesbericht/verteilungDienst.js` (3 appels rpc)
- `src/modules/tagesbericht/components/VerteilungKarte.jsx` (jamais rendue, jamais passée à eslint)
- `src/modules/tagesbericht/__tests__/netz-verteilung-1204-pglite.test.js` (11 tests, rouge au montage, voir 2)
- `src/modules/tagesbericht/__tests__/_verteilung-aus-faelle.js`
- `src/modules/tagesbericht/__tests__/fixtures/zwilling-verteilung-1204-aus.json` (4 md5 pris sur la base AVANT tout changement de NetzCockpit)
- `src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json` (liste fermée + 53 modèles / 251 étapes, dérivés du JSON du bus)
Pas commencés : montage dans `NetzCockpit.jsx` (1 import + 1 ligne, après la ligne EntlastungKarte), banc AUS md5, banc de la carte (compte d'appels), banc Chromium, fiches `docs/schalter/netz-verteilung-1204.md` et `zwilling-verteilung-1204.md`, lignes ETAT-CIBLE.json/.md, bloc `manifest-abweichungen.json`, ajout aux listes de migrations des bancs (ex. liste NACH de `vertretung-pglite.test.js`), eslint, build 140, commit, push, rapport.

**2. Bancs lancés**
- Test temporaire de prise d'empreinte (supprimé ensuite), TZ=UTC : 1 passé ; il a produit le fixture AUS.
- `TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/modules/tagesbericht/__tests__/netz-verteilung-1204-pglite.test.js --maxWorkers=1` : ROUGE, 11 tests sautés. Erreur dans `beforeAll` : `duplicate key value violates unique constraint "netz_schutz_klassen_pkey"`. Sortie : `/tmp/claude-0/-home-user-josan-app/65137546-a10f-5c0e-b095-7bc4678846bb/tasks/bwjyri3eu.output`.
- Aucun passage en TZ=Europe/Berlin. Aucun « rouge prouvé avant ». Build, eslint, bancs voisins : pas lancés.

**3. Reste à faire, dans l'ordre**
1. Corriger le montage du banc pglite : le monde contient déjà des lignes `netz_schutz_klassen` → `on conflict (art, element) do update` ; vérifier de même les ids d'Abläufe et de fonctions déjà présents.
2. Faire passer les 11 tests ; c'est la première exécution réelle du SQL, donc s'attendre à des erreurs dans la migration elle-même.
3. Banc AUS md5 contre le fixture, puis la ligne de montage dans NetzCockpit, puis banc de la carte et banc Chromium (390/1280, clair/sombre).
4. Fiches, ETAT-CIBLE, manifest, listes de migrations ; bancs voisins ; eslint ; build 140.
5. UTC et Berlin ; commit M10-A4 sans ligne d'attribution ; push ; rapport `/home/user/rapports/A/t16-verteilung.md`.

**4. Faits invisibles sur le disque**
- Les nombres attendus du test ⑦ (`angewendet 39`, `eingestuft 14`, `neu_einzustufen 4`, versions de classe 1/2) sont calculés de tête, non vérifiés. Le déclencheur `netz_schutz_klassen_spur` incrémente la version à chaque update : le test ⑥ fait des updates directs qui peuvent décaler ces versions.
- La constante SQL de la liste fermée et le fixture viennent d'un même générateur : `/tmp/claude-0/s/978880248723/scratchpad/gen.py` (+ `fixture.json`, `liste.sql.json`) — temporaires, à supprimer à la fin.
- `src/lib/zwilling/katalogModelle.gen.json` (48 modèles, sans titres) ne sert pas ; d'où le fixture propre.
- Choix que j'ai faits seul (à confirmer, voir 5) : le serveur refuse les 2 Vertretungen touchant `personal_lohn` et les 2 portant une exception quatre yeux ; le juge Lohn ne teste PAS l'ancien titre (sinon « auslösen » bloquerait 2 étapes validées) ; une étape déplacée perd son ancre d'Aufgabe ; « frei » n'est transportée qu'avec confirmation, sinon l'étape reste « neu ».
- « À l'octet » = état effectif (modèles, classes, Aufgaben/Zuordnungen non archivées, Abteilungen) ; les compteurs de version avancent et les lignes créées sont archivées, pas supprimées.
- Dépendances d'allumage : `netz:schutz_erweitert_1202` et `netz:steuerung_1201` (porte Einstufen), `tagesbericht:ablauf`, `tagesbericht:auftrag` (porte Abteilung), `tagesbericht:modul`.
- `docs/ANFORDERUNGEN-WORTLAUT.md` n'a aucune section sur ce sujet. La mémoire du dépôt était vide.

**5. Questions ouvertes**
- Propriétaire / M10 : les Vertretungen `personal_lohn ← verwaltung` et `verwaltung ← personal_lohn` (décision M10 n° 3) contredisent-elles « tout ce qui va au Lohn reste au Lohn » ? Je les ai fait refuser par le serveur.
- Propriétaire / M10 : les exceptions quatre yeux (sicherungsplan#2, eingangsrechnung#3 → GF) ne sont pas exprimables dans les Zuordnungen ; j'ai fait refuser `einsatzleitung ← sicherung` et `buchhaltung ← bilanz_eingang`. Faut-il un mécanisme par étape (autre lot) ?
- M10 : 3 étapes de la liste sont dans un Ablauf de classe « paie » (fahrzeug_schaden#2, material_verlust#2 et #5) ; je les laisse passer (jugement par étape, comme l'analyse). À confirmer.
- M10 : le 7e doublon (`rechnung_unterkunft` « Steuerberater — Rechnungen », « à vérifier ») est dans la liste avec un drapeau `pruefen` ; les 5 Aufgaben « pruefen » n'y sont pas.
- M3 : `netz_qe_saisie_1202()` a-t-elle été exécutée en prod ? Sinon les titres attendus ne correspondent pas et tout sort « nicht_anwendbar ».
- M3 : classes réellement enregistrées en prod pour les 18 étapes (toute ligne « paie » bloque l'étape).
