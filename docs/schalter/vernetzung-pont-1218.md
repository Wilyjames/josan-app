# vernetzung:pont_1218

**Clé** : `read_from["vernetzung:pont_1218"]` = "an", **avec** la maîtresse `concept:vernetzung_1217` et `vernetzung:ereignis_1217` (V7) = "an". AUS par défaut. LOT 56 de la fenêtre B (18.12.2026), suite du LOT 55 (manque (a) : « aucun événement humain ne nourrit V7 »).

**Profil** : Jedes Büro-Profil, das einen Ablauf von Hand beendet, löst die Folgen aus; sichtbar über „Aufträge des Zwillings“ (Büro mit Zwilling-Regler). Kein Lohn ohne Ja, Rechte unverändert.

**Ce que fait la clé** : un Ablauf **fini à la main** lance ses suites, comme un Ablauf fini par le Zwilling (V7).

- **Registre** : `src/lib/vernetzung/pont.gen.js`, généré par `scripts/vernetzung/pont-bauen.mjs` (`--check`) depuis la dissection (`docs/ablaeufe-1216/dissection/D1…D5.json`) et le registre des fins (`ereignisse.gen.js`).
  - Il couvre **92 Abläufe** sur les 324 qui ont une suite.
  - Pour chacun, il donne **un** écrivain de son dernier pas, reconnu à un point de passage unique de l'app :
    - une `aktion` du Verlauf (35) ;
    - un RPC (28) ;
    - une méthode de dépôt (24).
  - L'écrivain doit être **exclusif** : aucun autre geste de la dissection ne l'utilise.
  - Sont exclus :
    - la paie (nom contenant « lohn », dépôts sous `src/modules/lohn`, `src/lib/lohn*`) ;
    - les écrivains trop larges (`planungRepository.writeWeekZusammengefuehrt`).
- **Client** :
  - `src/lib/vernetzung/pontHoerer.js` (toujours chargé, petit, sans dépendance) :
    - l'oreille `pontGemeldet` ;
    - `alsZwilling` : ce que le Zwilling exécute ne repasse pas par le pont, car sa fin est déjà signalée par `ablaufEndeMelden` ;
    - `pontKarteGekommen` : appelé par `leser.js` à chaque carte.
  - `src/lib/vernetzung/pont.js` (chargé seulement clé AN) : `pontInstallieren` pose l'oreille, enveloppe `supabase.rpc` et les méthodes des dépôts du registre, sur l'objet exporté.
    - Une enveloppe observe la réponse sans relancer la requête.
    - Un écrivain qui réussit hors Zwilling déclenche `ereignisMelden({ art: "ablauf_ende", ref: "hand:<objet>", ablauf, objekt })`.
  - Points de passage touchés, chacun en ajout sur une ligne existante (aucune ligne ajoutée) :
    - `lib/verlauf.js` (`logEreignis`) ;
    - `lib/vernetzung/ausfuehren.js` (`alsZwilling`) ;
    - `lib/vernetzung/leser.js` (`pontKarteGekommen`).
- La suite suit le chemin de V7 :
  - niveau réglé au pupitre ;
  - plafond du geste ;
  - « kreis » ≤ 3 ;
  - clé du domaine AUS : rien ;
  - **paie : ≤ 3, jamais d'écriture sans Ja** (clé `vernetzung:wirkung_lohn_1217` AUS : rien).

**Ce que la clé ne fait PAS** :
- les 232 autres Abläufe : leur dernier pas n'écrit que dans le KV (`state:…`), ou par un écrivain partagé avec d'autres gestes. Les reconnaître demande un appel explicite dans leur module ; ce sera un lot par domaine ;
- aucun calcul, aucune donnée de paie ;
- un échec, un refus ou une exception de l'écrivain : rien n'est signalé.

**Retour en arrière** :
- clé AUS → l'oreille est vidée à la carte suivante ; les enveloppes posées restent, muettes ;
- clé jamais AN → `pont.js` n'est jamais chargé, l'app est la même.
- Aucune migration.

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/pont.test.js` ;
- `src/__tests__/b56-pont/pont-pglite.test.js` (un Ablauf fini à la main → la suite au niveau réglé, dans le monde de la pose k).

## LOT 57 (18.12.2026) : tables par domaine, fins de retour

- **Fins de retour** : une « fin » du catalogue qui défait un pas d'avant ne lance jamais de suite. `PONT_RETOUR` est généré : 57 Abläufe, liste dans `docs/plan-1217/B57-pont-res.md`.
  - Le registre généré passe de 92 à **67** Abläufe.
- **Tables par domaine** : `src/lib/vernetzung/pontDomaenen/<domaine>.js`, relues à la main. Une ligne par Ablauf donne la méthode du dépôt exporté, la condition si la méthode sert plusieurs pas, la référence, ou le RPC. `geheim` : l'objet n'est pas porté.
- Quand la fin est une fonction exportée : appel explicite `pontEnde(ablauf, ref, objekt)` dans le module, en bout de ligne existante.
- **res** : 28 fins à la main (26 en table, 2 appels explicites dans `unterkunft/repository.js` et `unterkunft/planBedarf.js`) ; 17 fins automatiques, non suivies.
- Bancs : `src/lib/vernetzung/__tests__/pont-res.test.js`, `src/__tests__/b57-pont-res/pont-res-pglite.test.js`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — APRÈS la pose n. Un Ablauf fini à la main lance ses suites comme le Zwilling (V7), par le même chemin et avec les mêmes plafonds. Rien d'inventé (un échec ne signale rien) ; écrivains de paie exclus du registre ; hors R3.
**Condition** : migration `20261218600000_projekte_deckel.sql` posée d'abord (pose n, n° 15 ; POSE-N-LISTE : « avant tout pont_1218 ») : la Projekte-Stufe est plafonnée à 2 au serveur, sans clé. `vernetzung:wirkung_lohn_1217` reste AUS (paie : rien).
**À allumer avec** : `concept:vernetzung_1217` et `vernetzung:ereignis_1217` (les deux déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'vernetzung:pont_1218' where key = 'read_from';` (l'oreille se vide à la carte suivante ; les enveloppes restent muettes).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Les suites projekte restent un Entwurf (≤ 2) ; paie ≤ 3, jamais d'écriture sans Ja, et rien tant que `vernetzung:wirkung_lohn_1217` est AUS.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
