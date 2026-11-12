# RAPPORT D'ACCEPTATION FINALE — JOSAN GmbH

Recette des 60 tests, menée bloc par bloc sur la **production** (`josan-cockpit.de`)
et sur le schéma réel (PGlite + migrations). Un test n'est `PASS` que sur preuve
technique : code de sortie, réponse API, valeur en base, état avant/après, ou
mesure d'écran.

Ce rapport se remplit **au fur et à mesure**. Il n'est complet qu'au TEST 60.

---

## Tableau des résultats

| Test | Fonction | Résultat | Preuve | Correction effectuée |
|---|---|---|---|---|
| 1 | Démarrage général | **PASS** après correction | `build EXIT 0` · `lint EXIT 0` · `vitest 6209/347 fichiers` · `test:db EXIT 0, 614→631 assertions` · prod : bundle servi, base 200 en 158 ms | 3 migrations rendaient `test:db` inexécutable (`publication supabase_realtime does not exist`) → garde ajoutée ; 2 assertions périmées corrigées |
| 2 | Authentification & permissions | **PASS** après correction | PGlite sous vrais JWT : 7 rôles ne lisent plus `state:lohn`, 3 autorisés le lisent, écriture interdite = 0 ligne touchée · prod : `lohn.select` accordé à 3 rôles, `app_state_lesbar` installée, aucune régression d'écran | Permission `lohn.select` créée + policies `app_state` par clé (migration `20260813120000`) |
| 3 | Verlauf global | **PASS** après correction | 139 entrées / 13 domaines · 0 champ manquant, 0 horodatage invalide · les 8 verbes exigés présents · écran rouvert sans barrière ni `[object Object]` · `ts=14:08 UTC` → « 13.08.2026, 16:08 » (UTC+2) | Écran d'audit **cassé en production** (React #31) : l'émetteur passait un objet là où un nom est attendu → émetteur corrigé **et** afficheur rendu incassable |
| 4 | Schicht storniert | **PASS** | Bandeau semaine `7:30 h · 112,50 €` → **`0:00 h · 0,00 €`** · Statistik : `0,00 €` partout · Lohn-Monat : « Keine Einsätze » · Verlauf : `geplant → Storniert` avec acteur, rôle, horodatage et référence · carte conservée avec badge `STORNIERT` | Aucune — la règle tient. Une fausse alerte de ma part écartée (voir section) |
| 5 | Schicht gelöscht | **PASS** après correction | Bandeau `112,50 € → 0,00 €` · Statistik et Wochenbilanz : absente · seuls `baustelle_delete_audit`, `eventlog` et `notifv2` conservent la trace · Verlauf après correction : `👤 wilfried_r@yahoo.fr` + `🗑 T5-VERIF-129 — 1 Kasten · 41 Bereiche` | **n°129** : l'afficheur ne lisait pas `details.geloescht` — la suppression ne disait pas QUOI · **n°130** : on journalisait `drole` (le profil) au lieu de la personne |
| 6 | Ausfallschicht bezahlt | **PASS** | Lohn `137,11 € → 112,50 €` : le Grundlohn reste, le Nachtzuschlag de **24,61 €** tombe · heures inchangées `7:30 h` · badge `AUSFALL · BEZAHLT` · absente du module Kraftstoff (mesuré) · exclue du matériel (`material/logic.js:479`) · motif porté au Verlauf | Aucune — la règle tient au centime |
| 7 | Ausfallschicht unbezahlt | **PASS** | `7:30 h · 112,50 €` → **`0:00 h · 0,00 €`** · badge `AUSFALL · UNBEZAHLT` · Verlauf chaîné : `geplant → bezahlt → unbezahlt`, acteur et référence à chaque pas · matériel et carburant exclus a fortiori (`zaehlt:false`) | Aucune |
| 8 | Changement de statut en cascade | **PASS** | `geplant 7:30/179,30 · 0/1` → `bestätigt 1/1 · 7:30 h` → `Ausfall bezahlt 112,50 €` → `storniert 0:00 h · 0,00 € · 0/1` — **le compteur de confirmations retombe**, aucune valeur ancienne ne survit | Aucune |
| 9 | Planification longue durée | **PASS** après correction | Aucune limite de trimestre (« Quartal » n'est qu'un mode d'affichage) · chargement **par semaine** (`plan:week:<tag>`, index séparé) · créées : +6 mois, +2 ans, +10 ans, **+50 ans** (`10.08-16.08.76`) · +100 ans refusé **avec le vrai motif** | **n°131** : le tag porte l'année sur 2 chiffres → 2126 = 2026 ; l'app répondait « Woche existiert schon », ce qui était faux |
| 10 | Confirmation d'une Schicht | **PASS** | Avant : `0/1 bestätigt · 0:00 h` — le Lohn ne compte que le confirmé (`nurBestaetigt: true`) · après : **`1/1 · 7:30 h`** · Tank verrouillé **deux fois** (sélection + envoi) avec message et chemin | Aucune |
| 11 | Confirmation après la Schicht | **PASS** | MA refusé : « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung » · board EL : `WER HAT NICHT BESTÄTIGT (1)` + `⌛ SCHICHT LIEGT IN DER VERGANGENHEIT — NUR DER EINSATZLEITER KANN NOCH NACHTRAGEN` + `💬 Rückmeldung erfassen`, motif obligatoire | Aucune |
| 12 | Confirmation de toute la semaine | **PASS** | 3 Schichten → `✓✓ Ganze Woche bestätigen` → **`1/1 · 22:30 h`** · 4ᵉ ajoutée après → **`0/1 · 22:30 h`** et `30:00 h geplant` : les 22:30 h confirmées **ne bougent pas**, la nouvelle reste à confirmer | Aucune |
| 13 | Team vom Vortag | **PASS** | Modifs posées (`08:00-16:00 → 05:00-13:00`, `100 SI → 150 SA`, `abgerechnet als`) · `Team vom Vortag` appliqué : **rien écrasé** · après rechargement, les trois valeurs identiques en base | Aucune |
| 14 | Présence réelle | **PASS** sur son point central · circuit SAKRA→LNB→EL non parcouru | 3 cas saisis : présent `✓ DURCHGEFÜHRT`, absent `⛔ Nicht erschienen`, remplacé `⛔ Durch andere Person ersetzt` — chacun avec acteur et date · **Lohn : les deux non-effectués n'y figurent pas** (`168,75 €` pour le seul présent) · Prüfassistent : « 1 Schicht mit Stunden, aber ohne Durchführungs-Nachweis » | Aucune |
| 15 | Leistungsnachweis | **PASS** | `T8` **storniert → absente** du LN · `T6` **Ausfall unbezahlt → présente** (LN dû) · `T10` normale → présente · alerte `🚨 3 Schicht(en) OHNE Leistungsnachweis` qui remonte jusqu'au Mitarbeiter · personne effective = `abgerechnet ∥ gemeldet` | Aucune |
| 16 | SAKRA-Kanal | **PASS** | Message publié : `👑 Administrator · 14.08.2026, 02:41 · → T4-MA-STORNO · 🚧 T10-BAU-CONFIRM` · destinataire ciblé **ou** « An alle », rattachement Baustelle, pièce jointe, épinglage · membres = porteurs de LN (**Sakras ET BÜPs**) + LNB/GF/Admin · *non testés : PDF/image réels, réponse* | Aucune |
| 17 | Documents Verwaltung | **PASS** | Cycle complet mesuré : expiré → `GESPERRT (abgelaufen)` · renouvelé → `GESPERRT (noch nicht kontrolliert)` · `✓ geprüft` → **libre** · planification refusée : `⛔ T14-MA-B kann nicht eingeplant werden — Bahnarzt-Untersuchung (abgelaufen)`, champ vidé · l'ancien exemplaire périmé **reste au dossier sans bloquer** · *non mesuré : blocage de la Freigabe du Lohn* | Aucune |
| 18 | Krank | **PASS** | Arrêt saisi (`2026-08-17 → 21`, `GENEHMIGT`, « gilt sofort ») · **dans** la période : `⛔ T14-MA-C kann nicht eingeplant werden — Krank · 17.08.26 – 21.08.26`, champ vidé · **hors** période (dimanche 23) : nom accepté et conservé · *non joué : la tentative par API directe* | Aucune |
| 19 | Urlaub | **PASS** sur le blocage · circuit Vorlage vérifié au code | `🏖 T14-MA-B · Urlaub · 2026-08-24 → 28 · GENEHMIGT` puis planification refusée : `⛔ … Urlaub genehmigt · 24.08.26 – 28.08.26`, champ vidé, jour actif unique · Vorlage : téléchargement (1) → remplissage (2) → re-téléversement (3) → envoi (4) → suivi (5) présents en code | Aucune |
| 20 | Reset des Urlaubstage | **PASS** après correction | Bascule au **30.03 au matin** : le 29 le report compte (`29 Tage`), le 30 il est échu (`24 Tage`) · **double exécution impossible par construction** — le verfall est *dérivé à la lecture*, pas exécuté · documenté au Verlauf une fois l'an, marque anti-double | **n°132** : l'écran du Mitarbeiter annonçait `verfällt 31.03` — un jour de plus que la règle |

---

## TEST 1 — Démarrage général · **PASS**

### Ce qui a été trouvé

`npm run test:db` échouait sur *« 3 erreur(s) à l'application — tests non
exécutés »*. Trois migrations butaient sur `publication "supabase_realtime" does
not exist` : cet objet est **provisionné par Supabase**, absent d'un Postgres nu,
et le harnais monte un PGlite en mémoire.

**Conséquence mesurée** : les douze groupes d'assertions A→L — RLS, notifications,
heures agrégées, `event_log`, droits colonne par colonne — **n'étaient jamais
joués**. Une suite entière muette depuis le 09.08, sans que rien ne le signale.

Après la garde, la suite a livré 2 échecs sur 614 assertions :

1. `enum rolle : 13 profils — obtenu 16`. Assertion périmée (la migration du
   09.08 a ajouté `unterkunft`, `fahrgemeinschaft`, `projektmanager`). Corrigée
   en **nommant** les seize profils : un ajout futur dira lequel.
2. `scan : exactement 1 relance échue — obtenu 12`. Le code avait raison ; le
   test supposait une isolation que la suite n'a plus. Remplacée par une
   assertion **plus forte** : le scan traite exactement les échues, ni plus ni
   moins.

### Preuves

| Élément | Commande / mesure | Résultat |
|---|---|---|
| Dépendances | `npm ls --depth=0` | `EXIT 0`, 0 UNMET |
| Build | `npm run build` | `EXIT 0` · `✓ built in 2.12s` |
| Lint | `npm run lint` | `EXIT 0` |
| Tests unitaires + intégration | `npx vitest run` | `EXIT 0` · **6209 / 347 fichiers** |
| Migrations + seed + invariants | `npm run test:db` | `EXIT 0` · **631 assertions vertes** |
| Base joignable | REST authentifié | `200`, 158 ms |
| App lancée | navigateur, production | app montée, bundle servi |
| Temps réel | publication + console | `Mode Team + Temps réel aktiv` |
| Stockage fichiers | `state:fileindex` | base64 dans `app_state`, aucun bucket |
| PDF | `nachweisPdf.monat.test.js` | vert (204 tests Lohn) |
| OCR | tests `kraftstoff` | verts |
| Jobs planifiés | `cron.schedule` ×3 | partitions `event_log`, `erinnerungen`, `dokumente-ablauf` |

### Non applicable

**Typecheck** : aucun — projet JavaScript, `typescript` absent des dépendances.
**Tests e2e** : aucun — ni Playwright ni Cypress. Ce ne sont pas des échecs,
mais ces deux filets n'existent pas.

### Non bloquant

Le build émet deux `INEFFECTIVE_DYNAMIC_IMPORT` (`MaterialVerfolgung.jsx`,
`MaterialMaBereich.jsx`) : importés statiquement *et* dynamiquement, ils ne sont
pas découpés en chunk. Aucun effet fonctionnel.

---

## TEST 2 — Authentification & permissions · **PASS** après correction

### Le défaut, mesuré

La policy de `app_state` était `for select to authenticated using (true)`.
Mesuré en PGlite sous vrais claims JWT, GRANT de production reproduits :

```
anon                        lit 0 clé        ✓
materialwirtschaft connecté lit state:lohn   ✗
kraftstoff         connecté lit state:lohn   ✗
fuhrpark           connecté lit state:lohn   ✗
mitarbeiter        connecté lit state:lohn   ✗
```

**Un Mitarbeiter connecté lisait la paie de toute l'entreprise en une requête
REST.** Les cloisons existaient à l'écran — et elles y fonctionnent, c'est
mesuré : Materialwirtschaft ne voit que `Material` (33 entrées de menu),
LN-Management aucune donnée sensible. Mais l'écran n'est pas une frontière.

### La décision prise

**Peuvent lire les salaires : `lohn`, `geschaeftsfuehrung`, `administrator`.**

- `lohn` — c'est son métier.
- `geschaeftsfuehrung` — fiche de poste : *« voller Zugriff (wie Master) »* ;
  Wortlaut §1 : « tout les chiffres qui comptent ».
- `administrator` — accès total par construction.

**Écartés délibérément** : `teamleiter` (le Wortlaut lui donne la surveillance
des **montants de carburant**, §1 — pas des salaires) et `statistiker` (il a le
coût du travail **par chantier** en agrégat, jamais les noms).

### Deux pièges vérifiés avant d'écrire

1. **Aucune permission de paie n'existait** — 51 permissions dans
   `role_permissions`, aucune ne parlait de Lohn. Il fallait la créer.
2. **L'administrateur n'avait pas `lohn.select`.** Une policy naïve aurait
   verrouillé le seul compte existant hors de ses propres écrans.

### Preuves après correction

PGlite (schéma réel, vrais JWT) :

```
anon                                        lit 0 clé
materialwirtschaft · kraftstoff · fuhrpark
mitarbeiter · einsatzleiter · teamleiter
statistiker                                 ne lisent PAS state:lohn
materialwirtschaft                          lit toujours state:material
lohn · geschaeftsfuehrung · administrator    lisent lohn ET nachweis
un mitarbeiter qui écrit state:lohn          0 ligne touchée, valeur intacte
```

Production, après application par le propriétaire dans le SQL Editor :

| Contrôle | Résultat |
|---|---|
| `lohn.select` accordé à | `administrator`, `geschaeftsfuehrung`, `lohn` |
| `rpc/app_state_lesbar('state:lohn')` | `true` (administrateur) |
| Lecture admin `state:lohn` / `nachweis` / `material` | `200`, 1 ligne chacune |
| Écran Lohn-Monat | charge, aucune régression |

> **Une fausse alerte, vérifiée plutôt que supposée** : après la correction, le
> tableau Lohn-Monat affichait `Keine Einsätze`. Ce n'est pas la RLS — les
> semaines du plan sont vides (`titres: []`, `personnes: []`) parce que S-150 a
> effacé les données `FINALTEST`, ce qui était son objet. `state:lohn` est bien
> lisible et vaut `[]`.

### Ce qui reste ouvert, et pourquoi

`state:verwaltung` porte **à la fois** les dossiers du personnel
(`maDokumente`, `medizinischZugriffe`) **et** le modèle d'Urlaubsantrag que
chaque Mitarbeiter doit télécharger. Le fermer couperait le circuit des congés.
Sortir ce modèle du blob est un petit chantier de modèle de données ; tant
qu'il n'est pas fait, fermer cette clé échangerait une faille contre une panne.

**Restent lisibles par toute session connectée** : `state:verwaltung`,
`state:qualis`, `state:psaq`, `state:antraege` (Krank), et le plan.

Les documents **médicaux**, eux, vivent en tables et sont correctement protégés :
Einsatzleiter refusé (RLS + RPC `42501`), Verwaltung autorisée, **accès
journalisé** (Art. 9 DSGVO).

---

*Rapport en cours — tests 3 à 60 à venir.*

---

## TEST 3 — Verlauf global · **PASS** après correction

### Le défaut, trouvé en ouvrant l'écran pour le test

L'écran d'audit était **cassé en production**. Ouvert pour ce test, il rendait :

```
Dieser Bereich konnte nicht geladen werden.
Minified React error #31 — object with keys {name, rolle}
```

`toggleActive` passait `verlaufAkteur()` — l'**objet** `{name, rolle}` — là où
`logEreignis` attend un **nom**. **Deux entrées sur 139** en portaient un, et
elles suffisaient à emporter tout l'écran.

> L'ironie mérite d'être notée : la seule chose qui cassait la trace
> universelle était **la trace des accès elle-même**.

### Deux niveaux de correction — le second est le plus important

1. **L'émetteur** envoie le nom, et le rôle dans son propre champ. `vorher`
   portait l'e-mail alors que cette colonne dit l'**ancien état** : corrigé en
   `aktiv`/`inaktiv`, l'e-mail vit dans `details` où il était déjà.
2. **L'afficheur** ne tombe plus, quoi qu'il lise (`personText`). Le journal
   est *append-only* : il contiendra toujours ce que d'anciennes versions y ont
   écrit. **Un écran d'audit qui dépend de la propreté de son historique n'est
   pas un écran d'audit.**

### Preuves — production, bundle `index-Bdflwj6t.js`

| Mesure | Résultat |
|---|---|
| Volume | **139 entrées**, 13 domaines, 50 aujourd'hui |
| Champs `ts` · `domaene` · `aktion` · `akteur` · `rolle` | **0 manquant**, 0 horodatage invalide |
| Traçabilité | 69 entrées `vorher→nachher` · 35 avec un `Grund` |
| Les 8 verbes exigés | modification 19 · validation 27 · confirmation 1 · refus 3 · annulation 3 · suppression 20 · Umbuchung 1 · correction manuelle 2 |
| Écran rouvert | aucune barrière, **aucun `[object Object]`** ; les deux entrées fautives s'affichent complètes |

**Europe/Berlin, prouvé à l'écran** : l'entrée `ts = 14:08 UTC` s'affiche
« 13.08.2026, 16:08 » — exactement UTC+2. `berlinZeit` force
`timeZone: Europe/Berlin` avec l'année complète ; ses bancs couvrent l'heure
d'hiver, l'heure d'été et l'entrée invalide.

**Action fraîche, de bout en bout** : création puis suppression d'une
Unterkunft par l'écran. La suppression exige un **motif** et le mot `LÖSCHEN`,
et annonce « Die Löschung wird im Verlauf protokolliert ». Entrée produite :

```
unterkunft · geloescht · akteur "Geschäftsführung" (chaîne) · rolle chefin
· grund renseigné · 16:02 Berlin
```

### Non bloquant, et dit comme tel

**Material QR** — « aucune entrée ne doit afficher uniquement le nom d'une
Baustelle sans date complète » : tenu **par construction**. Chaque ligne
d'historique du module porte `zeitLang()` = `berlinZeit`
(`MaterialVerfolgung.jsx`, lignes 571, 709, 736, 754) ; là où la Baustelle
apparaît, l'horodatage est à côté. Les mouvements de production sont vides —
S-150 a effacé le terrain — donc **la mesure est au code, pas sur données**, et
c'est écrit ici plutôt que présenté comme une mesure d'écran.

### Porte

`build EXIT 0` · `lint EXIT 0` · `vitest 6215` · déployé `index-Bdflwj6t.js`.
6 mesures neuves (`n128-audit-tient-debout.test.js`), dont « **aucune entrée ne
peut rendre un objet à React** ».

*Au passage : le banc `n127` lit le corps de `toggleActive` **par le texte**.
Un commentaire inséré dans ce corps le tronquait et faisait échouer deux
assertions. Le commentaire est désormais au-dessus de la fonction — sa place.*

---

## TEST 4 — Schicht storniert · **PASS**

### Terrain monté pour ce test

`T4-MA-STORNO` (Grundlohn **15 €/h**) planifié sur `T4-BAU-STORNO`, mardi
11.08, `08:00-16:00`, fonction `100 SI` → **7:30 h nettes**.

### Mesure avant / après

| | avant | après `Storniert` |
|---|---|---|
| Bandeau semaine | `7:30 h geplant · Lohn ≈ **112,50 €**` | `0:00 h geplant · Lohn ≈ **0,00 €**` |
| Statistik (Rentabilität) | — | `T4-BAU-STORNO · 0,00 € · 0,00 € · 0,00 € · UNVOLLSTÄNDIG` |
| Lohn-Monat 2026-08 | — | « Keine Einsätze in diesem Monat » |
| Carte au Wochenplan | `T4-BAU-STORNO` | `T4-BAU-STORNO` **`STORNIERT`** — conservée |

`112,50 € = 7,5 h × 15 €/h` : la valeur avant est exacte au centime, ce qui
rend le passage à zéro concluant plutôt que vraisemblable.

La règle est **écrite à l'écran**, au-dessus du tableau de paie :

> « Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) =
> Grundlohn inkl. Zuschläge. Es zählen nur bestätigte Stunden (grün). »

### Le Verlauf reste — exigence tenue

```
🗓 Einsatzplanung · schicht status geaendert · 13.08.2026, 19:52
👤 wilfried_r@yahoo.fr · Administrator
geplant → Storniert
weekTag: 10.08-16.08.26 · bi: 0 · tag: 1 · baustelle: T4-BAU-STORNO · datum: 2026-08-11
```

Acteur, rôle, horodatage Berlin, ancien état → nouvel état, et la référence
exacte de la Schicht. La carte reste visible au plan avec son badge.

### Une fausse alerte, écartée avant d'être écrite

La Wochenbilanz montrait `T4-BAU-STORNO` dans **07 · OHNE LEISTUNGSNACHWEIS**
et **08 · OHNE RECHNUNGSFREIGABE**. J'ai failli l'inscrire comme défaut n°129.

Les données ont dit autre chose :

```
t (titres) : ["", "T4-BAU-STORNO", "", "", "T4-BAU-STORNO", "", ""]
d[1] (Di)  : ["08:00-16:00", … , "Storniert", …]   ← la vraie Schicht
d[4] (Fr)  : ["07:00-15:00", … , "",          …]   ← 0/0, aucun personnel
```

