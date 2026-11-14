# État cible des interrupteurs serveur — ETAT-CIBLE.json + sonde de dérive (T12)

M2.t-serveur, 12.11.2026. **Aucune bascule ici.** Aucun comportement d'écran ne change, donc pas d'interrupteur propre.

## Ce qu'il y a
- `docs/schalter/ETAT-CIBLE.json` : une entrée par garde serveur (88 sur la 33a ; 106 au train 34 : +18 gardes `read_from` à leur état AUS, avec `valeur_ein`, la valeur exacte qui les allume ; 107 avec p046 : +1 garde `read_from` `verwaltung:pruefung_nach_aenderung`, lue par 20261112431140) avec `quelle`, `cle`, la valeur VOULUE en `prod` et sur le `staging`, la `fiche` qui la cite (première fiche trouvée, `null` si aucune) et la `migration` qui la lit en premier.
  Sources couvertes : portes `app_state_c15_schalter` (11), `read_from[...]` lus par une migration (58 sur la 33a, 76 au train 34, 77 avec p046), `schreib_zeile.<d>` (6), `lies_zeile.<d>` (1), `kv_spiegel.<d>` (5), colonnes de `app_state_ma_schalter` / `app_state_matrix_schalter`.
  Valeur absente de `read_from` ou `kv_spiegel` = `null` = AUS.
- `docs/schalter/sonde-etat-cible.sql` : UN select, en LECTURE SEULE. Il rend `ist` (jsonb).
- `docs/schalter/sonde-etat-cible.mjs` : compare `ist` au fichier. Aucun réseau, aucun secret. Code 0 = aucun écart, 1 = écart(s).
- `src/data/schalterEtatCible.js` : la comparaison, en fonctions pures.
- Banc : `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js`.

## Valeurs de départ
Ce sont celles du dépôt (migrations + seed, monde neuf), avec `confirme_par_A: false`. Aucune trace de l'état réel de la prod n'existe dans le dépôt : le manifeste de prod ne contient que le schéma.
**Premier passage d'A en prod** : chaque écart est soit une bascule déjà faite (la ligne passe à la valeur lue, avec sa preuve), soit une dérive (à corriger par A). A met ensuite `confirme_par_A: true`.

## Contrôle d'A après chaque train (staging, puis prod)
1. Lancer `docs/schalter/sonde-etat-cible.sql` (lecture seule) et enregistrer la valeur `ist` dans un fichier, par exemple `ist.json`.
2. `node docs/schalter/sonde-etat-cible.mjs staging ist.json` (puis `prod`). Il faut lire `0 écart`.
3. Une bascule voulue = la ligne d'ETAT-CIBLE.json changée dans le même train. Sinon la sonde la signale.

## Alarme de dérive du dépôt
Le banc échoue si une migration lit une garde absente du fichier, ou si le fichier garde une entrée qu'aucune migration ne lit. Une nouvelle garde oblige donc à écrire sa ligne. Une porte c15 présente en base mais absente du fichier est signalée par la sonde.

## Gardes ajoutées après le train 34
- `read_from` `komm:antraege_ansicht` (AUS, `valeur_ein` = `eigene`), lue par 20261112431180 (Anträge eigene), fiche `docs/schalter/komm-antraege-ansicht.md`.

## Train 42 (14.11.2026) — la forme en deux temps était invisible
L'alarme ne lisait que la forme en UN temps (`c.value ->> 'cle' ... where c.key = 'read_from'`). Une migration qui écrit
`select value into v_rf from public.app_config where key = 'read_from';` puis `v_rf ->> 'cle'` lit bel et bien la garde,
et le banc ne la voyait pas. `inventar()` reconnaît maintenant les deux formes. Quatre gardes lues depuis le 12.11 sont
donc entrées dans le fichier :
- `read_from` `zeit:ist_person_zuordnen` (AUS, `valeur_ein` = `an`), lue par 20261113433120 (D6, Stunden ohne Person), fiche `docs/schalter/zeit-ist-person-zuordnen.md`.
- `read_from` `chat:nach_abschluss` (AUS, `valeur_ein` = `ein`), lue par 20261112418440 (T11), fiche `docs/schalter/chat-nach-abschluss.md`.
- `read_from` `chat:nach_abschluss_tage` (absent = 30 jours ; un nombre, pas un oui/non, donc pas de `valeur_ein`), même migration, même fiche.
- `read_from` `smart.ki_knopf` (AUS, `valeur_ein` = `ein`), lue par 20261113432960 (SMART), fiche `docs/schalter/smart-ki-knopf.md`.

