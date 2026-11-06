# PREUVE — relecture adverse du lot K3 « fn » (06.11.2026)

Base : `bf82e275d`. Worktree jetable unique, supprimé à la fin. Aucun commit sur les branches du lot.

| Branche | Tête | Verdict |
|---|---|---|
| k3/fn-rappels | e75fcb00b | ACCEPTÉ |
| k3/fn-kette | d0d1de1ae | REJETÉ |
| k3/fn-datencenter | c6eca0282 | ACCEPTÉ |
| k3/fn-retours | c03a01548 | ACCEPTÉ |

## 1. Bancs (TZ=Europe/Berlin npx vitest run …)

| Branche | Fichiers | Résultat sur la branche | Sur bf82e275d (bancs de la branche posés) |
|---|---|---|---|
| fn-rappels | fn-rappels-erinnerungen-knopf + audit-schirm-rendu | 2/2 fichiers, 261/261 | 2 fichiers en échec : suite rappels FAIL à l'import, audit ⑨ × (1 failed / 250) |
| fn-kette | fn-kette-abbrechen-wiederholen + audit | 2/2, 270/270 | 2 en échec : suite kette FAIL à l'import, audit ⑨ × |
| fn-datencenter | fn-aktionsplan-am-schirm + fn-befund-rueckwege-am-schirm + audit | 3/3, 278/278 | 3 en échec : 2 suites FAIL à l'import, audit ⑨ × |
| fn-retours | k3-fn-retours-sammel-ruecknahme-knopf + audit | 2/2, 262/262 | 2 en échec : suite FAIL à l'import, audit ⑨ × |
| Fusion des 4 (conflit résolu à la main) | les 6 fichiers | 6/6, 318/318 | — |

## 2. Mutants (un par branche, plus quelques-uns en complément)

