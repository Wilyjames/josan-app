# CAPSULE — Dynamische Einsatzsteuerung 360°

> Réécrite à chaque tick. Une fenêtre neuve doit pouvoir reprendre **avec ce
> seul fichier** + `docs/PROMPT-EINSATZSTEUERUNG-360.md` (le contrat) +
> `docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md` (le fond).

## CURSEUR

# ✅ CAMPAGNE CLOSE — E0 a E9, trente-huit unites

**Il n y a plus d etape suivante.** Le curseur est a DONE.

Ce qui reste n est pas du contrat : ce sont les cinq dettes ci-dessous, et
les SURFACES D ECRAN des unites posees-mais-inertes (E2, E3, E4.1/4.2, E5,
E6.1-6.4, E7, E8, E9). Chacune a sa logique et son banc ; il leur manque un
ecran, pas une regle.

**Ce qui est branche et vivant** : U0.1/U0.2 (identifiant + porte unique) ·
U1.1-U1.5 (Befund, bandeau, « Meine Angaben ») · U4.3 (« Entfernung nicht
berechnet ») · U6.5 (la decision d ecriture hors d App.jsx) · n154 (les sept
echeances ancrees, visibles avec leur retard) · n155 (Scheine lus par
identifiant sur 11 sites).

**G2 a NEUF formes** — voir le journal, section FINAL.

## ÉTAT VÉRIFIÉ (pas supposé)

| | |
|---|---|
| Suite | **6813 tests / 413 fichiers, 0 échec** · `LINT_EXIT=0` |
| i18n | 8/8, ni trou ni doublon |
| Prod | build **`BY6u_g-V`**, `https://josan-cockpit.de` |
| Commit | `f74906f` (U4.2) · branche `v2-socle` · arbre propre |
| Défauts | **n155 libre** (n152, n153, n154 consommés) |
| Profil | `master` / Administrator — **jamais changé** |
| `P-*` | **aucun objet** créé en production |

## LES INVARIANTS QUI ONT DÉJÀ COÛTÉ CHER

- **I9 · fil unique.** Pas d'Agent, pas de Workflow, pas de sous-agent.
  La revue de sécurité se fait à la main, dans le fil.
- **I3 · jamais taper un identifiant de connexion.** Pas une fois.
- **I1 · `src/legacy/App.jsx`** n'est touché que par la surface
  *appel + rendu* jusqu'à E6.
- **I2 · tout code neuf dans `mod/`**, jamais dans `src/lib/`.
- **I6 · une chaîne allemande neuve part avec ses 5 traductions**
  (fr/en/tr/pl/ro) — et on **vérifie qu'elle n'existe pas déjà** avant
  d'insérer : un doublon a déjà été créé en préfixant à l'aveugle.
- **I8 · balayage de famille** sur chaque défaut : on grep le **motif**,
  pas le fichier.
- **g4 · lire le code de sortie À NU**, jamais à travers un tube.
  `; echo EXIT=$?` a déjà masqué une suite à 6 échecs **et** un déploiement
  en échec réseau. Rediriger vers un fichier, lire `EXIT=` dedans.

## DETTES — état au 15.08, sans rien habiller

### ✅ Fermées

- **G11** — rejouée et **verte** : 0 requête pendant la frappe, médiane
  25–28 ms sur quatre passes. ⚠️ n°156 avait été déclaré à tort sur une page
  que j'avais moi-même abîmée ; les commits `56c0547` et `c7b6786` portent
  l'affirmation fausse, `a1f819e` la corrige.
- **U1.5** — complète. La dette inscrite ici était **fausse** : `qualis`,
  `verf` et `antraege` étaient à portée. J'avais déclaré une contrainte sans
  l'exécuter.
- **n°154** — les sept échéances ancrées sur leur événement, **et visibles à
  l'écran** avec leur retard.
- **n°155** — les Scheine lus par identifiant sur les 11 sites. J'en avais
  écrit le sens **à l'envers** : le danger n'était pas de proposer un
  non-qualifié, c'était d'**effacer un qualifié**, en silence.
