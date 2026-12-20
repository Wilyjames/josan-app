# concept:v2_selbst_faelle_liste_1220 — V2 · Selbstständigkeit : liste des cas par domaine, avec identifiant (compte 3, lot 7, 20.12.2026)

**Clé** : `read_from["concept:v2_selbst_faelle_liste_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/v2/ansicht/selbst/faelleListe1220.js`, `faelleListeAn`), montée dans `SelbstFaelle.jsx` (une ligne) sous la liste
« Fälle je Bereich ». N'agit que si l'écran complet est monté (`concept:v2_ecran_selbst_1217` et `concept:v2_selbst_faelle_1217`,
AN en prod).

**Profil** : Geschäftsführung (comme l'hôte ; la lecture des dossiers est gardée côté serveur par `zwilling_regler_garde`).

**Retour (Rückweg)** : clé absente ou ≠ "an" → rien n'est monté, `zwilling_entscheidungen_lesen` n'est pas appelé, l'écran est
celui d'hier à l'octet. Banc `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-liste-1220.test.jsx` (rendu Chromium, HTML
identique sans clé et avec « aus », « AN », « true », « », « ein » ; la porte des dossiers jamais appelée). Aucune écriture,
aucune migration, aucun stockage.

## Pourquoi — concept §14.7
« Présenter ces dénombrements avec leurs identifiants » ; « par domaine, donner les dernières exécutions, les gestes retenus, les
délais, les erreurs, les reprises et les corrections humaines » ; « une nouvelle relance sur un même dossier augmente le nombre de
tentatives et laisse le nombre de dossiers distincts inchangé ». Hier, la page ne montrait que des comptes (serveur, sans liste).

## Ce que fait la clé
Au montage de l'écran (jamais au démarrage de l'app), une lecture : les dossiers de décision stockés (R6,
`zwilling_entscheidungen_lesen`, la lecture déjà faite par l'écran d'exécution). Pour la période choisie (Heute / 7 Tage, bornes
du serveur sinon jours de Berlin) :
- un **cas** = un objet ; chaque dossier du même objet = une **tentative** (jamais un cas de plus) ;
- par domaine (Ablauf de l'ordre → domaine Vernetzung → Bereich de la page ; inconnu : « nicht zugeordnet ») : nombre de cas,
  tentatives, **erreurs** (ordre en « fehler »), **reprises** (une tentative après un ordre tombé), **corrections de la main**
  (retour ou opposition), **délai** médian décision → exécution en « Std. » ;
- la liste des 10 derniers cas : identifiant « Fall XXXXXX » (empreinte de l'objet, jamais l'objet), état (mots de l'exécution),
  tentatives, dernière date TT.MM.JJJJ HH:MM (Berlin), « + N weitere ».
Un dossier sans ordre n'est pas compté (rien n'est parti). Lecture refusée ou dossiers éteints : « Fallliste: nicht gelesen »,
jamais 0.

## Empfehlung
**an** après relecture, avec `concept:v2_dossier_1218` (sans elle : « Entscheidungsdossiers sind aus — nicht gelesen »).
Lohn/Projekte : manuell, auf Wunsch des Chefs — un dossier de paie est écarté, aucun nom, aucun montant, aucun motif d'absence.

## À allumer avec
`concept:v2_ecran_selbst_1217`, `concept:v2_selbst_faelle_1217`, `concept:v2_dossier_1218`.

## Écarts
- Les comptes du haut (serveur `v2_selbst_faelle`) et la liste (dossiers de décision) ont deux sources : la liste ne couvre que
  ce qui est passé par un dossier de décision. Les relances du moteur sans dossier n'y figurent pas (le serveur ne rend pas leurs
  identifiants ; les rendre demanderait une migration — non faite, pas demandée par le lot).
- « Réponse reçue » et « preuve » par cas : le dossier ne les porte pas ; l'état affiché est celui de l'ordre.
- Lecture : les 200 derniers dossiers (borne de `zwilling_entscheidungen_lesen`).

## Fichiers
`src/modules/v2/ansicht/selbst/faelleListe1220.js` (neuf, pur), `src/modules/v2/ansicht/selbst/FaelleListe1220.jsx` (neuf),
`src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` (+2 lignes), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche, le banc.
fichenIndex et schalterManifest : régénérés par leur script, commit séparé.

## Bancs
`src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-liste-1220.test.jsx` — modèle (cas ≠ tentatives, erreurs, reprises,
corrections, délai, période Berlin, Lohn écarté, aucun objet ni nom), vue (rendu serveur), AUS octet (Chromium), AN monté (Chromium).
