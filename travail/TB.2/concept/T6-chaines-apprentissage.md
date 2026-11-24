# T6 · Étape G — chaînes, apprentissage, commandement

Agent T6 (TB.2). Lecture seule du worktree `/home/user/tb-wt` @ 20d67e1975. Aucun fichier du dépôt modifié, aucune pose, aucun appel réseau. Aucune donnée réelle : rôles et « Person A/B » seulement.

**Thèse en une phrase.** L'étape G n'a presque rien à inventer : la maison a déjà (1) un moteur de chaînes qui pose des tâches chez des responsables et ne ferme un dossier que sur un fait observé (`src/lib/ketten`), (2) un objet tâche complet avec quittance, Frist opposable, escalade à 24 h, dépendance et contrôle (`koordination` + `todo`), (3) un détecteur de répétition « 3 jours distincts sur 28 » qui propose au lieu de sonner (K23.7), et (4) une mémoire de leçons qui propose, se clôt avec motif et ne vise jamais une personne (`erfahrung`). Ce qui manque est **un seul pont** : passer d'une adresse *rôle/Abteilung* à une adresse *fonction du bureau datée* (Tagesbericht), qui résout le titulaire ou le remplaçant du jour.

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 `ketten` — le moteur de chaînes (lib) et ses écrans (module)
- Le module `src/modules/ketten/` ne porte que les écrans ; définition, état, verdicts dans `src/lib/ketten/`, exécution dans `src/lib/ketten/repository.js` (`src/modules/ketten/index.js:1-13`).
- **Stockage** : KV `state:ketten` (`src/lib/ketten/repository.js:85`), une liste de dossiers ; pas de table SQL. Droit serveur d'écriture du KV par domaine `kette` (`supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:431`) ; `state:lehren` → domaine `erfahrung` (`…:433`). Forme commune « une ligne par entrée » (`20261031540200_d9_kern_anmeldung.sql:48-49`).
- **Règle fondatrice** : « une chaîne qui propose n'est pas une chaîne qui décide » ; aucune étape sans `freigabe` (auteur + heure) (`src/lib/ketten/kette.js:9-16`). Le « oui collectif » est une décision ouverte du propriétaire : `SAMMEL_JA_ERLAUBT = false` (`kette.js:127`) — le bouton de départ ne couvre que l'étape `kern`, chaque autre étape garde son oui.
- États d'une étape : `offen, zu_genehmigen, erledigt, fehlgeschlagen, blockiert` (`kette.js:71`) ; état de chaîne dérivé `vorbereitet|teilweise|erledigt|abgebrochen` (`kette.js` `KETTE_STAND`).
- Verdict avant tout effet, dans l'ordre : oui → droit → base relue → préconditions (`schrittAusfuehrbar`, `kette.js:433-474`). Les préconditions sont des **codes** relus par `lageLesen` (`repository.js:236`) ; `null` = non lu = bloqué.
- **Refus `vorgaenger_offen` déclaré mais jamais utilisé** (`kette.js:99` ; grep : aucun autre emploi). Aujourd'hui les étapes d'une chaîne à tâches ne sont **pas séquentielles** : chaque étape se pose dès qu'on lui donne son oui ; le dossier ne se ferme que quand toutes les conditions sont observées.
- Clôture : `dossierAbschluss` (`kette.js:566`) — une étape `erledigt` dont la `bedingungCode` n'est pas observée garde le dossier ouvert. Pour les étapes assignées, la condition = « la tâche posée est `erledigt` ou `geprueft` » (`repository.js:1155-1173`, `dossierStand`).
- **Chaînes à tâches** : une table décrit chaque chaîne une fois (id déterministe du dossier, pièce obligatoire, titres) (`repository.js:125-150`) ; chaque étape pose UNE tâche via `todoRepository.todoSpeichern` avec `besitzerRolle = traeger`, `quelle: "auto_vorschlag"`, `refTabelle: "ketten"`, `refId: ketteId`, id = clé d'exécution (rejeu = même tâche) (`aufgabeFuer`, `repository.js:502-532` ; `AUSFUEHRER`, `:568-600`). Exemple de définition : `NEUER_AUFTRAG_KETTE`, six étapes, `traeger` = rôles (`einsatzleiter`, `projektmanager`, `material`, `unterkunft`) (`src/lib/ketten/neuerAuftrag.js:51-72`).
- **Le précédent de la définition étendue par le contexte** : `mitLektionSchritten` ajoute à une définition STATIQUE des étapes lues dans `kontext.lektionSchritte`, filtrées par une forme fermée (regex), toujours « tâche réversible chez le responsable » (`repository.js:1220-1248`). C'est exactement le mécanisme à généraliser pour des chaînes définies par la GF.
- Cloche quand un oui manque : `glockeFuerFehlendeFreigabe`, adressée `dispo:<rôle>` aux profils que la matrice désigne, id déterministe (`repository.js:541-566`).
- Pilotage : `abbrechen` (motif, ne rouvre pas), `schrittWiederholen`, `schrittZurueckziehen` (motif obligatoire) (`src/modules/ketten/steuerung.js:51-73` ; `REVUE-1111.md` D-1, D-2).
- Qui une chaîne attend maintenant (étape en cours, `freigabe` chez l'ouvreur ou `antwort` chez le porteur) : `kettenLage` (`src/lib/ketten/ketteKompass.js:1-30`, `:151`). Chaînes « périmées » : listées en lecture seule, 30 jours sans geste, jamais rattrapées en masse (`src/lib/ketten/veraltet.js:1-30`).
- Les gestes passent par `seriellesRepository(KETTEN_KEY, …, { wache: torWache("kette") })` (`repository.js:1198-1201`).

### 1.2 `erfahrung` — la mémoire qui propose
- Une leçon = texte humain + auteur + date + **portée sans personne** (`kunde, art, funktion, material, unterkunft`) + écran (`ln|unterkunft|material`) + action d'un catalogue fermé qui n'écrit rien + **source obligatoire** (Verlauf ou document) + état dérivé d'événements `geschlossen|wiedergeoeffnet` ordonnés par `rang` (`src/lib/erfahrung/lehren.js:1-35, 41-62, 74-87, 182-212, 215-232`).
- Identité stable par empreinte FNV-1a de (écran, portée, texte normalisé) : le second clic retrouve la leçon (`lehren.js:130-158`).
- Refus nommés, dont `geltung_person` (« Eine Lehre gilt nie für eine Person ») et `ohne_quelle` (`lehren.js:89-109`).
- Statistique : « moins de trois cas comparables → pas d'énoncé » (`src/lib/erfahrung/statistik.js:9-13, 47-61`).
- Leçon → étape de chaîne : `lektionSchritte` (`src/modules/erfahrung/verbundenLehren.js:102-131`) et `lektionSchritteFuerKontext` (`:154`), derrière `smart.erfahrung_verbunden` (AUS) (`:32`).
- Attention : `geltung.funktion` désigne une fonction **de chantier** (Sakra…), pas une fonction du bureau Tagesbericht. Ne pas confondre.

### 1.3 `todo` + `koordination` — l'objet tâche
- Une seule source : `state:koordination.todos` ; `todo` délègue tout le CRUD à `koordinationRepository` (`src/modules/todo/repository.js:1-14, 60-68`).
- Adresse d'une tâche : `besitzerRolle` (une Abteilung parmi `KOORD_ROLLEN`) et/ou `besitzerId` (un compte) — l'un des deux est obligatoire (`src/modules/koordination/logic.js:40-63, 149-152`). **Aucune notion de fonction du bureau ni de remplaçant.**
- Neuf états, dont `unzureichend` (rendu au porteur avec ce qui manque) ; trois familles ouvert/fait/abandonné (`logic.js:83, 125-147`). Sources `auto_vorschlag | zugewiesen | selbst` (`:84`).
- Frist opposable (celle du porteur si acceptée, sinon celle du demandeur) : `massgeblicheFrist` (`logic.js:192`). Frist obligatoire pour une tâche donnée à un autre service, derrière `koordination:frist_pflicht_auftrag` (AUS) (`logic.js:2363-2370`).
- **Accusé et escalade existants** : une tâche `zugewiesen` non touchée (`offen|zugewiesen`, sans organisation) depuis **24 h** est désignée pour escalade (`AUFGABE_ESKALATION_STUNDEN = 24`, `eskalationsFaelligeAufgaben`, `logic.js:2107-2149`) ; le garde sait quand se réveiller (`naechsteEskalationsZeit`, `:2118`).
- « Für meine Abteilung übernehmen » : une tâche d'Abteilung (`offen`, sans porteur) devient `in_arbeit` avec un `besitzerId` (`src/modules/todo/teamAufgabe.js:10-14`, `src/modules/todo/components/TeamAufgaben.jsx:52`) ; deux « übernehmen » simultanés → le second refusé « Schon übernommen » (`src/modules/koordination/repository.js:378`). **C'est l'accusé de réception de la maison.**
- Gardes : rendre compte = l'Abteilung porteuse ou plus haut (`darfAufgabeMelden`, `logic.js:2151`) ; clore (`geprueft`) = le poseur ou plus haut, jamais le porteur lui-même (`darfAufgabePruefen`, `:2168` ; `src/modules/todo/aufgabe.js:43-57`).
- **Dépendance déjà là** : `abhaengigVon` — « elle MORD : on ne déclare pas faite une tâche dont la précédente est encore ouverte » (`aufgabe.js:33-36, 182, 191-206`) ; lien cassé = inconnu, jamais feu vert.
- Champs conservés par la porte (liste blanche `uebernehmen`) : `besitzerRolle, besitzerId, deadline, status, quelle, vorschlagKey, zugewiesenVon, refTabelle, refId, abhaengigVon, nachweis…` (`koordination/repository.js:296-366`). Un champ neuf doit y entrer, sinon il est perdu.
- Rückmeldung au poseur à l'`erledigt` (cloche `aufgabe:<id>:rueckmeldung`, retirée sinon) (`koordination/repository.js:591`).
- Garde serveur des todos : porte C15 `e18_01`, **scharf = false** par défaut (`supabase/migrations/20261113432920_t1_koord_aufgaben_garde.sql:1-30`) — tant qu'elle est ouverte, un profil pourrait passer une tâche donnée à `geprueft` par REST.
- Droit serveur « donner une Aufgabe » dans le chat : `sonder.aufgabe_geben` (GF, Teamleiter, Admin) (`20261108210000_sonder_aufgabe_geben.sql:1-25`).

### 1.4 Le détecteur de répétition (K23.7) — à réutiliser tel quel
- `WIEDERKEHR_MAL = 3`, `WIEDERKEHR_TAGE = 28`, jours **distincts** (deux passages le même matin = une occurrence) (`koordination/logic.js:2388-2414`).
- Journal pur `faktenVerlaufLauf` : au 3e jour, le fait devient `faellig`, **le compteur repart à zéro** (sinon la tâche renaîtrait le lendemain de sa clôture), signalement daté (`src/modules/koordination/faktenVerlauf.js:1-60`).
- Ce qui naît : une tâche `auto_vorschlag` « Organisatorisches Problem klären », `refTabelle/refId` = le fait (`wiederkehrAufgabe`, `logic.js:2425-2441`) ; porte `faktenGesehenLauf` derrière `koordination:befund_wiederkehr` AUS (`koordination/repository.js:2209-2213`).
- Autre précédent de mesure : `planungsstil` (« un style est une mesure, pas une impression », seuil 3 semaines, `stichprobe` toujours rendue) (`src/lib/planungsstil.js:1-60`).

### 1.5 Le Tagesbericht (Stufe A) — ce qui résout « qui ce jour-là »
- Fonctions (`id` texte), tâches fixes datées (`tagesbericht_themen`), affectations **datées** `haupt|vertretung` (`supabase/migrations/20261124210000_tagesbericht_basis.sql:68-106`).
- `vertretung_aktiv` : le remplaçant voit les jours où un `haupt` de la fonction a le statut `urlaub|krank|frei`, **sans le statut** (`…basis.sql:380-391`).
- **Limites mesurées** : (a) aucune garde contre deux `haupt` simultanés sur une même fonction (op `zuordnung`, `…basis.sql:721-737` ; `stammOps.js:172-202` ne vérifie que la passation) ; (b) aucun ordre entre plusieurs remplaçants (pas de colonne `rang`) ; (c) un jour **futur** est refusé (`…basis.sql:432`) → une absence prévue n'est connue qu'une fois le jour arrivé et écrit par le titulaire ; un titulaire malade qui n'écrit rien n'est **jamais** vu absent.
- Passation datée : `funktionUebergeben` (`src/modules/tagesbericht/stammOps.js:184-202`).
- Table `tagesbericht_signale` (type de signal → fonction → tâche) vide, réservée à l'étape C (`…basis.sql:162-168`, op `signal` `:755-760`).
- Le Tagesbericht ne connaît **pas** le `drole`/Abteilung d'une fonction (grep : seul `schalter.js` lit `drole`, pour le profil principal).

---

## 2. Le concept de l'axe

### 2.1 Le pont : adresser une **fonction**, résoudre une **personne du jour**
Une seule règle pure, `empfaengerAm(stamm, funktionId, datum, { abwesend, quittiert })` (module `tagesbericht`, fichier neuf `adresse.js`), utilisée par le commandement ET par les chaînes :

1. `haupt` en vigueur ce jour (affectation ET fonction non archivées) **et** non connu absent → le titulaire.
2. Sinon les `vertretung` en vigueur ce jour → **tous** les remplaçants la voient ; **le premier qui « übernimmt » la prend** (mécanique « Für meine Abteilung übernehmen » + refus « Schon übernommen », `koordination/repository.js:378`). Pas d'ordre inventé entre remplaçants (le schéma n'en a pas).
3. Bascule vers les remplaçants aussi quand la tâche n'est **pas quittancée** après le délai d'accusé (défaut : réglage, voir Q2), même si l'absence n'est pas connue — c'est la réponse à la limite (c) : on ne devine pas une maladie, on constate un silence.
4. Personne (ni haupt ni vertretung ce jour-là) → **refus nommé** à l'envoi : « Funktion an diesem Tag nicht besetzt » ; pour un relais de chaîne : l'étape passe `blockiert` avec ce motif et sonne chez la GF.
5. Deux `haupt` le même jour → **refus nommé** « Funktion doppelt besetzt » (jamais un choix au hasard) ; à corriger au référentiel (T3).