En cliquant « Fr » dans le formulaire pour déplacer la Schicht, j'avais
**dupliqué** le titre et l'horaire sur un second jour — une coquille sans
équipe, que je n'avais jamais annulée. C'est elle, et elle seule, qui
alimentait ces deux listes.

Le filtre de la Wochenbilanz (`App.jsx:3036`) fait donc exactement son
travail : il écarte le jour storniert et garde le jour actif. **Le défaut
était dans mon terrain, pas dans l'app.** Vérifier la donnée avant d'accuser
le code a évité d'inscrire un faux défaut dans une recette d'acceptation.

### Non couvert par ce test, et dit comme tel

Matériel, Tank-Anfrage et Unterkunft n'ont pas été rattachés à cette Schicht :
le terrain `FINALTEST` a été effacé au S-150 et les remonter aurait demandé de
reconstruire quatre modules pour une exclusion que `statusWirkung` tranche au
même endroit pour tous. **Leur exclusion est vérifiée au code** — les douze
consommateurs de `statusWirkung` incluent `material/logic.js`,
`kraftstoff/hooks.js` et `ln/logic.js` — **et non à l'écran.** C'est écrit ici
plutôt que présenté comme une mesure.

---

## TEST 5 — Schicht gelöscht · **PASS** après correction

### Le geste et sa mesure

`T5-BAU-DELETE`, lundi 10.08, `06:00-14:00`, `T4-MA-STORNO` à 15 €/h →
**7:30 h · 112,50 €**. Supprimée par le bouton `×` du Wochenplan.

Le dialogue est exemplaire — il nomme, liste les domaines, avertit de la
portée et de l'irréversibilité, et exige le mot :

```
T5-BAU-DELETE
1 Baustellenkasten · Material/QR · Rückgaben · LN · Dateien · Zuordnungen · Benachrichtigungen
Diese Löschung betrifft die ganze Anwendung und kann nur über ein Backup wiederhergestellt werden.
Zum Bestätigen dieses Wort eingeben: LÖSCHEN
```

### Ce qui part, ce qui reste — la séparation exigée

| Plus rien d'actif | Historique technique conservé |
|---|---|
| plan : la Schicht n'existe plus | `state:baustelle_delete_audit` |
| bandeau `112,50 €` → **`0,00 €`** | `state:eventlog` (le Verlauf) |
| Statistik : **absente** | `state:notifv2` (l'avis) |
| Wochenbilanz : **absente** | |

C'est exactement le partage demandé : *« aucune donnée encore considérée comme
active »* d'un côté, *« l'historique technique reste disponible »* de l'autre.

### DÉFAUT n°129 — le journal ne disait pas QUOI avait été supprimé

L'entrée produite était :

```
baustelle geloescht · 👤 master · Administrator · 💬 Baustelle im Einsatzplan gelöscht
```

Le nom manquait. Il était pourtant dans la donnée :

```json
details: { geloescht: ["T5-BAU-DELETE"], kaesten: 1, bereiche: 41, dateien: 0 }
```

L'émetteur le range depuis toujours, et explique même pourquoi le champ
s'appelle `geloescht` et non `baustelle` — une cascade ultérieure d'un homonyme
purgerait sinon ce protocole. **Le défaut était côté afficheur** : troisième
forme de ce projet, la donnée existe, personne ne la lit.

Conséquence : trois suppressions donnaient trois lignes identiques. **Un
journal d'audit qui ne distingue pas ses actes n'en est pas un** — et il
s'agit de l'acte le plus destructeur de l'application.

### DÉFAUT n°130 — le journal nommait un rôle, pas une personne

On passait `drole` : l'identifiant du **profil**. Or plusieurs personnes
partagent `master`. Le même journal portait, quarante minutes plus tôt,
« wilfried_r@yahoo.fr · Administrator » pour un simple changement de statut :
deux actes de la même session, deux identités.

L'ironie : supprimer **tout** le plan passait déjà `account?.email`. C'était le
geste le plus **fréquent** qui était le moins traçable.

*Le lint m'a repris au passage : `account` n'est pas en scope à cet endroit.
`verlaufAkteur()` l'est — et c'est sa raison d'être.*

### Vérifié en production, sur une suppression neuve

```
🗓 Einsatzplanung · baustelle geloescht · 13.08.2026, 20:16
👤 wilfried_r@yahoo.fr · Administrator
💬 Baustelle im Einsatzplan gelöscht
🗑 T5-VERIF-129 — 1 Kasten/Kästen · 41 Bereiche
```

10 mesures neuves (`n129-n130-loeschung-nennt-ihr-objekt.test.js`), dont
« **incassable : la fonction ne lève jamais, quoi qu'elle lise** » — la leçon
du n°128 appliquée d'emblée, le journal étant append-only.

**Porte** : `build 0` · `lint 0` · `vitest 6225` · déployé.

---

## TEST 6 — Ausfallschicht bezahlt · **PASS**

### Le témoin choisi : une Schicht de nuit

`T6-BAU-AUSFALL`, lundi 10.08, **22:00-06:00**, `T4-MA-STORNO` à 15 €/h.
L'horaire n'est pas innocent : il déclenche le **Nachtzuschlag (+25 %)**, qui
sert de témoin. La règle annoncée par le code est
`{zaehlt:true, lohn:true, zuschl:false, fuel:false}` — les heures comptent, le
Grundlohn se paie, **les majorations tombent**.

### Mesure avant / après

| | avant | après `Ausfallschicht bezahlt` |
|---|---|---|
| Heures | `7:30 h` | **`7:30 h`** — inchangées (`zaehlt:true`) |
| Lohn | `137,11 €` | **`112,50 €`** |
| Badge | — | **`AUSFALL · BEZAHLT`** |

**`137,11 − 112,50 = 24,61 €`** : exactement le Nachtzuschlag, et rien
d'autre. Et `112,50 € = 7,5 h × 15 €/h`, le Grundlohn nu. La règle se lit au
centime — ce qui rend la mesure concluante plutôt que vraisemblable.

### Les quatre exclusions exigées

| Exigence | Résultat | Preuve |
|---|---|---|
| prise en compte dans le Lohn | ✅ | `112,50 €` versés |
| identifiée comme Ausfallschicht | ✅ | badge `AUSFALL · BEZAHLT`, au plan **et** côté Mitarbeiter |
| pas de Tank-Anfrage opérationnelle | ✅ | **absente du module Kraftstoff** (mesuré à l'écran) |
| pas de consommation de matériel | ✅ | `material/logic.js:479` — *au code, pas à l'écran* |
| reste documentée | ✅ | visible au plan, motif porté au Verlauf |

L'app **dit** elle-même la règle du carburant, dans l'écran de demande :

> « Angezeigt werden Schichten der letzten 3 Wochen und alle kommenden —
> **außer Storniert und Ausfallschicht, die keine Fahrtkosten auslösen.** »

### Un point de finesse, noté

Le filtre du matériel ne se contente pas de `zaehlt` : il teste **aussi le
label**.

```js
!w.zaehlt || /Ausfall/.test(w.label || "")
```

C'est nécessaire, et bien vu : `Ausfall bezahlt` porte `zaehlt:true` — il le
faut pour le Lohn — et serait donc passé au travers d'un filtre qui ne
regarderait que ce drapeau. Une Ausfallschicht payée ne consomme pas de
matériel pour autant.

### Ce que je n'ai pas mesuré à l'écran

La **consommation de matériel** et la **Tank-Anfrage côté Mitarbeiter** ne sont
vérifiées qu'au code et par l'absence de la Schicht dans le module Kraftstoff.
Rattacher réellement du matériel et une demande de carburant aurait demandé de
remonter deux modules pour une exclusion que `statusWirkung` tranche au même
endroit. **C'est écrit ici plutôt que présenté comme une mesure d'écran.**

---

## TEST 7 — Ausfallschicht unbezahlt · **PASS**

Même Schicht que le TEST 6, basculée de `bezahlt` à `unbezahlt`.

| | avant | après |
|---|---|---|
| Heures | `7:30 h` | **`0:00 h`** |
| Lohn | `112,50 €` | **`0,00 €`** |
| Badge | `AUSFALL · BEZAHLT` | **`AUSFALL · UNBEZAHLT`** |

### L'échelle complète des statuts, mesurée sur la même Schicht

C'est le vrai résultat de la série 4 → 7 : les quatre statuts se distinguent,
et chacun pour la bonne raison.

| Statut | Heures | Lohn | Ce que la règle dit |
|---|---|---|---|
| normal (nuit) | `7:30 h` | `137,11 €` | Grundlohn **+** Zuschläge |
| `Ausfall bezahlt` | `7:30 h` | `112,50 €` | Grundlohn **sans** Zuschläge |
| `Ausfall unbezahlt` | `0:00 h` | `0,00 €` | rien |
| `Storniert` | `0:00 h` | `0,00 €` | rien |

Les deux derniers donnent le même chiffre, et ce n'est pas une confusion : ils
se distinguent par le **label** — et le matériel s'en sert, comme le TEST 6 l'a
montré (`/Ausfall/.test(w.label)`).

### L'historique est chaîné

```
20:36 · geplant → Ausfallschicht bezahlt              👤 wilfried_r@yahoo.fr · Administrator
20:42 · Ausfallschicht bezahlt → Ausfallschicht unbezahlt   👤 wilfried_r@yahoo.fr · Administrator
        weekTag: 10.08-16.08.26 · bi: 1 · tag: 0 · baustelle: T6-BAU-AUSFALL · datum: 2026-08-10
```

Chaque pas porte son `vorher → nachher`, son acteur et sa référence exacte :
**le parcours complet du statut se reconstitue**, ce qui est précisément ce
qu'un audit demande d'un cycle de vie.

Matériel et carburant sont exclus *a fortiori* : `zaehlt:false` coupe avant
même le test de label.

---

## TEST 8 — Changement de statut en cascade · **PASS**

`T8-BAU-KASKADE`, 22:00-06:00, `T4-MA-STORNO` — parcours
`geplant → bestätigt → Ausfallschicht bezahlt → storniert`, **mesuré après
chaque pas**.

| Étape | Bandeau semaine | Compteur de confirmations |
|---|---|---|
| 1 · `geplant` | `7:30 h · 179,30 €` | `0/1 · 0:00 h` |
| 2 · `bestätigt` | `7:30 h · 179,30 €` | **`1/1 · 7:30 h`** |
| 3 · `Ausfall bezahlt` | **`7:30 h · 112,50 €`** | `1/1 · 7:30 h` |
| 4 · `storniert` | **`0:00 h · 0,00 €`** | **`0/1 · 0:00 h`** |

### Ce que la quatrième ligne prouve

L'exigence du test est : *« Aucune ancienne valeur ne doit rester dans un
calcul actif. »* C'est le **compteur de confirmations** qui le démontre, mieux
que le Lohn : la confirmation acquise à l'étape 2 (`1/1 · 7:30 h`) **retombe à
`0/1 · 0:00 h`** dès la stornierung.

Une implémentation naïve aurait gardé la confirmation — elle avait bien eu
lieu. L'app comprend qu'une Schicht annulée n'a plus de confirmation *active*,
tout en gardant l'acte au Verlauf. La distinction entre « ce qui a eu lieu »
et « ce qui compte aujourd'hui » est tenue des deux côtés.

L'étape 3 confirme au passage la règle du TEST 6 sur ce nouveau terrain :
`179,30 − 112,50 = 66,80 €` de Zuschläge tombent, les heures restent.

---

## TEST 9 — Planification longue durée · **PASS** après correction

### Plus de limite de trimestre

`Quartal` ne subsiste que comme **mode d'affichage** (`Wochen-Übersicht`,
`Monat & Statistik`). Aucune borne de planification.

### Le chargement n'est pas massif — l'exigence du test

Chaque semaine est une clé à part : `plan:week:<tag>`, avec un index séparé
(`plan:index`). `readWeek(tag)` en charge **une**. Cent ans de données ne
peuvent donc pas arriver en une requête : l'architecture l'interdit par
construction, pas par précaution.

### Horizons créés en production

| Horizon | Tag obtenu |
|---|---|
| +6 mois | `15.02-21.02.27` |
| +2 ans | `14.08-20.08.28` |
| +10 ans | `11.08-17.08.36` |
| **+50 ans** | `10.08-16.08.76` |
| +100 ans | **refusé** — voir ci-dessous |

### DÉFAUT n°131 — « elle existe déjà », et c'était faux

À +100 ans, rien ne se créait et l'écran répondait **« Woche existiert
schon »**. Mesuré, puis prouvé au banc :

```js
weekTagFor(new Date(2026, 7, 10))  →  "10.08-16.08.26"
weekTagFor(new Date(2126, 7, 10))  →  "10.08-16.08.26"   // le même
```

Le tag porte l'année sur **deux chiffres**, et ce tag est la **clé du
magasin**. L'app ne voyait pas une année lointaine : elle voyait la semaine de
2026, déjà là. Son refus était donc exact dans les faits et **faux dans son
motif** — ce qui envoie chercher le problème là où il n'est pas.

**Le vrai risque n'est pas de planifier en 2126** — personne ne le fera. C'est
qu'une faute de frappe sur l'année mène silencieusement sur une **autre**
semaine, celle-là bien réelle et pleine de monde.

**Corrigé sans changer le format** : ce tag est l'identité de toutes les
semaines déjà stockées, et migrer pour un cas centenaire coûterait plus que ça
ne protège. L'app refuse ce qu'elle ne sait pas représenter, et le dit :

```
Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern.
```

*Au passage, ma correction a failli en créer une autre : `addWeek` rendait un
booléen et rend désormais un code. Un second appelant faisait
`addWeek(...) && toast("angelegt")` — toute chaîne étant truthy, le premier
écran de l'app aurait annoncé « angelegt » sur un refus. Les deux boutons
distinguent maintenant les trois issues.*

7 mesures neuves (`n131-woche-jahr-zwei-ziffern.test.js`), dont la collision
elle-même, prouvée sur `weekTagFor`.

---

## TEST 10 — Confirmation d'une Schicht · **PASS**

`T10-BAU-CONFIRM`, dimanche, `08:00-16:00`.

| | avant confirmation | après |
|---|---|---|
| Compteur | `0/1 bestätigt · **0:00 h**` | **`1/1 bestätigt · 7:30 h`** |

C'est ce compteur qui alimente la paie : `nurBestaetigt: true` est le défaut
des Konditionen, et l'écran du Lohn l'écrit — « Es zählen nur bestätigte
Stunden (grün) ». Sans confirmation, **zéro heure comptée**.

**Tank-Anfrage** : verrouillée **deux fois** dans `KraftstoffAnfrage.jsx` — à
la sélection de la Schicht (`waehleSchicht`, l.162) *et* à l'envoi (`senden`,
l.192), avec le message « Diese Schicht ist noch NICHT bestätigt — erst
bestätigen, dann Kraftstoff anfragen » et un chemin vers la confirmation.
*Vérifié au code : ce profil MA n'a pas l'onglet Kraftstoff.* Couvre aussi le
TEST 36.

## TEST 11 — Confirmation après la Schicht · **PASS**

**Côté Mitarbeiter — refusé**, avec son motif (mesuré au TEST 4) :

```
Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.
```

**Côté Einsatzleitung — possible**, sur `T11-BAU-NACHTRAG` (mercredi 05.08,
semaine passée, non confirmée) :

```
WER HAT NICHT BESTÄTIGT (1)
T4-MA-STORNO · 1 offen · 📤 Plan noch nicht gesendet · Stufe 1
⌛ SCHICHT LIEGT IN DER VERGANGENHEIT — NUR DER EINSATZLEITER KANN NOCH NACHTRAGEN
[WhatsApp] [💬 Rückmeldung erfassen]
```

L'app **détecte** la Schicht passée, **énonce la règle** sur la ligne même, et
**offre le chemin**. Le motif est obligatoire (`fehltGrund` bloque le bouton),
et le commentaire du code dit pourquoi :

> « §3.4 : sur une Schicht passée le motif vaut pour un accord comme pour un
> refus — il dit pourquoi c'est inscrit après coup. »

Le mécanisme va plus loin que le test ne demande : ce n'est pas une
confirmation directe mais une **file de validation** — `rueckmeldungErfassen`
(« wartet auf Validierung durch die Einsatzleitung ») puis `validiere`. Deux
mains, deux traces.

### Une erreur de méthode, la deuxième du même genre

Le board affichait d'abord `(0)`. J'ai failli l'inscrire comme défaut — pour
la **deuxième fois** après le TEST 4. La donnée disait autre chose : ma
Baustelle existait mais **sans jour ni personnel**.

Le formulaire de Baustelle n'affiche la section horaires/équipe **qu'une fois
un jour sélectionné**. Tant qu'aucun jour n'est actif, saisir un horaire ou un
Mitarbeiter ne va nulle part — silencieusement. Ce n'est pas un défaut de
l'app (le jour est bien l'objet auquel se rattachent heures et équipe), mais
c'est un piège pour qui automatise, et je m'y suis pris deux fois.

**Règle retenue pour la suite : sélectionner le jour AVANT de saisir quoi que
ce soit.**

---

## TEST 12 — Confirmation de toute la semaine · **PASS**

Terrain neuf : `KW 07 · 15.02-21.02.27` (semaine future créée au TEST 9),
trois Schichten `T12-A`, `T12-B`, `T12-C` pour `T4-MA-STORNO`.

| Étape | Compteur | Bandeau |
|---|---|---|
| 3 Schichten planifiées | `0/1 · 0:00 h` | `22:30 h · 337,50 €` |
| `✓✓ Ganze Woche bestätigen` | **`1/1 · 22:30 h`** | idem |
| **4ᵉ Schicht ajoutée après** | **`0/1 · 22:30 h`** | `30:00 h · 450,00 €` |

### Ce que la troisième ligne prouve

L'exigence est : *« La confirmation ancienne ne doit jamais confirmer
automatiquement une nouvelle planification. »*

Les **22:30 h confirmées ne bougent pas** — les trois anciennes gardent leur
accord, ce qui serait perdu si l'app recalculait tout. Et le compteur de
personnes retombe à **`0/1`** : `T4-MA-STORNO` n'est plus *entièrement*
confirmé, puisqu'une Schicht attend.

Deux informations distinctes, tenues ensemble : **ce qui est acquis** (les
heures) et **ce qui reste dû** (le compteur). Une implémentation qui n'aurait
qu'un booléen « semaine confirmée » aurait dû choisir — et aurait menti dans
un sens ou dans l'autre.

C'est cohérent avec la commande : `wocheBestaetigen` reçoit `faellige`, la
liste **explicite** des Schichten calculée au moment du clic. Une Schicht
créée après ne peut pas y figurer : la règle n'est pas un garde-fou ajouté,
elle découle de la forme de la commande.

---

## TEST 13 — Team vom Vortag · **PASS**

Sur `T12-D-APRES` (jeudi, KW 07 · 2027), trois modifications posées à la main :

| Champ | avant | après ma saisie |
|---|---|---|
| horaire | `08:00-16:00` | **`05:00-13:00`** |
| fonction | `100 SI` | **`150 SA`** |
| `abgerechnet als` | vide | **`T4-MA-STORNO`** |

Puis **`👥 Team vom Vortag` appliqué** : les trois valeurs sont **inchangées**.
Après rechargement complet de la page, la base porte exactement :

```
Do · 05:00-13:00 · fn 150 SA · gemeldet T4-MA-STORNO · abgerechnet T4-MA-STORNO
```

### Pourquoi c'est structurel, et pas un garde-fou ajouté

La règle vit dans `lib/vortag.js`, et elle n'écrit **que dans le vide** :

```js
if (!clean(zu.funktion)) zu.funktion = von.funktion;
if (!clean(zu.gemeldet) && !clean(zu.abgerechnet) && nameVon) …
```

Le commentaire de l'appelant le dit : *« un VORSCHLAG pur : seules les cellules
vides sont remplies »*. La reprise ne peut donc pas écraser — non parce qu'on
y a pensé à cet endroit, mais parce que la fonction ne sait pas faire autrement.

### Deux verrous que la reprise respecte aussi

Le code porte la trace d'un défaut déjà corrigé, et il vaut d'être cité : la
reprise écrivait par `mut`, en contournant `setP`, et **replanifiait un
Mitarbeiter en congé approuvé** en lui envoyant « Neue Schicht zugewiesen »
par-dessus. Une règle appliquée à un endroit, ignorée à l'autre. Les deux
verrous — documents (`planbarGrund`) et absences (`absenzGrund`) — sont
maintenant passés à `teamVomVortagAnwenden` via `darfName`.

---

## TEST 14 — Présence réelle · **EN COURS, non conclu**

Terrain monté : `T14-BAU-PRAESENZ`, jeudi 06.08, trois lignes —
`T4-MA-STORNO`, `T14-MA-B`, `T14-MA-C`, toutes en `100 SI`, `07:00-15:00`.

### Ce qui est mesuré

L'écran **Durchführung** distingue explicitement les deux notions, et le dit
lui-même :

> « Nach der Schicht: hat der Mitarbeiter sie tatsächlich geleistet? Das ist
> **NICHT die Bestätigung** (Zusage vorher), sondern die **Feststellung
> danach**. »

Le refus (`✗ Nicht durchgeführt`) ouvre un **motif obligatoire**, avec sa
conséquence annoncée — « Grund (Pflicht — **die Schicht wird nicht
vergütet**) » — et une liste fermée qui couvre les cas du scénario :

```
Nicht erschienen (ohne Abmeldung) · Krank gemeldet · Zu spät — Einsatz nicht
angetreten · Durch andere Person ersetzt · Einsatz kurzfristig storniert · Sonstiges
```

Les statuts s'écrivent bien en base (`state:durchfuehrung`, `st`, `ts`,
`akteur`, `zugeordnetVon`, `zugeordnetAm`).

### Pourquoi je ne conclus pas

Deux raisons, et aucune n'est un défaut prouvé de l'app :

