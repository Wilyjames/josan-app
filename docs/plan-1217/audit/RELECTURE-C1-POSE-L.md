# RELECTURE C1 · POSE L — lot F39 (C2-RELECTURE-C1-POSE-L, compte 2)

Date : 19.12.2026 (Berlin). Relu : `origin/reprise/pose-1217-l` (d454b85b13 → 975579de5c).
Branche des bancs : `reprise/c2-relecture-c1-pose-l-1219` (créée depuis `origin/reprise/pose-1217-l`).
Aucun fichier relu n'a été modifié. Aucune migration, aucune clé. Le correctif revient au compte 1.
Paie : aucun fichier de paie ouvert. `20261217202300_vernetzung_paie.sql` (corps renommé `vernetzung_stufe_basis` par 450000) n'a pas été ouvert ; le corps en vigueur relu est celui de `20261217120200_vernetzung_schutz_regler.sql`.

Périmètre relu en entier, avec chaque inverse de `supabase/rollback/` :
- 20261218170000 v2_signal_marken (avec `anschluss/marken.js` et `SignalMarken.jsx`) ;
- 200000 v2_ueberwachung ;
- 450000 bereich_stopp ;
- 460000 jumeau_katalog_vertretungrpc ;
- 470000 abwesenheit_fremd_maid (avec `abwesenheit/aenderungMaId.js`) ;
- 531000 v2_klassen_nachtrag ;
- `fix:v2_geld_sicht` (`v2/anschluss/sicht.js`, `ohneGeldTief`) ;
- `fix:leser_akteur` (`lib/vernetzung/leserRpc.js`).

## Bugs CONFIRMÉS (chacun prouvé par un banc rouge)

### B1 — La surveillance ne montre pas un groupe mesuré qui n'a encore aucun fait · gravité MOYENNE

- **Où** : `supabase/migrations/20261218200000_v2_ueberwachung.sql:152-164`, dans `zwilling_ueberwachung_stand()`.
- **Le bug** : la lecture part de `zwilling_fakten`, groupé par (quelle, herkunft), puis fait un `left join` vers `zwilling_melde_puls`.
  - Le pouls est pourtant écrit « même sans fait » (l.112-116), exprès pour pouvoir dire « Nicht überwacht seit … ».
  - Un groupe qui tourne sans rien signaler n'a aucune ligne dans les faits. Il n'apparaît donc jamais : la Geschäftsführung ne voit ni qu'il tourne, ni depuis quand il s'est arrêté.
  - Même chose pour un groupe dont tous les faits sont protégés (paie, absence).
- **Banc** : `src/__tests__/c2-relecture-pose-l/relecture-pose-l-pglite.test.js`, « PREUVE B1 ».
  - Le témoin montre que le pouls `kompass/c2_leer` est bien écrit.
  - La preuve montre que `zwilling_ueberwachung_stand().quellen` ne le contient pas (`expected undefined to be truthy`).
- **Correctif proposé** : partir de l'union des groupes des faits non protégés et des groupes du pouls (`full join`, ou `union` des clés). Les compteurs absents valent 0. Ce serait une nouvelle migration (corps de la fonction seule) avec son inverse. Aucun droit ne change.

### B2 — La date d'une marque de signal V2 est celle que le client envoie · gravité FAIBLE

- **Où** : `supabase/migrations/20261218170000_v2_signal_marken.sql:44-60`, déclencheur `v2_signal_marken_vorwaerts`.
- **Le bug** : seule `geaendert_am` est posée par la base. `gelesen_am`, `uebernommen_am`, `ausgefuehrt_am` et `ergebnis_geprueft_am` sont gardées telles que le client les envoie.
  - Côté client, `anschluss/marken.js:76` envoie `jetztIso`, l'heure de l'appareil.
  - Une horloge de téléphone fausse, ou un appel REST direct, peut donc poser « ausgeführt » en 2099 ou « gelesen » en 2000.
  - Le concept 12.3 en fait quatre états datés et distincts. La date d'un état n'est pas fiable.
