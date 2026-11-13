# RAPPORT — a/l-f19-1111 (fenêtre A.l-f19, chef A.chef-lib)

Poste : F19, F23, F27, F34 (AGENTS-1111 §1). Base : candidate du train 30 @2a8b95bc09.
Fichiers du poste : `src/lib/dates.js`, `src/lib/assistent/auftragLauf.js`, `src/data/repositories/planung.js` + leurs bancs.

## Fait (lot 1)

| Faute | État sur la candidate | Correction | Banc (rouge avant → vert après) |
|---|---|---|---|
| F34 `lib/dates.js:471` berlinDatum | ENCORE LÀ : « 05.10.2026 » → « 10.05.2026 », « 13.10.2026 » → « — » | rejouée de a/rev-lib-1111 (3e41e2b487, cherry-pick) : JJ.MM.AAAA se lit jour.mois ; date impossible → « — » ; ISO inchangé | `src/__tests__/rev-lib-1111/berlin-datum-de.test.js` : 1 → 0 |
| F23 `data/repositories/planung.js:193-196` | ENCORE LÀ : lecture KV tombée → `null` comme « absente » | `kv.readWeek` note la lecture tombée (lib/leseFehler.js, à l'instant de la chute) ; `readWeek` LÈVE une erreur marquée `planLesungGefallen` (texte allemand, lue comme coupure par `istNetzAusfall`). En `tables` : les tables répondent seules si elles ont la semaine (sans rapprochement, `_kvOffen` intact) ; ni tables ni KV → erreur, jamais « absente ». Lignes du haut du fichier inchangées en nombre (fichier cité par numéro) ; la ligne `const [w, ausKv] = await Promise.all(…)` reste mot pour mot (registre des sources + banc w2). | `src/data/__tests__/f23-readweek-absente-ou-panne.test.js` : 1 (② ④ rouges) → 0 |
| F19 `lib/assistent/auftragLauf.js:123-128` | ENCORE LÀ | une ligne d'ordre (`geste.art === "auftrag"`) restée `offen`, née avant la session, vieille de ≥ 5 min et sans lancement vivant ici, est soldée « gescheitert », motif « Die App wurde während der Ausführung geschlossen. » — au début de chaque lancement, et par `verwaisteLaeufeSchliessen(speicher)` que l'écran peut appeler. Une étape illisible échoue en le disant (ne lève plus en laissant la ligne `offen`). | `src/lib/assistent/__tests__/f19-auftrag-offen-fuer-immer.test.js` : 1 (6 rouges) → 0 |
| F27 `lib/storage.js:487` | — | PAS FAITE ICI : donnée à A.l-storage par le chef (seul auteur de storage.js). | — |

### Décisions (PROTOCOLE §5)
- F34, appelants de `berlinDatum` qui comptaient sur la lecture fausse : 133 appels dans 43 fichiers, TOUS de l'affichage (texte de date) ; aucun ne compare, ne trie ni ne calcule sur le résultat (lohn/repository.js:398/442 = libellé « gültig ab »). Aucun calcul de paie → pas d'interrupteur AUS.
- F23 : lever plutôt que rendre un troisième état — par analogie avec le mode `tables`, où `readWeek` lève déjà quand le serveur ne répond pas et qu'il n'y a pas de copie (K1-OFFLINE G35 ④). Les appelants qui avaient `.catch(() => null)` gardent leur comportement ; App.jsx:1700 rend déjà `undefined` (« sauter ») sur une erreur.
- F23, `planRechtFehler` (planung.js:710) laissé tel quel : sur une lecture tombée il juge contre `null`, donc REFUSE (fermé) — sûr, le motif affiché reste « Keine Berechtigung ».
- F19 : délai de 5 min + « née avant la session » pour ne pas solder l'ordre qu'un AUTRE onglet exécute en ce moment. Pas de nouvel état : `gescheitert` avec motif (auftraege.js n'est pas à moi).

## Défauts trouvés hors de mes fichiers (rendus au chef)
- `src/data/quellenRegister.js` : le domaine `material:miete_zeilen` (migration 20261111101000_lot_a_miete_zeilen.sql) manque à `READ_FROM_DOMAENEN` → `src/data/__tests__/s01-quellen-register.test.js` ① ROUGE SUR LA CANDIDATE 2a8b95bc09 (sans mes changements aussi).
- F19, part écran : `src/modules/assistent/components/AuftraegeListe.jsx:77` offre encore « Ja, ausführen » sur une ligne d'ordre `offen` tant qu'aucun lancement n'a soldé ; à câbler : appeler `verwaisteLaeufeSchliessen(sp)` à l'ouverture de l'onglet, et ne pas offrir le oui quand `a.geste?.art === "auftrag"`.
- F23, limite : une session morte (401) ne passe pas par `leseFehlerMelden` (storage.js) → `kv.readWeek` rend encore `null` dans ce cas ; dépend de F27 (A.l-storage).

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/__tests__/rev-lib-1111/berlin-datum-de.test.js` → 0 (avant correctif : 1)
- `npx vitest run src/data/__tests__/f23-readweek-absente-ou-panne.test.js` → 0 (avant : 1)
- `npx vitest run src/lib/assistent/__tests__/f19-auftrag-offen-fuer-immer.test.js` → 0 (avant : 1)
- `npx vitest run src/lib/assistent src/modules/assistent` → 0 (42 fichiers, 672 tests)
- lecteurs de data/repositories/planung (`git grep -l "repositories/planung" -- 'src/**/*.test.js' 'src/**/*.test.jsx'`, 139 fichiers avec le banc neuf) → 0 (1599 tests)
- liste entière `git grep -l "lib/dates" -- src/__tests__ src/lib/__tests__` (91 fichiers, 1735 tests) → 0
- `npx vitest run src/data/__tests__` → 1 : SEUL rouge = s01-quellen-register ① (rouge sur la candidate, voir ci-dessus) ; 191 autres verts
- `npx eslint` sur les fichiers touchés → 0
- `npm run build` → 0 (133 fichiers) ; invariants 22520 / 21440 / 1901 intacts

## Fait (lot 2, après le RENDU du lot 1 @4fcd7b2b18)
- 84a8088c1 `lib/dates.js` : `berlinDatum` et `berlinZeit` lisent aussi « JJ.MM.AAAA HH:MM », « J.M.AA » jour.mois ; date impossible → « — » ; un jour écrit seul (`AAAA-MM-JJ`) n'a plus d'heure inventée dans `berlinZeit` (avant « 02:00 »). Banc `src/__tests__/rev-lib-1111/berlin-datum-de.test.js` : 1 → 0 (4 tests). Liste entière des bancs de lib/dates (91 fichiers) rejouée sur cette tête → 0.
- dcdf46551 P072-2 (routée par M2.v15, bus …twqa, ack fait) `planung.js:723` : le refus nomme « Qualitätsmanagement » ; rejouée de a/rev-lib-1111 @4a06a6cdc1. Banc `src/__tests__/rev-lib-1111/qm-refus-libelle-roh.test.js` : 1 → 0 ; preuve de M2 (p072-qm-refus-libelle-roh.rouge) → 0. NON REJOUÉ sur cette tête : la liste des lecteurs de planung (à faire avant le RENDU 2).
- Branche À PART a/l-f19-quellen-1111 @b3880f67b1316038fba16a8158d4aa64d5e1704a (un commit sur 2a8b95bc09, `src/data/quellenRegister.js` seul, donné par le chef) : `material:miete_zeilen` au registre ; s01-quellen-register 7/7 → 0 ; src/data + lecteurs du registre (53 fichiers, 450 tests) → 0. Annoncé à A et au chef.

## Sonde de dates.js (fuseaux Europe/Berlin, UTC, Los Angeles, Auckland) — ce qui TIENT
isoWeek/isoJahr aux bords d'année (KW 53 de 2026, 29.12.2025 = KW 1/2026), berlinTag/berlinTeile autour de minuit et des deux nuits de bascule, berlinInstant (heure inexistante / double), berlinTageDiff, aller-retour weekTagFor ↔ montagVonWeekTag sur tous les lundis 2024–2028 : aucun écart.

## Défauts trouvés, NON corrigés (décision à prendre : ils touchent des seaux ou des minutes de paie)
- D1 `revDate` (dates.js:224) lit toujours « JJ.MM.AAAA » en MM.JJ : `berlinTag("05.10.2026")` = 2026-05-10, `monthKey("05.10.2026")` = « 2026-05 », `isoWeek` = 19, `tageBis` faux ; jour > 12 → null. Proposition : lecture allemande dans `revDate` (jour seul = minuit UTC comme l'ISO ; avec heure = heure de Berlin), derrière un interrupteur AUS (monthKey range des heures et des euros).
- D2 `zuDatum` (monthKey, tagStart, tagEnde) accepte une date impossible : `monthKey("2026-02-30")` = « 2026-03 », `monthKey("2026-13-01")` = « 2027-01 ».
- D3 `minutenSeitBasis` pose minuit sur l'horloge de l'APPAREIL : hors fuseau de Berlin, la nuit de bascule compte 60 min de plus ou de moins (8880 à Berlin, 8820 en UTC pour 2026-10-19 + 6 j + 180 min). Identique à Berlin.

## En cours (WIP, non fini)
- Suite de F23 sur l'index : `kv.listWeeks` (planung.js:198) rend null pour « aucun index » ET « lecture tombée » ; `writeIndex([neu])` peut alors écraser le répertoire. Banc écrit et ROUGE (2 sur 3), rangé hors glob : `src/data/__tests__/f23b-index-panne-nicht-ueberschreiben.wip.txt` (le renommer en `.test.js`). Correction prévue, sans décaler les lignes : `kv.listWeeks` note la panne (`kvPanneMerken("plan:index", …)`, helper `kvLesungGefallen` à généraliser : sujet « Das Wochenverzeichnis ») ; `kv.writeIndex` relit l'index si une panne est notée — toujours illisible → lève « Das Wochenverzeichnis konnte nicht gelesen werden — es wird nicht überschrieben. » ; relu → écrit l'index du serveur + les tags neufs à la fin.
- Pas commencé : P083-F1 (auftragLauf.js:171, à coordonner avec A.l-p083) ; revue serveur/lenteur de planung.js.

## Fait (lot 2, reprise — session de relève, 11.11 après-midi)
Base : `git merge origin/coord/train-ecrans-5` (1649 commits, merge propre @f9f6e59f00).

| Faute | Correction (planung.js, lignes du haut non décalées ; code neuf en bas du fichier) | Banc (rouge avant → vert après) |
|---|---|---|
| D-1 (A.l-revue-d) `vormerkenWeek` | une écriture fusionnée en vol est suivie (`_d1ImFlug`) ; le dernier souffle qui redonne la MÊME semaine alors que `sSet` a déjà déposé (entrée de file née depuis le départ) ne dépose plus par-dessus (rend `true`) ; avant ce dépôt, ou saisie plus neuve : dépôt comme avant | `src/__tests__/l-f19-1111/d1-vormerken-nicht-ueber-den-vorab-depot.test.js` : 1 (①) → 0 |
| suite F23 (index) `kv.listWeeks`/`kv.writeIndex` | `listWeeks` lit par `sGetStand` : index illisible (netz/sitzung) noté `kvPanneFuer("plan:index")` ; `writeIndex` relit : toujours illisible → refus « Das Wochenverzeichnis konnte nicht gelesen werden — es wird nicht überschrieben » ; relu → index du serveur gardé + tags neufs à la fin | `src/data/__tests__/f23b-index-panne-nicht-ueberschreiben.test.js` : 1 (② ③) → 0 (banc isolé par cas : `vi.resetModules`) |
| S-INDEX-08 `wochenLesen` | option `{ werfen: true }` : la première erreur remonte (voie seule et voie groupée) ; sans option rien ne change. A.u-app2 pose ensuite `wochenLesen(welle, { basis:false, werfen:true })` à App.jsx (filet de 120 s) | `src/__tests__/l-f19-1111/s-index-08-wochenlesen-werfen.test.js` : 1 (②) → 0 |
| PR-dispo-c-05 MAJEUR `writeWeekZusammengefuehrt` | refus `kasten_geaendert` → base rendue (corps), serveur RELU, fusion refaite ; 3 essais ; au-delà l'erreur remonte. Phrase `PLAN_TABELLEN_REFUS.kasten_geaendert` : « … Deine Eingabe wurde NICHT gespeichert — bitte erneut eintragen. » (plus de promesse de fusion) | `src/__tests__/l-f19-1111/pr-dispo-c-05-kasten-geaendert-refusionieren.test.js` : 1 (① ②) → 0 |
| PR-dispo-l-01 `praesenz*` | le battement garde la carte lue/écrite (`praesenzFrischMerken`) ; `praesenzLesen` la prend une fois si < 2 s, sinon relit. Part App.jsx : rien à faire (l'appel en série tombe à 1 lecture) | `src/__tests__/l-f19-1111/pr-dispo-l-01-praesenz-einmal-lesen.test.js` : 1 (①) → 0 |

### Décisions (PROTOCOLE §5)
- D-1 : garde dans planung.js seule (mon fichier) ; critère = même semaine que celle en vol ET entrée de file datée depuis le départ. Une saisie plus neuve se dépose toujours (elle n'est partie nulle part : la perdre serait pire). Part schreibfile.js : A.l-revue-d.
- PR-dispo-c-05 : relance seulement `kasten_geaendert` (Wortlaut l. 5569-5572 : champs différents → les deux survivent). `struktur_geaendert` laissé (non rapporté ; sa phrase promet aussi une fusion — signalé, non tranché).
- PR-dispo-l-03 : VERT au 31g (rejeu du chef) parce que les appelants lisent par vagues (S-INDEX-07) ; la ligne `liste.length > 60 → einzeln()` reste — sans appelant au-delà de 60 à ce jour.

| F23/F27 (A.l-storage) `kv.readWeek` | lit par `sGetStand` : `gefallen` (netz | sitzung) fait foi ; une session morte (401) lève `planLesungGefallen` (« Sitzung abgelaufen — bitte neu anmelden »), plus « absente » | `src/__tests__/l-f19-1111/f23-f27-readweek-sitzung-tot.test.js` : 1 (①) → 0 |

- PR-dispo-c-05, resserré après la série large : un VRAI conflit (même champ) garde son refus nommé `kasten_geaendert` (bancs `hotfix/frische-woche-pglite`, `umzug/d9-plan-week-pglite`, d'autres propriétaires, verts) ; on ne refusionne que des champs différents (vérifié par une relecture sans base avant l'essai suivant).
- P072-2 : déjà présent (dcdf465516), banc `rev-lib-1111/qm-refus-libelle-roh` → 0.

### Bancs du RENDU 2 (codes nus)
- `npx vitest run src/__tests__/l-f19-1111/` (5 fichiers) → 0
- lecteurs de planung + praesenz + `src/data/__tests__` + bancs l-f19 (262 fichiers, 3188 tests) → 1 : SEULS rouges = `ext-domaenen/e-domaenen-16-pglite`, `s1/s1-rls-fermer-pglite`, `verlauf/k1676-aktionen-sprechen-sechs-sprachen` — ROUGES À L'IDENTIQUE sur origin/coord/train-ecrans-5 (rejoués dans un worktree du train), pas de mon fait
- `npx eslint` des fichiers touchés → 0 ; `npm run build` → 0
- après fusion du train (+11) : bancs ciblés (9 fichiers, 41 tests) → 0

## Fait (lot 3, RENDU 3 — périmètre réduit par le chef)
- D1–D3 de `lib/dates.js`, TRANCHÉS (PROTOCOLE §5, Wortlaut : la maison écrit les dates à l'allemande ; le jour est celui de Berlin, n°252) et posés derrière l'interrupteur `datum_streng`, **AUS par défaut** : chacun range des heures et des euros (monthKey, isoWeek, minutes d'une Schicht) = règle de paie. AUS = la lecture d'hier, au caractère près.
  - D1 `revDate`, `zuDatum`, `isoWeek`/`isoJahr` : « JJ.MM.AAAA », « J.M.AA », « JJ.MM.AAAA HH:MM » se lisent jour.mois ; jour seul = minuit UTC dans `revDate` (comme l'ISO), minuit local dans `zuDatum` (comme l'ISO) ; avec heure = heure de Berlin.
  - D2 `zuDatum` (monthKey, tagStart, tagEnde) : « 2026-02-30 », « 2026-13-01 » → null.
  - D3 `minutenSeitBasis` : minuit de Berlin (sur un appareil en UTC, la semaine de la bascule du 25.10.2026 compte 8880 et non 8820).
  - Banc `src/__tests__/l-f19-1111/d1-d3-datum-streng.test.js` : 1 (3 rouges) → 0 ; AUS et AN.
- P083-F1, part auftragLauf.js : rien à changer — `tuerAntwortRefus` (l.77-78, f400ac1dc4) solde déjà « gescheitert » une porte qui rend false / {ok:false} ; banc `src/lib/assistent/__tests__/wortlaut-456-5-die-tuer-die-nein-sagt.test.js` → 0. Accord écrit à A.l-p083 (bus …r5hi) : sa part auftragKatalog.js, A.u-app2 la part App.jsx.

### § datum_streng — notice de l'interrupteur
- Position par défaut : **AUS**. La bascule revient à A, après preuve.
- Bascule : variable de build `VITE_DATUM_STRENG=an` (puis redéployer) ; retour : supprimer la variable. Banc : `datumStrengSetzen(true|false)` (src/lib/dates.js, vide aussi les mémoires de lecture).
- Avant de basculer : compter (lecture prod, en comptages) les dates écrites « JJ.MM.AAAA » et les dates ISO impossibles dans les champs qui passent par monthKey/isoWeek/tagStart ; zéro → bascule sans effet sur la paie. Les appareils à Berlin ne voient aucune différence pour D3.
- Aucune clôture ni instantané enregistré ne bouge ; seuls les calculs refaits après la bascule suivent.

### Bancs du RENDU 3 (codes nus)
- `npx vitest run src/__tests__/l-f19-1111/d1-d3-datum-streng.test.js` → 0 (avant : 1)
- lecteurs de lib/dates (`git grep -l "lib/dates"`, 180 fichiers, 2688 tests) → 1 : SEULS rouges `einsatzsteuerung/hotfix-0611-rpc-woche-pglite` ⑨-bis (RLS 42501) et `verwaltung/sim5-t6u-cascade-16` ⑨ (longueur d'unterkunft/repository.js) — rouges à l'identique sur origin/coord/train-ecrans-5 (worktree), pas de mon fait
- `wortlaut-456-5` + `f19-auftrag-offen-fuer-immer` → 0 ; eslint → 0 ; build → 0
- Migrations : aucune.

## POINT D'ARRÊT
FINI. RENDU 3 envoyé (D1–D3 derrière `datum_streng` AUS, P083-F1 vérifiée). Rien d'ouvert au poste. Bascule de `datum_streng` : décision de A.