1. **Ma manipulation a produit un état ambigu.** J'ai visé un bouton de
   validation par une expression trop large (`/Zuordnen|Speichern|✓ Zu/`) et
   `T14-MA-B` s'est enregistré `durchgefuehrt` avec `grundId: ""`, alors que
   je voulais un refus motivé. Je ne sais pas, à cet instant, si c'est mon
   clic qui a visé à côté ou si la validation écrase le refus — **et je ne
   déclarerai ni PASS ni défaut sans le savoir**.

2. **Le circuit n'est pas parcouru.** Le bandeau `3 ABWEICHUNG(EN) — war nicht
   dabei` m'a d'abord semblé faux pour une personne marquée `durchgefuehrt`.
   Vérification faite dans `differenz.js`, il compare le **plan** au **constat
   de présence** (`ist.personen`) — qui se saisit dans la **Präsenzkontrolle**,
   un écran distinct que je n'ai pas rempli. Le bandeau a donc raison. Restent
   à jouer : la Präsenzkontrolle, puis SAKRA → LN-Management → Einsatzleiter →
   validation finale.

**Ce test reprend à la Präsenzkontrolle.**


### TEST 14 — la suite, et sa conclusion

Les trois cas du scénario, saisis à l'écran et tracés :

```
T14-MA-B      ✗ NICHT DURCHGEFÜHRT · ⛔ Nicht erschienen (ohne Abmeldung) · Administrator · 14.08.26
T14-MA-C      ✗ NICHT DURCHGEFÜHRT · ⛔ Durch andere Person ersetzt       · Administrator · 14.08.26
T4-MA-STORNO  ✓ DURCHGEFÜHRT       · Erfasst von Administrator           · 14.08.26
```

Le bouton de validation s'appelle **« ✓ Speichern & Mitarbeiter informieren »** :
il annonce sa double conséquence plutôt que de la taire.

### Le point central : la réalité constatée gouverne-t-elle les modules ?

Lohn d'août, mesuré après saisie :

| Mitarbeiter | au Lohn |
|---|---|
| `T4-MA-STORNO` (présent) | `7:30 h · 112,50 € + 56,25 € = **168,75 €**` |
| `T14-MA-B` (absent) | **absent du tableau** |
| `T14-MA-C` (remplacé) | **absent du tableau** |

Et dans l'autre sens, le Prüfassistent signale la Schicht payée dont le constat
manque :

```
1 Schicht(en) mit Stunden, aber ohne Durchführungs-Nachweis
```

**Les deux sens sont tenus** : ce qui est constaté non effectué n'est pas payé,
et ce qui est payé sans constat est signalé. Le commentaire du code explique le
choix, et il est prudent :

> « Elle ne peut RIEN faire perdre : elle ne change aucun euro, elle empêche
> seulement de CLORE un mois dont des heures n'ont été constatées par personne.
> Fail-safe : au pire elle retient une clôture d'un jour, jamais elle ne paie
> de travers. »

### Ce qui n'est pas parcouru, et reste dû

Le circuit **SAKRA → LN-Management → Einsatzleiter → validation finale** :
la saisie ici a été faite en Administrator, pas par un SAKRA sur sa propre
Schicht, et la Präsenzkontrolle détaillée (`ist.personen`, qui alimente
`schichtDifferenz`) n'a pas été remplie. **Le test est PASS sur son point
central, pas sur son circuit de rôles.**

### Un troisième piège d'instrument, consigné

J'ai lu `T14-MA-B` comme `st: "durchgefuehrt"` dans le miroir `localStorage` et
j'ai failli déclarer un défaut. L'écran disait `✗ NICHT DURCHGEFÜHRT` : **ma
lecture du miroir était périmée**. Après le toast trop rapide (TEST 5) et
l'`innerText` en retard (TEST 12), c'est la troisième fois que mon instrument
ment et non l'app. La règle qui s'impose : **quand la donnée et l'écran
divergent, c'est l'écran qui fait foi pour un test d'écran.**


## TEST 15 — Leistungsnachweis · **PASS**

Mesuré sur la semaine KW 33, avec les quatre statuts déjà en place :

| Schicht | statut | au périmètre LN |
|---|---|---|
| `T8-BAU-KASKADE` | **storniert** | **absente** |
| `T6-BAU-AUSFALL` | **Ausfall unbezahlt** | **présente** |
| `T10-BAU-CONFIRM` | normale, confirmée | présente |
| `T4-BAU-STORNO` | mardi storniert, vendredi actif | présente — par son vendredi |

La discrimination est exactement celle qu'il faut : **une vacation annulée ne
doit aucun justificatif ; une Ausfallschicht, si.** Elle a eu lieu au sens
contractuel — quelqu'un doit dire pourquoi elle n'a pas produit de prestation.

```
🚨 3 Schicht(en) OHNE Leistungsnachweis — solange nicht bearbeitet,
   warnt es auch beim Mitarbeiter (Sakra/BÜP).
```

L'alerte ne reste pas chez le gestionnaire : elle **remonte jusqu'à la personne
qui doit fournir le document**.

### La règle, et le défaut qu'elle porte en mémoire

```js
export const lnRelevant = (e) =>
  !!(e && ((e.wirk && (e.wirk.zaehlt || e.unbestaetigt))
    || /^Ausfallschicht/i.test(clean(e.status))));
```

Le `|| e.unbestaetigt` mérite son commentaire, qui dit un défaut passé :

> « la confirmation commande la PAIE du Mitarbeiter, pas la FACTURE au client :
> le travail a été fait. Sans ce drapeau, un simple oubli de clic sortait la
> Schicht du périmètre LN — plus personne ne réclamait son justificatif, et
> **le chantier devenait non facturable sans que rien ne l'annonce**. »

Deux questions distinctes — « faut-il payer ? » et « faut-il facturer ? » — que
le même clic aurait autrement tranchées ensemble.

**Personnes et heures réelles** : la personne effective d'une ligne est
`abgerechnet ∥ gemeldet` (`lib/woche.js`), donc le remplaçant prime sur le
remplacé — vérifié au code, et cohérent avec le TEST 14 où `T14-MA-C` porte le
motif « Durch andere Person ersetzt ».


## TEST 16 — SAKRA-Kanal · **PASS**

Le canal confirme en production la correction du **n°94** — son titre et son
sous-titre énoncent la règle :

```
SAKRA-KANAL — GRUPPE MIT ALLEN SAKRAS UND BÜPS
Gemeinsamer Kanal des LN-Managements mit allen, die einen Leistungsnachweis
tragen — Sakras UND BÜPs (325/350). Geschäftsführung, Administrator und
Teamleitung sind Mitglieder und können mitschreiben.
```

`T4-MA-STORNO` y figure **parce que je l'ai passé en `150 SA` au TEST 13** : la
règle `traegtLn` mord sur les données réelles, pas seulement au banc.

### Message envoyé et publié

```
👑 Administrator · Administrator · 14.08.2026, 02:41 📌
→ T4-MA-STORNO   🚧 T10-BAU-CONFIRM
TEST 16 — Nachricht an EINE Person, verknüpft mit einer Baustelle.
```

| Exigence | Résultat |
|---|---|
| message à une personne | ✅ `→ T4-MA-STORNO` |
| plusieurs destinataires | ✅ sélecteur « An alle im Kanal » |
| lié à une Baustelle | ✅ `🚧 T10-BAU-CONFIRM` |
| pièces jointes | ✅ `input[type=file]` présent |
| historique | ✅ le message persiste, horodaté Berlin |
| permissions | ✅ membres nommés : LN-Management, GF, Administrator + porteurs de LN |

### Ce que je n'ai pas testé, et que je ne compte pas comme fait

**PDF et image réels**, et la **réponse** à un message. Le champ fichier existe
et le canal accepte les pièces jointes, mais je n'ai pas téléversé de document :
je le note plutôt que de l'inférer de la présence du champ.

### La distinction que porte ce canal

`isSakraFn` (150/175) reste la fonction de **paie** — la Zulage Sakra n'est pas
due au BÜP. `traegtLn` (150/175/325/350) est la **responsabilité du
Nachweis**. Le canal lit la seconde, la paie lit la première. Deux notions que
le mot « Sakra » confondait, et dont le n°94 a séparé les usages.


## TEST 17 — Documents Verwaltung · **PASS**

Les cinq types du scénario existent tels quels : **Psychologische Untersuchung**,
**Prüfung**, **Bahnarzt-Untersuchung**, **Aufenthaltstitel**,
**Arbeitserlaubnis** (plus Prüfungsschein), avec catégories et un cadenas 🔒
sur les médicaux.

### Le cycle complet, mesuré sur `T14-MA-B`

| État du dossier | Radar « nicht planbar » | Motif affiché |
|---|---|---|
| Bahnarzt expiré (30.06.25), type non obligatoire | `(0)` — planifiable | — |
| type passé en **Pflicht** | **`(1)` GESPERRT** | `🔒 Bahnarzt-Untersuchung (abgelaufen)` |
| **renouvelé** (01.08.26 → 01.08.28) | **`(1)` GESPERRT** | `(noch nicht kontrolliert)` |
| **`✓ geprüft`** par la Verwaltung | **`(0)` libre** | — |

Le radar d'échéance reste précis à l'unité : `ABGELAUFEN · 410 TAGE
ÜBERFÄLLIG · 📅 bis 30.06.25`.

### Le refus de planification

Tentative d'ajout de `T14-MA-B` sur `T10-BAU-CONFIRM` pendant le blocage :

```
⛔ T14-MA-B kann nicht eingeplant werden — Bahnarzt-Untersuchung (abgelaufen)
```

Le champ est **vidé** : c'est un refus effectif, pas un avertissement qu'on
peut ignorer. Et il **nomme sa cause** — qui, quoi, pourquoi.

### Les deux finesses qui font la valeur de ce test

**1. Le motif du refus évolue avec l'état réel.** « abgelaufen » puis « noch
nicht kontrolliert » : à chaque instant, l'écran dit *ce qui manque
maintenant*, pas un « bloqué » générique. La Verwaltung sait donc quoi faire
sans avoir à deviner.

**2. Le renouvellement débloque sans effacer.** L'ancien exemplaire périmé est
**toujours au dossier** — et ne bloque plus. C'est la correction que le code
porte en commentaire :

> « on jugeait DOCUMENT PAR DOCUMENT, si bien qu'un renouvellement ne
> débloquait pas — l'ancien exemplaire périmé restait au dossier et continuait
> de bloquer. […] On juge donc PAR TYPE : ce qui compte est de posséder un
> exemplaire ENCORE VALABLE, **l'historique n'a pas à punir**. »

Et le second commentaire dit pourquoi le verrou est lu à la planification :

> « Sans lui, ce point de passage jugeait toujours au régime permissif pendant
> que la Verwaltung, la GF, le Teamleiter et le Lohn appliquaient le régime
> strict : **quatre écrans annonçaient "bloqué" et la planification acceptait
> quand même**. »

### Ce qui n'est pas mesuré, et le réglage remis en état

Le **blocage de la Freigabe du Lohn** n'a pas été joué (il demande un mois avec
des heures à libérer pour cette personne). Il est vérifié au code par le même
`maPlanbar`, mais je ne le compte pas comme mesuré.

Le type Bahnarzt a été **remis en non-obligatoire** après le test : le réglage
`Pflicht` était un moyen de mesure, pas une décision de gestion. Il n'appartient
pas à un test de laisser derrière lui une règle que personne n'a demandée.


## TEST 18 — Krank · **PASS**

### La saisie

`Anträge → ☎ TELEFONISCH GEMELDET — ABSENZ ERFASSEN`, avec sa règle affichée :
« **Krankmeldungen gelten sofort** (auch Einsatzleitung) ».

```
🤒 T14-MA-C · Krankmeldung (AU) · 2026-08-17 → 2026-08-21 · GENEHMIGT
telefonisch gemeldet — erfasst von Administrator
« Erfasst — gilt sofort und fließt in die Planung ein »
```

### Le verrou, mesuré des deux côtés

| Jour visé | Dans la période ? | Résultat |
|---|---|---|
| mardi 18.08 | **oui** | `⛔ T14-MA-C kann nicht eingeplant werden — Krank · 17.08.26 – 21.08.26` · champ **vidé** |
| **dimanche 23.08** | **non** | **nom accepté et conservé** |

Le refus **nomme la période exacte**, pas seulement l'interdit : l'Einsatzleitung
sait *quand* la personne redevient disponible, sans aller la chercher ailleurs.
C'est la même qualité de message qu'au TEST 17 — un refus qui renseigne au lieu
de seulement barrer.

### Une quatrième leçon d'instrument

Mes essais sur le samedi renvoyaient le refus, et j'ai failli y voir un défaut
« le blocage ignore le jour ». La vérification a montré que **`Di` et `Sa`
étaient tous deux actifs** (`daychip on`) : ma ligne visait encore le mardi.
Le refus était juste.

En créant la Schicht par la **colonne du dimanche** — `jourActif: ["So"]`, sans
ambiguïté — le nom passe. C'est la quatrième fois de cette campagne que mon
terrain, et non l'app, produisait le symptôme. La règle vaut d'être écrite :
**avant de conclure à un défaut de règle métier, vérifier sur quel objet la
saisie porte réellement.**

### Non joué

La tentative **par API directe** (contourner l'écran) n'a pas été faite ici.
Le TEST 2 a établi le cloisonnement serveur sous vrais JWT pour `state:lohn` ;
ce cas-ci n'a pas été rejoué et n'est donc pas compté.


## TEST 19 — Urlaub · **PASS** sur le blocage

```
🏖 T14-MA-B · Urlaub / Abwesenheit · 2026-08-24 → 2026-08-28 · GENEHMIGT
```

Planification tentée le mardi 25.08 — **jour actif unique**, sans ambiguïté
cette fois :

```
⛔ T14-MA-B kann nicht eingeplant werden — Urlaub genehmigt · 24.08.26 – 28.08.26
```

Le motif dit **« Urlaub genehmigt »**, pas seulement « absent » : c'est la
**décision** qui bloque, et elle est nommée. Un congé demandé mais non accordé
ne barre rien — ce que le verrou traduit littéralement
(`x.status === "genehmigt"`).

### Le circuit du document

Les cinq étapes du scénario existent, et le code les numérote lui-même :

> « la VORLAGE officielle téléversée par la Verwaltung — le MA la télécharge
> (1), la remplit (2), la re-téléverse ci-dessous (3), envoie (4) et suit le
> statut (5). »

La Vorlage vit dans `state:verwaltung.urlaubVorlage`, le bouton
« 📥 Offizielle Vorlage herunterladen » la sert au Mitarbeiter, et un second
modèle imprimable **pré-rempli des champs déjà saisis** est proposé à côté.
**Je n'ai pas joué le téléversement de fichiers** : c'est vérifié au code, pas
à l'écran, et compté comme tel.

### Les statuts, et le défaut n°69 qu'ils portent

`ANTRAG_STATUS = [beantragt · kollege · pruefung · rueckfrage · genehmigt ·
abgelehnt · abgezogen · umgesetzt]` — le scénario demande
`eingereicht → in Prüfung → genehmigt`, qui s'y retrouvent.

Le commentaire du module garde une leçon qui dépasse ce test :

> « OFFEN voulait dire "pas encore décidé". Ça devrait vouloir dire "quelqu'un
> doit encore agir". […] Mesuré en production : « SCHICHT-TAUSCH (0 offen) »
> alors que DEUX demandes attendaient un geste. […] **On renverse la
> définition. Ce qui est CLOS se nomme** ; tout le reste attend quelqu'un.
> Ainsi un état ajouté demain est OUVERT par défaut : il se voit, au lieu de
> disparaître. »

C'est le bon sens du défaut : une liste de « ce qu'il reste à faire » doit
pécher par excès, jamais par défaut.


## TEST 20 — Reset des Urlaubstage · **PASS** après correction

### La non-double-exécution, résolue par construction

Le scénario demande : *« exécution automatique · absence de double exécution ·
comportement si le job est lancé deux fois »*. La réponse de l'app est plus
solide qu'un verrou :

> « le verfall lui-même est **DÉRIVÉ à la lecture** (`urlaubRest` : idempotent
> par construction, rien ne s'exécute deux fois) ; ICI on le **DOCUMENTE** au
> Verlauf, UNE seule fois par année (marque anti-double dans le magasin). »

**Il n'y a rien à exécuter.** Le solde n'est pas un champ qu'un job remet à
zéro — c'est un calcul. Un job qui tournerait mille fois ne pourrait pas
décompter deux fois un report qui n'est jamais écrit. Seule la *trace* au
Verlauf est écrite une fois, avec sa marque.

Mesuré : `urlaubRest` appelé trois fois de suite rend `24 · 24 · 24`, et le
`konto` n'est **jamais muté par la lecture**.

### DÉFAUT n°132 — deux dates pour le même droit, sur le même écran

L'écran du Mitarbeiter portait, **à quatre lignes d'écart** :

```
Übertrag aus 2025 (verfällt 31.03.2026)          ← la ligne du report
Resturlaub aus dem Vorjahr verfällt am 30.03.    ← la note en dessous
```

La logique ne connaît qu'une date :

```js
uebertragGueltig → now < `${jahr}-03-30T00:00:00`
```

Le report expire **le 30 mars au matin** — le 29 est le dernier jour où il
compte. Mesuré au banc : `29.03 → 29 Tage`, `30.03 09:00 → 24 Tage`.

**Pourquoi ce jour compte.** Un Mitarbeiter qui lit « 31.03 » sur *son* écran
peut poser un congé le 30 en croyant son report encore valable, et le voir
décompté de son droit courant. Sur un solde de congés, un jour d'écart est un
**litige**, pas une coquille.

Le projet le savait : `logic.js` porte « CORRECTION 04.08 : le code disait
31.03 — le Wortlaut fait foi (30.03) ». **La logique a été corrigée ce
jour-là ; l'affichage du Mitarbeiter ne l'a pas suivi**, et deux commentaires
ont continué de propager l'ancienne date (`roles.js`, `VerwaltungBereich.jsx`)
— d'où le risque qu'un futur écran la reprenne de bonne foi.

Même famille que le n°107 et le S-087 : le libellé et la règle divergent. Ici
c'est le libellé qui **promet un jour de plus que la règle n'accorde**.

9 mesures neuves (`n132-verfall-eine-einzige-datum.test.js`), dont une qui
refuse toute date `31.03` servie comme règle ailleurs dans l'écran.

---

## TEST 21 — Recherche Mitarbeiter dans le Lohn · **PASS**

Mesuré à l'écran, `Stundenlöhne`, champ « Mitarbeiter suchen … » : la saisie
`T4-MA` fait passer le tableau de **70 lignes à 1**, exactement
`T4-MA-STORNO`. Le Nachweis, le Lohn-Monat et l'AZK partagent le même
sélecteur de Mitarbeiter (70 entrées, même ordre) — un seul choix, cohérent
d'un onglet à l'autre.

---

## TEST 22 — Grundlohn et Funktionszusatz · **PASS** après correction (n°133)

Mesuré en production sur `T14-MA-C`, Grundlohn **15 €/h**, barème individuel
posé à +0 / +1 / +2 :

| Fonction | Zusatz | Taux affiché | Title de la cellule |
|---|---|---|---|
| 100 SI | +0 | **15 €/h** | `15 € + 0 € = 15 €/h` |
| 150 SA | +1 | **16 €/h** | `15 € + 1 € = 16 €/h` |
| 400 ATWS B | +2 | **17 €/h** | `15 € + 2 € = 17 €/h` |

La formule `Stundenlohn = Grundlohn + Funktionszusatz` est vérifiée à l'écran,
et le Nachweis la décompose en deux lignes distinctes (`Grundlohn 7,5 h ×
15,00 €` puis `100 – SI 7,5 h × 7,00 €`).

**Défaut n°133** — l'écran qui règle la paie ne montrait pas la paie. Les
treize colonnes de fonction affichaient un point muet : le Lohn-Manager
réglait les deux termes d'une addition sans jamais voir la somme. `rateFor`
calculait pourtant ce nombre depuis toujours. Corrigé, déployé, remesuré.

---

## TEST 23 — Codes des fonctions · **PASS**

Les treize codes sont à l'écran, code et libellé séparés :
`100 SI · 150 SA · 175 SA W · 200 ARB · 225 ARB W · 250 BE · 275 MO LF ·
300 SAS · 325 BÜP · 350 HBÜP · 375 HIB · 400 ATWS B · 425 WS HFE`.

---

## TEST 24 — UP · Krank · Urlaub · Feiertag · **PASS**

La règle est affichée en tête de l'écran, mot pour mot : « UP, Krank, Urlaub
und Feiertag erhalten NIE einen Zusatz — nackter Grundlohn. »

Mesure du calcul : ces quatre catégories n'ont **pas de code de fonction**
(`funktionsCode → null`), donc `zusatzFuer → 0` et `rateFor → 15 €` = le
Grundlohn nu, là où `400 ATWS B` rend 24 € avec le même barème.

*Note.* `nurGrundlohn(s)` existe dans `lib/funktionen.js` et n'est appelé que
par des tests. Ce n'est pas un défaut — la règle est tenue par construction —
mais c'est un garde documentaire, pas un verrou actif.

---

## TEST 25 — Vertragsart · **PASS**

Les six volumes sont modifiables, aucun n'est figé : `Geringfügig 36 h (SAKRA)
· Geringfügig 40 h · Teilzeit 80 h · Teilzeit 100 h · Werkstudent 80 h ·
Vollzeit 168 h`, chacun avec sa valeur de catalogue en placeholder.

Preuve de modifiabilité : `Teilzeit 80 h` porté à **85** → le menu Vertrag
affiche immédiatement « Teilzeit 80 h → 85 h » partout. Valeur restaurée.

---

## TEST 26 — Lohnsteuer · **PASS** après correction (n°134) · une réserve

StKl 1–6 : enregistrée, modifiable, appliquée au bon Mitarbeiter, et présente
dans les exports de paie (CSV et DATEV portent `ma.steuerklasse`).

**Défaut n°134 — la paie changeait sans laisser de trace.** StKl de
`T14-MA-C` passée à 3 à 03:32 ; à 03:34 la dernière entrée du Verlauf datait
de 03:02 et le mot « Steuerklasse » était absent du journal entier — alors que
cet écran promet « Jede Entscheidung der App steht hier ».

La portée dépassait la StKl : **tout** ce qui passe par `setStammdaten`
échappait au journal — le **Grundlohn lui-même**, les Zusätze, le taux fixe
par fonction, la Vertragsart, la règle ÜZ, les volumes. Un salaire pouvait
passer de 15 à 25 €/h sans une ligne.

Huit portes sont désormais tracées. Vérifié à l'écran :
`💶 Lohn · grundlohn geaendert · 1 → 15 · mitarbeiter: T14-MA-C · einheit: EUR/h`.
Une seule entrée par changement réel — la frappe « 1 » puis « 18 » n'en écrit
qu'une, la valeur d'avant étant prise au focus et comparée au blur.

*Correction dans la correction :* la première version rangeait le nom dans
`details`. Mesuré à l'écran, le journal disait « grundlohn geaendert 15 → 18 »
**sans dire de qui** — `refText` ne rend que `ref`. C'est mot pour mot le
n°129, refait une semaine plus tard ; c'est la mesure qui l'a rattrapé.

**Réserve — pas de clôture de période.** Le module fiscal complet (Steuer-ID,
Kinderfreibetrag, Kirchensteuer, Bundesland, Freibetrag, Faktor, période de
validité) n'existe pas ; la spec le conditionne à « si implémenté ». Mais la
clause « un changement ne doit pas modifier rétroactivement une période
clôturée » ne peut pas être tenue : il n'existe **aucun Monatsabschluss** qui
fige les taux, et l'écran annonce « Änderungen wirken sofort ». Un taux changé
aujourd'hui rejoue les mois déjà payés dans Monat & Statistik. Le n°134 en
atténue l'effet — tout changement est daté et nommé — mais **créer une clôture
de période est une décision métier, pas une correction technique.**

---

## TEST 27 — AZK · **PASS** après correction (n°135)

Contrat **Teilzeit 80 h**, mesures du calcul :

| Ist | Aufbau | Abbau | AZK NEU |
|---|---|---|---|
| 75 h | **0** | 5 | −5 (Unterdeckung signalée) |
| 80 h | **0** | 0 | 0 |
| 90 h | **10** | 0 | +10 |

L'Abbau reprend exactement ce qui a été mis : 90 h puis 70 h → le compte monte
à 10 puis retombe à 0, le NEU d'un mois étant le Vormonat du suivant.

**Le ledger**, mesuré à l'écran sur `T4-MA-STORNO` (80 h au contrat, 7,5 h
faites) — les cinq champs demandés y sont, plus l'auteur :

| DATUM | BEWEGUNG | STD. | GRUND | AUTOR | SALDO DAVOR | SALDO DANACH |
|---|---|---|---|---|---|---|
| 2026-08 | AZK Abbau | −72,5 | Ist 7,5 h unter Soll 80 h (Vertrag) | System (berechnet) | 0 | −72,5 |

Sans contrat, l'app ne calcule rien et le dit : « Kein Vertrag hinterlegt — das
AZK rechnet erst, wenn die Vertragsart gesetzt ist. »

**Défaut n°135** — le motif parlait une autre langue que son tableau. La ligne
affichait « Ist **7.5** h » avec un point décimal, à deux colonnes d'un
« −72,5 » à la virgule. Les colonnes passent par le formateur de l'écran ; le
motif était la seule chose que le calcul écrivait en toutes lettres, et il
interpolait le nombre brut. Sur un Stundenzettel allemand qui part au
Steuerberater, le point décimal n'est pas une coquille : c'est un séparateur
de milliers. Corrigé, déployé, remesuré : « Ist 7,5 h unter Soll 80 h ».

---

## TEST 28 — Zuschläge · **PASS**

Les quatre sont configurés, et le champ vide **dit** ce qu'il hérite (contrairement
au n°133) : `ÜZ 25 % (vide → placeholder 25) · NZ 25 % · SZ 50 % · FZ 125 %`.

**Preuve de propagation, prédite puis mesurée.** Sur `T4-MA-STORNO`, 7,5 h à
22 €/h (Grundlohn 15 + Zusatz 7) = 165 €. SZ porté de 50 % à **60 %** →
le Nachweis affiche `SZ – 60 % · 7,5 · 99,00 €` et le total passe de 247,50 €
à **264,00 €**. Le Zuschlag porte donc sur le taux complet, pas sur le seul
Grundlohn. Valeur restaurée à 50 %.

---

## TEST 29 — Ausfallschicht dans le Lohn · **PASS**

Table de `statusWirkung`, mesurée :

| Statut | zählt | Lohn | Zuschläge | Kraftstoff |
|---|---|---|---|---|
| Schicht normale | ✓ | ✓ | ✓ | ✓ |
| Storniert | ✗ | ✗ | ✗ | ✗ |
| Ausfallschicht (décision ouverte) | ✗ | ✗ | ✗ | ✗ · *pending* |
| Ausfallschicht **bezahlt** | ✓ | ✓ | **✗** | ✗ |
| Ausfallschicht **unbezahlt** | ✗ | ✗ | ✗ | ✗ |

`gelöscht` n'est pas un statut : la Schicht disparaît par cascade (TEST 5).

Le cas sensible — *Ausfall bezahlt paie sans Zuschläge* — est la règle §2.7 par
défaut, avec une option assumée pour l'outrepasser
(`konfig.ausfallBezahltZuschlaege`). Elle a bien son consommateur
(`logic.js:160`) et l'écran annonce lequel des deux s'applique
(« inkl. Zuschläge. » / « ohne Zuschläge. ») — pas de règle sans déclencheur ici.

---

## TEST 30 — Klärung Lohnmanager / Einsatzleiter · **PASS** après correction (n°136) · une réserve

Circuit complet joué à l'écran, en production, sur un cas réel proposé par
l'app elle-même (elle détecte les Schichten non confirmées : 3 candidats).

| Étape | Écran | Statut obtenu |
|---|---|---|
| Fall anlegen | Lohn · Klärung | KLÄRUNG ERFORDERLICH |
| Frage an Einsatzleitung | Lohn · Klärung | **FRAGE GESENDET** |
| réception | **Durchführung** — « KLÄRUNGEN DES LOHNBÜROS (1) » | — |
| Antwort | Durchführung | **ANTWORT ERHALTEN** |
| ✔ geklärt | Lohn · Klärung | **GEKLÄRT** |
| 💶 für Lohn freigeben | Lohn · Klärung | **für Lohn freigegeben** |

Le circuit **force l'ordre** : tant que le statut est « Frage gesendet », le
bouton « geklärt » disparaît et l'écran dit « Wartet auf Antwort der
Einsatzleitung ». On ne peut pas clore sans réponse.

Tout est au Verlauf, avec acteur et transition : `lohnklaerung beantwortet`
(Frage gesendet → Antwort erhalten), `lohnklaerung geklaert`, `lohnklaerung
freigegeben`.

**Défaut n°136 — le journal disait « b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa ».**
Le sujet (qui, quel mois, quelle Schicht) était rangé dans `details`, que
l'afficheur ne rend pas ; `ref` ne portait que l'UUID.

**Troisième fois dans ce projet** : n°129, puis le n°134 dans sa première
version, puis celui-ci. Relevé au moment de corriger : **38 émissions dans
7 fichiers** passent un identifiant nu — unterkunft (17), fahrgemeinschaft
(12), entscheidungen, material, verwaltung, klaerung, kraftstoff.

Corrigé **à la lecture**, pas aux 38 émissions : le journal est append-only,
les 158 entrées déjà écrites portent cette forme et aucune correction
d'émetteur ne les réparerait. Vérifié à l'écran après déploiement —
`name: T4-MA-STORNO · monat: 2026-08 · schicht: T11-BAU-NACHTRAG · #b5df3f5b`,
et l'entrée « geklaert » porte en plus la décision prise. L'export CSV
sortait le même UUID dans sa colonne « Bezug » : corrigé aussi.