- **Banc** : même fichier, « PREUVE B2 ». Une insertion avec `gelesen_am = 2000-01-01` et `ausgefuehrt_am = 2099-12-31` est acceptée et gardée (`{ g_ok: false, a_ok: false }`).
- **Correctif proposé** : dans le déclencheur, toute marque qui passe de null à non-null prend `pg_catalog.now()`, quelle que soit la valeur envoyée. Une marque déjà posée reste, comme aujourd'hui. Il suffit d'une nouvelle migration qui remplace le corps de la fonction du déclencheur, avec son inverse.

### B3 — `ohneGeldTief` laisse passer des montants écrits « 480 Euro », « EUR 480 », « € 480 » · gravité FAIBLE

- **Où** : `src/modules/v2/anschluss/sicht.js:118` (`BETRAG_TEXT`), utilisé par `ohneGeldTief` (l.120-129).
- **Le bug** : le motif ne reconnaît qu'un nombre suivi de « € » ou de « EUR ».
  - « 480 Euro » passe : `eur(?!\p{L})` refuse le « o » qui suit.
  - « EUR 480 », « € 480 » et « €480 » passent aussi : la devise est avant le nombre.
  - La fiche de la clé promet pourtant « aucun montant à aucune profondeur » hors GELD_PROFILE.
  - Les champs qui ne passent pas par `textFuer` montrent ces montants tels quels : `name`, `titel`, `rueckfall`, `bedeutung[].wert` et `v1`.
  - Aujourd'hui, `echt.js` n'écrit aucun montant dans ces champs. Le bug est donc latent, d'où la gravité faible, mais le filtre ne tient pas son contrat.
- **Banc** : `src/__tests__/c2-relecture-pose-l/geld-sicht-relecture.test.js`.
  - Quatre formes sont prouvées sur `ohneGeldTief`.
  - Une cinquième est prouvée sur l'écran : `vergleichSicht`, clé AN, profil einsatzleiter, variante « P1 · EUR 480 ».
- **Correctif proposé** : `BETRAG_TEXT = /(?:€|\beur(?:o)?\b)\s?[+−-]?\d[\d.,]*|[+−-]?\d[\d.,]*\s?(?:€|eur(?:o)?(?!\p{L}))/giu`. Il faut le passer sous la même clé, et le banc geld-sicht-1218 doit rester vert.

## Version ROUGE des bancs (remplacer `it.fails(` par `it(`)

```js
// relecture-pose-l-pglite.test.js
it("PREUVE B1 : la lecture de la Geschäftsführung liste ce groupe", async () => {
  const r = await als("chefin", "select public.zwilling_ueberwachung_stand() r");
  const g = r[0].r.quellen.find((x) => x.quelle === "kompass" && x.herkunft === "c2_leer");
  expect(g).toBeTruthy(); expect(g.zuletzt).toBeTruthy();
  expect(g).toMatchObject({ offen: 0, nicht_mehr_gemeldet: 0, geschlossen: 0 });
});
it("PREUVE B2 : aucune marque n'est datée hors de « maintenant »", async () => {
  const r = await q(`select gelesen_am > now() - interval '1 hour' as g_ok, ausgefuehrt_am <= now() + interval '1 minute' as a_ok
                       from public.v2_signal_marken where dossier_id = $1 and profil = 'einsatzleiter'`, [D]);
  expect(r).toEqual([{ g_ok: true, a_ok: true }]);
});
// geld-sicht-relecture.test.js
for (const s of ["Bett 480 Euro", "Bett EUR 480", "Bett € 480", "Bett €480"])
  it(`PREUVE B3 : « ${s} »`, () => expect(ohneGeldTief({ t: s }, PLAN, AN).t).not.toMatch(/480/));
```

