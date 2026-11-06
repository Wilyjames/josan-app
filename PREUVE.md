# PREUVE — relecture adverse K3, tour 2 (06.11.2026)

Base : 78c7a3e0d (prod). Toutes les têtes contiennent 78c7a3e0d (`merge-base --is-ancestor` OK).
Worktree jetable unique, node_modules en lien symbolique. Rien écrit sur les branches du lot.

## Verdicts

| Branche | Tête | Verdict |
|---|---|---|
| k3/k1676-libelle | 7fd8fb18a | ACCEPTÉ |
| k3/fn-kette | 65fd8a4cc | ACCEPTÉ |
| k3/fn-datencenter | bc940d41e | ACCEPTÉ |
| k3/fn-assistent | b87b4f273 | REJETÉ |
| k3/fn-rappels | 23d5d754f (patch-id 04761ea94cbd… vérifié) | ACCEPTÉ |
| k3/fn-retours | e269fd2d9 (patch-id f7dae349115… vérifié) | REJETÉ |

## Bancs (TZ=Europe/Berlin npx vitest run …)

| Branche | Portée | Code | Résultat |
|---|---|---|---|
| libelle | k1676-aktionen + finition-verlauf-codes + n454 | 0 | 3 fichiers, 25 tests verts |
| libelle | audit-schirm-rendu | 0 | 251 verts |
| kette | src/modules/ketten src/lib/ketten audit-schirm-rendu | 0 | 11 fichiers, 441 verts |
| datencenter | modules/datencenter modules/statistik lib/dokument audit | 0 | 184 fichiers, 2004 verts |
| assistent | lib/assistent modules/assistent lib/planung audit | 0 | 41 fichiers, 880 verts |
| rappels | modules/todo audit | 0 | 13 fichiers, 419 verts |
| retours | modules/abwesenheit modules/lohn audit | 0 | 269 fichiers, 3061 verts |
| 5 têtes fusionnées localement (libelle+kette+datencenter+assistent+rappels) | audit + ketten + datencenter + statistik + todo + lib/assistent + verlauf | 0 | 193 fichiers, 2485 verts |

## Rouges sur 78c7a3e0d

- k1676 ② : `sans libellé : kaskade_wiederaufnahme_verweigert` → 1 failed / 8 passed, code 1.
- fn-kette : test neuf + sources de base (repository, Host, Vorbereiten) → 8 failed / 18, code 1.
- fn-datencenter : 3 bancs neufs sur la base → 3 fichiers en échec (modules absents), code 1.
- fn-assistent : 2 bancs neufs sur la base → 35 failed / 36, code 1.
- fn-rappels : banc de concurrence sur la base → `expected 2 times, but got 4 times`, code 1.
- fn-retours : bancs neufs sur la base → 2 fichiers en échec (modules absents) ; sondes R1/R2 → 2 failed.

## Mutants (le mien)

| Branche | Mutant | Issue |
|---|---|---|
| libelle | ligne du libellé retirée (= base) | TUÉ (k1676 ②) |
| kette | porte `abbrechen` sans `darfSchreiben(kette)` (repository.js:1031-1032) | TUÉ (3) |
| kette | écran `darfKetteSteuern` = `!!d` (steuerung.js) | TUÉ (5) |
| datencenter | BefundRueckwege sans droit `kosten` | TUÉ (1) |
| datencenter | `disabled={!!monatZu}` → false | TUÉ (1) |
| datencenter | boutons Auffälligkeiten sans `darfSchreiben` | TUÉ (2) |
| datencenter | « nur auf diesem Gerät » retiré | TUÉ (2) |
| assistent | `ctxFuer:null` remis l. 5973 | TUÉ (1) |
| assistent | garde `darfAnsicht(plan)` de la simulation neutralisée (fachfragen.js:248) | **SURVIT** (489/489 lib/assistent, 163/163 bancs simulation) |
| rappels | verrou retiré | TUÉ (`got 4 times`) |
| rappels | droit écran `koordination` retiré | TUÉ (1) |
| retours | garde mois clos neutralisée (repository.js:222) | TUÉ (2) |
| retours | interrupteur écran retiré | TUÉ (2) |

## Sondes ajoutées par le relecteur (non posées dans le dépôt)

fn-retours, `abwesenheitTor.zurueckziehen` :
- R1 mois clos au MILIEU (2026-02 dans 2026-01-10 → 2026-03-05) : refusé, rien écrit — VERT.
- R2 intervalle > 24 mois (2024-01-01 → 2026-12-31), 2026-06 clos : **la porte écrit** — ROUGE (`expected true to be false`).
- R3 ligne d'un autre MA : `fremd`, rien écrit — VERT.
- R4 interrupteur éteint, porte appelée sans `schalter:` : `aus`, rien écrit — VERT.