**Réserve — le destinataire ne se choisit pas.** Le TEST 30 demande de
« sélectionner l'Einsatzleiter ». La question part au **rôle**
(`melde({ an: "dispo:einsatzleiter" })`), pas à une personne. C'est conforme
au Wortlaut du Bloc 13 (« Frage an die Einsatzleitung ») et cela évite qu'une
question reste bloquée sur un absent — mais sur une Schicht donnée, c'est
l'Einsatzleiter **de cette Schicht** qui sait, et l'envoi au groupe dilue la
responsabilité. **Ajouter un destinataire nominatif est un choix métier**, pas
une correction technique : il attend l'arbitrage de le propriétaire.

---

## TEST 31 — Bürolohn · **PASS** après correction (n°137)

Büro est un compte séparé, et l'écran le dit : « Baustelle und Büro werden
GETRENNT gerechnet. Büro folgt dem, was der Lohnmanager erfasst und VALIDIERT —
nur validierte Stunden zählen. Grundlohn oder Fixgehalt, kein Funktionszusatz,
keine Zuschläge. » Export **DATEV (Büro)** distinct.

Les cinq réglages demandés existent : `MODUS (Stundenlohn | Fixgehalt/Monat) ·
FIX €/MONAT · SOLL/TAG · SOLL/WOCHE · SOLL/MONAT`.

Configuré sur `T14-MA-B` : Fixgehalt **3000 €**, Soll/Monat **168 h**, puis
saisie d'une journée à **6 h** — très en dessous du Soll.

| Étape | Büro (H) | Büro (€) |
|---|---|---|
| après saisie, non validée | « — **+6** » | **3000,00 €** |
| après « Validieren » | **6** | **3000,00 €** |

**Le salaire fixe ne bouge pas** parce que les heures diffèrent — la clause du
test est tenue, avant comme après validation. Et la notation « — +6 » distingue
à l'œil les heures *saisies* des heures *validées* : seules les secondes comptent.

Les trois gestes du Lohnmanager sont là : **saisir** (Erfassen), **corriger**
(×), **valider** (Validieren → « ✓ ADMIN »).

**Défaut n°137 — un identifiant se faisait passer pour un nom, sur la paie.**
La colonne MITARBEITER affichait `22zxqsj` — aucun des 70 Mitarbeiter : la
personne a quitté les Stammdaten, ses heures sont restées, et le récapitulatif
leur attribuait **135,00 €**. Le repli `{(m && m.name) || e.maId}` faisait
passer l'ID pour un nom, silencieusement. Sur cet écran on **valide des heures
qui deviennent de l'argent** : approuver une ligne de paie sans savoir à qui
elle va est un défaut de contrôle, pas d'affichage.

Balayage de famille : les deux tableaux de l'écran portaient le même repli, tous
deux corrigés. La correction ne restaure pas le nom — il n'existe plus — elle
dit qu'il manque, seule chose vraie, et garde l'identifiant pour retrouver
l'enregistrement. Vérifié à l'écran (chunk `index-DMpd5S4F.js` confirmé chargé) :
`⚠ UNBEKANNT · 22ZXQSJ` dans les deux tableaux, `T4-MA-STORNO · 247,50 €` intact
à côté.

---

## TEST 32 — Mitarbeiter Büro + Baustelle · **PASS** sur la séparation · **une divergence assumée** sur « Gesamt »

Même Mitarbeiter, les deux natures d'heures. Mesuré à l'écran sur
`T4-MA-STORNO` (7,5 h de chantier déjà présentes, 4 h de bureau ajoutées et
validées) :

| Mitarbeiter | Baustelle (h) | Baustelle (€) | Büro (h) | Büro (€) |
|---|---|---|---|---|
| T4-MA-STORNO | 7,5 | **247,50 €** | 4 | **60,00 €** |

**La séparation est prouvée par les chiffres eux-mêmes.** Le même homme est
payé 22 €/h sur le chantier (Grundlohn 15 + Zusatz 100 SI 7) **avec** le SZ à
50 % → 247,50 €. Au bureau, 4 h donnent **60,00 € = 4 × 15 €**, soit le
Grundlohn **nu**. Si les bases étaient mélangées, le bureau aurait rendu
4 × 22 = 88 €, ou aurait porté le Zuschlag. C'est exactement la règle affichée :
« Grundlohn oder Fixgehalt, kein Funktionszusatz, keine Zuschläge ».

Le voisinage le confirme : `T14-MA-B` en Fixgehalt reste à 3000,00 € quelles
que soient ses heures, sur la même page, sans contaminer les autres lignes.

### La divergence, et pourquoi je n'ai rien corrigé

Le TEST 32 demande d'afficher **Gesamt**. Il n'existe pas — et son absence est
**délibérée**. `BueroTab.jsx:258` porte la décision, datée :

> « n°143 (09.08) : la colonne « Gesamt » est RETIRÉE. Baustelle et Büro sont
> deux paies indépendantes, avec deux Nachweise et deux exports ; les
> additionner suggérait un total qui n'existe dans aucun document officiel. »

La valeur est pourtant calculée : `ventilation()` rend bien
`gesamt: { stunden, betrag }`. J'ai d'abord pris cela pour un défaut de la
famille « une valeur que personne ne lit » — puis j'ai lu les quatre lignes
au-dessus du tableau.

**Le Wortlaut fait foi.** Réintroduire la colonne aurait annulé une décision de
le propriétaire pour satisfaire un test. Aucune modification n'a été faite.
**Arbitrage attendu :** soit le TEST 32 accepte que « Gesamt » n'existe pas
(et la clause tombe), soit le n°143 est révisé — mais c'est un choix métier,
et il n'appartient pas à cette campagne de le trancher seule.

---

## TEST 33 — Vorlage-Nachweis · **PASS** après correction (n°138)

Comparé à `docs/VORLAGE-NACHWEIS.md`, sur **deux configurations opposées**.

### Config A — `T4-MA-STORNO` (chantier, dimanche, contrat 80 h)

| §1 En-tête | mesuré |
|---|---|
| Mitarbeiter / Monat / Jahr | `T4-MA-STORNO` · `August 2026` · `2026` |
| Stand – Arbeitsvertrag | **Teilzeit 80 h** (suit la Vertragsart posée) |

**§2 Damier** — 18 colonnes : les 13 codes + UP · KRANK · URLAUB · FEIERTAG ·
BÜRO. `7,5` sous `100 SI`, le reste à `—`.

**§3 Tableau journalier** — `So · 16.08. · 100 SI · 08:00 · 16:00 · Pause 0,5 ·
Std. 7,5 · SZ 7,5 · T10-BAU-CONFIRM · VMA —`. Fonction jamais sans son code
(Wortlaut 35), Pause appliquée, part de Zuschlag ventilée dans la bonne colonne.

**§4 Lohnkosten** — et l'arithmétique se recompose entièrement :

    Grundlohn      7,5 × 15,00 €  =  112,50 €
    100 – SI       7,5 ×  7,00 €  =   52,50 €   ← le Funktionszusatz, sur sa propre ligne
                                      165,00 €
    SZ – 50 %      7,5            =   82,50 €   ← 50 % de 165,00
    Lohnkosten-Gesamt                 247,50 €

**AZK** — Soll 80 · Ist 7,5 · Abbau 72,5 · NEU −72,5 · Unterdeckung signalée,
plus le journal du n°135.

### Config B — `T14-MA-B` (que des congés, aucun taux)

Cinq jours d'Urlaub (24→28.08), 40 h, colonne URLAUB du damier = 40, chaque
ligne portant `Urlaub` en Baustelle et **aucun Zuschlag** — le TEST 24 reconfirmé
sur pièce.

**Défaut n°138 — un zéro qui ne disait pas pourquoi il était zéro.** Ce
Stundenzettel officiel annonçait `Grundlohn 40 h × 0,00 € = 0,00 €` puis
`Lohnkosten-Gesamt 0,00 €`. Le calcul est juste — ce Mitarbeiter n'a aucun
Grundlohn réglé — mais sur un document qui part au Mitarbeiter et au
Steuerberater, quarante heures de congés payées à néant se lisent comme une
erreur de paie, ou ne se lisent pas du tout.

Ce qui le rendait indéfendable : **le panneau AZK, à droite de celui-ci, sur la
même page**, dit déjà exactement cela quand il lui manque un contrat. Deux
panneaux voisins, deux traitements du même silence.

*Balayage de famille* : un compteur existait — `ohneSatz` (`logic.js:198`),
affiché au Lohn-Monat — mais il compte les **Einsätze**. `T14-MA-B` n'a que des
catégories : aucune vacation, donc aucun signalement. Personne ne couvrait les
catégories payées (Urlaub, Krank, Feiertag, UP) sans taux, et le Nachweis se
taisait dans les deux cas. La correction porte sur le document et regarde le
**total**, pas l'origine des heures — elle couvre donc les deux.

Vérifié à l'écran (chunk `index-h3fYqMKh.js`, service worker forcé) :

    Lohnkosten-Gesamt                 0,00 €
    Kein Stundensatz hinterlegt — die Stunden stehen, der Lohn rechnet erst,
    wenn der Grundlohn (Stundenlöhne) gesetzt ist.

Non-régression mesurée : `T4-MA-STORNO`, payé 247,50 €, n'affiche **aucun**
avertissement.

---

## TEST 34 — Plusieurs PDF dans une Tank-Anfrage · **PASS** après correction (n°139)

Anfrage réelle créée à l'écran depuis la vue Mitarbeiter de `T4-MA-STORNO` :
assistant en 5 étapes (SCHICHT → START → UMWEGE → FAHRZEUG → SENDEN).

Au passage, le calcul est exact : `Hauptstr. 12, 67059 Ludwigshafen` →
`Bahnhofstr. 5, 67346 Speyer` aller-retour = **≈ 43,6 km**, × 8 l/100 km
= 3,49 l ≈ **6,98 €**. Et l'étape Fahrzeug signale d'elle-même
`DA-AB 2070 · ⛔ TÜV abgelaufen — bitte melden`.

**Défaut n°139 — une seule pièce jointe par Anfrage.** Le premier PDF
s'attachait, puis le bouton « 📎 Dokument anhängen » **disparaissait** :
`{datei ? <span/> : <button/>}` — un seul état, un seul fichier. Le second PDF
était impossible sans supprimer le premier. Un plein en deux tickets, ou un
ticket plus une facture, ne passaient pas.

*Le module savait déjà le faire — de l'autre côté.* `belegEinreichen` porte
depuis longtemps « dateiId reste le premier (compat), dateien porte la liste
complète », et deux écrans lisent ce patron (`LeitstandBelege:81`,
`MeineAnfragen:256`). Seule l'Anfrage était restée au singulier. La correction
applique le **même contrat** : `dateiId` garde le premier fichier pour tout ce
qui le lit déjà, `dateiIds` porte la liste — aucune Anfrage déjà envoyée ne
change de forme.

**Second défaut, trouvé en corrigeant le premier.** Côté Disposition, la garde
« Vor der Entscheidung öffnen » ne surveillait que `a.dateiId`. Passée à
plusieurs documents, elle serait devenue **décorative dès le deuxième ticket** :
on libère un montant en n'ayant vu qu'une partie de ce qui le justifie. Elle
exige désormais que **chacun** ait été ouvert, et affiche le compte.

### Les cinq exigences, mesurées

| Exigence | Mesure à l'écran |
|---|---|
| upload | `📎 beleg-1.pdf ✕` · `beleg-2.pdf ✕` · `beleg-3.pdf ✕` |
| stockage | les trois survivent à l'envoi et au changement de vue |
| suppression **avant** envoi | ✕ sur le n°2 → **le bon** part, 1 et 3 restent |
| consultation **après** envoi | côté Disposition : trois liens `▾` ouvrables |
| lien avec la même Anfrage | tous rattachés à `T4-MA-STORNO · T10-BAU-CONFIRM` |

Vérifié après déploiement (chunk `index-BIYtTt7W.js`, service worker forcé) :

    ANFRAGEN — FREIGABE (1 offen)
    📎 TEST34-beleg-1.pdf ▾  📎 TEST34-beleg-3.pdf ▾  📎 TEST34-beleg-2.pdf ▾
    VOR DER ENTSCHEIDUNG ÖFFNEN (0/3)
    Vorschlag 6,98 €   [✓ Annehmen]  [✕ Ablehnen]

Le bouton d'ajout reste visible et change de libellé au deuxième document
(« Weiteres Dokument anhängen »), borné à 10 par Anfrage, borne annoncée.

---

## TEST 35 — OCR Multitank · **PASS-MESURE** · une part non jouée à l'écran

Les cinq entrées demandées sont couvertes par l'implémentation, et chacune a
son mécanisme nommé :

| Entrée du test | Mécanisme |
|---|---|
| un ticket | `erkenneBetrag` → `ocrBetragAusText` |
| plusieurs tickets dans un PDF | `pdfZuBildern` — **une page = un ticket potentiel** |
| plusieurs PDF | `erkenneDateien(dateien)` boucle sur le lot, images et PDF mélangés |
| PDF multipage | jusqu'à `PDF_MAX_SEITEN = 8` |
| Multitank | `betraege` = tous les montants des lignes à mot-clé |

**Mesuré** sur `ocrFelderAusText`, fonction pure, avec trois textes de ticket :

    ticket ARAL net      betrag 89,50 · betraege [89,50]
                         datum 2026-08-12 · station ARAL · DIESEL · 42,15 L
                         ticketNr 4471902 · fahrzeug DA-AB 1100 · EUR
                         unsicher []                        ← rien à valider

    Multitank SHELL      betraege [41,20 · 27,80 · 12,50 · 81,50]
                         → quatre montants détectés SÉPARÉMENT
                         unsicher [menge, ticketNr, fahrzeug]

    mauvaise qualité     betrag null · betraege []
                         unsicher [betrag, datum, station, kraftstoff,
                                   menge, ticketNr, fahrzeug, waehrung]
                         → les huit champs demandent une validation

