# fix:planspiel_innen_quellen_1220

**Clé** : `read_from["fix:planspiel_innen_quellen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel, das die Ansicht des geöffneten Inneren hat (Kraftstoff : `fuel`) — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Elements. Wirkt nur mit `planspiel:innen_quellen_1218` (die Tür der Quellen) und der Tür des Inneren (`planspiel:innen_kraftstoff_1218` …).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenQuellenJe.js#innenQuellenJe` ne consulte pas `JE_QUELLEN_1220` : le plan est celui d'avant, l'intérieur est celui d'avant, à l'octet (banc ①, référence calculée dans le même processus, tous les intérieurs × chefin / kraftstoff / einsatzleiter, TZ=UTC et TZ=Europe/Berlin).

**Pourquoi** : ordre n°86 / n°87 (HOTFIX PROD), capture du Chef 20.12. 06:19, Stadt › Kraftstoff : 0 objet, beaucoup de « nicht gelesen ». Cause relevée dans le code de la prod fde5da020d : `docs/plan-1217/compte3/P-INNEN-QUELLEN-CAUSE.md`.

**Ce que fait la clé** : un POINT D'ACCROCHE, `JE_QUELLEN_1220` (`src/modules/planspiel1215/host/innenQuellen1220.js`) : domaine → { nom de la source du lecteur → la lecture existante de l'écran }. À l'ouverture d'un intérieur, l'hôte l'ajoute au plan du domaine (l'entrée du même nom est remplacée). Premier domaine, Kraftstoff :
| source | lecture | ce qui change |
|---|---|---|
| leitstand | `kraftstoffRepository.leitstand()` (useLeitstand) | seulement `anfragen`, `rueckzahlungen`, `belegverluste`, `tankbelegPapierkorb` passent au lecteur (jamais `lohnabzuege`, `konten`, `bewegungen`, `chats`) ; une lecture tombée de `state:fuelreq` (`lib/leseFehler.js`, la même règle que l'écran) → « nicht gelesen » au lieu d'un Leitstand vide pris pour vrai (0 objet) |
| fahrzeuge | `kraftstoffRepository.fahrzeuge()` (useFahrzeuge) | pas une liste → « nicht gelesen » |
Lecture refusée, tombée ou illisible → source non posée → « <source>: nicht gelesen » (jamais 0). Liste vide réelle → « 0 » réel.

**Ce que la clé ne fait PAS** : aucune écriture (seuls `leitstand()` et `fahrzeuge()` sont appelés — banc ⑥), aucune minuterie, aucune paie (`src/modules/lohn**` jamais importé), aucun Projekte, aucun droit ajouté (sans la vue du lecteur, rien n'est lu — banc ⑤), aucun fichier épinglé touché, `styles.js` inchangé.

**Fichiers** : `src/modules/planspiel1215/host/innenQuellen1220.js` (nouveau) ; `src/modules/planspiel1215/host/innenQuellenJe.js` (import, paramètre `je1220`, 2 lignes avant `hatZusatz`). `fichenIndex.json` et `schalterManifest.json` : à régénérer au train (scripts C).

**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-quellen-1220.test.js` (① AUS = l'octet d'avant ; ② AN : Anfrage réelle, leitstand et fahrzeuge lus ; ③ `state:fuelreq` tombée → « nicht gelesen » ; ④ jamais la paie ; ⑤ sans vue rien n'est lu ; ⑥ le fichier : lecture seule). Existants relancés : `innen-quellen-je-1218`, `innen-antraege-lesen-1220`, `innen-finanzen-lesen-1220`, `kommunikation-lesen-1220`, `qm-lesen-1220`, `verwaltung-lesen-1220`.

**Valeurs par défaut posées** : aucune (aucune ligne écrite en base ; aucune migration).

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture. Kraftstoff : plus de Leitstand vide pris pour vrai ; la paie ne voyage plus jusqu'au lecteur.
**À allumer avec** : `planspiel:innen_quellen_1218` (à MESURER en prod : son état n'est connu que par les ordres, PLANSPIEL-PROD-1220 § 0 ; sans elle, AUCUNE source d'écran n'arrive dans aucun intérieur) et les clés des intérieurs.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_quellen_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.

## Sources ajoutées

| domaine | source | lecture de l'écran (droit) | ce qui change |
|---|---|---|---|
| qm | nichtkonformitaeten | `nichtkonformitaetenRepository.liste()` (nurLesen, écran QM ; vue `qmcockpit`/`auditmappe`/`schulungen`) | forme du lecteur : `status = nkStatus(n)`, `bewertung.schwere`, `massnahmen[].frist` (retirées exclues), `herkunft` = l'art ; liste blanche (jamais titel, text, verantwortlich, ni l'id d'une personne visée) ; remplace la liste brute de JE_DOMAENE.qm ; `state:nichtkonformitaeten` tombée → « nicht gelesen » |

**BESOIN (sans lecture d'écran existante, restent « nicht gelesen », rien d'inventé)** :
- qm.einweisungen : aucune lecture d'écran ; ne se dérive que d'un fichier de la paie → BESOIN.
- wochenplan.sperren : aucune lecture pure rend la liste complète (ArbZG, Pflicht…) ; `schulungsSperren` n'en est qu'une part dérivée (un « 0 gesperrt » faux pour le reste), son grund n'est jamais lu → BESOIN (si voulu : « gesperrt » seulement, une lecture dédiée à créer).
- signale.meldungen : `notificationsRepository.list(who)` exige l'identité de l'appareil → BESOIN.
**Bancs** : `host/__tests__/innen-quellen-b-1220.test.js` (AUS = même objet ; AN = forme ; tombée = nicht gelesen ; liste blanche ; sans vue rien n'est lu ; fichier lecture seule).