fn-assistent, ctxFuer réel extrait de App.jsx:5973 sur le monde S8 :
```
CTX-REDUIT gemessen=true vorschlaege=["Malik Beispiel","Stefan Beispiel","Stefan Beispiel"]
MEME-CTX-AVEC-59h-POUR-malik beispiel gemessen=true vorschlaege=["Stefan Beispiel","Stefan Beispiel","Stefan Beispiel"]
ctx.wochenMinuten={} arbzg={} vorwoche=undefined verfuegbar('Adel Muster')=""
```

## Invariants

- App.jsx = 22520 lignes sur chaque tête et sur la fusion des 5 ; numstat assistent 2/2 (l. 5973, 6167 seules) ; retours 1/1 (l. 21550 seule) ; autres 0.
- roles.js = 1901, styles.js = 21440 partout.
- storage.js non touché par fn-kette (aucun Wächter affaibli).
- Aucun artefact fabriqué posé.

## ESLint (fichiers touchés)

- libelle, kette, datencenter, rappels : 0 problème.
- retours : 0 erreur, 1 avertissement préexistant (AbwesenheitWaechter.jsx:76, aussi sur la base).
- **assistent : App.jsx 2 erreurs** `no-unused-vars 'dd'` 5973:37 et 6167:39 (base : 0) ; autres fichiers : 0.

## Fusionnabilité (git merge-tree --write-tree), 15 paires

- 14 paires : 0 conflit.
- retours × rappels : 1 conflit (`wc -l` = 1), `src/__tests__/audit-schirm-rendu.test.js`, lignes voisines de la liste des écrans muets (692/693). Classe : textuel, banc, union des deux entrées.

## Constats

### Bloquant
- B1 fn-assistent — src/legacy/App.jsx:5973:37 et 6167:39 : `(dd)=>` inutilisé, 2 erreurs ESLint (base 0). Le lint du train échoue.

### Majeur
- M1 fn-assistent — App.jsx:5973/6167 + lib/planung/wochenVorschlag.js:311 : le contexte réduit pose `wochenMinuten:{}`, `arbzg:{}`, pas de `vorwoche`, `verfuegbar:()=>""`. « Was wäre wenn Adel Muster ausfällt? » répond `gemessen=true` et propose Malik Beispiel même s'il a déjà 59 h dans la semaine ; avec les heures connues il est écarté. Heures non lues lues comme 0, sans mention « nicht gemessen ». Le PlanungsPanel (assistCtx, App.jsx:7872) donne une autre réponse à la même question.
- M2 fn-assistent — lib/assistent/fachfragen.js:248 : seule garde de droit de la simulation (le chemin `fachFrageStellen` passe avant `def.darf`, faktenraum.js:1232 vs 1258) ; mutant survivant, aucun banc ne la tient.
- M3 fn-retours — modules/abwesenheit/repository.js:238-249 (`monateVon`, `while (raus.length < 24)`) : au-delà de 24 mois la liste est tronquée sans refus. Un Antrag 2024-01 → 2026-12 avec 2026-06 clos est retiré (sonde R2 rouge). Il faut refuser l'intervalle hors borne.

### Mineur
- fn-kette — lib/ketten/kette.js:96 : le refus `falsche_rolle` de `abbrechen` dit « … diesen Schritt nicht freigeben ». Banc ⑦ intitulé « sans le domaine plan » alors qu'il juge `kette`. `handelnde` (repository.js:155-160) remplace un drole null par celui de la session : refus du null seulement hors session. La « boîte gardée ouverte » n'est prouvée que par regex de source.
- fn-datencenter — zurueckstellung.js:13 : clé localStorage commune à tous les comptes d'un appareil partagé. BefundRueckwege.jsx:14-15 : la raison du gris est en `title` seulement, invisible au toucher. Wirtschaft.jsx:617 : mois inconnu traité comme ouvert pendant le chargement ; la porte refuse alors et `ruf` affiche le refus.
- fn-rappels — todo/repository.js:229-245 : porte et Vorschau posées par affectation hors littéral, invisibles aux relevés statiques. Limite des deux onglets : `meldungUnveraendert` existe (notifications/repository.js:361, utilisé dans la KV `sende` à l. 887 sous `kvSendeKette`, par processus). Avec l'id stable `aufgabe:<id>:erinnerung` (aufgabe.js:347), le magasin ne garde qu'une cloche. Le résiduel en simultané : 2 lignes `aufgabe_erinnert` au Verlauf et un push possible en double. Limite acceptable.
- fn-retours — fehler71:275 : l'assertion littérale est gardée, mais son sens (« aucun appelant ») est contourné par l'alias `AbwesenheitWaechter.Zurueckziehen` (AbwesenheitWaechter.jsx:84). MaAntragZurueckziehen.jsx:27 : `sSet` de la liste entière, donc perte d'une décision Dispo simultanée possible. SammelRuecknahmeKnopf.jsx:69 : `z.grund` d'exception brut, sans tt(). Préexistant, désormais atteint par un bouton : le Verlauf `antrag_zurueckgezogen` porte `typ: krank` et le nom (repository.js:230).
- Lohn : `monatZu` est seulement exporté, corps inchangé ; les bancs lohn sont verts.