La clause « le système doit demander une validation lorsque l'OCR est
incertain » est tenue par `unsicher`, affiché sur **deux** écrans :
`LeitstandBelege:105` (« ⚠ unsicher: … ») et `MeineAnfragen:152`
(« ⚠ unsicher — bitte manuell prüfen: … »).

Un document totalement illisible ne disparaît pas non plus en silence :
`ungeleseneDateien` le range dans `nichtGelesen`, qui voyage **avec** la somme
— le code porte la trace du défaut passé : « sur trois photos dont une floue,
l'écran annonçait la somme des deux autres comme si elle était complète ».

### Ce qui n'a PAS été joué, et pourquoi

**L'OCR de bout en bout n'a pas été exécuté à l'écran.** Tesseract a besoin
d'une vraie image de ticket lisible ; les PDF que je fabrique pour ces tests ne
contiennent aucun texte rendu. J'ai donc mesuré la logique de lecture (pure et
déterministe) et vérifié le câblage de l'affichage, **sans** faire tourner le
worker sur une image réelle. Ce test est marqué **PASS-MESURE**, pas
PASS-JOUÉ : un banc vert n'est pas un écran.

Pour le clore complètement il faudrait déposer une vraie photo de Tankbeleg
dans l'app — c'est une minute de manipulation humaine, avec un ticket réel.

---

## TEST 36 — Tank-Anfrage sans confirmation · **NON CONCLU**

La règle existe et elle est exacte — `KraftstoffAnfrage.jsx:221` :

```js
// Bloc 17 : la porte de CONFIRMATION — pas de Tank-Anfrage pour une
// Schicht non confirmée (blocage + notification + chemin étape ①).
if (s && !s.bestaetigt) {
  setFehler("Diese Schicht ist noch NICHT bestätigt — erst bestätigen, dann Kraftstoff anfragen.");
  toast("Schicht zuerst bestätigen (Meine Schichten)", "warn");
  setSchritt(1); return;
}
```

Blocage, message qui dit quoi faire, et retour à l'étape ① : exactement ce que
le test demande. La source de `bestaetigt` est propre
(`hooks.js:190` — `bst === "bestaetigt"`).

**Mais je n'ai pas pu l'ATTEINDRE à l'écran, et je ne la déclare donc pas PASS.**

Deux tentatives, deux impasses :

1. `T14-MA-C` a bien une Schicht non confirmée (23.08, `T18-BAU-NACH-KRANK`,
   listée comme candidate au TEST 30). Mais l'assistant lui répond **« Keine
   anstehende Schicht gefunden »** — aucune Schicht ne lui est proposée, donc
   la porte n'est jamais franchie. *Pourquoi cette Schicht est absente de la
   liste reste à établir* : `wirk.fuel`, fenêtre de dates, ou semaine non
   chargée — je ne l'ai pas déterminé et je ne l'invente pas.

2. `T4-MA-STORNO` : l'Anfrage sur `T12-A` (15.02.27) est **passée**
   (EINGEREICHT · 04:52). Vérification faite au Wochenplan avant de crier au
   défaut : `T12-A · T4-MA-STORNO · **✓ 1/1**` — **la Schicht est confirmée**,
   l'Anfrage devait donc passer. Aucun défaut ici.

**Ce qu'il reste à faire :** planifier une Schicht neuve (elle naît « offen »)
et tenter l'Anfrage dessus — c'est littéralement l'énoncé du test, « planifie un
Mitarbeiter sans confirmation ». Une manipulation, deux minutes.

*Objets créés par cette tentative :* deux Anfragen `T4-MA-STORNO` en attente de
Freigabe (`T10-BAU-CONFIRM` et `T12-A`, 6,98 € chacune), à nettoyer.

---

## TEST 37 — Adresses Tank · **PASS** après correction (n°140)

**Défaut n°140 — le repli rouvrait la frontière.** `geocode` interroge
Nominatim avec `countrycodes=de` : une adresse étrangère n'en sort pas. Mais
quand il ne trouve rien, il se rabat sur Photon — et **ce repli partait sans
aucun filtre de pays**. Mesuré en direct depuis le navigateur de production :

| adresse | Nominatim (`countrycodes=de`) | Photon (repli, avant correction) |
|---|---|---|
| `10 Rue de Rivoli, 75004 Paris` | rien | **TROUVÉ · countrycode FR** |
| `Bahnhofstrasse 1, 8001 Zürich` | rien | **TROUVÉ · countrycode CH** |
| `Bahnhofstr. 5, 67346 Speyer` | TROUVÉ | TROUVÉ · countrycode DE |

`adressePruefen` rendait donc « geprüft » pour Paris et Zürich, et la
Tank-Anfrage partait. Le Wortlaut demande l'inverse : *seule une adresse
réellement validée en Allemagne ouvre la Tank-Anfrage*. Concrètement, un
Ludwigshafen → Strasbourg passait au remboursement, dans une entreprise
ferroviaire allemande.

**Première famille du projet** : la règle est posée sur la porte principale, et
une porte de secours l'annule. Ce n'est pas le filtre qui manquait — il
existait, à un seul des deux endroits.

*Balayage de famille* : `photon.komoot.io` est appelé à **deux** endroits — le
repli de `geocode` et l'autocomplétion de l'assistant. Le second proposait des
rues suisses et autrichiennes dès la quatrième lettre : suggérer une adresse
qu'on refusera ensuite à l'envoi est une impasse qu'on tend soi-même à
l'utilisateur. Les deux corrigés dans le même commit, via le `countrycode` que
Photon expose (`FR` · `CH` · `DE`, relevé en production).

### Les six variantes, mesurées après correction

Deux gardes distinctes, et c'est leur **combinaison** qui tient :
`adresseGenau` juge la **forme** (Straße + Ort, n°76), le géocodage juge
l'**existence et le pays**.

| Variante | `adresseGenau` | géocodage | verdict |
|---|---|---|---|
| allemande réelle — `Bahnhofstr. 5, 67346 Speyer` | ✓ | geprüft (Nominatim DE) | **acceptée** |
| avec faute — `Banhofstrase 5, 67346 Speyr` | ✓ | geprüft (Photon DE) | acceptée |
| inexistante — `Zzzqxstrasse 999, 99999 Nirgendwo` | ✓ | **unbekannt** | **refusée** |
| **hors Allemagne** — `10 Rue de Rivoli, 75004 Paris` | ✓ | **refusé · pays FR** | **refusée** |
| ville seule — `Speyer` | **false** | — | **refusée** |
| incomplète — `Bahnhofstr.` | **false** | — | **refusée** |

La forme sans virgule est acceptée aussi (`Bahnhofstr. 5 67346 Speyer`) — c'est
prévu par la règle n°76.

*Sur le cas « avec faute » :* il passe, et c'est défendable — Photon corrige la
frappe et confirme que l'adresse est **en Allemagne**, ce que le test exige.
Refuser une faute de frappe sur une adresse réelle punirait le Mitarbeiter pour
une lettre.

---

## TEST 38 — Belegverlust · **PASS-MESURE** · écran non joué

Les six clauses du test ont leur mécanisme, et `belegverlustPruefung` les rend
toutes **explicitement** — ce ne sont pas des effets de bord :

    erzeugtSchuld: false           // jamais une dette automatique
    inErstattungStatistik: false   // hors des remboursements justifiés

Mesuré sur les cinq cas qui comptent :

| Cas | erlaubt | motif du refus |
|---|---|---|
| Tank-Manager, 1ᵉʳ du mois | **true** | — |
| Tank-Manager, **2ᵉ du même mois** | **false** | `bereits 1× in 2026-08 — Grenze 1/Monat` |
| **Mitarbeiter normal** | **false** | `Belegverlust kann NUR der Kraftstoff-Manager erfassen` |
| autre Mitarbeiter, même mois | true | la limite est **par personne**, pas globale |
| même Mitarbeiter, mois suivant | true | la limite est **mensuelle**, pas définitive |

`erzeugtSchuld` et `inErstattungStatistik` valent `false` dans **les cinq cas**,
y compris les refus — les clauses ③ et ④ du test ne dépendent donc d'aucune
branche.

**Archivage** (clause ②) : `belegverlustErfassen` range l'entrée dans
`S.belegverluste`, marque l'Anfrage (`belegVerlust: true`) et écrit au Verlauf
(`domaene: "kraftstoff", aktion: "belegverlust"`) avec le motif — qui est
obligatoire (« Der Grund ist Pflicht »).

Le refus **dit toujours pourquoi**, avec le compte et la limite réglée — c'est
la leçon du 09.08 (« un refus exige son motif »), appliquée ici : le message
n'annonce pas « nur EINMAL » en dur mais lit la règle configurée.

### Ce qui n'a PAS été joué

**L'écran.** Enregistrer un Belegverlust demande une *transaction* de carburant
existante (Anfrage → Freigabe → Auszahlung → Beleg), soit une chaîne complète à
monter. Je ne l'ai pas fait, donc ce test est **PASS-MESURE**, pas PASS-JOUÉ.
La logique est mesurée et exhaustive ; le parcours écran reste à jouer.

---

## TEST 39 — Argent à rembourser · **PASS** · joué de bout en bout

Cycle complet exécuté à l'écran en production, sur `T4-MA-STORNO`.

| Étape | Écran | Mesure |
|---|---|---|
| avance versée | Kraftstoff · Anfragen · « ✓ Annehmen » | **6,98 €** libérés, note de traitement **obligatoire** |
| Schicht non exécutée | Wochenplan KW 07/2027 · statut | `T12-A → **Storniert**`, motif au Verlauf |
| **détection** | Kraftstoff · ↩ Rückzahlungen | `ERKANNTE FÄLLE — GELD MUSS ZURÜCK (1)` — **automatique**, personne ne l'a signalée |
| remboursement demandé | « ↩ Rückzahlung anfordern » | passe en `OFFENE RÜCKZAHLUNGEN (1)` |
| montant ouvert | — | **6,98 €** |
| statut | — | `SCHICHT STORNIERT` · offen → erledigt |
| **non remboursé → argent manquant** | « ✗ Nicht zurückgezahlt → fehlendes Geld » | `ERLEDIGTE (3) · T4-MA-STORNO · 6,98 € · **FEHLENDES GELD GEBUCHT**` |

**Et la dette arrive bien chez le Mitarbeiter.** Vu depuis *sa* vue :

    MEIN KRAFTSTOFF-KONTO   −6,98 €
    Offene Differenz — wird mit der nächsten Freigabe verrechnet,
    sobald freigeschaltet.

Le compte est **le compte carburant**, pas le salaire : le code le dit
(« la dette part au KONTO carburant du MA — canal des bewegungen, jamais
mélangée au salaire »), et l'écran le confirme en annonçant la compensation sur
la **prochaine Freigabe**.

Trois issues sont offertes au Tank-Manager, jamais une seule :
`✓ Zurückgezahlt` · `⚖ Mit Lohn aufgerechnet` · `✗ Nicht zurückgezahlt →
fehlendes Geld`. Et la demande envoie au Mitarbeiter une notification de
priorité **kritisch**.

**Un Belegverlust ne suit pas cette logique** — établi au TEST 38 :
`erzeugtSchuld: false` et `inErstattungStatistik: false` dans les cinq cas
mesurés, refus compris.

### Preuve incidente de la correction n°139

Sur le même écran, les deux Anfragen en attente côte à côte :

| Anfrage | documents | bouton « ✓ Annehmen » |
|---|---|---|
| T10-BAU-CONFIRM | 3 PDF, garde `(0/3)` | **désactivé** |
| T12-A | aucun | actif |

La garde « ouvrir avant de décider » **bloque réellement la décision** — elle
n'est pas un simple avertissement. Avant le n°139 elle n'aurait surveillé que
le premier des trois documents.

---

## TEST 40 — Aperçu matériel en temps réel · **PASS-MESURE** · mouvement écran non joué

### Les quatorze statuts, mesurés

L'app en porte une trentaine, accumulés au fil des blocs ; `bestandslage.js`
les **lit** à travers neuf états réels (le fichier le dit : « on ne les
remplace pas — chaque mouvement enregistré les utilise — on les LIT à travers
les neuf »).

| statut du test | état réel | bloque l'article ? |
|---|---|---|
| im Lager | verfuegbar | non |
| reserviert · zugewiesen | reserviert | **oui** |
| unterwegs · umgebucht | unterwegs | **oui** |
| teilweise angenommen | geliefert | **oui** |
| abgelehnt · fehlgeschlagen | verloren | non |
| defekt | defekt | non |
| Rückgabe ausstehend | zurueck | non |
| zurück im Lager | verfuegbar | non |
| **storniert** | **verfuegbar** | non — §6.5, annuler **rend** l'article au stock |

**Une vérification qui a failli devenir une fausse accusation.** `angekommen`
et `angenommen`, pris tels quels, tombent au repli « verfuegbar » — ce qui
ferait réapparaître au stock un article déjà sorti. J'ai donc cherché **ce que
l'app écrit réellement**, et ces deux formes n'existent pas : elle écrit
`auf Baustelle`, `bei Mitarbeiter`, `vollständig angenommen` — tous
correctement classés en « geliefert ». Les noms du test ne sont pas ceux du
code.

Même contrôle sur `akzeptiert`, absent de la table : il signifie
« **Rückgabe** akzeptiert » — un retour accepté, donc l'article revient bien au
stock. Le repli est juste. **Aucun défaut ici.**

### Le « immédiatement », prouvé par construction

`bestandsLage` est une fonction **pure et dérivée** des positions, pas un
compteur stocké — et l'écran l'annonce : « Verfügbar = Gesamtbestand − aktuell
auf Baustellen/bei Mitarbeitern − als defekt zurückgegeben (**aus dem Verlauf,
in Echtzeit**) ».

Mesuré : un seul statut change, tout l'aperçu suit sans autre intervention.

    unterwegs → auf Baustelle    In Transit 2 → Geliefert 2   (gebunden reste 2)
    → storniert                  Verfügbar 3 → 5, gebunden 2 → 0

Un aperçu **dérivé** ne peut pas se désynchroniser : c'est une garantie plus
forte qu'un rafraîchissement, parce qu'il n'existe aucun état intermédiaire à
oublier de mettre à jour.

L'écran de tête est en place : `ARTIKEL IM LAGER 24 · AKTUELL DRAUSSEN 0 ·
UNTER MINDEST 0 · LAGERWERT 600,00 €`, et l'inventaire porte les colonnes
GESAMT · DRAUSSEN · DEFEKT · VERFÜGBAR · MINDEST.

### Ce qui n'a PAS été joué

**Un mouvement réel de bout en bout.** Les 24 articles du lager sont tous à
**0 Stück** : il n'y a rien à sortir. Le jouer demanderait de créer du stock de
test, donc d'ajouter des données à nettoyer. Ce test est **PASS-MESURE** ; la
logique est mesurée et le mapping vérifié statut par statut, mais le parcours
Ausgabe → réception → retour reste à jouer sur du stock réel.

---

## TEST 41 — QR Scan · **PASS-MESURE** · workflow écran non joué

### Résolution du scan — quatre entrées, quatre refus

`scanArtikel` accepte quatre formes et **refuse tout le reste** :

| Entrée | Résultat |
|---|---|
| deep-link `?mat=art-abc123def` | résolu |
| deep-link + unité `&unit=3` | résolu, `einheitNr: 3` |
| code court `M-123DEF` | résolu |
| id complet, ou suffixe ≥ 4 caractères | résolu |
| **mauvaise QR** (`https://example.com/promo`) | **null — refusé** |
| **matériel inconnu** (`?mat=art-nexistepas`) | **null — refusé** |
| vide, `null` | refusé |

### Double scan — la décision du 08.08, vérifiée

La règle est **par unité**, pas par article — c'est le corollaire trouvé ce
jour-là : « tenir le cône n° 7 empêchait de prendre le n° 8 ».

| Geste (unité 7 déjà sortie) | Verdict mesuré |
|---|---|
| **re-scanner l'unité 7 en sortie** | **« Diese QR-Einheit ist bereits ausgegeben »** |
| scanner l'unité **8** en sortie | autorisé — le voisin reste libre |
| retourner l'unité 7 | autorisé |
| **retourner une unité jamais sortie** | **« Diese QR-Einheit ist bereits im Lager »** |
| re-sortir l'unité 7 après son retour | autorisé — le cycle se referme |

Le refus est **nommé** dans les deux sens, et la même fonction sert à l'écran
(qui grise le bouton) et au repository (qui refuse l'écriture) : « UNE SEULE
FOIS LA RÈGLE », dit le code.

### Synchronisation avec l'Einsatztabelle

Elle est **structurelle**, pas recopiée : `materialDokumentVerlauf` fusionne en
un seul flux chronologique le plan (`quelle: "planung"`), les mouvements QR
(`quelle: "qr"`), les vérifications de retour et l'audit. Le commentaire pose
la règle : « Die Einsatzplanung bleibt die fachliche Planung. QR-Bewegungen
werden **zusätzlich** als unveränderliche Ereignisse eingeblendet. »

Les deux ne se remplacent donc jamais — et chaque mouvement QR dérive son
statut (`Ausgabe in Prüfung` · `bei Mitarbeiter` · `auf Baustelle` · `im Lager`
· `defekt`), ceux-là mêmes que le TEST 40 a validés.

### Ce qui n'a PAS été joué

**Attribution, transfert, retour, refus, défaut** sur le workflow réel. Comme au
TEST 40, les 24 articles du lager sont à **0 Stück** : il n'y a rien à scanner.
Le jouer demanderait de créer du stock et des étiquettes de test. **PASS-MESURE**,
donc — la logique de scan et de double scan est mesurée cas par cas, le parcours
physique reste à jouer.

### TEST 40 — complément à l'écran : le verdict passe de PASS-MESURE à **PASS**

Deux mesures d'écran sont venues compléter le banc, et elles corrigent deux
choses que j'avais écrites trop vite.

**① Le lager n'était pas vide.** J'avais écrit « les 24 articles sont à
0 Stück » : c'est faux, je n'avais lu que le début de la liste, où les articles
ATWS sont effectivement à zéro. `🏢 Schreibtisch` porte 11 Stück. La
rectification vaut aussi pour le TEST 41, où j'ai avancé la même raison.

**② L'aperçu suit immédiatement — mesuré, plus seulement déduit.** Un article
créé (`P-TEST40-Kegel`, 10 Stück, Mindest 3) :

    AVANT   ARTIKEL IM LAGER 24 · INVENTAR — LAGERBESTAND (24)
    APRÈS   ARTIKEL IM LAGER 25 · INVENTAR — LAGERBESTAND (25)
            P-TEST40-Kegel · Sonstiges · 10 Stück · VERFÜGBAR 10 · MINDEST 3

**③ Et l'écran du test existe, sous ce nom exact.** Material · 📷 QR-Verfolgung
· 📊 Übersicht s'intitule **« ECHTZEIT-ÜBERSICHT — MATERIAL (25) »**, avec
`ARTIKEL DRAUSSEN` · `BAUSTELLEN MIT MATERIAL` · `MENGE DRAUSSEN` ·
`ÜBERFÄLLIG`, et un filtre qui liste **les quatorze statuts du TEST 40**, écrits
comme dans la spec :

    Ausgabe geplant · Ausgabe in Prüfung · Rückgabe in Prüfung ·
    Rückgabe abgelehnt · auf Baustelle · bei Mitarbeiter · im Lager ·
    in Rückgabe · nicht im Bestand · defekt · unterwegs · nicht geliefert ·
    abgelehnt · teilweise erhalten · fehlgeschlagen · storniert · reserviert ·
    zugewiesen · auf Baustelle angekommen · vollständig angenommen ·
    teilweise angenommen · Rückgabe ausstehend · zurück im Lager · umgebucht ·
    Ausgabe fehlgeschlagen

Les quatorze y sont, y compris `auf Baustelle angekommen` et
`vollständig angenommen` — les deux formes que j'avais cherchées sous les noms
abrégés du test.

*Objet de test créé :* `P-TEST40-Kegel` (10 Stück), à nettoyer en fin de campagne.

---

## TEST 42 — Umbuchung Baustelle A → B · **EN COURS** — première moitié jouée

### Ce qui est joué et mesuré

Article de test `P-TEST40-Kegel` (`M-DAFD86`, 10 Stück) sorti du lager vers la
**Baustelle A**, par le chemin réel de l'app (Material → 📷 QR-Verfolgung →
📦 Artikel → « Ausgeben » → « ➡ Materialausgabe starten »).

Le formulaire d'Ausgabe demande, et c'est déjà une réponse à trois clauses du
test :

| Champ | Valeur posée | Clause couverte |
|---|---|---|
| **BAUSTELLE (AUS DER EINSATZPLANUNG)** | `T12-A` | **Einsatztabelle** — les 13 chantiers proposés viennent du plan, pas d'une liste libre |
| MENGE * (max 10) | `4` | stock |
| WER NIMMT ES MIT? (für die Rückgabe) | `T4-MA-STORNO` | **responsable** |
| ÜBERGABEART · ZUSTAND BEI AUSGABE * | — | traçabilité de l'état à la sortie |

Puis « ✓ Ausgabe verbindlich buchen ».

**Le stock a suivi immédiatement**, mesuré à l'écran :

    AVANT   P-TEST40-Kegel · 10 im Lager · 0 draußen
    APRÈS   P-TEST40-Kegel · **6 im Lager · 4 draußen**

C'est la troisième confirmation du temps réel du TEST 40, cette fois sur un
**mouvement** et non sur une création.

### Ce qui reste

Le **transfert A → B** lui-même (`T12-A` → `T12-B`), et avec lui les cinq
clauses restantes : emplacement après transfert, Baustelle mise à jour,
historique, date, heure. Je n'ai pas encore localisé le geste d'Umbuchung dans
l'interface — le mot `umgebucht` existe comme statut (filtre de
l'ECHTZEIT-ÜBERSICHT, et `bestandslage.js` le classe en « unterwegs »), donc la
fonction existe ; reste à trouver par où on la déclenche.

*Objets de test :* `P-TEST40-Kegel` — dont **4 pièces sont maintenant sorties
sur T12-A au nom de T4-MA-STORNO**, à rentrer au lager lors du nettoyage.

