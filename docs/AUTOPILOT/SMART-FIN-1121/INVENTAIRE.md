# SMART-FIN-1121 — Inventaire « fait / reste »

Base : `m6/pile-v8f4-1121` @ `0a06c4facc` (prod = `adf5082f8f`, ancêtre de la base, 220 commits derrière).
Branche de travail : `m3/smart-fin-1121`. Date : 21.11.2026.

Méthode : (1) chaque branche distante « smart » comparée à la base (ancêtre ou non, puis fichier par fichier) ;
(2) chaque chantier du plan (`docs/PLAN-SMART-1112.md`, CH1–CH14, JA1–JA9) vérifié par son banc et sa clé ;
(3) l'app jouée en local (`vite`, `?demo=dispo`, profil Administrator), l'assistant interrogé au navigateur.

## 1. Branches

43 branches distantes portent « smart » dans leur nom.

**Déjà dans la base (ancêtres), 33** : `a/chef-uniques-smart35-1112`, `…-inv-1112`, `…-inv2-1112`, `…-ja4-1112`,
`a/chef-uniques-smart35b-1112`, `a/mod-smart-1111`, `a/rev-smart-1111`, `a/smart-lib-1112`, `m2/etat-cible-smart-1112`,
`m2/plan-smart-1112`, `m2/smart-ch1/ch3/ch4/ch6/ch12/ch13-1112`, `m2/smart-f1/f3/f4-1112`, `m2/smart-fragen-1112`,
`m2/smart-ja1/ja2/ja9-1112`, `m2/smart-ki-36-1112`, `m2/smart-ki-schalter-1112`, `m2/smart-konto-pt409-1112`,
`m2/smart-union-1112`, `m2/smart-union-c502-1112`, `m2/smart-ziele44-1112`, `m2/zero-smart-bilanz-lesen-1111`,
`m2/zero-smart-rolle-1111`, `smart-plan-beifahrer`, `smart-v2`.

**Non ancêtres, mais contenu déjà dans la base par une autre voie, 8** :
`smart-bilanz`, `smart-ketten`, `smart-ketten-hosts`, `smart-lage-ma`, `smart-pruefassistent`, `smart-vorschau`,
`smart-woerterbuch` (07.10 : chaque fichier existe dans la base, identique ou plus avancé ; seul `src/i18n.auto.js`
manque, fichier fabriqué qui n'existe plus) ; `a/chef-uniques-smart-1112` (patches App.jsx CH1/CH2/CH3/CH5/CH6/JA9 :
les bancs hôtes correspondants sont dans la base et verts).

**Non ancêtres, contenu ABSENT de la base, 2** :

| Branche | Commit | Ce qui manque | Suite |
|---|---|---|---|
| `m2/smart-entscheide-1112` | `16c36eeaf8` | banc `entscheid-q5-heute-zuerst.test.jsx` (décision Q5 du propriétaire) ; paragraphes « Entscheid » des fiches `smart-kein-modell` et `smart-morgen-abend` | **Lot 1** |
| `m2/smart-entscheide-1112` | `01d9421f51` | `docs/PLAN-m2-q6-recht-je-konto-1112.md` (plan, Q6=C) | **Lot 1** (doc seule) |
| `m2/smart-kein-modell-fiche-1112` | `0eb3d37e7d` | fiche d'allumage `smart.kein_modell` (condition, sonde lecture seule) | **Lot 1** (doc seule) |

## 2. Plan SMART (CH1–CH14, JA1–JA9)

| Chantier | Clé AUS | Banc dans la base | État |
|---|---|---|---|
| CH1 bande à sept voix | `smart.band_sieben` | `modules/smart/__tests__/band-sieben*.test.js` | fait |
| CH2 pastille MA | `smart.ma_pastille` | `ma-pastille.test.jsx` | fait |
| CH3 livre des ordres serveur | `smart.auftragsbuch_server` | `smart-srv/auftragsbuch-pglite` | fait |
| CH4 relais dans la Lage | `smart.staffelstab_lage` | `smart-srv/staffelstab-lage-pglite`, `relais-lage` | fait |
| CH5 Verbunden × 8 | `smart.verbunden_alle` | `verbunden-acht*.test` | fait |
| CH6 Radar vivant | `smart.radar_lage` | `radar-lage.test.jsx`, `audit-probe-ablage-pglite` | fait |
| CH7 étapes → Kompass | `smart.kette_kompass` | `lib/ketten/kette-kompass` | fait |
| CH8 échéance → chaîne | `smart.vorschau_kette` | `lib/ketten/erneuerung` | fait |
| CH9 Zwilling du plan | `smart.zwilling_woche` | `einsatzsteuerung/woche-pruefen` | fait |
| CH10 Erfahrung reliée | `smart.erfahrung_verbunden` | `erfahrung-verbunden` | fait |
| CH11 matin / soir | `smart.morgen_abend` | `lage-morgen-15.test.jsx` | fait ; banc de la décision Q5 manquant → Lot 1 |
| CH12 ordres permanents, bilan | `smart.dauerauftrag_server`, `smart.bilanz_lesen_recht` | `smart-srv/dauerauftrag*-pglite` | fait |
| CH13 frontière des données | `smart.kein_modell` (+ `smart.ki_knopf`) | `kein-modell*.test.js`, `smart-ki-setzen-pglite` | fait ; fiche d'allumage manquante → Lot 1 |
| CH14 mesure | — | `smart-mass/abdeckung` | fait |
| JA1 banc 16 profils | — | `josan-mass/josan-16` | fait (mesure) |
| JA2 Deutsch zuerst | `josan.deutsch_zuerst` | `modules/assistent/handbuch-deutsch-zuerst` | fait (16/16 sous EIN) |
| JA3 Woher | `josan.woher` | `modules/assistent/woher-jede-zahl` | fait au niveau module ; la mesure JA1 (niveau lib) dit encore 0/16 |
| JA4 porte ArbZG | `josan.arbzg_tor` | `arbzg*` | fait |
| JA5 agir avec oui | `josan.handeln` | `modules/assistent/handeln-mit-ja` | fait au niveau module ; mesure JA1 : 3/16 |
| JA6 responsable | `josan.zustaendig` | `nachfassen-zustaendig` | fait |
| JA7 prévenir | `josan.vorwarnen` | `josan-vorwarnen` | fait (11/16) |
| JA8 apprendre | `josan.lernen` | `smart-srv/josan-rueckmeldung-pglite` | fait au niveau module ; mesure JA1 : 0/16 |
| JA9 MA complet | `josan.ma_heute` | `ma-heute-josan.test.jsx` | fait |