| Branche | Mutant | Issue |
|---|---|---|
| fn-rappels | `ErinnerungenSenden.jsx` : la garde devient `if (!drole) return null` (on retire `darfSchreiben("koordination")`) | TUÉ : « Rolle ohne Schreibrecht: kein Knopf », 1 failed / 9 |
| fn-kette | `steuerung.js` : on retire `if (!darfKetteSteuern(drole)) return refus("falsche_rolle", …)` dans `abbrechenGeste` | TUÉ : « refus du serveur : une chaîne déjà interrompue… », 1 failed / 18 |
| fn-datencenter | `BefundRueckwege.jsx` : on retire `if (!darfSchreiben("kosten", …)) return null` | TUÉ : « un rôle qui n'écrit pas la Statistik… », 1 failed / 13 |
| fn-datencenter (en plus) | `DatencenterSituationen.jsx` : `darfSchreiben &&` retiré devant le plan et devant « Plan ansehen » de la Deckung | TUÉ : « sans le droit (QM lit) : aucun bouton », 1 failed / 12 |
| fn-retours | `SammelRuecknahmeKnopf.jsx` : on retire `monatZu` de la garde | TUÉ : ③, 1 failed / 10 |
| fn-retours (en plus) | `SammelRuecknahmeKnopf.jsx` : on retire `!an` (l'interrupteur) | TUÉ : ② « éteint », 1 failed / 10 |

## 3. Sondes (fichiers de banc temporaires, supprimés ensuite)

### fn-kette : la porte `kettenRepository.abbrechen` n'a pas de garde de droit propre
Le monde est en mode démo. La session est posée par `setVerlaufAkteur({drole})`, puis on appelle `K.abbrechen` directement.

| drole de session | Résultat | Lignes kette_abgebrochen |
|---|---|---|
| lohn | exception torWache « Rolle „Lohnbuchhaltung“ darf im Bereich „Handlungsketten“ nicht schreiben » | 0 |
| verwaltung | exception torWache (même texte) | 0 |
| **teamleiter** | **art=abgebrochen** | **1** |
| "" ou null (hors session) | **art=abgebrochen** | **1** (rolle=null) |

Ce qui garde réellement la porte, c'est `torWache("kette")`. Le domaine `kette` couvre master, chefin, einsatzleiter et **teamleiter** (roles.js:1721). Le plancher serveur est `('state:ketten','kette')` (migration 20261016090000:431) avec ces quatre profils (l.293-296). L'écran juge sur `plan` (master, chefin, einsatzleiter). Un Teamleiter qui n'a pas le bouton peut donc interrompre n'importe quelle chaîne par la porte ou par l'écriture REST de `state:ketten`.

### fn-kette : refus par exception, silencieux à l'écran
Avec la surcharge `{kette:["master","chefin"]}` et la session einsatzleiter : `darfKetteSteuern("einsatzleiter")` vaut true, donc le bouton est visible. `abbrechenGeste(...)` LÈVE alors « Keine Berechtigung: Rolle „Einsatzleitung“… ». La doc de steuerung.js dit pourtant « jamais une exception ». Dans l'hôte, `mitVerrou` n'a pas de catch et `nachGeste` n'est pas atteint : aucun message ne s'affiche, la boîte reste ouverte et la promesse est rejetée sans être traitée.

### fn-kette : défaut connu de l'hôte (vorschau) — CONFIRMÉ
`K.vorschau()` rend les clés `vorschau,sammelJaErlaubt`, avec `v.schritte` absent et `v.vorschau.schritte` = 6. On peint `ErsatzVorbereiten` avec `vorschau=v` comme le fait l'hôte : **0** ancre `kette.schritt-*`. Avec `vorschau=v.vorschau` : **6** ancres. La liste des étapes ne se peint donc pas aujourd'hui.

### fn-rappels
- Deux clics successifs : neu=2 puis neu=0, et 1 ligne `aufgabe_erinnert`. Les détails sont `{anzahl, tag, aufgaben:[ids]}`, sans donnée personnelle hors `akteur`.
- Deux appels concurrents (`Promise.all`) : neu=2 et neu=2, donc la porte n'est pas sérialisée. Dans ce passage, le Verlauf n'a gardé qu'une ligne.
- Avec la surcharge `{koordination:["master"]}`, lnb n'a pas de bouton.
- Après l'envoi, l'écran annonce encore « 2 fällige Aufgaben: Erinnerungen würden gesendet ».

## 4. Invariants

| Branche | App.jsx (src/legacy) | roles.js | styles.js | supabase/ | artefacts |
|---|---|---|---|---|---|
| les 4 | 22520 (pas de diff) | 1901 | 21440 | rien | aucun |

## 5. Fusionnabilité (`git merge-tree --write-tree`, deux à deux)

| Paire | Conflits | Classe |
|---|---|---|
| rappels × kette | 0 | — |
| rappels × datencenter | 0 | — |
| **rappels × retours** | **1** (`src/__tests__/audit-schirm-rendu.test.js`) | **contenu** (stages 1, 2 et 3 : 1/1/1) |
| kette × datencenter | 0 | — |
| kette × retours | 0 | — |
| datencenter × retours | 0 | — |

Le conflit porte sur 1 bloc de 7 lignes (`awk '/^<<<<<<</,/^>>>>>>>/' | wc -l`). Ce sont deux lignes voisines de la liste ⑨ : rappels préfixe la ligne `ln/IstNachAblageHinweis`, retours insère dans la ligne `lohn/IstzeitFehltHinweis`. On le résout en gardant les deux. La fusion des 4 passe alors 318/318.

## 6. Lint (eslint sur les fichiers neufs, fusion des 4)
Il y a 4 erreurs :
- `SammelRuecknahmeKnopf.jsx:30` no-useless-assignment ;
- `BefundRueckwege.jsx:47,58` react-refresh/only-export-components ;
- `ErinnerungenSenden.jsx:22` react-refresh/only-export-components.
Les fichiers existants touchés, lus sur bf82e275d, ne donnent aucune erreur. Ces 4 erreurs sont donc neuves.

## 7. Constats

### Bloquant
Aucun.

### Majeur — fn-kette (motive le REJET)
**M1. Un refus de la garde est silencieux et l'écran reste faux.**
- Où : `steuerung.js:56` rend la promesse de la porte sans catch ; `ErsatzKetteHost.jsx:140-143` (`mitVerrou`, try/finally sans catch) ; `KetteSteuerung.jsx:51` et `:75`.
- Scénario : la Stammdaten pose kette=[master,chefin]. L'Einsatzleiter voit « Kette abbrechen » (juge `plan`), saisit un motif et dit « Ja ». torWache lève une exception, aucun `kette.host-refus` ne s'affiche, la boîte reste ouverte et la promesse est rejetée sans être traitée. La doc de steuerung.js:50 promet « jamais une exception ». Même chemin pour une écriture `state:ketten` refusée par le serveur.

**M2. Le droit de l'écran (`plan`) n'est pas celui de la porte ni du serveur (`kette`).**
- Où : `steuerung.js:24` contre `roles.js:1721`, `lib/ketten/repository.js:1017` (aucune garde propre) et la migration 20261016090000:431.
- Scénario : un Teamleiter n'a pas le bouton, mais `kettenRepository.abbrechen({ketteId, grund:"x"})` aboutit (art=abgebrochen, 1 ligne au Verlauf). Hors session (drole vide), la porte ne garde rien.
- Correction attendue : une garde dans la porte (`darfSchreiben` sur le même domaine que l'écran) avec un refus nommé, et un seul domaine.

### Majeur hors périmètre (connu, confirmé)
**H1.** `ErsatzKetteHost.jsx:114` passe `{vorschau:{schritte}}` brut, et ErsatzVorbereiten lit `vorschau.schritte`. Résultat : 0 étape peinte contre 6 attendues. Sans étapes il n'y a pas de « Ja » par étape à l'écran, et « Kette abbrechen », qui exige une `freigabe`, n'apparaît que pour une chaîne lancée ailleurs.

### Mineur
- **fn-rappels**, `ErinnerungenSenden.jsx:58` : le compte affiché est `faellig`, pas `neu`. Après l'envoi du jour, l'écran redit « 2 … würden gesendet » alors que le clic n'enverra rien (neu=0).
- **fn-rappels**, `ErinnerungenSenden.jsx:50` et `:80` : le refus du serveur est affiché sans `tt()`.
- **fn-rappels**, porte `todo/repository.js:131` (déjà là avant) : elle n'est pas sérialisée. Deux postes au même instant donnent neu=2 et neu=2.
- **fn-kette**, `KetteSteuerung.jsx:51` : après un `{refus}` du serveur (par exemple schon_abgebrochen), la boîte se ferme et le motif saisi est perdu.
- **fn-datencenter**, `BefundRueckwege.jsx:75` : les boutons restent visibles sur un mois clos. La porte refuse et le refus est nommé par un toast (`monatsTor`), donc il n'y a pas d'écriture.
- **fn-datencenter**, `DatencenterSituationen.jsx` : `planErledigt` est un état local. Si l'on referme puis rouvre le plan, l'étape 1 est de nouveau « bereit ». C'est sans effet, car la précondition est relue (VORBEDINGUNG).
- **Lint (§6)** : 4 erreurs eslint neuves, réparties sur rappels, datencenter et retours.
- **Fusion** : rappels × retours donne 1 conflit de contenu dans audit-schirm-rendu.test.js, qui se résout en gardant les deux côtés.
