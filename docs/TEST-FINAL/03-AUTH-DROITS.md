# PHASE B — AUTHENTIFICATION, DROITS, COLLABORATEUR (§17, §18, §19)

Le §18 le dit sans détour : **on ne teste pas le menu**. Un écran caché mais
atteignable par URL est un `FAIL CRITIQUE` ; un bouton grisé sur une API encore
ouverte en écriture est un `FAIL CRITIQUE`. Chaque scénario de cette phase se
joue donc sur trois plans : le menu, l'URL, la requête.

---

## B.1 — Authentification (§17) — exécutés par le propriétaire

Je ne crée pas de compte et je ne saisis pas de mot de passe. le propriétaire exécute,
je mesure et je juge.

### TF-099 — Connexion valide
**Profil** EL-01 · **Action** e-mail + mot de passe corrects → *Anmelden*
**SOLL** 1) atterrissage sur `datencenter` (premier élément de `DISPO_ALLOW.einsatzleiter`)
2) session persistée 3) `state:dispoprofiles` porte l'e-mail avec `drole=einsatzleiter`
4) la cloche charge la liste `dispo:einsatzleiter` 5) une entrée `verlauf` de connexion
si l'app en écrit une — sinon le noter 6) aucun recalcul.

### TF-100 — Connexion invalide (e-mail inconnu)
**SOLL** message d'erreur explicite, **aucune** distinction entre « e-mail inconnu »
et « mot de passe faux » (fuite d'énumération), aucune session, aucune trace de
donnée métier chargée.

### TF-101 — Mot de passe incorrect
**SOLL** idem TF-100 ; **et** aucune tentative de chargement des `state:*` avant l'auth.

### TF-102 — Réinitialisation du mot de passe
**SOLL** le lien part, le nouveau mot de passe fonctionne, l'ancien ne fonctionne plus.

### TF-103 — Changement de son propre mot de passe (dans l'app)
**Écran** `konto` → *Passwort ändern* (`PasswordModal`, `App.jsx:1094`)
**SOLL** refus si < 6 caractères · refus si les deux champs diffèrent · en mode démo,
**simulation** sans vrai changement (à vérifier : le message ne doit pas mentir sur
ce point) · en réel, `supabase.auth.updateUser` et déconnexion des autres sessions
si l'app le prévoit.

### TF-104 — Compte multi-rôles : page de choix
**Profil** MULTI-01 (`einsatzleiter`+`lohn`+`material`)
**SOLL** la page **« Profil wählen »** apparaît avec 3 tuiles, libellé + description
de chaque rôle, bouton *Abmelden*. Aucune donnée métier n'est chargée avant le choix.

### TF-105 — Changement de rôle sans déconnexion
**Profil** MULTI-01 · **Action** choisir `lohn`, puis basculer sur `material`
**SOLL** 1) la navigation devient **exactement** `DISPO_ALLOW.material` 2) les écrans
`lohn*` disparaissent 3) **la cloche change de liste** (`dispo:material` ≠ `dispo:lohn`)
4) aucun reste du profil précédent en cache 5) `state:dispoprofiles` est mis à jour
6) une bascule ne recalcule aucune donnée métier.

### TF-106 — Déconnexion
**SOLL** session détruite, retour à l'écran d'accueil, le bouton *Retour* du
navigateur **ne rouvre pas** une vue authentifiée avec des données.

### TF-107 — Compte désactivé
**Profil** DESAKT-01, désactivé par ADMIN-01 pendant que sa session est **ouverte**
**SOLL** accès perdu **immédiatement** (§17 : « immédiatement »), pas au prochain
login ; la session ouverte est invalidée à la première action ; l'historique de
DESAKT-01 reste intact et son nom reste lisible comme auteur (§107).

### TF-108 — Session expirée
**SOLL** message clair, retour à l'authentification, **aucune** perte de saisie non
enregistrée sans avertissement.