Bancs sur la base : `npx vitest run src/modules/smart src/modules/assistent src/__tests__/smart-mass src/lib/smart src/lib/assistent`
→ 115 fichiers, 1460 tests, tous verts.

## 3. Ce que l'écran dit (local, démo, profil Administrator, toutes clés AUS)

Signalement du propriétaire (21.11) : « l'assistant Josan ne marche pas, les Aufträge ne fonctionnent pas ».
L'assistant répond aux questions (« Wer ist morgen frei? », « Wer arbeitet heute … ? » : réponses justes, sourcées).
Les **ordres**, eux, cassent — reproduit :

| N° | Phrase tapée | Ce que l'écran fait | Attendu | Suite |
|---|---|---|---|---|
| P1 | « Plane Arvid Brachfeld am Montag in Germersheim ein » puis « Ja, ausführen » | « Nicht vollständig ausgeführt … Auf welche Baustelle? Es fehlt der Name des Kastens. » | la Baustelle nommée dans la phrase est reconnue, ou la question est posée AVANT le oui | **Lot 3** |
| P2 | « Zeig mir die offenen Anträge » puis « Ja » | ouvre le Wochenplan | ouvre l'écran des Anträge | **Lot 4** |
| P3 | « Jeden Freitag um 15 Uhr: bereite die LN der Woche vor » | « ZEIT : [object Object] » | une date lisible | **Lot 2** |
| P4 | « Erinnere mich morgen an die Tankkarte » puis « Ja » (compte sans fiche Mitarbeiter) | « Nicht vollständig ausgeführt … Ohne Personalkennung lässt sich niemand benachrichtigen. » | le manque est dit AVANT le oui, pas après | **Lot 5** |
| P5 | « Lade … ein », « Lege den Nachtrag an », « Erfasse eine Abweichung … », « Weise … die Aufgabe zu » | pas lus comme des ordres (manuel cité ou « Diese Frage kenne ich nicht ») | ordres préparés (JA1 : handeln 3/16) | reste, voir §4 |

## 4. Reste, du plus petit au plus gros

1. **Lot 1** — reprendre le banc Q5 et les trois docs absents (aucun changement d'app).
2. **Lot 2** — P3 : « ZEIT : [object Object] ».
3. **Lot 3** — P1 : l'ordre « Plane … ein » échoue après le oui.
4. **Lot 4** — P2 : « Zeig mir die offenen Anträge » ouvre le mauvais écran.
5. **Lot 5** — P4 : « Erinnere mich … » échoue après le oui.
6. **Reste ouvert (gros, non pris ici)** — P5 : nouveaux ordres au catalogue (einladen, Nachtrag anlegen, Abweichung erfassen,
   Aufgabe zuweisen, Fahrzeug zuweisen…) : chaque ordre demande une porte d'écriture chez l'hôte (`App.jsx`) et une décision
   de droits. Et relever la mesure JA1 (woher, handeln, lernen) jusqu'aux portes du module.

Chaque lot qui change l'écran est derrière une clé AUS avec sa fiche ; l'état final est dans `RENDU.md`.

## 5. État au 22.11.2026

Lots 1 à 6 faits (P1, P2, P3, la bulle illisible, le jour de la semaine). Puis, du reste ci-dessus : « Schick eine Nachricht » (lot 7),
le nom partiel de Baustelle (lot 8), quatre ordres de bureau qui ouvrent leur écran (lot 9, une part de P5). P4 est couvert par `josan.handeln`.
Reste ouvert : les écritures par l'assistant et la mesure JA1 — voir `RENDU.md` §5.