- **D1 basculée (dette 4)** — l'★ manuelle a quitté `kandidatScore` **et**
  `scoreBeitraege` ; la note événementielle la remplace sous la règle de
  couverture. **Aucun classement ne bouge aujourd'hui** (0 ★ renseignée sur
  69, dimension éteinte à 4,3 % de couverture). Le lint a confirmé la bascule
  en signalant `noten` devenu inutilisé dans les deux scoreurs.
- **Le jugement de personne (dette 5)** — `systematikOhnePersonenurteil`
  écarte un regroupement par personne tant que `ueberPersonen: true` n'est pas
  passé, et le dit. *Une porte qu'on doit ouvrir volontairement n'empêche
  personne ; elle empêche de passer sans s'en apercevoir.*
- **Le branchement du barème (E7)** — `kandidatScore` et `scoreBeitraege`
  acceptent un jeu de poids ; le défaut reste `GEWICHT`, donc **aucun
  classement n'a bougé**. Les deux implémentations sont vérifiées d'accord
  sous les quatre stratégies.

### ⚠️ Ouvertes

1. **Le remplissage de la matrice — LE MOTEUR EST ÉCRIT, PAS LANCÉ.**
   `geoTakt` + `geoFortschritt` : rythme respecté, `weiter()` demandé à
   chaque tour, « pas trouvé » (définitif) distingué de « pas pu demander »
   (temporaire), abandon après 3 essais **inscrit** comme `unbekannt` avec
   son motif, avancement en secondes restantes. Banc `dette1-geo-takt` :
   **8 cas, à sec** — c'est l'appelant qui parle au réseau (F7 le vérifie sur
   la source).
   ⚠️ **Le brancher reste une décision de le propriétaire** : ça veut dire des
   centaines d'appels à un service public gratuit et des écritures en
   production. Le code est prêt et prouvé ; le geste ne m'appartient pas.

2. **Les écrans des unités posées-mais-inertes.** E2, E3, E4.1/4.2, E5,
   E6.1–6.4, E7, E8, E9 ont chacune leur logique **et son banc**. Il leur
   manque une surface, pas une règle.

3. **G11 · point de veille** : ~8 % des frappes dépassent 50 ms (59–66 ms),
   médiane 25–28. Présent depuis E1, **pas aggravé, pas résolu**.
   ⚠️ **La mesure exige que le volet navigateur soit AFFICHÉ.** Masqué, il
   throttle `setTimeout` — c'est ce qui a produit le faux gel d'1 s de n°156,
   et ce qui a fait expirer la tentative de caractérisation du 15.08.
   *L'instrument ment, et il ment dans le sens qui fait croire à un défaut.*

   ⚠️ **RÈGLE DE SONDE, apprise à mes dépens le 15.08** : une sonde qui écrit
   en production doit garantir sa restauration **quoi qu'il arrive**
   (`try/finally`), ou ne pas écrire du tout. Une restauration placée en fin
   de boucle n'est pas une garantie — c'est un espoir que la boucle finisse.
   Elle n'a pas fini : `ABCD` est resté dans une cellule du plan et a été
   sauvegardé. Nettoyé et vérifié après rechargement complet (8 semaines,
   0 contaminée). Aucune notification n'est partie — la chaîne ne
   correspondait à personne, et c'est U6.5 qui a tenu.

*(Les dettes 4 et 5 sont fermées — voir « ✅ Fermées » ci-dessus.)*

## CE QUE E2 A LAISSÉ, ET CE QUE ÇA VEUT DIRE

Les quatre fonctions de E2 (`scoreBeitraege`, `notenBeitrag`,
`zuverlaessigkeitsDimension`, `bascheVergleich`) ne sont **appelées par
personne** hors module et bancs — mesuré, pas supposé. D'où le hash de build
inchangé quatre fois de suite. E2 est **posée et mesurée, pas appliquée**.