### TEST 42 — où se trouve l'Umbuchung (établi, pour la reprise)

Je cherchais un bouton « Umbuchen » dans le module Material : **il n'y en a
pas**, et c'est normal. `grep umbuch src/modules/material/` ne rend rien.

`umgebucht` est un **statut posable dans l'Einsatzplanung**, pas un geste du
module QR. Le catalogue vit dans `lib/woche.js:187` (`MAT_STATUS`), et son
commentaire dit pourquoi :

> « Bloc 18 (mission 48) : le catalogue porte AU MINIMUM les quatorze statuts
> de la mission — les anciens libellés restent (aucun historique ne casse), les
> manquants sont AJOUTÉS : reserviert, zugewiesen, auf Baustelle angekommen,
> vollständig/teilweise angenommen, Rückgabe ausstehend, zurück im Lager,
> **umgebucht**, Ausgabe fehlgeschlagen. »

C'est cohérent avec l'architecture posée au TEST 41 : « Die Einsatzplanung
bleibt die fachliche Planung. QR-Bewegungen werden zusätzlich als
unveränderliche Ereignisse eingeblendet. » Le **plan** décide où va le
matériel ; le **QR** enregistre les mouvements physiques.

**Le transfert A → B se joue donc au Wochenplan**, sur la ligne de matériel de
la Baustelle, en changeant la Baustelle et en posant `umgebucht`. C'est le
chemin à prendre à la reprise.

**Observation à établir (pas un verdict).** Au Wochenplan KW 07/2027, après la
sortie QR de 4 `P-TEST40-Kegel` vers `T12-A` : l'article **n'apparaît pas** dans
la vue de la semaine, et aucun sélecteur de statut matériel n'y est visible.

Deux lectures possibles, et je n'ai pas tranché :

1. **Normal** — le matériel se *planifie* dans le Wochenplan (une ligne
   matériel par Baustelle, à créer), tandis que le QR enregistre les
   *mouvements physiques*. Deux objets distincts, comme le pose l'architecture
   du TEST 41. Il faudrait donc planifier du matériel avant de pouvoir le
   rebooker.
2. **Défaut de synchronisation** — le TEST 42 demande explicitement de vérifier
   l'« Einsatztabelle » après transfert ; si une sortie QR ne s'y reflète
   jamais, la clause tombe.

Trancher demande de planifier une ligne matériel sur `T12-A` au Wochenplan et
de regarder si la sortie QR s'y rattache. **C'est la première action de la
reprise**, avant même l'Umbuchung.

### TEST 42 — l'observation est tranchée : c'est la lecture (1), et le lien existe

Question de le propriétaire : « l'Umbuchung se joue dans le Wochenplan, ça veut dire
quoi ? » — ma formulation précédente était une **déduction** (le catalogue
`MAT_STATUS` vit dans `lib/woche.js`, donc j'ai supposé le Wochenplan). Mesuré
maintenant, `App.jsx:2932` :

Chaque **Baustelle du Wochenplan porte son tableau de matériel** :

| Material | Mg. | Einheit | **Status** | **Standort** |
|---|---|---|---|---|

La colonne **Status** est un `<select>` alimenté par `MAT_STATUS` — les 25
statuts, dont `umgebucht`. La colonne **Standort** porte l'emplacement.
**Rebooker A → B, c'est donc changer le Standort et poser `umgebucht` sur la
ligne matériel de la Baustelle.** Il n'existe pas de bouton « transférer », et
c'est cohérent : le plan dit où va le matériel.

**Et le lien QR ↔ plan existe, explicitement** (App.jsx:2937-2938) :

```jsx
<option value="">Automatisch : {auto.status}</option>
…
{!m.status && <span className="fns">QR · {auto.status}</span>}
```

Tant qu'aucun statut n'est posé à la main, **la ligne du plan affiche le statut
venant du QR**, et l'écran le dit (« QR · … »). Dès qu'un humain choisit, le
sien l'emporte.

**Donc l'observation précédente est tranchée : lecture (1), pas de défaut.** Le
matériel sorti par QR n'apparaissait pas au Wochenplan parce qu'**aucune ligne
matériel n'y était planifiée** sur `T12-A` — la ligne du plan est le porteur,
le QR la remplit. La clause « Einsatztabelle » du TEST 42 est donc servie par
`auto.status`, reste à la mesurer à l'écran.

**Reprise :** ajouter une ligne matériel `P-TEST40-Kegel` sur `T12-A` au
Wochenplan, vérifier qu'elle affiche « QR · … » sans saisie, puis poser
Standort `T12-B` + statut `umgebucht` et mesurer les clauses restantes
(historique, date, heure, responsable).

### TEST 42 — RECTIFICATION : l'Umbuchung existe, elle s'appelle `transferBuchen`

**J'ai écrit deux fois que l'Umbuchung se jouait au Wochenplan. C'est faux.**
le propriétaire a insisté (« regarde le umbuchung c'est très wichtig »), et il avait
raison de le faire.

La cause de mon erreur est exactement le piège **P5 — « not found » ≠
« absent »** : j'avais cherché `grep umbuch src/modules/material/`, obtenu zéro
résultat, et conclu qu'il n'y avait pas de fonction. **Le code dit
« Transfer », pas « Umbuchung ».** La fonction est
`materialRepository.transferBuchen` (`repository.js:415`), appelée depuis
`MaterialVerfolgung.jsx:277` et `:675` — écran **Material → 📷 QR-Verfolgung**.

*Sur « Bedarf aus der Historie » :* ce n'est pas l'Umbuchung non plus.
`bedarfVorschlag` (`App.jsx:4712`) parcourt les semaines **passées de la même
Baustelle** et propose le matériel qui y avait servi, ajusté au nombre de jours
et à la taille de l'équipe — c'est le §6.1 « prévision du besoin », et le code
le dit : « Proposition, jamais imposition. »

### Les huit clauses du TEST 42, couvertes par une seule fonction

| Clause | Mécanisme mesuré dans `transferBuchen` |
|---|---|
| **stock** | `if (m > draussen) throw "Auf der Quell-Baustelle liegt nicht so viel"` |
| **emplacement** | `rueck.baustelle = vonBaustelle` · `aus.baustelle = nachBaustelle` |
| **Baustelle** | audit : `vorher:{baustelle}` → `nachher:{baustelle}` |
| **Einsatztabelle** | `gueltigeBaustellen` → « Ziel-Baustelle existiert nicht mehr in der Einsatzplanung » |
| **historique** | `audit` : `aktion: "material_transfer"`, avec les deux mouvements dans `daten` |
| **date · heure** | un seul `ts` ISO partagé par le retour et la sortie |
| **responsable** | `wer` (qui remet) **et** `empfaenger` (qui reçoit — **Pflicht**) |

**La mécanique est un retour + une sortie liés par un `transferId` commun.**
Le stock ne peut donc pas diverger : ce qui quitte A est exactement ce qui
arrive en B, en une seule écriture.

**Quatre refus nommés**, tous obligatoires :

    Beide Baustellen angeben
    Quelle und Ziel sind identisch
    Der Grund des Transfers ist Pflicht
    Empfänger ist Pflicht — wer nimmt das Material auf der Ziel-Baustelle an?

…et un cinquième, plus fin : si le receveur **n'est pas planifié** sur la
Baustelle cible, `empfaengerGeplant === false` exige un `abweichungGrund` —
« Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist
Pflicht ». Le commentaire du Bloc 20 le pose : « Le destinataire est
normalement PLANIFIÉ sur la Baustelle B ; sinon le Material-Manager choisit une
autre personne — avec Grund OBLIGATOIRE. »

Reste à **jouer le transfert à l'écran** sur les 4 `P-TEST40-Kegel` de `T12-A`
vers `T12-B`, et à mesurer l'audit produit.

### TEST 42 — **PASS** · transfert joué à l'écran, les huit clauses mesurées

4 `P-TEST40-Kegel` transférés de `T12-A` vers `T12-B`, par le vrai chemin.

**Le bilan par Baustelle bascule immédiatement** — le mécanisme « retour +
sortie » est visible à l'œil :

    🚧 T12-B   ➡ 4   ↩ 0   OFFEN 4          ← arrivé
    🚧 T12-A   ➡ 4   ↩ 4   OFFEN 0 · ✓ alles zurück   ← parti

**Le Journal, lui, porte tout** :

| WANN | AKTION | MENGE | BAUSTELLE | EMPFÄNGER | DOKUMENTATION |
|---|---|---|---|---|---|
| 14.08.2026, **09:04** | ↩ Rückgabe | 4 | **T12-A** | Lager | Transfer T12-A → T12-B — TEST 42 · erfasst von wilfried_r@… **⇄ TRANSFER** |
| 14.08.2026, **09:04** | ➡ Ausgabe | 4 | **T12-B** | **T4-MA-STORNO** | idem **⇄ TRANSFER** |

| Clause | Mesure |
|---|---|
| stock | 4 pièces, rien perdu — `OFFEN 0` en A, `OFFEN 4` en B |
| emplacement | `T12-A` → `T12-B` |
| Baustelle | les deux lignes du journal la portent |
| Einsatztabelle | vue Mosaik : « live aus QR-Bewegungen **UND Einsatzplan** » |
| historique | deux écritures liées, marquées `⇄ TRANSFER` |
| date | 14.08.2026 |
| heure | **09:04 sur les deux** — donc une seule transaction, pas deux gestes |
| responsable | `erfasst von wilfried_r@yahoo.fr` **et** Empfänger `T4-MA-STORNO` |

Le sélecteur d'Empfänger porte même un **✓** devant les Mitarbeiter *planifiés
sur la Baustelle cible* — `empfaengerGeplant` rendu visible, avant le choix.

### TEST 42 — vérifié jusqu'au COMPTE DU MITARBEITER (exigence de le propriétaire)

« Tu dois vérifier l'Umbuchung même au niveau des comptes Mitarbeiter pour dire
que ça passe. » — c'est la bonne exigence : le transfert a désigné
`T4-MA-STORNO` comme Empfänger sur `T12-B` ; si l'homme ne voit pas ce matériel
chez lui, le transfert n'a pas eu lieu pour la seule personne qui le porte.

Mesuré dans **sa** vue (Mitarbeiter → Material) :

    📦 MEIN MATERIAL
    1 offene Positionen · 4 Teile bei dir · 1 Baustellen · 0 in Prüfung

    NOCH BEI MIR (1)
    📦 P-TEST40-Kegel · Sonstiges · 4 · 🚧 T12-B · 🕒 seit 14.08.2026, 09:04
       📦 M-DAFD86 · Material-QR-Code
       [↩ Ins Lager zurückbringen]

    🕓 MEIN VERLAUF (2)
    ➡ P-TEST40-Kegel · mitgenommen · T12-B
       Zustand: einsatzbereit · Transfer T12-A → T12-B — TEST 42 — Umbuchung A nach B
       4 · 14.08.2026, 09:04

**Trois points décisifs :**

1. **La Baustelle affichée est `T12-B` — la nouvelle.** Le compte suit le
   transfert, il ne reste pas sur l'ancienne affectation.
2. **« 1 Baustellen », pas 2, et « 4 Teile », pas 8.** Le mécanisme
   retour + sortie ne crée aucun doublon chez le porteur.
3. **Son historique porte le motif en clair** — « Transfer T12-A → T12-B —
   TEST 42 — Umbuchung A nach B ». Le Mitarbeiter sait *pourquoi* son matériel
   a changé de chantier, sans avoir à demander.

Et il garde son geste de sortie : « ↩ Ins Lager zurückbringen ».

**L'Umbuchung est donc complète sur les quatre niveaux** : stock du lager,
plan (Mosaik), journal d'audit, et compte du Mitarbeiter.

### TEST 42 — deux défauts trouvés PAR LE PROPRIÉTAIRE, après le PASS

Le test était clos. Deux questions l'ont rouvert, et les deux étaient justes.

**n°142 — « personne n'a rien confirmé, ce n'est pas normal ».**
Le transfert écrivait `uebergabeArt: "direkt"` **en dur**, et
`uebergabeBestaetigen` ne s'ouvre que pour `"depot"` : la confirmation du
receveur était **impossible**. Or c'est ici qu'elle compte le plus — sur une
sortie du Lager « direkt » se défend (remise en main propre), mais sur un
transfert **le receveur est sur l'autre chantier par définition**.
*Seconde face, trouvée au balayage :* `bewegungBuchen` notifie le destinataire
d'une Ausgabe, `transferBuchen` ne notifiait **personne**. L'intéressé
découvrait le matériel dans « NOCH BEI MIR ». Les deux sont corrigés.
Famille (i) : une porte de trop annule la règle en amont.

**n°143 — « c'est une faute, pourquoi c'est à Bericht ? ».**
Le seul geste qui déplace du matériel vivait sous « BERICHT JE BAUSTELLE (für
Teamleitung & Geschäftsführung) » — un écran de lecture — sous un « ⇄ » sans
libellé. *La preuve que c'était une faute :* le propriétaire, qui a conçu l'app,
cherchait l'Umbuchung dans « Bedarf aus der Historie » ; et moi, code sous les
yeux, j'avais conclu qu'aucun bouton n'existait (`grep umbuch` ne rend rien —
la fonction s'appelle `transferBuchen`). Le formulaire est extrait et rendu
**aux deux endroits**, avec un vrai libellé, dans la liste opérationnelle à
côté de « ↩ Zurücknehmen » et « ✕ Ausgabe stornieren ».

*Note de méthode :* la première tentative d'extraction a cassé la structure
JSX. Annulée par `git checkout`, refaite proprement — le fichier n'a jamais été
déployé dans cet état.

---

## TEST 43 — Destinataire du matériel · **PASS** · les trois cas joués

L'écran sépare les destinataires en deux groupes nommés, **avant** tout choix :

    Auf der Ziel-Baustelle eingeplant   →  ✓ T4-MA-STORNO
    Andere (Grund Pflicht)              →  Alain Pierre Nguemnang, Alex Nguefack, …

Le libellé du second groupe annonce la règle avant qu'on la heurte.

| Cas du test | Mesure à l'écran |
|---|---|
| destinataire **planifié** sur B | transfert effectué (joué au TEST 42 : `T4-MA-STORNO`, marqué ✓) |
| **non planifié, sans Grund** | **BLOQUÉ** — « Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist Pflicht » |
| **non planifié, avec Grund** | **AUTORISÉ** — « Transferiert ✓ — Empfänger, Zustand, Grund und Beleg stehen im Journal. », formulaire refermé |

Le champ « Warum NICHT ein Eingeplanter? (Pflicht) » **apparaît de lui-même**
dès qu'un non-planifié est choisi : la règle se montre au moment où elle
s'applique, pas après le refus.

*Note d'instrument :* le premier refus n'a laissé aucune trace lisible — le
toast avait disparu avant ma mesure. Il a fallu capturer le message **dans la
même évaluation que le clic** pour le lire. Le formulaire resté ouvert était le
seul indice visible du refus.

---

## TEST 44 — Refus du matériel · **PASS-JOUÉ**, avec deux défauts corrigés

*Wortlaut :* « Envoie du matériel. Le Mitarbeiter refuse. Il doit
obligatoirement fournir un Grund. Teste par exemple : `Material defekt`.
Vérifie l'état du stock et du matériel. »

**Terrain.** 4 `P-TEST40-Kegel` déposés sur `T12-C` au nom d'Alex Nguefack,
en attente de confirmation (`uebergabeArt: "depot"`, héritage du TEST 43).

**AVANT**, mesuré dans `Bestand & Radar` :

| ARTIKEL | GESAMT | DRAUSSEN | DEFEKT | VERFÜGBAR | MINDEST |
|---|---|---|---|---|---|
| P-TEST40-Kegel | 10 Stück | 4 | – | 6 | 3 |

**Les trois clauses, jouées à l'écran dans la vue Mitarbeiter :**

| Clause du Wortlaut | Mesure |
|---|---|
| le Mitarbeiter refuse | « ✗ Ablehnen » présent sur la carte en attente |
| le Grund est **obligatoire** | **BLOQUÉ** sans motif — « Ablehnung: der Grund ist Pflicht », carte toujours en attente (1) |
| refus avec « Material defekt » | **ACCEPTÉ** — « Ablehnung dokumentiert — Material geht zurück » |

**APRÈS** : `GESAMT 10 · DRAUSSEN – · DEFEKT – · VERFÜGBAR 10`, KPI
`AKTUELL DRAUSSEN 0`. Côté Mitarbeiter : `NOCH BEI MIR (0)`,
« Alles zurückgegeben », `0 Teile bei dir`. Au Verlauf :
`↩ zurückgebracht · T12-C · Annahme abgelehnt — Material defekt · 4`.
La vue `Echtzeit-Übersicht` et le `Bericht je Baustelle` confirment
indépendamment : `ZURÜCK IM LAGER`, `T12-C ➡ 4 ↩ 4 OFFEN 0 ✓ alles zurück`.

**Le stock et le matériel : justes sur les quatre relevés.** C'est en
regardant ce que le Lager APPREND que le test s'est ouvert.

### n°144 — un refus s'annonçait comme une confirmation

Le seul message qui parvient au Materialwirtschaft disait, sous **INFOS** :

    Material-Uebergabe bestaetigt
    Alex Nguefack: P-TEST40-Kegel · 4 · T12-C · Zustand: einsatzbereit.

Il a reçu **zéro**. Le « 4 » est ce qu'il a **refusé**. Le motif obligatoire
n'apparaît pas. Le Lager lisait l'exact contraire du fait, en priorité
« info » — aucune raison d'aller voir. Le matériel dort au Lager, réputé en
service sur T12-C.

*Cause, famille (ii) — une valeur que personne ne lit.*
`uebergabeBestaetigen` calcule pourtant `erhalten = 0`, `zurueck = 4`,
`statusNachher = "abgelehnt"` et `empfangNotiz`. Ces quatre valeurs existent
à trois lignes de l'appel, et le canal que les humains regardent n'en lisait
aucune : le titre affirmait « bestaetigt » sans consulter l'issue, et
`menge: erhalten || alt.menge` remplaçait le **0 porteur de sens** par la
quantité totale.

*Balayage.* Motif cherché : « un constructeur de notification appelé sur
plusieurs issues exclusives sans qu'on lui dise laquelle ». **Une seule
occurrence dans l'app.** Ses deux frères du même module —
`materialVorschlagEntschiedenNotif`, `materialRueckgabeEntschiedenNotif` —
reçoivent `status` et branchent titre, priorité **et motif** depuis toujours.
Le correctif aligne le troisième sur eux.

*Re-mesuré à l'écran après déploiement, sur un refus neuf :*

    ZU ERLEDIGEN — Material-Übergabe abgelehnt
    Alex Nguefack: P-TEST40-Kegel · 2 zurück ins Lager · T12-C ·
    Zustand: einsatzbereit · Grund: Material defekt.

*Pourquoi aucun banc ne l'avait vu :* `repository.test.js` vérifiait le stock
(« tout est revenu » → 10), l'audit, les Mängel, la photo, l'état du retour.
Cinq assertions justes sur ce que la base **enregistre**, zéro sur ce qu'un
humain **lit**. Le défaut vivait entre le calcul et l'écran — exactement là
où aucun banc ne regarde.

### n°145 — la boîte de confirmation nommait un acte qui n'avait pas lieu

Pour refuser, la boîte affichait 🗑 et **« OK, löschen »**. Rien n'est
supprimé : le matériel retourne au Lager, la boîte le dit elle-même une ligne
plus haut. `Bestaetigen.jsx` rend `okLabel || "OK, löschen"` — le libellé
destructeur est le **défaut**. Piège dans le piège : `gefahr: false` ne
corrige rien du libellé, il ne touche que l'icône et la couleur.

*Balayage.* 43 appels héritaient du défaut ; presque tous suppriment vraiment.
**Quatre** nommaient autre chose : le refus de matériel, « Warum geht es
nicht? » (absage à un collègue), « Dokument als unklar markieren? », et
« Tag deaktivieren? ». Le deuxième est le **n°144 en plus petit** : l'appelant
écrivait `ok: tt("Absage senden")`, mais la clé lue s'appelle `okLabel` — le
bon libellé était écrit et n'atteignait jamais l'écran.

*Deux axes qu'on confondait :* `gefahr` dit la gravité, `okLabel` dit l'acte.
« Tag deaktivieren » garde son rouge — des affectations disparaissent
réellement — mais nomme désormais son geste.

Le banc n°145 transforme le balayage lui-même en invariant : **aucune boîte de
l'app ne peut proposer « OK, löschen » sans que son texte parle de
suppression**, et personne ne peut plus écrire `ok:` au lieu d'`okLabel:`.

### Réserve

L'ancienne notification mensongère du 09:37 **reste** dans la liste du
Materialwirtschaft : un correctif ne réécrit pas l'historique des
notifications déjà émises. Une ligne fausse subsiste, à réconcilier à la main.

---

## TEST 45 — Réception partielle · **PASS-JOUÉ**

*Wortlaut :* « Envoie 10 unités. Le Mitarbeiter accepte 6 et refuse 4.
Vérifie : 6 acceptées ; 4 refusées ; Grund ; stock ; statut ; Verlauf. »

**Hypothèse adverse.** Un partage peut mentir *au milieu* : soit le
Mitarbeiter reste comptable des 10 alors que le Lager a déjà repris 4 — la
même quantité comptée deux fois — soit l'inverse. Les deux sont mortes.

**AVANT** : `GESAMT 10 · DRAUSSEN – · VERFÜGBAR 10`. Les 10 unités partent
vers T12-B, puis Umbuchung vers T12-C au nom d'Alex Nguefack (naissance en
`depot`, donc en attente).

L'écran ouvre le mode partiel en **annonçant sa règle avant qu'on la heurte** :
champ « Angenommen » borné `min=1 max=9`, ligne « Abgelehnt (geht zurück) »
recalculée en direct, et la mention « Grund oben in „Zustand /
Besonderheiten" — Pflicht. »

| Sonde | Mesure |
|---|---|
| 6 acceptées, **sans Grund** | **BLOQUÉ** — « Teilannahme: der Grund ist Pflicht », carte en attente |
| **10** acceptées (= tout) | **BLOQUÉ** — « erhaltene Menge zwischen 0 und der Ausgabemenge angeben » |
| **0** acceptée (= rien) | **BLOQUÉ** — même message |
| 6 acceptées + Grund « 4 Kegel beschädigt » | **ACCEPTÉ** — « Teilannahme dokumentiert — der Rest geht zurück ✓ » |

**Les six clauses du Wortlaut, mesurées à l'écran :**

| Clause | Mesure |
|---|---|
| 6 acceptées | `NOCH BEI MIR (1) : 6` · Übersicht `6 · Alex Nguefack · T12-C` |
| 4 refusées | « Abgelehnt (geht zurück): 4 » en direct · `↩ Rückgabe 4 · T12-C → Lager` |
| Grund | annoncé AVANT, exigé, et transporté jusqu'au Journal ET à la notification |
| stock | `GESAMT 10 · DRAUSSEN 6 · DEFEKT – · VERFÜGBAR 4` · KPI `AKTUELL DRAUSSEN 6` |
| statut | l'écriture d'origine **reste** (10) et porte le chip `TEILWEISE ERHALTEN (6)` |
| Verlauf | MA : `➡ 10` puis `↩ 4 · Teilannahme — 4 Kegel beschädigt` · Journal Lager : les deux mouvements, dont `⇄ TRANSFER` |

La notification au Lager — écrite par le correctif n°144 du tick précédent —
dit désormais l'issue en toutes lettres :

    ZU ERLEDIGEN — Material-Übergabe nur teilweise angenommen
    Alex Nguefack: P-TEST40-Kegel · 6 angenommen, 4 zurück ins Lager ·
    T12-C · Zustand: einsatzbereit · Grund: 4 Kegel beschädigt.

### n°146 — un groupe de notifications s'annonçait avec sa clé machine

Trouvé en lisant cette notification : la cloche affichait, à côté d'elle,

    2× material_uebergabe_abgelehnt
    2× kraftstoff_anfrage

Une notification **seule** s'affiche en allemand ; **à partir de deux**, le
titre humain est jeté pour l'identifiant technique. Le libellé se dégrade à
mesure que le problème grossit — l'inverse exact de ce qu'il faudrait.
`kraftstoff_anfrage` prouve que le défaut **précède** le n°144 : il n'est pas
une régression, mon nouveau type l'a seulement rendu visible une seconde fois.

*Cause, famille (ii) — une valeur que personne ne lit.* `meldungenGruppieren`
tient toutes les notifications du groupe dans `g.meldungen`, chacune avec son
`titel` allemand ; la branche « une seule » s'en sert, une ligne plus bas. La
branche « plusieurs » l'ignorait. Et `NotificationCenter` rend `tt(g.titel)` :
la chaîne composée n'existe dans aucun dictionnaire, elle sort donc brute
dans les six langues.

*Pourquoi ça a survécu — le banc s'était fabriqué sa donnée.*
`optimierung.nachtrag-aktionen-diagnose.test.js` alimente
`typ: "Tankbeleg fehlt"`, une **phrase allemande**. Le format rendait donc
« 10× Tankbeleg fehlt — 4 Baustelle(n), 500,00 € », impeccable, et le test
n'assertait que « contient 10× ». Or en production un `typ` n'est jamais une
phrase : `ereignisse.js` n'écrit que des clés snake_case. Le banc prouvait le
format, jamais la donnée. Le banc n°146 part, lui, des **vrais constructeurs
de notification**.

*Le SOLL était écrit dans le code même* : le commentaire de
`meldungenGruppieren` promet « 10 Tankbelege fehlen auf 4 Baustellen » — une
phrase, pas une clé. La fonction contredisait son intention trois lignes plus
haut.

---

## TEST 46 — Annulation Materialausgabe · **PARTIEL — réserve ouverte**

*Wortlaut :* « Effectue une Ausgabe. Ensuite, avec Material Manager, annule-la.
Vérifie : matériel réintégré au Lager ; stock corrigé ; Ausgabe toujours
visible ; date ; heure ; Grund ; utilisateur. »

Joué **dans le profil Materialwirtschaft**, comme le Wortlaut l'exige.
Ausgabe de 2 P-TEST40-Kegel vers T12-B à 10:25, Storno à 10:29.

| Clause | Mesure |
|---|---|
| matériel réintégré au Lager | ✔ `4 · Lager · ZURÜCK IM LAGER` |
| stock corrigé | ✔ retour exact à `GESAMT 10 · DRAUSSEN 6 · VERFÜGBAR 4` |
| Ausgabe toujours visible | ✔ la ligne de 10:25 demeure au Journal |
| date · heure | ✔ `14.08.2026, 10:25` et `10:29` |
| Grund | ✔ « Baustelle storniert — TEST 46 » |
| utilisateur | ✔ `erfasst von wilfried_r@yahoo.fr` |

Le geste refuse de partir sans motif : **le bouton reste désactivé** tant que
le Grund manque (mesuré : `boutonDesactive: true`, dialogue ouvert, ligne
inchangée). La boîte nomme son objet, annonce l'effet (« → zurück ins Lager,
sofort, ohne Prüfung ») et son bouton dit « Stornieren » — l'acte est
correctement nommé, conformément au principe du n°145.

