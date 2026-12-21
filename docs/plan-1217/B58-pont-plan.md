# LOT 58 — Le pont, domaine plan (fenêtre B, 18.12.2026)

Branche `reprise/b58-pont-plan-1218`, partie de `reprise/b57-pont-res-1218` (71a7763f27).
Clé : la même, `vernetzung:pont_1218` (AUS). Aucune migration. App.jsx, AssistentFrage.jsx et les fichiers épinglés : non touchés.

## Nouveau point de passage : les commandes

`lib/befehle.js` · `befehlDefinieren` rend **une seule** fonction `ausfuehren` pour toutes les commandes de l'app (`befehle.metier.js`, `bestaetigung/befehle.js`…).

- Après l'écriture **réussie** (③), elle signale `pontGemeldet("befehl", nom, ctx, résultat)`. L'ajout est en bout de la ligne ③ : aucune ligne ajoutée.
- Un refus de droits (①), de validation (②) ou d'écriture : rien.
- Le Zwilling (`alsZwilling`) : rien.
- Les tables de domaine ont des lignes `befehl` (nom, condition sur `ctx`, référence).

## plan : les 36, chacun à une seule place

Le banc `pont-plan.test.js` ① vérifie que chaque Ablauf est à une seule place.

**16 fins faites à la main sont maintenant reconnues.**

- **15** par la table `src/lib/vernetzung/pontDomaenen/plan.js` :

  | Ablauf | Porte | Condition |
  |---|---|---|
  | `D1.abwesenheit.entscheiden` | `abwesenheitTor.entscheiden` | décision `genehmigt` / `abgelehnt` |
  | `D1.app.maKrank` / `maUrlaub` / `maZeitMeldung` / `maAntragSonstige` | `abwesenheitTor.erfassen`, appelé par App.jsx (l'app MA) | sorte `krank` / `urlaub` / `zeitmeldung` / `tausch`,`sonstige` ; déposé (`eingereicht`) ; **pas** la saisie du bureau (`quelle: buero`) ni celle de la Durchführung |
  | `D1.app.bestaetigungRuecknahme` | `bestaetigungRepository.zuruecknehmen` | — |
  | `D1.bestaetigung.erinnern` | `rueckRepository.erinnern` | — |
  | `D1.bestaetigung.ablehnungKorrigieren` | commande `ablehnungKorrigieren` | — |
  | `D1.durchfuehrung.sakraMeldung` | `durchfuehrungRepository.sakraMeldung` | — |
  | `D1.koordination.berichtHochmelden` | `koordinationRepository.berichtSpeichern` | — |
  | `D1.koordination.organisationVorschlagen` | `koordinationRepository.todoOrganisation` | — |
  | `D4.antraege.antragKorrigieren` | `sonstigeAntraegeRepository.genehmigungZuruecknehmen` | — |
  | `D4.antraege.checkin` | RPC `ma_status_melden` | — |
  | `D1.befehle.nachtragEinreichen` / `nachtragEntscheiden` | commande `nachtragEinreichen` | avancé / décidé (`genehmigt` / `abgelehnt`). La porte `projekteRepository.nachtragStatus` est partagée avec les écrans projekte, d'où la commande. |

- **1** par un appel explicite `pontEnde`, en bout de ligne existante : `einsatzsteuerung/planSenden.js` · `waGesendet` → `D1.einsatzsteuerung.planPerWhatsapp`. Le signal part après l'écriture ; écriture refusée : rien.
- Le banc ② pose la table sur les **vrais modules** : chaque méthode existe sur l'objet exporté.

**20 ne sont pas suivies** (`PLAN_NICHT`, raison dite) :

- **9 seulement dans App.jsx.** L'écriture est en KV direct, sans porte à envelopper, et App.jsx est intouchable : `baustellenAdressen`, `kastenDuplizieren`, `krankmeldung`, `lnKlassisch`, `maErsteinrichtung`, `maVerfuegbarkeit`, `planVersand`, `schichtLoeschen`.
  - S'y ajoute `maSchichtAntwort` : `bestaetigungRepository.antwort` est partagée par trois appelants sans marque.
  - **Proposition** : une porte nommée par geste dans un fichier voisin, appelée par App.jsx. Cela demande une ligne d'App.jsx changée, ce qui est à décider par toi.
- **9 automatiques** :
  - Wächter ×2 ;
  - au chargement ×1 ;
  - l'événement « plan geschrieben » (`planFolgenAbleiten`) ×3, commun à trois Abläufe, donc impossible de dire lequel ;
  - Autopilot ×1 ;
  - serveur ×2.
- **1 doublon du catalogue** : `D1.bestaetigung.wocheZuruecknehmen` et `D1.app.bestaetigungRuecknahme` sont la même porte, appelée par App.jsx seul. Le pont suit la seconde.
- **1 commande orpheline** : `D1.befehle.schichtAendern`, que personne n'appelle.

## Preuve

- `src/__tests__/b58-pont-plan/pont-plan-pglite.test.js` (6) : monde du LOT 55/56, niveaux par la porte du pupitre.
  - Krankmeldung déposée par l'app MA → `D1.abwesenheit.entscheiden` **et** `D4.chat.maEingang`, aux niveaux 1 / 2 / 3 / 4 (plafond du geste).
  - La même saisie par le bureau : rien.
  - Commandes : Nachtrag avancé → son Ablauf ; décidé → le sien ; refusé (`ok: false`) → rien. Le journal porte le signal.
- `src/lib/vernetzung/__tests__/pont-plan.test.js` (6) :
  - partage des 36 ;
  - vrais modules (table plan + registre généré) ;
  - conditions (neuf cas de dépôt, décision) ;
  - `lib/befehle.js` : signal après l'écriture, rien après un refus ①②③ ;
  - WhatsApp.
- `pont-res` (6), `pont` (8), b57 (9), b56 (14) : toujours verts.

## Résultats

Résultats, en UTC et en Europe/Berlin :

- **260 fichiers, 2555 tests verts** dans chaque fuseau.
- Les fichiers :
  - b58 6/6, `pont-plan` 6/6, `pont-res` 6/6, `pont` 8/8, b57 9/9, b56 14/14, b55 55/55 ;
  - tout `src/lib/vernetzung/__tests__` ;
  - les **142 bancs** qui touchent `lib/befehle.js`, `befehle.metier.js`, `bestaetigung/befehle.js` ou `planSenden.js` ;
  - les 29 bancs de `logEreignis`, `vertretung-pglite`, `glocke-push-noetig`, `garde-paie`, `t34-keine-lohndaten`, `sim5-x04` ×9, `auto-max-pglite`, T12, wache1, wache2, `autopilot-1214` ×8.
- `pont-bauen --check` : à jour. Index des fiches, manifeste des clés et echtzeit : inchangés.
- Build factice : 140 assets (limite 400), aucune occurrence des hôtes réels.
- Paie : 896 fichiers identiques à l'octet à pose-1217-k.
- App.jsx, AssistentFrage.jsx et les fichiers épinglés : non touchés.