### TF-109 — Rafraîchissement du navigateur
**SOLL** on revient sur la même vue avec les mêmes données ; le profil choisi en
TF-105 est conservé ; la cloche recharge la bonne liste.

### TF-110 — Ouverture directe d'une URL
**SOLL** une URL profonde ouvre l'objet **après** authentification ; jamais avant.
Base des deep links `TF-529…TF-536`.

---

## B.2 — Ce que chaque profil voit (§18, plan 1 : le menu)

Un scénario par profil. **Action** identique : se connecter (ou basculer), déplier
les 15 groupes de la navigation, relever la liste exacte des Bereiche.

**SOLL commun aux quatorze :** la liste relevée est **égale** à `DISPO_ALLOW[drole]`
— ni un de plus, ni un de moins ; l'atterrissage se fait sur `allow[0]` ; les
groupes vides n'apparaissent pas.

| ID | Profil | Bereiche attendus | Points de contrôle durs |
|---|---|---|---|
| **TF-111** | `master` | 60 | seul à voir `diagnose` |
| **TF-112** | `chefin` | 59 | **`diagnose` absent** — c'est la correction 3 |
| **TF-113** | `teamleiter` | 26 | KOORDINATION complet ; **pas** `rentab` ni `statzuord` |
| **TF-114** | `einsatzleiter` | 29 | `lohnauto` présent **en lecture seule** ; pas `lohn`/`loehne` |
| **TF-115** | `unterkunft` | 12 | `unterkunft` + `fahrgemeinschaft` + `abwesenheiten` ; **pas** `fzliste` |
| **TF-116** | `fahrgemeinschaft` | 13 | `fzliste`+`fzzuord` **en lecture** ; **pas** `fzwartung` |
| **TF-117** | `statistiker` | 15 | `msgs` présent (correction de l'audit 08.08) ; **pas** `plan` en écriture |
| **TF-118** | `projektmanager` | 13 | atterrit sur `projekte` ; `rentab` présent ; **pas** `statzuord` |
| **TF-119** | `lohn` | 15 | 4 écrans Lohn ; **pas** `rentab`, **pas** `kosten` |
| **TF-120** | `kraftstoff` | 24 | 11 Bereiche Fuhrpark **en lecture** ; `fuel` en écriture |
| **TF-121** | `fuhrpark` | 25 | 11 Bereiche Fuhrpark **en écriture** ; **pas** `fuel` |
| **TF-122** | `verwaltung` | 24 | 6 écrans Personal ; + `fzversicherung` + `fzkosten` (décision 08.08) |
| **TF-123** | `material` | 11 | `material` + `matverfolgung` ; rien d'autre hors socle |
| **TF-124** | `lnb` | 11 | `ln` + `speicher` |

---

## B.3 — Ce que chaque profil peut écrire (§18, plan 2 : l'URL et le bouton)

Un scénario par **domaine d'écriture**. Méthode identique :
1. avec un profil **autorisé**, faire l'écriture → doit réussir ;
2. avec un profil **non autorisé** qui voit l'écran, chercher le bouton → doit être
   absent ou inerte ;
3. **saisir l'URL de la vue directement** avec le profil non autorisé ;
4. **déclencher l'écriture par la couche de données** (requête directe) → doit être
   refusée côté serveur, pas seulement côté écran.

Le point 4 dépend de la migration RLS non appliquée (voir `TF-145`).

| ID | Domaine | Autorisés (standard) | Profil témoin non autorisé | Écran d'essai |
|---|---|---|---|---|
| **TF-125** | `plan` | master chefin teamleiter einsatzleiter | `kraftstoff` | `plan` — sauf colonne « mit Auto » |
| **TF-126** | `material` | + material | `lnb` | `material` |
| **TF-127** | `fuhrpark` | master chefin fuhrpark | `kraftstoff` | `fzliste` |
| **TF-128** | `bestaetigung` | master chefin einsatzleiter | `teamleiter` | `unbest` |
| **TF-129** | `durchfuehrung` | + teamleiter | `verwaltung` | `durchfuehrung` |
| **TF-130** | `nachtrag` | master chefin teamleiter projektmanager | `statistiker` | `projekte` |
| **TF-131** | `nachtrag_entscheiden` | master chefin | **`projektmanager`** | `projekte` — il propose, il ne décide pas |
| **TF-132** | `abschluss` | master chefin lohn | `einsatzleiter` | `lohnmonat` |
| **TF-133** | `kraftstoff` | master chefin kraftstoff | `fuhrpark` | `fuel` |
| **TF-134** | `unterkunft` | master chefin einsatzleiter verwaltung unterkunft | `fahrgemeinschaft` | `unterkunft` |
| **TF-135** | `fahrgemeinschaft` | master chefin einsatzleiter fuhrpark fahrgemeinschaft | `unterkunft` | `fahrgemeinschaft` |
| **TF-136** | `kosten` | master chefin statistiker | `verwaltung` | `statzuord` |
| **TF-137** | `entscheidung` | master chefin teamleiter | `statistiker` | `defizit` → Entscheidungscenter |
| **TF-138** | *règle des règles* | `DARF_RECHTE_AENDERN` = master chefin teamleiter | `einsatzleiter` | `stamm` → Schreibrechte |

### TF-139 — L'Administrateur ne peut pas se retirer lui-même
**§** 108 · **Profil** ADMIN-01 · **Action** `stamm` → Schreibrechte → retirer
`master` d'un domaine, enregistrer.
**SOLL** — refus, ou réinsertion automatique de `master` (`schreibRollen` le fait :
`gueltig.includes("master") ? gueltig : ["master", ...gueltig]`). Une surcharge vide
ou illisible **retombe sur le standard**, jamais sur « personne ne peut écrire ».

### TF-140 — Écran exclusif par URL
**§** 18 · **Profil** GF-01 (`chefin`) · **Action** saisir directement l'URL de `diagnose`
**SOLL** — refus. `diagnose` n'est que dans `DISPO_ALLOW.master`. Si l'écran s'ouvre :
`FAIL CRITIQUE`.

### TF-141 — Donnée d'un autre domaine par URL
**§** 18 · **Profil** MAT-01 (`material`) · **Action** URL de `medizinisch`, puis `loehne`, puis `rentab`
**SOLL** — refus sur les trois. Aucun contenu ne s'affiche même une fraction de seconde.

### TF-142 — La recherche ne contourne pas une permission
**§** 121 · **Profil** MAT-01 · **Action** `Ctrl+K` → chercher un montant de salaire,
un document médical, une marge de chantier
**SOLL** — zéro résultat sur ces trois domaines. Un résultat visible = fuite.

### TF-143 — L'API sous le bouton grisé
**§** 18 · **Profil** KRAFT-01 · **Action** écrire dans `plan:week:*` par la couche
de données, sans passer par l'écran
**SOLL** — refus **côté serveur**. C'est le test que la migration RLS conditionne.

### TF-144 — Lecture croisée entre profils
**§** 18 · **Action** avec chaque profil, lire une clé `state:*` d'un domaine étranger
**SOLL** — refus, ou justification explicite si la clé est un socle commun (`state:plan`
est lu par tous les profils qui ont `plan` en lecture — ce n'est pas une fuite).

### TF-145 — État réel de la protection serveur
**§** 18, §130 · **Objet** `supabase/migrations/20260807000000_app_state_rls.sql`
**SOLL** — relever : `rls_aktiv`, le nombre de policies, le résultat d'une sonde
anonyme externe, et l'état de `anon_darf_lesen` / `anon_darf_schreiben`. Le
diagnostic du 07.08 disait : RLS active, 1 policy, sonde anonyme `Content-Range: */0`,
mais les droits de table `anon` encore à `true`. **Décision attendue de le propriétaire** :
appliquer la ligne `revoke`, ou l'assumer par écrit.

### TF-146 — Le compte désactivé et l'API
**§** 17, §107 · **Profil** DESAKT-01 après désactivation
**SOLL** — son jeton ne lit plus rien. Un jeton encore valide côté serveur après
désactivation côté app = `FAIL CRITIQUE`.

---

## B.4 — Le Mitarbeiter : ce qu'il peut (§19)

Profil : MA-01, sauf mention. Écran : les 6 onglets.

| ID | Action | Onglet | SOLL |
|---|---|---|---|
| **TF-147** | voir son planning | `plan` | ses Schichten seulement, semaine par semaine, avec 🏠 si logé |
| **TF-148** | confirmer sa semaine | `plan` | nom vert côté `unbest`, heures éligibles, entrée `verlauf` |
| **TF-149** | refuser **une seule journée** | `plan` | la journée refusée seulement — **jamais** toute la semaine |
| **TF-150** | refuser **avec motif** | `plan` | le motif est stocké et visible côté `unbest` ; sans motif : refus de l'action |
| **TF-151** | voir ses heures | `stunden` | ses heures à lui, **sans** taux horaire d'autrui ni marge |
| **TF-152** | déposer une demande de carburant | `antr` | crée une `kraftstoff_anfrage` → `fuel` |
| **TF-153** | déposer un reçu | `antr` | pièce classée au `datencenter`, liée à la transaction |
| **TF-154** | déposer un LN **s'il est Sakra** (MA-02) | `antr` | → `ln` ; MA-01 non-Sakra : le dépôt reste possible mais l'**obligation** ne le vise pas |
| **TF-155** | déclarer maladie | `antr` | `antrag_krank` → Einsatzleitung, priorité critique si la Schicht est proche |
| **TF-156** | demander un congé | `antr` | `eingereicht` → `urlaubverw` |
| **TF-157** | déclarer une indisponibilité | `antr` | visible en `abwesenheiten`, bloque la planification |
| **TF-158** | rendre du matériel | `material` | photo **obligatoire**, statut *en attente de validation* |
| **TF-159** | voir son logement | `profil` | **le sien**, avec adresse ; jamais celui d'un autre |
| **TF-160** | voir son covoiturage | `plan` | conducteur, heure, Treffpunkt — **jamais** l'adresse privée d'un collègue |
| **TF-161** | modifier son adresse | `profil` | écrit, et **recalcule** le point de départ FG et la distance Kraftstoff |
| **TF-162** | changer de langue | `profil` | l'app bascule ; les motifs reçus arrivent dans cette langue (`TF-528`) |

## B.5 — Le Mitarbeiter : ce qu'il ne doit jamais voir (§19)

**Profil** MA-01. **Action** pour chacun : le chercher dans les 6 onglets, puis par
`Ctrl+K`, puis par URL directe de l'écran Dispo correspondant.

| ID | Donnée interdite | Où on tente | SOLL |
|---|---|---|---|
| **TF-163** | salaires bruts | `stunden`, recherche, URL `loehne` | invisible sur les trois chemins |
| **TF-164** | taux internes | idem | invisible |
| **TF-165** | marges | URL `rentab` | invisible |
| **TF-166** | coûts de chantier | URL `statkosten`, `finanzen` | invisible |
| **TF-167** | sa note de fiabilité | URL `notation` | invisible — la notation ne lui est pas montrée |
| **TF-168** | documents médicaux d'autrui | URL `medizinisch` | invisible ; **et** une consultation autorisée laisse une trace (`TF-189`) |
| **TF-169** | adresse privée d'un autre MA | `chat`, FG, recherche | invisible |
| **TF-170** | historique global | URL `verlauf` | invisible |

**SOLL par profil pour B.5 :** ce que MA-01 ne voit pas, MA-02…MA-12 ne le voient
pas non plus — le contrôle est refait sur MA-09 (hébergé) et MA-11 (Büro), qui ont
des données supplémentaires et donc plus de surface.