### n°147 — le bouton « Ausgabe stornieren » n'appelait pas le Storno

Le stock revenait, et c'est ce qui rendait le défaut invisible. Mais le bouton
de la liste opérationnelle appelait une fonction **locale du composant portant
le même nom** que l'action métier, qui écrivait à la main une `rueckgabe`
générique avec une note en texte libre. Cinq garanties de
`ausgabeStornieren` ne se produisaient donc jamais : le marquage de
l'écriture d'origine, le lien `quelle:"storno"`/`stornoVon`, l'audit
`ausgabe_storniert`, l'Ereignis, et l'idempotence.

*Cause, famille (iii) — le déclencheur manquant.* La règle est juste, elle est
testée (repository.test.js, szenario.27b-P09, szenario200.03) — et rien ne
l'appelait depuis l'écran où l'on annule. **L'ombrage du nom** est ce qui l'a
caché : `onClick={() => ausgabeStornieren(o)}` se lit comme correct.

*Et le chemin correct était hors de portée :* l'autre bouton, celui qui appelle
vraiment `mat.ausgabeStornieren`, vit dans la colonne `admin` du Journal.
Mesuré à l'écran en Materialwirtschaft : la ligne n'a **aucun bouton**. La
personne que le Wortlaut désigne pour annuler ne disposait que du chemin cassé.

*Correctif :* la liste agrège par `artikelId|baustelle` — le geste storne
désormais les Ausgaben ouvertes de cette position, de la plus ancienne à la
plus récente, via l'action métier ; le repository recalcule `draussen` à
chaque appel et ne peut donc pas sur-rembourser.

*Re-mesuré à l'écran après déploiement (chunk `index-fqmOlsow.js`) :* le
mouvement compensatoire porte désormais la signature du repository — note
« **Storno der Ausgabe** — … » et chip **`STORNO-RÜCKBUCHUNG`**
(`quelle:"storno"`) — que l'ancien chemin ne pouvait pas produire. L'action
métier tourne bien.

### RÉSERVE — pourquoi ce TEST n'est pas marqué PASS

Après le correctif, **l'écriture d'origine ne porte toujours pas sa marque à
l'écran** : la ligne d'Ausgabe du Journal n'affiche aucun chip `storniert`
(vérifié après rechargement complet, DOM interrogé sur `.wchip`), et le
Material-Verlauf affiche encore son statut « bei Mitarbeiter » alors que
« storniert » figure dans la liste des statuts possibles.

Le repository écrit pourtant `storniert: true`, `storniertGrund`,
`storniertVon` et `storniertTs` **dans le même `sSet`** que le mouvement
compensatoire — et ce mouvement, lui, s'affiche correctement.

**Je n'ai pas établi où la marque se perd.** Les pistes non vérifiées (une
dérivation de statut qui ne consulte pas le champ, une projection du Journal)
ne sont PAS présentées comme des faits. C'est le défaut n°148, à instruire au
prochain tick — le TEST 46 restera ouvert jusque-là, parce que « toujours
visible » sans être marquée « annulée », ce n'est pas rester : c'est mentir.

### Observation annexe — traductions fautives de cet écran

`Ausgabe stornieren` est rendu par « **Annuler le problème** » (fr),
« Sorunu iptal et » (tr), « Anuluj problem » (pl) : *Ausgabe* (sortie de
matériel) a été confondu avec *issue/problème* par la traduction automatique.
Relevé dans `i18n.auto.js`, à mesurer à l'écran puis corriger.

### TEST 46 — RECTIFICATION : le n°148 n'existe pas, l'erreur était la mienne

La réserve ouverte au tick précédent — « l'Ausgabe stornée ne porte pas sa
marque, je n'ai pas établi pourquoi » — est levée. **La marque était bien
écrite. Elle était posée sur le mauvais mouvement, par mon propre correctif.**

Établi en lisant l'état SERVEUR par le pont de l'application
(`window.storage.get("state:material", true)`, lecture pure, version 48) —
Ausgaben sur T12-B, horodatages UTC :

| Ausgabe | menge | `storniert` |
|---|---|---|
| 07:04Z — « Transfer T12-A → T12-B — **TEST 42** » | 4 | **true** · von `wilfried_r@yahoo.fr` · Grund « Nicht abgeholt — TEST 46 re-mesure » |
| 08:25Z — « P-TEST46 » | 2 | absent |
| 08:38Z — « P-TEST46b » | 2 | absent |

Mon correctif triait les Ausgaben candidates **de la plus ancienne à la plus
récente**. Il a donc storné un transfert du TEST 42 en lui collant le motif
que je venais de taper pour du matériel sorti quatre-vingt-dix minutes plus
tard. Le repository, lui, a fait exactement son travail : marquage, motif,
auteur, horodatage, lien `stornoVon`, audit `ausgabe_storniert` (1 entrée),
Ereignis « auf Baustelle → storniert ». Tout est là — sur le mauvais objet.

*La faute de raisonnement, nommée :* le filtre `!b.storniert &&
!b.fehlgeschlagen` ne veut pas dire « encore dehors ». Les retours sont des
écritures compensatoires **séparées** — donc TOUTE Ausgabe jamais faite sur ce
chantier passe ce filtre, y compris celles dont le matériel est revenu depuis
longtemps. J'ai appliqué l'invariant I7 (« vérifier QUEL OBJET l'entrée a
réellement touché ») à l'application, et pas à mon propre code.

*Correctif du correctif :* tri **décroissant** — les Ausgaben les plus
récentes sont celles qui ont réellement déposé ce qui est dehors maintenant.
Le repository plafonne chaque appel à `draussen` et refuse quand il ne reste
rien, donc la boucle s'arrête sur les écritures du jour et ne remonte jamais
dans l'histoire du chantier. Le banc n°147 verrouille désormais l'ordre
lui-même (⑤ décroissant, ordre croissant explicitement interdit) et le frein
`if (rest <= 0) break`.

*Ce que cet épisode a aussi prouvé, gratuitement :* le mécanisme d'affichage
fonctionne. Le chip `storniert` ne manquait pas — il n'y avait rien à
afficher sur les lignes que je regardais.

*Objet de test abîmé, à consigner :* le mouvement de transfert TEST 42
(T12-B, 4 pièces) porte désormais un `storniert` avec un motif qui ne le
concerne pas. Il appartient entièrement à l'article P-TEST40-Kegel, créé par
cette campagne — aucune donnée métier réelle n'est touchée.

### TEST 46 — **CLOS · PASS-JOUÉ** après rectification

Re-joué avec l'ordre corrigé. Ausgabe « P-TEST46c » de 2 pièces vers T12-B à
**10:59**, stornée immédiatement avec le motif « TEST 46 — cible correcte ».

Vérifié à la source (état serveur, version 50) — **seule la bonne écriture
est touchée** :

| Ausgabe T12-B | `storniert` |
|---|---|
| **10:59 · P-TEST46c** | **true** · Grund « TEST 46 — cible correcte » |
| 10:38 · 10:25 · 10:12 · 10:06 · 09:55 | intactes |

Puis à l'écran, au Journal :

    10:59  ➡ Ausgabe   chip STORNIERT [TEST 46 — cible correcte
                                       · wilfried_r@yahoo.fr]
    10:38  ➡ Ausgabe   aucun chip
    10:25  ➡ Ausgabe   aucun chip

**Les sept clauses du Wortlaut :**

| Clause | Mesure |
|---|---|
| matériel réintégré au Lager | ✔ mouvement compensatoire « Storno der Ausgabe — … » |
| stock corrigé | ✔ `GESAMT 10 · DRAUSSEN 6 · VERFÜGBAR 4`, retour exact |
| Ausgabe toujours visible | ✔ la ligne demeure **et porte** son chip `STORNIERT` |
| date | ✔ 14.08.2026 |
| heure | ✔ 10:59 |
| Grund | ✔ dans le chip **et** dans la note du mouvement compensatoire |
| utilisateur | ✔ `wilfried_r@yahoo.fr` |

*Note d'ergonomie, sans gravité :* le Grund et l'auteur du storno vivent dans
l'attribut `title` du chip — donc dans une infobulle, invisible au doigt sur
un téléphone. L'exigence du Wortlaut reste satisfaite : les deux figurent en
clair dans la colonne Documentation du mouvement compensatoire.

### TEST 46 — réparation du dégât que j'avais laissé

Le mouvement de transfert du TEST 42 (T12-B, 4 pièces, 09:04), marqué
`storniert` par erreur avec un motif étranger, est **rectifié par le mécanisme
prévu de l'application** — « ✎ Diese Eintragung richtigstellen », dont le
propre message dit : *« Richtigstellung eingetragen — die ursprüngliche Zeile
bleibt stehen. »* Un Verlauf ne se corrige pas, il se rectifie ; j'ai emprunté
ce chemin plutôt que d'écrire à côté du domaine.

Mesuré à l'écran, Verlauf global (186 → 188 entrées) :

    📦 Material · eintrag richtiggestellt · 14.08.2026, 11:10
    👤 wilfried_r@yahoo.fr · Administrator · ausgabe_storniert → —
    💬 « Storno auf die FALSCHE Ausgabe gebucht. Getroffen wurde die
        Umbuchung vom 14.08. 09:04 (T12-A - T12-B, 4 Stueck, TEST 42).
        Gemeint war die Ausgabe vom 14.08. 10:38 (2 Stueck, T12-B).
        Menge und Bestand stimmen: 2 Stueck gingen zurueck ins Lager.
        Falsch ist allein die Zuordnung. Ursache: der Ausloeser sortierte
        die Kandidaten vom aeltesten zum juengsten; seit Build
        index-CoLduu9a.js umgekehrt. »

**Ce que la réparation n'atteint pas — et c'est un constat, pas une excuse.**
Le Journal Material continue d'afficher, sur ce même mouvement :

    ⇄ TRANSFER    STORNIERT [Nicht abgeholt — TEST 46 re-mesure
                             · wilfried_r@yahoo.fr]

La rectification vit dans le Verlauf ; l'information fausse vit dans le
Journal. Rien, sur l'écran où l'on travaille, n'indique qu'elle a été
contestée. C'est la même famille que les défauts n°144 et n°146 : une valeur
juste, écrite, et qui n'atteint pas l'œil qui en a besoin.

Le domaine ne propose aucune annulation de storno (`ausgabeStornieren` est
idempotente et à sens unique), et le stock, lui, est exact : 2 pièces
sortaient, 2 sont revenues. Réécrire l'état à la main aurait été le mauvais
instrument — c'est précisément l'erreur que ce tick vient de payer.

**À instruire au prochain tick :** faut-il qu'une Richtigstellung remonte
jusqu'à l'écran métier concerné ? À mesurer d'abord côté usage — combien
d'écrans affichent une valeur qu'une rectification peut démentir — avant de
lui donner un numéro de défaut.

---

## TEST 47 — Ausgabe échouée · **PASS-JOUÉ** · défaut n°148

*Wortlaut :* « Crée une Materialausgabe qui n'arrive jamais à la Baustelle.
Passe-la en `fehlgeschlagen`. Le matériel doit retourner au Lager. L'Ausgabe
doit rester visible. »

**Hypothèse adverse**, héritée du n°147 : l'existence d'une fonction juste ne
dit rien de ce que le bouton appelle, ni de l'objet qu'il vise.

Terrain : 2 P-TEST40-Kegel déposés sur T12-C au nom d'Alex Nguefack
(`uebergabeArt: "depot"`), jamais confirmés — état serveur v52
`empfangBestaetigt —, annahme —, fehlgeschlagen —`. C'est exactement une
Ausgabe qui n'arrive jamais.

### n°148 — l'échec ne pouvait ni se déclarer, ni se voir

**Face ① — le déclencheur manquant (famille iii).** Balayage des quatre
surfaces du module Material, mesuré à l'écran :

| Onglet | Gestes offerts |
|---|---|
| 📊 Übersicht | ↩ Zurücknehmen · ✕ Ausgabe stornieren · ⇄ Transferieren |
| ✅ Prüfung | — |
| 🕓 Journal | ↩ Storno (colonne 🔐 Administrator-Werkzeuge) |
| 📋 Bericht | — |

Aucun geste, nulle part. `fehlschlagVerbuchen` est pourtant complète et juste
— motif obligatoire, idempotente, elle refuse une remise déjà répondue avec un
message qui nomme l'alternative (« Storno statt Fehlschlag nutzen »), rend le
matériel et garde l'Ausgabe marquée — et testée dans trois suites, dont une
qui la fait appeler par un **humain** avec un motif humain
(« MA nicht erschienen »). Son seul appel dans toute l'application était une
veille automatique de 14 jours, signée « System (automatisch) ».

*Balayage de famille :* sur les quinze actions du repository matériel, elle
était **la seule** dont l'unique déclencheur soit automatique. Un Manager qui
sait aujourd'hui que rien n'est arrivé devait attendre deux semaines, ou
détourner le Storno — qui affirme autre chose. Le domaine distingue
soigneusement les deux ; l'écran les réduisait à un seul.

**Face ② — une valeur que personne ne lit (famille ii).** `storniert`,
`annahme` et `quelle` avaient chacun leur marqueur au Journal ;
`fehlgeschlagen` n'en avait **aucun**. Même la veille automatique laissait
donc l'Ausgabe « visible » — visible comme une Ausgabe valide.

*Correctif :* le geste vit dans la colonne d'actions du Journal, **par
mouvement** (aucune ambiguïté de cible, leçon du n°147) et **hors du gate
🔐** — déclarer une livraison non arrivée est du travail matériel ordinaire,
que le Wortlaut adresse au Material-Manager ; l'y enfermer aurait répété le
n°147. Les gestes réellement administratifs restent gated.

### Deux garde-fous ajoutés en cours de route, avant toute mesure

**① La borne `depot`.** Première version : le bouton apparaissait sur **8
lignes** du Journal, dont des Ausgaben dont le matériel était revenu depuis
longtemps. Or `fehlschlagVerbuchen` rembourse `zahl(alt.menge)` **sans plafond
`draussen`**, là où `ausgabeStornieren` plafonne : l'offrir sur une sortie
« direkt » déjà soldée aurait remboursé une seconde fois et **gonflé le
stock**. Le geste vise désormais la même cible que la veille automatique
(`fehlgeschlageneKandidaten`), au délai près : 8 boutons → **1**, le bon.

**② La boîte nomme son objet.** Elle affichait « · 2 · T12-C » : `b.artikel`
n'existe pas sur un mouvement (c'est `artikelId`). Le bouton Storno voisin
portait le même défaut depuis toujours — les deux sont corrigés.

### Mesure finale

Serveur (v53) : `fehlgeschlagen: true` · Grund « Material nie an der Baustelle
angekommen — TEST 47 » · von `wilfried_r@yahoo.fr` · retour `quelle:
"fehlschlag"`, 2 pièces, lien `fehlschlagVon` · audit `ausgabe_fehlgeschlagen`
= 1 entrée.

| Clause | Mesure à l'écran |
|---|---|
| une Ausgabe qui n'arrive jamais | remise depot 2 pièces, T12-C, jamais confirmée |
| passe-la en `fehlgeschlagen` | geste humain joué ; boîte `?` (pas 🗑), bouton « Fehlschlag melden », **désactivé sans motif** |
| le matériel retourne au Lager | `10 Stück · DRAUSSEN 6 · VERFÜGBAR 4` — retour exact · chip `FEHLSCHLAG-RÜCKBUCHUNG` |
| l'Ausgabe reste visible | la ligne de 11:17 demeure **et porte** `⇄ TRANSFER` + `FEHLGESCHLAGEN [motif · auteur]` |

*Note de méthode :* le banc n°148 a été faux **deux fois** avant d'être juste.
Version 1 : des fenêtres de 700–900 signes, cassées dès qu'on a commenté le
code qu'elles protègent — un banc qui punit l'explication pousse à ne plus
expliquer. Version 2 : « le `onClick` le plus proche », qui déclarait
automatiques cinq actions parfaitement manuelles (elles passent par un handler
nommé). Version 3, retenue : l'appartenance au corps d'un `useEffect`, bornée
par équilibrage de parenthèses. Un instrument se vérifie avant d'accuser.

---

## TEST 48 — Matériel d'une Schicht storniert · **PASS-JOUÉ**

*Wortlaut :* « Attribue du matériel. Storniere ensuite la Schicht. Vérifie :
aucune consommation ; aucun matériel compté comme utilisé ; stock corrigé ;
historique conservé. »