« Connu absent » = `tagesbericht_tage.status ∈ {urlaub, krank, frei}` ce jour-là (déjà la règle de `vertretung_aktiv`). Plus tard, les absences validées (lien paie (a) du concept v6 §2) — **soumis au OUI M3**, lecture seule, absent de G.

**Ce que la tâche porte** (objet todo existant, champs neufs ajoutés à la liste blanche `uebernehmen`) :
- `funktion` (id de fonction Tagesbericht) — l'adresse ;
- `besitzerRolle` = l'Abteilung de la fonction (colonne neuve `rolle` sur `tagesbericht_funktionen`, valeur de `KOORD_ROLLEN`) — garde toutes les portes existantes (`todoFehler`, `darfAufgabeMelden`, garde serveur e18_01) sans les réécrire ;
- `besitzerId` = vide tant que personne n'a quittancé ; posé à « Übernehmen » ;
- `empfang` = journal de résolution `[{ am, art: haupt|vertretung, grund: haupt|vertretung_aktiv|ohne_quittung|weitergegeben }]` — **rôle et date, jamais le statut privé du titulaire**.

Une fonction sans `rolle` ne peut ni recevoir un commandement ni être étape de chaîne : refus « Funktion ohne Abteilung » au référentiel. (Voir Q4.)

