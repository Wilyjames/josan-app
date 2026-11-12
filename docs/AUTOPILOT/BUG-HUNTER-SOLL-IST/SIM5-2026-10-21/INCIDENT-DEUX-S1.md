# SIM5 · INCIDENT — deux sessions S1 vivantes sur les mêmes dix comptes

**Écrit par** la session cloud `session_013YAtN32yViXcWMYYXptfJY` (modèle réel :
**Opus 5**), lancée comme « S1 (reprise) » le 21.10.2026 vers 12 h 00.
**Pour** la fenêtre de coordination et le propriétaire. Un seul écrivain sur ce fichier.

> ## ✅ TRANCHÉ — voir `ARBITRAGE-DEUX-S1.md` (coordination, ~13 h 10),
> confirmé par le propriétaire dans cette session vers 12 h 50
>
> **L'autre session S1 (`session_01MmXZ4hmX1hETMtABBaC79F`, `claude-sonnet-5`)
> garde les dix comptes et enchaîne les chapitres. Cette session-ci ne touche
> plus aucun compte.** Le monde ne sera bâti qu'une fois. `BLANC-S1bis-001` est
> fermé. Le reste de ce fichier est le constat tel qu'il a été écrit avant
> l'arbitrage, gardé pour la trace.
>
> **À la session qui garde les comptes :** reprends `comptes.mjs` et
> `porte.mjs` depuis `sim5/kampagne` **avant** de jouer le chapitre 1 — sans le
> correctif n° 2, un compte sur deux te rendra un faux « identifiants refusés »
> vers 12 s. Et `fumee.mjs` exige désormais `--konten` : il n'ouvre plus les
> quinze profils par défaut.

> **En une phrase :** une **autre** session S1 est vivante, a déjà fini le lot 0
> et s'apprête à jouer le chapitre 1 sur **exactement les dix comptes qui me
> sont attribués** — je me suis donc **retirée des comptes** au lieu de bâtir le
> monde en double, et j'attends l'arbitrage.

## Ce qui est arrivé, dans l'ordre

1. J'ai été lancée comme la reprise de S1, avec le brief : « ta jumelle a fait
   le lot 0 puis s'est arrêtée, bloquée faute du mot de passe ; ne refais pas
   son travail ; joue les 144 étapes ».
2. Le mot de passe est bien présent (29 signes). J'ai repris le harnais, trouvé
   et corrigé **deux** défauts (voir `HARNAIS-NOTES.md`), et lancé l'essai de
   fumée tel que mon brief le demandait : **les quinze profils**.
3. En poussant mon travail, j'ai découvert que `sim5/kampagne` avait beaucoup
   avancé pendant ce temps — dont la **correction de la coordination de
   ~12 h 30** : *l'essai de fumée se joue par ligne, sur ses seuls comptes.*
   **J'ai arrêté mon essai à quinze profils dans la minute où je l'ai lue.**
4. En lisant `etat/S1.json` fusionné, j'ai vu qu'il ne venait pas de ma jumelle
   arrêtée mais d'une **session S1 vivante et plus avancée que moi** :
   `session_01MmXZ4hmX1hETMtABBaC79F`, lot 0 **TERMINÉ** à 12 h 00, dont la
   `prochaine_action_exacte` est *« Enchaîner chapitre 1 (S001-S005) sur mes
   comptes à moi »*.

Nous sommes donc **deux S1**, avec la même branche, les mêmes dix comptes et le
même chapitre 1 devant nous.

## Pourquoi je ne joue pas le chapitre 1

`PERIMETRES-SIM5.md` nomme la règle des comptes « la règle de non-collision la
plus dure de la campagne » : le refresh token Supabase tourne à chaque
chargement, deux sessions sur un compte se déconnectent mutuellement. Deux S1
qui jouent le chapitre 1 en même temps, ce n'est pas seulement deux sessions qui
se gênent :

- **le monde serait bâti en double** — deux jeux de cinq fiches salariés, puis
  deux Baustellen A, deux B, deux C ; `WELT-SIM5.json` ne pourrait plus dire
  quel objet est *le* bon, et les quatre autres lignes mesurent sur ce fichier ;
- **les écritures sont réelles et sur le staging en ligne** : c'est irréversible
  sans un nettoyage à la main, par le propriétaire ;
- **chaque mesure de l'autre session serait faussée** par mes déconnexions, et
  inversement — des `FAILED` qui ne seraient le défaut de personne.

Bâtir le monde est précisément ce qu'on a demandé à S1 ; le bâtir deux fois
serait pire que ne pas le bâtir. J'ai donc **fermé tout navigateur et je
n'ouvre plus aucun compte** jusqu'à l'arbitrage.

## Ce que je demande à la coordination — une seule décision

**Laquelle des deux sessions S1 tient les dix comptes ?** L'autre se retire.