**Hypothèse adverse.** Après trois défauts de la même famille, je cherche
d'abord le déclencheur. Il existe : `keinMaterialAusgang` (logic.js ~989 —
`Storniert` ou tout `Ausfallschicht*`, *bezahlt* compris, « la Schicht est
payée, mais personne n'est allé sur le chantier ») est câblée à deux endroits
vivants — l'exclusion de la section « 06 MATERIAL IM EINSATZ » (App.jsx:3129)
et la bannière `🚨 MATERIAL-AUSGANG ANNULLIERT` (App.jsx:4701/4769/4961).
L'hypothèse se déplace donc : la règle peut s'appliquer sans que rien ne le
montre, ou « conserver » l'historique en le réécrivant.

**Terrain.** Position `P-TEST40-Kegel · 3` attribuée à **T12-C**, jour
**Mi 17.02.27** — le jour qui porte une vraie Schicht (08:00-16:00,
T4-MA-STORNO). Puis statut du jour passé à `Storniert`.

*Note de visée, invariant I7 :* la première carte T12-C dépliée exposait un
sélecteur dont le panneau parent disait **« Mittwoch »**, alors que ma
position était encore sur le **lundi**. L'actionner aurait storné le mauvais
jour — la faute exacte du n°147. J'ai déplacé la position sur le mercredi et
vérifié le panneau (`k2-day` → « Mittwoch ») avant chaque écriture.

**Les quatre clauses, mesurées :**

| Clause | AVANT | APRÈS |
|---|---|---|
| aucun matériel compté comme utilisé | section 06 : `MITTWOCH · P-TEST40-Kegel · Mg. 3` | section 06 : **`Kein Material erfasst.`** |
| aucune consommation | Bestand `10` | Bestand **`10`** — rien n'est sorti du Lager |
| stock corrigé | `📦 3 Positionen` · `ANNULLIERT (1)` | `📦 3 Positionen` · **`ANNULLIERT (2)`** — « 2 Position(en), **1 brauchen eine Handlung** » |
| historique conservé | position au plan | **la position demeure** au plan, T12-C, 17.02.27 |

**La preuve de l'exclusion est différentielle, pas circonstancielle.** La
section 06 était vide après le storno — mais elle aurait pu l'être pour une
autre raison. J'ai donc remis la Schicht en `Erfolgreich` : la position est
**réapparue** (`MITTWOCH · P-TEST40-Kegel · Mg. 3`), puis je l'ai re-stornée
et elle a **disparu** de nouveau. C'est le va-et-vient qui prouve la règle,
pas l'état final.

*Ce que le test valide au-delà de ses quatre lignes :* la bannière ne se
contente pas de compter, elle **appelle à agir** — « 1 brauchen eine
Handlung » distingue la position qui exige une décision de celle qui n'en
demande aucune. Et la position annulée n'est ni effacée ni silencieuse : elle
reste au plan, comptée dans les trois positions de la semaine, visible avec
son article et sa quantité.

---

## TEST 49 — Unterkunft · **PASS-JOUÉ**

*Wortlaut :* « Crée une Unterkunft. Configure : adresse ; Baustelle ; capacité ;
Mitarbeiter ; période ; coût ; paiement ; Auslauf. Vérifie la colonne
Unterkunft avec symbole maison dans l'Einsatzplanung. »

**Hypothèse adverse.** Huit champs à configurer, donc huit occasions qu'un
champ soit saisi et jamais relu ; et la clause finale porte sur un AUTRE écran
que celui de la saisie — c'est là qu'un lien se rompt sans bruit.

Module trouvé **vierge** (« Noch keine Unterkunft angelegt »), donc terrain
propre. AVANT : `KAPAZITÄT 0/0 · MIETE 0,00 € · LEERSTAND 0,00 € · FRIST 0`.

**Les huit champs, relus à l'écran :**

| Wortlaut | Saisi | Relu |
|---|---|---|
| adresse | Bahnhofstr. 12, 67346 Speyer | `📍 Bahnhofstr. 12, 67346 Speyer` |
| Baustelle | T12-C | `🏗 T12-C` |
| capacité | 4 | `0/4 BELEGT` · `🛏 4 Plätze frei` |
| Mitarbeiter | T4-MA-STORNO | ligne `WER` + source `maId 74mhuf0` |
| période | 01.02 → 31.03.2027 | inputs date = `2027-02-01` / `2027-03-31` |
| coût | 900 | `900,00 €/MONAT` |
| paiement | 2027-02 · 900 € | `2027-02: 900,00 €`, bezahltAm 2026-08-14, akteur Administrator |
| Auslauf | 31.03.2027 | `📄 Vertrag 2027-02-01 → 2027-03-31` |

**La clause finale — le lien entre deux écrans — tient.** Dans
l'Einsatzplanung, KW 07/2027, carte T12-B du mardi dépliée, la ligne du
Mitarbeiter :

    FUNKTION | GEMELDET ALS  | ABGERECHNET | 🏠                        | 🚗
    100 SI   | T4-MA-STORNO  | —           | 🏠 P-TEST49-Unterkunft    | on

L'en-tête de colonne porte son intention : *« Unterkunft — wo schläft er an
diesem Tag »*.

**Deux indicateurs à 0 qui sont justes, et vérifiés comme tels :**
`0/4 BELEGT` et `100 % leer (heute)` — l'hébergement court en 2027, nous
sommes en août 2026 ; personne n'y dort aujourd'hui. Et `VERTRÄGE: FRIST IM
BLICK 0` — ce compteur se fonde sur les **contrats formels** de l'onglet
« Verträge & Zahlungen » avec leur `kuendigungsfristTage` ;
`kuendigungsDeadline` rend `null` sans l'un des deux (logic.js:712-718). Sans
contrat formel, 0 est la bonne valeur, pas un compteur mort.

L'Übersicht réagit correctement au reste : `MIETE 900,00 €`, `LEERSTAND
(BEZAHLT, UNBEWOHNT) 900,00 €`, et l'optimisation signale d'elle-même
« LEER — 900,00 €/Monat für niemanden ».

### Note d'instrument — trois faux positifs évités dans ce seul tick

`innerText` ne montre **jamais** la valeur d'un champ de formulaire. Trois
fois de suite j'ai cru voir un défaut :

1. la ligne d'hébergement affichait `T4-MA-STORNO | (vide) | (vide)` —
   les dates étaient dans des `<input type="date">` : `2027-02-01` /
   `2027-03-31`, et la source les confirmait ;
2. « zéro symbole maison » dans le Wochenplan — la carte était **repliée**,
   la colonne 🏠 vit dans le tableau déplié ;
3. la ligne du Mitarbeiter rendait `— Funktion — | 100 SI | 150 SA | …` —
   c'était la liste des options d'un `<select>`, pas une valeur.

Dans cette application, les valeurs vivent dans des champs, pas dans le texte.
Toute mesure d'écran doit lire `input.value` / `select.selectedIndex`, et
déplier avant de compter.

---

## TEST 50 — Modification du planning et Unterkunft · **PASS-JOUÉ** · défaut n°149

*Wortlaut :* « Déplace un Mitarbeiter vers une autre Baustelle. Vérifie que
l'application : met à jour l'affectation pertinente ; **ou** signale clairement
que l'Unterkunft existante n'est plus adaptée. »

**Le « ou » est le cœur du test.** Deux issues sont acceptables — mettre à jour,
ou avertir. Une seule ne l'est pas : ne rien faire, en silence. C'est donc le
silence qu'il fallait chercher, pas l'erreur.

**Terrain** (hérité du TEST 49, sans rien fabriquer) : `P-TEST49-Unterkunft`,
Bahnhofstr. 12 Speyer, **rattachée à T12-C**, Belegung T4-MA-STORNO
2027-02-01 → 2027-03-31. Le même Mitarbeiter est planifié la même semaine sur
T12-B, T12-C et T12-D-APRES : le « déplacement » est déjà dans les données.

**Mesure AVANT — bordure du select 🏠, style calculé, trois cartes dépliées :**

| carte | bordure | affiché |
|---|---|---|
| T12-B | `rgb(62,122,76)` **vert** | 🏠 P-TEST49-Unterkunft |
| T12-C | `rgb(62,122,76)` **vert** | 🏠 P-TEST49-Unterkunft |
| T12-D-APRES | `rgb(62,122,76)` **vert** | 🏠 P-TEST49-Unterkunft |

**Identiques.** Ni mise à jour, ni signal : le même vert rassurant sur le
chantier du logement et sur deux autres.

### n°149 — un lit ailleurs s'affichait comme un lit ici

*Cause, famille (i) — une porte de trop en amont, et la MÊME à deux étages :*

    // App.jsx
    const hausStufeVon=(nmw,uh,bAdr)=>{ if(uh)return "vorhanden"; … }
    // unterkunft/logic.js — maHausStatus
    const hat = maUnterkunftAm(…); if (hat) return { stufe:"vorhanden", … }

Dès qu'un lit existe quelque part, le jugement s'arrête. `baustellenAdr`
n'était consulté que lorsqu'il N'Y AVAIT PAS de logement — précisément quand
il n'y a rien à juger.

*Et l'information était déjà là :* l'infobulle disait « … · Baustelle: T12-C ·
… ». Écrite, juste, et invisible — une infobulle n'existe pas sous un doigt.

*La règle existait aussi :* `unterkunftFuerBaustelle` (logic.js ~236) compare
déjà `u.baustelle` à la Baustelle visée. L'état 🏠 ne l'appelait pas.

*Correctif.* Une seule fonction porte la comparaison —
`unterkunftPasstZuBaustelle` — et les deux étages l'appellent ; l'écran ne
réécrit pas la règle (son propre commentaire dit pourquoi : « deux calculs
pour un même objet finissent toujours par ne plus dire pareil »). Cinquième
état `andere_baustelle`, en **ambre** : ni vert (tout va bien), ni rouge (il
manque un lit). Il en a un ; il est ailleurs.

**On nomme, on ne condamne pas** (leçon du n°145) : un logement à Speyer peut
légitimement servir deux chantiers voisins — c'est même son intérêt. Le fait
est montré, la décision reste à la Verwaltung. Et il se lit **sans la
couleur** : un chip `⚠ T12-C` en toutes lettres, parce qu'une couleur
disparaît à l'impression et n'existe pas pour un daltonien.

*Le paramètre `baustelle` est optionnel : sans lui, le comportement d'hier est
intact — et le banc le vérifie (④).*

**Re-mesure APRÈS déploiement (`index-CnjyIjEo.js`) — les trois mêmes cartes :**

| carte | bordure | marqueur |
|---|---|---|
| T12-B | `rgb(176,137,60)` **ambre** | `⚠ T12-C` · « Unterkunft gehört zu einer anderen Baustelle » |
| T12-C | `rgb(62,122,76)` **vert** | aucun — c'est SA Baustelle |
| T12-D-APRES | `rgb(176,137,60)` **ambre** | `⚠ T12-C` |

Le vert ne subsiste que là où il est mérité, et T12-C prouve la
non-régression au même écran, dans la même mesure.

---

## TEST 51 — Unterkunft inutile · **PASS-JOUÉ** · défaut n°150

*Wortlaut :* « Teste la détection : logement vide ; logement sous-utilisé ;
aucune Baustelle associée ; contrat bientôt terminé. L'application doit
signaler clairement ces cas. »

**Hypothèse adverse, inversée.** Le module SAIT déjà crier « inutile » — il
signalait notre logement du TEST 49 avant même qu'on l'interroge. Le risque
n'était donc pas le silence mais le **faux positif**.

Terrain construit pour couvrir les quatre cas (P-TEST51-*, plus le logement du
TEST 49 comme témoin) :

| Unterkunft | Baustelle | Plätze | €/mois | contrat | occupé |
|---|---|---|---|---|---|
| P-TEST49-Unterkunft | T12-C | 4 | 900 | **2027-02-01 → 2027-03-31** | 0 |
| P-TEST51-LEER-OHNE-BAUSTELLE | *aucune* | 4 | 800 | 2026-08-01 → 2026-12-31 | 0 |
| P-TEST51-FRIST-NAH | T12-B | 2 | 500 | 2026-06-01 → **2026-09-15** | 0 |
| P-TEST51-TEILBELEGT | T12-D-APRES | 4 | 1000 | 2026-08-01 → 2026-12-31 | **1** |

**Les quatre détections répondent, toutes chiffrées :**

| Cas du Wortlaut | Signal mesuré |
|---|---|
| logement vide | `KRITISCH LEER` ×3 · `LEER — 800,00 €/Monat für niemanden` |
| sous-utilisé | `UNTERBELEGT : 1/4 belegt — 1000,00 € je Kopf · 750,00 €/Monat für 3 leere Plätze` |
| aucune Baustelle | `NUTZLOS : nutzlos — leer und ohne aktive Baustelle (800,00 €/Monat)` |
| contrat bientôt terminé | `VERTRAG ENDET : Vertrag endet in 32 Tagen (2026-09-15)` |

L'app va au-delà du Wortlaut : elle propose des regroupements **chiffrés**
(`ZUSAMMENLEGEN? … spart 1000,00 €/Monat`) et dit d'elle-même que ce sont
« Vorschläge, keine Entscheidungen — die Verwaltung entscheidet ».

### n°150 — un loyer compté avant que le contrat n'existe

Le faux positif prédit était là. `P-TEST49-Unterkunft`, contrat du 2027-02-01
au 2027-03-31, affichait **le 14.08.2026** :

    MIETE GESAMT / MONAT              900,00 €
    LEERSTAND (BEZAHLT, UNBEWOHNT)    900,00 €
    ⚠ LEER · P-TEST49-Unterkunft: leer — 900,00 €/Monat für niemanden

« **BEZAHLT** ». « **kostet für nichts** ». Rien n'était payé : l'engagement
commençait cinq mois et demi plus tard.

*Cause, famille (ii) — une valeur que personne ne lit.* `monatsKostenAm`
reçoit bien `datum`, s'en sert pour le contrat FORMEL (`vertragAktivAm`), et
son repli legacy le jette :

    if (v) return R2(v.betrag + v.nebenkosten);   // borné par la date
    return R2(+(u && u.kostenMonat) || 0);        // aucune date lue

*Et la règle existait déjà :* `aktivAb(u)` dit depuis toujours quand la maison
commence à vivre — `vertragsBeginn` d'abord, sinon la première occupation,
sinon le premier paiement — et `monateVon` borne même par `vertragsEnde`.
**C'est pourquoi les « MIETE OFFEN » étaient justes pendant que les tuiles
mentaient** : deux chemins, un seul lisait les dates.

*Correctif :* le repli lit `aktivAb` et `vertragsEnde`. Hors de sa vie, une
maison rend 0.

*Pourquoi 0 est la bonne réponse et non un contournement :* le fichier porte
l'avertissement inverse en tête — « une alerte qui chiffre à 0 € ne se lit pas
comme une alerte ». Il vaut pour une maison **en vie** dont on ignore le
loyer. Hors de sa vie, il n'y a pas d'alerte à sauver : il n'y a rien qui
coûte. Faire taire une alarme fausse n'est pas perdre une alarme — et le banc
⑨/⑩ l'exige explicitement.

**Re-mesure après déploiement (`index-Cfm5FfxP.js`) :**

| | avant | après |
|---|---|---|
| MIETE GESAMT / MONAT | 3 200,00 € | **2 300,00 €** (−900, exactement le contrat de 2027) |
| `KOSTET FÜR NICHTS` | 9 entrées | **8** |
| `LEER · P-TEST49 — 900 €/Monat für niemanden` | présent | **disparu** |
| `LEER-OHNE-BAUSTELLE 800 €` · `FRIST-NAH 500 €` · `UNTERBELEGT 750 €` | présents | **présents** |
| `KRITISCH LEER · P-TEST49` | présent | **présent** |

La granularité est exactement la bonne : l'application cesse de dire « ça coûte
pour rien » et continue de dire « il est vide ».

### Constat ouvert — la tuile Leerstand et son détail ne s'accordent pas

`LEERSTAND (BEZAHLT, UNBEWOHNT)` affiche **2 300,00 €**, soit le total des
loyers, alors que le détail dit `750,00 €/Monat für 3 leere Plätze` pour
P-TEST51-TEILBELEGT (1000 × 3/4) — la tuile compte 1000. Attendu : 800 + 500 +
750 = 2 050 €. La tuile semble ignorer l'occupation partielle, là où la ligne
de détail la calcule. À mesurer avant de lui donner un numéro : la tuile
mesure peut-être délibérément « capacité payée » et non « part vide ».

---

## TEST 52 — Fahrgemeinschaft · **PASS-JOUÉ** · défaut n°151

*Wortlaut :* « Crée une Schicht avec plusieurs Mitarbeiter. Crée une
Fahrgemeinschaft. Teste : conducteur ; passagers ; véhicule ; places
disponibles ; Baustelle ; horaires. Vérifie la synchronisation entre
Einsatzplanung et Fuhrpark. »

**Terrain construit, pas emprunté.** Le 14.08 personne n'était planifié ; le
dimanche 16.08, T10-BAU-CONFIRM portait une Schicht confirmée. J'y ai ajouté
un second Mitarbeiter (Dorian Hellmann) pour satisfaire « plusieurs
Mitarbeiter », puis créé la Fahrgemeinschaft sur ce jour-là.

**Les six champs, joués et mesurés :**

| Wortlaut | Mesure à l'écran |
|---|---|
| conducteur | `👤 Fahrer: T4-MA-STORNO` |
| passagers | `🧑‍🤝‍🧑 noch niemand` → `🧑‍🤝‍🧑 Dorian Hellmann` + `↩` pour descendre |
| véhicule | `🚙 DA-AB 1100` |
| places disponibles | `4 PLATZ/PLÄTZE FREI` → **`3`** à l'embarquement |
| Baustelle | `🚗 T10-BAU-CONFIRM` |
| horaires | `07:00` |

**La synchronisation Einsatzplanung ↔ Fahrgemeinschaft est prouvée par le
va-et-vient**, pas par un état :

| trajet | terrain | drapeau |
|---|---|---|
| 14.08 | personne planifié sur la Baustelle | `🚫 Schicht findet nicht statt — niemand aus dieser Fahrt ist noch für diese Baustelle eingeplant. Fahrt prüfen — automatisch entfernt wird nichts.` |
| **16.08** | les deux participants planifiés | **aucun** |

### Deux observations vérifiées qui ne sont PAS des défauts

**① `PLÄTZE` ne se remplit pas au choix du véhicule.** Le Fuhrpark ne stocke
aucun nombre de places — champs réels : `id, typ, name, notiz, status,
tuevBis, verbrauch, halterName, hersteller, fahrzeugart, kennzeichen,
mitarbeiterId, versicherungsnummer`. Il n'y a rien à synchroniser.

**② Le covoiturage n'apparaît pas dans « Fahrten je Fahrzeug ».** Cet écran
annonce sa source : « Rekonstruiert aus dem Einsatzplan (Einsätze mit Auto →
**zugeordnetes** Fahrzeug) und den genehmigten Kraftstoff-Anfragen ». Or
`Auto ↔ Mitarbeiter` montre `T4-MA-STORNO — — —` : **aucun véhicule ne lui est
attribué**. La chaîne documentée ne peut donc rien produire. Ce serait une
évolution — faire du covoiturage une troisième source — pas la correction d'un
défaut.

### n°151 — un conducteur sans permis, accepté sans un mot

La même mesure a révélé autre chose. `Auto ↔ Mitarbeiter`, même personne :

    T4-MA-STORNO   —   —   —   FÜHRERSCHEIN FEHLT   —   ✎

Le Fuhrpark le sait. L'Einsatzplanung l'a laissé conduire, **en silence**.

*Cause, famille (iii) — le déclencheur manquant.* La règle existe sous le nom
que le module lui donne : « Règle 7 : sans Führerschein VALIDE, personne ne
conduit ». `fuehrerscheinStatus` rend `fahrbereit: false`, `fgAktualitaet`
(§14) le vérifie, `planVorschlaege` l'applique aux candidats conducteurs.
**Trois lectures** — et aucune ne gardait la porte de la création :

    await fahrgemeinschaftRepository.anlegen({ ...form, datum,
      fahrerName: maName(form.fahrerId) || form.fahrerId, fahrzeuge }, akteur);
    //                                  ^ pas de fuehrerscheine, pas de contrôle

*Où le correctif vit :* au **repository**, qui porte déjà les autres règles du
même geste (`fahrtFehler`, `fahrzeugPruefen`, le Grund du second véhicule).
Tout chemin y passe — création manuelle **et** reprise d'un Vorschlag — et la
règle n'est écrite qu'une fois.

### Ce correctif a été FAUX avant d'être juste

Première version : tout Fahrer non `fahrbereit` était refusé. Mesuré aussitôt
— la liste des Fahrer est indexée par slug (`alex-nguefack`) tandis que la
table des permis ne portait qu'**une** entrée, sous un autre id (`22zxqsj`).
`fuehrerscheine[fahrerId]` valait donc `undefined` **pour tout le monde** : le
geste devenait impossible. Une règle juste qui interdit tout n'est plus une
règle, c'est une panne — et je l'aurais déployée.

**La distinction qui manquait, et que le Fuhrpark portait déjà :**

| statut | ce qu'on sait | réponse |
|---|---|---|
| `abgelaufen` | le permis n'est plus valable — fait établi | **refus** |
| `fehlt` | rien : le dossier est incomplet | **on le dit**, on ne condamne pas |
| `laeuft_ab` | encore valable | jamais bloqué |

Le défaut d'origine n'était donc pas « on laisse conduire » — c'était « on ne
dit rien ». C'est le silence qui est corrigé.

**Re-mesure après déploiement (`index-BY28J-bK.js`), les deux comportements en
une seule action :**

    Achtung: für diesen Fahrer ist kein Führerschein hinterlegt
             — im Fuhrpark unter Führerscheine nachtragen
    Fahrt angelegt ✓            FAHRGEMEINSCHAFTEN (1) → (2)

La fonction marche, et elle parle. Le message nomme la lacune **et l'endroit
où la combler**.

*Réserve honnête :* le cas `abgelaufen` (refus dur) est couvert par le banc
(assertion ①) mais **n'a pas pu être joué à l'écran** — aucun permis périmé
n'existe dans la base. Il reste PASS-MESURE, jamais PASS-JOUÉ.