Trois entrées de clés CLIENT sont sorties du fichier, aucune migration ne les lisant (règle M4 du 14.11 16:28Z : une clé
client a sa fiche `docs/schalter`, pas de ligne ici) : `lohn:einstellungen`, `lohn:urlaub_kuerzung_ausblenden`,
`lohn:urlaub_kuerzung_entscheidung`. Leurs trois fiches restent en place.

**Ce qui n'entre PAS :** un domaine seulement INSCRIT dans `kv_spiegel_quellen`, `kv_lese_quellen` ou
`kv_zeilen_domaenen` n'est pas une garde « lue par une migration » au sens de ce banc — sinon il faudrait une ligne pour
les ~120 domaines inscrits. Seul l'appel littéral `kv_spiegel_an('<d>')` / `schreib_zeile_an('<d>')` / `lies_zeile_an('<d>')`
compte. C'est pourquoi `kv_spiegel.azkeinstellungen` n'a pas de ligne, et `schreib_zeile.azkeinstellungen` n'existe pas :
20261113433305 est la variante « miroir seul » et n'inscrit rien dans `kv_zeilen_domaenen`.

## Train 42 (suite) — la règle d'écriture MA « forme schalter » était invisible elle aussi
20261111429300 (C1) a ajouté à `app_state_ma_pruefen` une forme de règle qui lit
`read_from[regel ->> 'schalter'] = 'ein'`. Le NOM de la garde n'est jamais écrit en toutes lettres dans la migration
qui la lit : il est POSÉ dans la règle par une autre migration. `inventar()` lit maintenant les deux écritures de cette
pose (`'form', 'schalter', 'schalter', '<cle>'` et son équivalent JSON). Six gardes de plus :
- `kraftstoff:ma_nachtraeglich` (T04, 20261113432230), fiche `kraftstoff-ma-nachtraeglich.md` ;
- `ln:ordre_entscheid_ln` (W6, 20261112432110), fiche `ln-ordre-entscheid-ln.md` ;
- `dokumente:umlauf_natur` (W6, 20261112432100), fiche `ln-ordre-umlauf-natur.md` ;
- `material.ma_bewegungen_eng` (C1, 20261111429300), fiche `material-ma-bewegungen-eng.md` ;
- `material.ma_nicht_erhalten` (C1, 20261111429310), fiche `material-ma-nicht-erhalten.md` ;
- `material.ma_verlust_melden` (C1, 20261112418530), fiche `material-ma-verlust-melden.md`.
Toutes `valeur_ein` = `ein`, toutes AUS aujourd'hui.

`smart.kein_modell` entre aussi : 20261113432960 la pose et la retire dans `read_from`, et la relit pour son journal
(forme en deux temps avec `->`). `ein` = PAS de modèle. Fiche `smart-kein-modell.md` (tenue par une autre fenêtre).

Deux fiches manquaient pour des gardes déjà inscrites, elles sont écrites :
`schicht-nach-versand-streng.md` (20261111430000) et `ln-unterschrift-server.md` (20261105040200 et 20261105050100 —
**clé INVERSÉE : absente = « an » = le rappel marche ; seule « aus » l'arrête**).

`chat:teamchat_id_drossel` N'ENTRE PAS : aucune migration ne la lit (vérifié sur tout `supabase/migrations`). Clé
client, sa fiche `chat-teamchat-id-drossel.md` suffit, règle M4 du 14.11 16:28Z pt 3.