La mesure décisive de U2.4, sur les données réelles : **69 Mitarbeiter,
0 ★ ancienne renseignée (0 %), 3 événements de notation (4,3 %)**.
`GEWICHT.note = 8` multiplie zéro pour tout le monde. La divergence D1 vaut
donc **0** — et la raison n'est pas la concordance : **aucune des deux notes
ne pilote quoi que ce soit**. La bascule est sans risque aujourd'hui ; le
blocage est une question de **données, pas de code**.

## MÉTHODE — ce que le navigateur a appris

- **Un banc n'est pas un navigateur.** `PASS-JOUE` seulement si c'est prouvé
  à l'écran ; `PASS-MESURE` sinon, et écrit comme tel.
- **Le hash de build est un INSTRUMENT DE MESURE.** Tant qu'une unité est
  posée sans être branchée, le hash doit rester **identique**. S'il bouge,
  c'est que du code non appelé a été retenu — et il faut savoir pourquoi.
  C'est le hash qui a prouvé que les quatre fonctions de E2 étaient inertes.
  Piège déjà rencontré : **un `Object.values()` (ou tout appel) AU NIVEAU DU
  MODULE** ne se prouve pas sans effet de bord — le bundler le garde et
  emporte ses dépendances. Mettre l'appel *dans* la fonction.
  Corollaire : **c'est le hash qui prouve, pas un `grep` dans le bundle** —
  un mot allemand y est souvent déjà, venu d'un autre module.
- **Un résumé d'échec n'est pas un code de sortie.** Deux gates ont été
  annoncés « failed exit 1 » alors que `VITEST_EXIT=0` et `LINT_EXIT=0` :
  c'était `grep -c` qui sortait en 1 pour avoir trouvé **zéro** erreur.
  Lire les codes à nu, ligne par ligne.
  **Et supprimer la cause, pas s'y habituer** : ne jamais terminer une
  commande de gate par un `grep` nu — `grep … || true`. Le danger n'est pas
  la fausse alerte, c'est de s'y accoutumer et de laisser passer une vraie.
- **Après déploiement, naviguer avec un paramètre NEUF** (`?cb=X&v=N`).
  `location.reload()` sert l'ancien chunk depuis le service worker.
- **Ne pas faire `import('/src/...')` dans la page** : ça crée une 2ᵉ
  instance. Sonder avant d'écrire, sinon le vrai KV encaisse.
- **`shots/` reste vide** — non pas parce que le volet est masqué (il
  répond), mais parce que l'outil rend l'image *dans la conversation, pas sur
  le disque*. La preuve écran est consignée en **extraits de texte**.
- **Route vers l'Einsatzplanung** : `Profil wählen` → 👑Administrator →
  ☰ → `Wochenplan` → `✎ Bearbeiten`. La vue Mitarbeiter s'ouvre en cliquant
  le **nom d'une personne** sur une carte. Attention : le `×` des cartes
  **supprime** — ne jamais cliquer à l'aveugle dans la grille.

## LES TROIS FAMILLES DE DÉFAUTS DÉJÀ RENCONTRÉES

1. **La règle recopiée** (n≈75, U0.2) — quatre copies divergentes d'une même
   règle. Fermée par **une seule porte**, `darfEingeplantWerden`.
2. **L'identifiant écrit à contretemps** (n152) — il était écrit quand il ne
   servait à rien et jamais quand il fallait. Fermé par une liste qui
   distingue les homonymes **et seulement eux**.
3. **Le déclencheur manquant** (n153) — la règle est juste, calculée, lue…
   et rien ne l'appelle quand le fait arrive. Le tiroir vivait dans un
   panneau replié.

À quoi s'ajoute, découverte à la clôture E2 :

4. **Le commentaire qui ment.** Un commentaire au présent décrivant du code
   supprimé (`planbarGrund`/`absenzGrund`, morts depuis U0.2). Se grep comme
   du code, se croit comme du code.