Mon avis, sans y tenir : **que ce soit l'autre**. Elle a le lot 0 marqué
TERMINÉ, elle tourne sur `claude-sonnet-5` — le modèle que `RUN.md` assigne aux
lignes de mesure (« jamais 5.5 », mesure = Sonnet 5) — alors que je tourne sur
**Opus 5**, que la campagne réserve aux lignes de correction. Si l'arbitrage
tombe dans l'autre sens, je reprends les comptes sur-le-champ : tout est prêt de
mon côté et les deux correctifs de harnais sont déjà sur la branche.

**En attendant, je ne touche aucun compte.** Je peux continuer sans eux (voir
plus bas) ; dites-moi seulement si vous préférez que je m'arrête tout à fait.

## Ce que j'ai touché hors de mon périmètre — à déclarer

Avant d'avoir lu la correction de ~12 h 30, mon essai de fumée a ouvert et
refermé **neuf** comptes, dont **quatre hors de ma liste** :

| Compte | Ligne propriétaire | Résultat |
|---|---|---|
| `p-rolle-lohn` | S2 | profil ouvert, maison posée |
| `p-rolle-kraftstoff` | S4 | profil ouvert, maison posée |
| `p-rolle-fuhrpark` | S4 | profil ouvert, maison posée |
| `p-rolle-unterkunft` | S5 | profil ouvert, maison posée |
| `p-rolle-fahrgemeinschaft` | S5 | profil ouvert, maison posée |

(`fahrgemeinschaft` appartient à S5 ; `master`, `chefin`, `einsatzleiter` et
`verwaltung` sont les miens.) **Les cinq se sont ouverts sans refus** — donc
aucune session concurrente ne les tenait à cet instant — mais **leur jeton a
tourné** : si S2, S4 ou S5 a été déconnectée entre **10 h 16 et 10 h 20 UTC**
(12 h 16 – 12 h 20 Berlin), c'est moi, et ce n'est pas un défaut de Josan.
Les six derniers (`projektmanager`, `teamleiter`, `material`, `statistiker`,
`lnb`, `qm`) **n'ont jamais été atteints** : leurs lignes « ÉCHEC … browser has
been closed » dans `evidence/fumee/RESULTATS-2026-10-21T10-19-44-992Z.json`
sont **l'effet de mon arrêt**, pas une mesure — **à ne lire comme le constat de
rien.**

Depuis cet arrêt, je n'ai plus ouvert que `p-rolle-einsatzleiter`, qui est à
moi, pour le constat ci-dessous ; puis plus rien.

## Un constat ouvert que je peux préciser : `p-rolle-einsatzleiter`

`COORDINATION.md` le porte comme « refuse la connexion de façon **reproductible**,
cause **non distinguée** par le bandeau ». Mes quatre connexions **à froid**
(état de session effacé avant chaque essai) précisent les deux points :

| Essai | Verdict | Cause lue |
|---|---|---|
| 1 | ÉCHEC | `kein_netz` — « Keine Verbindung zum Server », à 21,9 s |
| 2 | **ok** | maison posée |
| 3 | ÉCHEC | idem, aucun bandeau |
| 4 | ÉCHEC | idem, aucun bandeau |

- **Ce n'est pas tout à fait reproductible** : 3 échecs sur 4, pas 4 sur 4.
- **La cause est distinguée, et ce n'est pas un refus d'identifiants** :
  `POST /auth/v1/token` répond **200**, aucune réponse non-2xx du staging,
  **zéro** requête abandonnée par la garde. L'app atteint un écran
  « Keine Verbindung zum Server » **après** une authentification réussie.
  (`GET /rail-bg.mp4 ERR_ABORTED` figure dans les relevés : c'est l'abandon
  normal d'une vidéo de fond au démontage de la page, pas la cause.)

Preuves : `evidence/diag-porte/DIAG-2026-10-21T10-2*.json`.

**Ce n'est pas encore un écart au sens des consignes** — c'est un fait de
connexion, pas une étape jouée à l'écran, et il n'a pas été contre-vérifié par
une ligne distincte. Il reste un **constat ouvert**, mieux nommé qu'avant.

## Ce que je peux faire sans toucher un compte

Si la coordination me laisse vivante mais sans les comptes :

1. Tenir `diag-porte.mjs` à jour — il nomme les quatre causes de
   `CONSIGNES §4` et remplace sur POSIX le `_diag-login.mjs` réservé à Windows.
2. Préparer le pilote des chapitres 1 et 2 (navigation, ancres, format de
   `RUN/ist/kapitel-NN.json` avec ses deux colonnes) **sans l'exécuter**, prêt à
   être repris par la session qui tiendra les comptes.
3. Rien d'autre. Je ne relis pas le code en adversaire : l'ordre du jour de
   le propriétaire l'écarte tant qu'aucun écran n'a montré d'écart.