La version rouge a été lancée (copie temporaire, supprimée ensuite) : 7 sur 7 sont rouges pour la raison attendue (assertion, pas une erreur d'import).

## Hypothèses ÉCARTÉES (non confirmées, ou écartées en relisant)

1. **200000 · le déclencheur `zwilling_fakten_ende_setzen`** n'est pas `security definer` et appelle `v2_ueberwachung_an()`, qui est fermée à `authenticated`. On aurait pu craindre un 42501, même clé AUS. Écarté : tous les chemins qui ferment ou rouvrent un fait sont `security definer` : melden, fakt_schliessen, netz/ereignisse/mz_spiegeln, vorwarnung, uploads.
2. **200000 · `ende` reste « nicht_mehr_gemeldet » après une réouverture clé AUS**, puis une fermeture par une personne clé AN. Écarté : seul `melden` met cette valeur, et seulement sur les faits kompass/assistent. Aucune autre porte ne ferme ces faits, et une nouvelle fermeture par `melden` réécrit `ende` explicitement. Le cas est inatteignable.
3. **170000 + 531000 · l'inverse de 170000 retire la table mais laisse sa ligne dans `tabellen_klassen`** (531000 n'efface rien). Écarté : `werksreset_tabellen` ne lit que les tables qui existent (`exists … pg_class`, 20260912370000 l.84-86).
4. **170000 · un profil peut marquer pour un autre.** Écarté : `rolle_aus_drole` est biunivoque sur les 15 profils (20261001120100), Mitarbeiter → null → false. C'est déjà couvert par signal-marken-1218-pglite ②.
5. **170000 · l'inverse efface les marques.** Ce n'est pas un bug : c'est écrit noir sur blanc dans l'inverse (l.3-4), et ce sont des données d'exploitation (classe betrieb, 531000).
6. **450000 · le Stopp ne s'applique qu'à `p_tiefe = 0`.** Écarté : chaque Ablauf est lui-même interrogé à la profondeur 0. La chaîne n'hérite que du niveau d'un parent, et le parent stoppé rend 0 à son propre appel.
7. **450000 · clé `vernetzung:leser` AUS → `autopilot_darf` / `zwilling_autonomie_darf` n'appellent pas `vernetzung_stufe`, donc le Stopp ne les couvre pas.** C'est une limite écrite dans l'en-tête (« sous V2 »), pas un bug caché. À noter pour l'allumage : la clé Stopp n'agit que si `concept:vernetzung_1217` et `vernetzung:leser_1217` sont AN.
8. **460000 · l'inverse ne remet que deux `typ`.** Écarté : seules ces deux lignes portaient le renvoi (20261216300000 l.144-145).
9. **470000 · la greffe et la porte des Teilrechte (bureau).** Écarté : la porte du bureau appelle `app_state_ma_pruefen` avec `p_id`/`p_name` null, et `name:name` y rendait déjà false. La greffe ne fait que refuser.
10. **470000 / aenderungMaId.js · `fichen[0]` non normalisé.** Écarté : `fichenDesNamens` rend des chaînes trimées, ou des clés d'objet (chaînes).
11. **leserRpc.js · un acteur de bureau avec `drole` vide rend `false`**, sans attente, donc refus. Écarté : `session.drole` est posé avant l'acteur (legacy/App.jsx l.1074, 1217, 1276, 1336), et ce n'est pas un ajout de fix:leser_akteur.
12. **sicht.js · clé AUS.** Écarté : `ohneGeldTief` rend la même référence (déjà prouvé par geld-sicht-1218).

## Bancs

Chaque fichier a été lancé seul, `--maxWorkers=1` :

| Fichier | UTC | Europe/Berlin |
|---|---|---|
| `src/__tests__/c2-relecture-pose-l/relecture-pose-l-pglite.test.js` | 2 passed, 2 expected fail | 2 passed, 2 expected fail |
| `src/__tests__/c2-relecture-pose-l/geld-sicht-relecture.test.js` | 1 passed, 5 expected fail | 1 passed, 5 expected fail |

Le contrôle `grep -E 'failed|skipped|:: *$'` est vide sur les quatre journaux.

## BESOIN COMPTE 1

- **B1** : une nouvelle migration (plage du compte 1) qui réécrit `zwilling_ueberwachung_stand()` avec l'union faits ∪ pouls, et son inverse. Ensuite, passer « PREUVE B1 » en `it(`.
- **B2** : une nouvelle migration pour `v2_signal_marken_vorwaerts` (une marque qui naît = `now()` de la base), et son inverse. Ensuite, passer « PREUVE B2 » en `it(`.
- **B3** : élargir `BETRAG_TEXT` dans `sicht.js` (zone V2-RACCORD). Ensuite, passer les preuves B3 en `it(`.