### 2.2 Le commandement de la GF vers une fonction
- **Geste** : « Auftrag an Funktion » (GF/Admin, `sonder.vollzugriff` ; aucun droit neuf). Champs : Funktion, Titel (verbe d'action), Frist **obligatoire** (règle K23.9 appliquée d'office aux commandements, quel que soit l'interrupteur `frist_pflicht_auftrag`), Priorität, optionnel : Nachweis verlangt (`nachweisPflicht`), lien à une tâche fixe (`thema_id`), départ d'une chaîne (2.3).
- Naît `quelle: "zugewiesen"`, `status: "zugewiesen"`, `zugewiesenVon: "chefin"|"master"`, `refTabelle: "tagesbericht_funktionen"`, `refId: <funktion>`, id = clé d'envoi (double tap = une tâche, comme `berichtAufgabeVorlage`).
- **Accusé** : « Übernehmen » → `in_arbeit` + `besitzerId` + ligne `empfang`. C'est l'événement « quittiert » lu par la GF ; aucune quittance implicite par simple ouverture (une lecture n'est pas un engagement). Le porteur peut proposer une autre Frist (organisation `vorgeschlagen`, la GF accepte → Frist opposable, décision 22).
- **Échéance** : `massgeblicheFrist` partout ; en retard → rappel existant au porteur (`todo-frist-erinnerung`) ; non quittancé après le délai → bascule remplaçants (2.1-3) ; non quittancé par personne après 24 h → escalade existante chez la GF (`eskalationsFaelligeAufgaben`).
- **Clôture** : le porteur « Erledigt melden » (+ Nachweis si demandé) → la GF « Geprüft » ou « Unzureichend » (avec ce qui manque). Le porteur ne signe jamais sa propre Endabnahme.
- **Trace** : `statusVerlauf` de la tâche + Verlauf central (`domaene: "koordination"`, `aktion: auftrag_funktion_*`) + `empfang`. Rien n'est supprimé : retrait = `storniert` avec motif.
- **Refus nommés** : Funktion unbekannt / archiviert ; nicht besetzt ; doppelt besetzt ; ohne Abteilung ; ohne Frist ; Frist in der Vergangenheit ; Titel leer.
- **Passation** (`funktionUebergeben` à la date X) : les commandements non quittancés suivent la fonction d'eux-mêmes (adresse = fonction) ; ceux déjà quittancés restent à la personne, la passation **propose** « offene Aufträge mitgeben » (une case par tâche), jamais en silence.
- Le titulaire revient : rien ne bouge seul ; la tâche reste à qui l'a quittancée.

### 2.3 Chaînes entre fonctions (une tâche finie déclenche la suivante)
**Modèle (« Ablaufvorlage »)**, tenu par la GF au référentiel, versionné, jamais supprimé (archivé) :
`{ id, name, version, schritte: [{ nr, funktion, titel, frist_werktage, abschluss: "erledigt"|"geprueft", nachweis: bool }], ausloeser }`.

**Instance = un dossier `state:ketten` d'un code générique neuf `funktion_folge`**, sans moteur neuf :
- La définition se construit **depuis le contexte** du dossier, comme `mitLektionSchritten` (`repository.js:1220`) : `kontext.folge` = **copie figée** des étapes du modèle au départ (une modification du modèle ne touche pas les dossiers en cours). Forme fermée validée : chaque étape = `tor: todoRepository.todoSpeichern`, `zugewiesen: true`, `umkehrbar: true`, `traeger` = `rolle` de la fonction, `bedingungCode: folge_<nr>_fertig`.
- **Séquence** : l'étape n porte la précondition `vorgaenger_fertig`, lue par `lageLesen` dans les todos (tâche de l'étape n-1 au statut `abschluss` voulu). On **active enfin** le refus existant `vorgaenger_offen` (`kette.js:99`) au lieu d'en inventer un. La tâche de l'étape n porte aussi `abhaengigVon` = tâche n-1 (la dépendance « mord » déjà côté todo).
- **Déclencheur** : (i) la GF lance le modèle (avec un commandement en étape 1) ; (ii) une tâche née d'un modèle est terminée. Pas de déclenchement depuis un texte libre du rapport (trop flou ; voir Q5).
- **Le oui du relais** : `SAMMEL_JA_ERLAUBT` reste `false`. Le relais n'est donc **pas automatique** : quand le porteur de l'étape n déclare sa tâche faite, l'écran propose **« Erledigt melden und an ‹Funktion› weitergeben »** — un seul geste = `freigabe` de l'étape n+1 signée par lui + `schrittAusfuehren`. S'il ne fait que « Erledigt melden », l'étape n+1 attend : `kettenLage` la montre à l'ouvreur (GF) comme « wartet auf Freigabe ». Relais automatique = ouverture du §16 pour ce type de chaîne : **décision du propriétaire** (Q1).
- **Délai** : `deadline` de l'étape n+1 = jour du relais + `frist_werktage` jours ouvrés (lundi–vendredi hors fériés RLP, la même règle que le Soll du Tagesbericht, `src/lib/feiertageLand.js`). Pas de pose différée (« dans 3 jours ») en G : il faudrait un planificateur serveur ; la tâche naît au relais avec sa Frist.
- **Absence** : l'étape n+1 est adressée à la **fonction** → 2.1 résout titulaire / remplaçants ; personne → étape `blockiert` « nicht besetzt », cloche GF, reprise par `schrittWiederholen` quand la fonction est couverte.
- **Boucles interdites** (vérifiées à l'enregistrement du modèle ET au départ) :
  1. les étapes forment une **liste**, pas un graphe : pas de retour à une étape antérieure ; « retour à la fonction A » = une nouvelle étape explicite plus loin, numérotée ;
  2. longueur ≤ 8 étapes ;
  3. **pas de récursion** : une étape ne peut pas démarrer un modèle ; une tâche née d'une chaîne ne déclenche jamais une autre chaîne ;
  4. un dossier par (modèle × objet déclencheur) : id déterministe `funktion_folge:<modell>:<ausloeser>` (idempotence de `ketteId`, `repository.js:185`) — rejouer ne double rien ;
  5. un dossier interrompu ne se rouvre pas (D-1 de `REVUE-1111.md`) ; on en lance un neuf.
- **Pilotage** existant réutilisé : `abbrechen` (motif), `schrittWiederholen`, `schrittZurueckziehen` (motif) ; `dossierAbschluss` ferme quand toutes les tâches ont atteint leur `abschluss`.

### 2.4 Apprentissage des tâches répétées
**But** : quand un même texte revient dans les rapports d'une fonction, proposer à la GF de l'ériger en **tâche fixe** (`tagesbericht_themen`). Jamais posé seul.
- **Matière** : champs *Erledigt* et *Geplant* des entrées, par **fonction** (pas par personne), sur 28 jours.
- **Normalisation** (pure) : minuscules, sans accents ni ponctuation, chiffres/dates/heures/montants retirés, mots vides retirés, lignes découpées par puce/retour ; empreinte FNV-1a (`empreinte`, `src/lib/erfahrung/lehren.js:130`) de la forme normalisée = `faktId`.
- **Seuil** : `faktenVerlaufLauf` / `istWiederkehrend` tels quels (3 jours distincts sur 28, compteur remis à zéro au déclenchement) — aucun seuil recopié (Q3).
- **Écartés et comptés** : texte déjà couvert par une tâche fixe de la fonction (même empreinte que le titre) ; texte contenant un mot de `GELD_SCHLUESSEL` (`koordination/logic.js:725`) ou un nom connu de la liste des comptes ; texte de moins de 3 mots utiles ; candidat refusé il y a moins de 12 semaines.
- **Proposition** : « Vorschlag: feste Aufgabe „…“ für Funktion ‹X› — 4× in 4 Wochen (Tage …) ». Elle montre ses jours sources (comme une leçon montre sa source) et **jamais** un classement de personnes.
- **Décision GF** : *Annehmen* (titre éditable, gültig ab) → op `thema` de `tagesbericht_stamm_schreiben` **dans le même lot** que l'op `vorschlag angenommen` (tout ou rien) ; *Ablehnen* (motif obligatoire, comme la clôture d'une leçon) ; *Später*. État dérivé des événements avec `rang` (modèle `lehreStand`).
- **Refus** : jamais de proposition sous le seuil ; jamais par personne ; jamais une tâche fixe sans clic GF ; jamais une proposition à un compte bureau.

---

## 3. Ce que voit chaque rôle

| Rôle | Commandement | Chaîne | Apprentissage |
|---|---|---|---|
| Personne de bureau (titulaire) | Vue Tag de « Mein Tagesbericht » : bloc **„Aufträge“** sous chaque fonction (Titel, Frist, von GF, Übernehmen / Erledigt melden / Frist vorschlagen) ; aussi dans son coin Todo | Sa tâche d'étape avec « Erledigt melden und an ‹Funktion› weitergeben » ; voit le nom de la chaîne et le numéro d'étape, pas les autres porteurs | Rien |
| Remplaçant | Les Aufträge de la fonction **seulement** les jours `vertretung_aktiv` ou après bascule « ohne Quittung » ; libellé „Vertretung“, jamais le motif d'absence | Idem, mêmes jours | Rien |
| GF | Formulaire „Auftrag an Funktion“ ; tuile Team-Cockpit **„Aufträge“** : offen / ohne Quittung / überfällig, par fonction ; fiche d'un Auftrag avec `empfang` (rôle + date) | Référentiel : „Abläufe“ (modèles) ; dossiers en cours via `AufgabenKetteBlock`/`KetteSteuerung` existants | Boîte **„Vorschläge für feste Aufgaben“** : Annehmen / Ablehnen (Grund) / Später |
| Admin | Comme GF (`sonder.vollzugriff`) + clés | Comme GF | Comme GF |
| Mitarbeiter | Rien (pas de compte bureau, garde `tagesbericht_konto`) | Rien | Rien |

---

## 4. Données et serveur

- **Tagesbericht (tables, op de `tagesbericht_stamm_schreiben`, `sonder.vollzugriff`)** — migration de lot :
  - `tagesbericht_funktionen.rolle text null` (Abteilung ; contrôle client contre `KOORD_ROLLEN`, serveur par motif `^[a-z_]{2,30}$` — pas de seconde liste écrite à la main en SQL) ;
  - `tagesbericht_ablaeufe` (id, name, version, schritte jsonb, archiviert_am, geaendert_*) ; op `ablauf` avec validation de forme (≤ 8 étapes, fonctions existantes et avec `rolle`, liste sans retour) ;
  - `tagesbericht_vorschlaege` (id = empreinte, funktion_id, text_beispiel, tage date[], ereignisse jsonb [{art: vorgeschlagen|angenommen|abgelehnt, rang, grund, am, von}], thema_id) ; op `vorschlag` ;
  - option, au besoin de T3 : garde « un seul haupt par fonction et par jour » dans l'op `zuordnung` (refus 22023 nommé).
  - Toutes : RLS, aucune policy, `tabellen_klassen`, jamais de DELETE.
- **Résolution du jour** : la GF a déjà `tagesbericht_stamm_lesen` + `tagesbericht_team` → `empfaengerAm` tourne côté client pour le commandement, **sans RPC neuve**. Pour le relais de chaîne posé par un compte bureau (qui ne lit pas le référentiel), la tâche est adressée à `funktion` + `besitzerRolle`, sans personne : la réception se fait chez le receveur, qui connaît **ses** fonctions et ses jours `vertretung_aktiv` par `tagesbericht_lesen` (`…basis.sql:334-391`). Aucune lecture neuve des affectations d'autrui.
- **Tâches** : KV `state:koordination.todos` ; champs neufs `funktion`, `empfang` ajoutés à la liste blanche (`koordination/repository.js:319-366`, en fin de ligne/fichier selon l'usage du fichier cité par numéros) ; filtre « mes Aufträge » = `t.funktion ∈ mes fonctions du jour` (pur, dans `tagesbericht`).
- **Chaînes** : KV `state:ketten`, code `funktion_folge` ajouté à `KETTEN_DEFINITIONEN` via une fonction `folgeDefinition(kontext)` (fin de `repository.js`, même forme que `mitLektionSchritten`) ; exécutant unique = `aufgabeFuer` avec `besitzerRolle = rolle(funktion)` et `funktion`. `lageLesen` lit `vorgaenger_fertig`.
- **Apprentissage** : pur `tagesbericht/lernen.js` (normaliser, empreinte, regrouper par fonction, appeler `faktenVerlaufLauf`) ; lecture des textes par `tagesbericht_lesen` (la GF lit tout) ; une RPC agrégée côté serveur seulement si la mesure le demande.
- **Prérequis serveur à signaler** : la porte C15 `e18_01` (garde des todos) est `scharf = false` : tant qu'elle l'est, la garde « le porteur ne se valide pas » n'est que cliente. G1 devrait demander qu'elle soit armée (décision M4/M3, pas de T6).

---

## 5. Clés et découpage en lots

Prérequis : Stufe A posée ; étape D (fonctions vivantes, remplaçants, passation) au moins pour la règle « un haupt par jour ».

| Lot | Clé (absente = AUS = app d'hier) | Contenu | Bancs |
|---|---|---|---|
| G1 · Commandement | `tagesbericht:auftrag` | colonne `rolle` ; `adresse.js` (`empfaengerAm`, refus nommés) ; champs `funktion`/`empfang` ; formulaire GF ; bloc „Aufträge“ du Tag ; tuile cockpit ; bascule ohne Quittung | `empfaengerAm` (haupt, absent, 2 remplaçants, aucun, double haupt, passation, archivée) ; double tap ; quittance concurrente ; remplaçant ne voit pas le statut |
| G2 · Chaînes | `tagesbericht:ablauf` (+ `tagesbericht:auftrag`) | table + op `ablauf` ; code `funktion_folge` ; `vorgaenger_fertig` ; geste „weitergeben“ | boucles refusées (retour, récursion, > 8) ; copie figée du modèle ; relais sans oui = attente ; fonction non couverte = `blockiert` ; rejeu idempotent |
| G3 · Apprentissage | `tagesbericht:lernen` | `lernen.js` ; table + op `vorschlag` ; boîte GF ; accepter = thema dans le même lot | seuil 2/3 jours, même jour compté une fois ; montant/nom écartés ; refus < 12 semaines ; jamais par personne |

Ordre G1 → G2 → G3 ; chaque lot sa migration (+ inverse), sa fiche `docs/schalter/…`, sa relecture M3. G3 est indépendant de G1/G2 et peut passer avant si le propriétaire préfère.

---

## 6. Risques et ce qui est soumis au OUI de M3

- **Oui collectif (§16)** : rendre le relais automatique ouvre `SAMMEL_JA_ERLAUBT` → décision du propriétaire (Q1), pas de T6. Défaut proposé : relais par geste du porteur.
- **Absence non vue** : un titulaire malade qui n'écrit pas n'est jamais « absent » ; seul le délai de quittance protège. Lire les absences validées pour décider = lien paie (a), **soumis au OUI M3**, lecture seule, hors G.
- **Fonction de Lohn** : une étape ou un commandement adressé à la fonction Lohn n'est qu'un texte de tâche ; aucune lecture de données de paie. Tout lien vers un écran ou une donnée Lohn depuis une étape (`zielTor`) : **soumis au OUI M3**. L'apprentissage écarte les textes à mot monétaire.
- **DSGVO / BetrVG** : l'apprentissage lit des textes de rapports ; il reste par fonction, ne produit aucune mesure par personne, ne compare personne. Une analyse automatisée de rapports de salariés peut relever du §87 (1) 6 BetrVG : informer le Betriebsrat s'il existe ; mentionner la finalité dans l'information de première ouverture (T8).
- **Garde serveur des todos ouverte** (`e18_01` scharf=false) ; `state:ketten` gardé par domaine `kette` seulement.
- **Double haupt** possible aujourd'hui ; **remplaçants sans ordre** (choisi : premier qui quittance).
- **Cloches** : il n'existe pas d'adresse « fonction » dans les cloches ; G1 sonne par `dispo:<rolle>` de la fonction (même Abteilung), puis au compte quand il a quittancé. Bruit possible si une Abteilung a plusieurs fonctions → à mesurer (T2 « moins de cloches »).
- **Liste blanche** de `todoSpeichern` : oublier un champ = champ perdu en silence ; banc obligatoire.

---

## 7. Liens avec les autres axes

- **T1 Team Dispo** : le commandement est le pendant formel de « Rückmeldung GF / braucht GF » ; même objet tâche, même escalade ; « passer une tâche à un collègue » = « weitergeben » d'une chaîne sans modèle.
- **T2 réserve KW** : `tagesbericht_signale` (signal → fonction) et `empfaengerAm` partagent l'adresse « fonction » ; un signal accepté peut naître en Auftrag de fonction ; même normalisation pour dédoublonner.
- **T3 fonctions vivantes** : fournit la vérité des affectations (un haupt par jour, remplaçants datés, passation) que `empfaengerAm` lit ; la passation propose « offene Aufträge mitgeben ».
- **T4 objectifs** : un Auftrag peut porter un lien d'objectif ; le champ *Zielbezug & Hindernisse* du jour peut citer l'Auftrag.
- **T5 saisie éclair / Josan** : Josan peut **rédiger** un Auftrag ou un modèle de chaîne et **montrer** les propositions d'apprentissage, jamais les accepter ; même normalisation de texte.
- **T7 carte d'intégration** : points d'accroche = `KETTEN_DEFINITIONEN`, liste blanche `todoSpeichern`, `lageLesen`, `faktenVerlaufLauf`.
- **T8 serveur/DSGVO** : trois tables neuves, aucune policy ; finalité de l'apprentissage ; armement de `e18_01`.
- **T9 expérience par rôle** : bloc „Aufträge“ dans la vue Tag ; tuile cockpit ; boîte des propositions.
- **T10 Stufe A** : vérifier que `vertretung_aktiv` et `themenAmTag` (`tagesbericht/logic.js:180`) restent la seule source du « remplaçant ce jour-là ».

---

## 8. Questions pour le propriétaire (5)

1. **Relais de chaîne** : la tâche suivante part-elle seulement quand la personne qui finit dit « weitergeben » (proposé), ou automatiquement dès « erledigt » parce que la GF a dit oui au lancement (ouvre le §16 « oui collectif » pour ce type) ?
2. **Délai d'accusé** avant que les remplaçants voient un Auftrag non quittancé : le même jour ouvré après 4 h, ou 24 h comme l'escalade actuelle ?
3. **Seuil d'apprentissage** : garder « 3 jours distincts sur 4 semaines » (règle K23.7 existante), ou plus strict pour un rapport quotidien (par ex. 5 jours sur 6 semaines) ?
4. **Une fonction = une Abteilung** : acceptez-vous que chaque fonction du bureau soit rattachée à une Abteilung existante (Kraftstoff, LNB, Verwaltung…) pour que les tâches gardent toutes les portes actuelles ? Une fonction sans Abteilung ne recevrait alors ni Auftrag ni étape.
5. **Déclencheur** : une chaîne peut-elle aussi démarrer quand une tâche fixe du rapport est cochée « erledigt » un jour donné (ex. clôture mensuelle), ou seulement par la GF et par une tâche terminée (proposé) ?
