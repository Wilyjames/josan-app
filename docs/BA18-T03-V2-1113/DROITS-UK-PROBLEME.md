# t03 v2 — table des droits de `state:unterkunft_probleme`

M1.ba-18, 13.11.2026. Branche `m1/ba-18-t03-v2-1113`. À relire par M2.chef-serveur-2.

**Clé neuve, droits nés avec elle.** `state:unterkunft_probleme` n'existe pas en prod : c'est la migration de t03
(20261113432200, ex-20261112418420 jamais posé, numéro A.mig …tgec) qui la crée. Les droits de la section « avant (b) » ne viennent d'aucune ligne
écrite pour elle : ils sont hérités du joker de lesematrix `state:unterkunft*` et de la schreibmatrix « unterkunft ».
Décision M2 (…b9le, …ou0f, relecture M2.chef-serveur-2 …ode4) : option (b), moindre droit DÈS la création.
Ce n'est pas un retrait de droit : ni AUS ni train à part.

Bancs : `src/__tests__/m1-ba18-t03-v2/uk-probleme-16-profile-pglite.test.js` (16 profils, lecture ET écriture, anon 42501),
`src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js`, `src/__tests__/m1-ba01-unterkunft-probleme/uk-probleme-pglite.test.js`.

## Après (b) — la cible (ligne de lesematrix propre à la clé, armée)

Mesure des droits du domaine (sonde du 13.11, décor 16 comptes) :

| Droit | Tenu par | Effet comme droit de lecture de la clé |
|---|---|---|
| `unterkunft.daten_lesen` | les 15 profils Dispo (W4 27.10) | ne restreint rien |
| `unterkunft.select` | 10 profils (dont teamleiter, fahrgemeinschaft, statistiker, qm, lnb) | garde 5 profils hors domaine |
| `unterkunft.write` | master, chefin, einsatzleiter, unterkunft, verwaltung | lnb ne voit plus la ligne, donc son écriture tombe à 0 ligne : contre la décision « lnb écrit » |
| `schreiben.unterkunft` | master, chefin, einsatzleiter, unterkunft, verwaltung, lnb | **retenu** : lecteurs = écrivains |

| Rôle | Lit (REST) | Écrit | DELETE |
|---|---|---|---|
| master, chefin, einsatzleiter, unterkunft, verwaltung | oui | oui | non |
| lnb | oui | **oui** (schreiben.unterkunft en prod ; lnb n'a pas l'écran) | non |
| teamleiter, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, material, qm | non | non | non |
| ma | sa part seulement (app_state_eigen_lesen) | ajoute le sien (app_state_eigen_schreiben) | non |
| anon | 42501 | 42501 | — |

Pas de projection Dispo. Qui écrit dans « unterkunft » (lnb) reste une question ouverte du propriétaire : on ne crée pas de droit d'écriture à part.

## Avant (b) — ce que la clé aurait hérité sans ligne propre (constat, b9e09f4f94)

## Ce que contient la clé

`{ probleme: [ { id, maId, von, haus, text, fotoId?, status: offen | in_bearbeitung | erledigt, kommentar?, antwort?, ts, erledigtAm? } ] }`.
Le texte est écrit par le Mitarbeiter (il commence par son nom). Donnée inventée dans les bancs.

### Serveur (base) — rôle par rôle, hérité

| Rôle | Lit (REST, ligne entière) | Écrit (UPDATE de la ligne) | DELETE | Source du droit |
|---|---|---|---|---|
| master | oui, tout | oui, tout | non | lesematrix `unterkunft.daten_lesen` ; schreibmatrix `unterkunft` |
| chefin | oui, tout | oui, tout | non | idem |
| einsatzleiter | oui, tout | oui, tout | non | idem |
| unterkunft | oui, tout | oui, tout | non | idem |
| verwaltung | oui, tout | oui, tout | non | idem |
| lnb | oui, tout | oui, tout | non | schreiben.unterkunft en prod (comme les 8 autres clés) |
| teamleiter | oui, tout | non | non | lit (Dispo) ; écrit seulement `state:unterkunft` et `:elmarke` (schreiben.plan) |
| fahrgemeinschaft | oui, tout | non | non | lit (Dispo) |
| statistiker | oui, tout | non | non | lit (Dispo) |
| projektmanager | oui, tout | non | non | lit (Dispo) |
| lohn | oui, tout | non | non | lit (Dispo) |
| kraftstoff | oui, tout | non | non | lit (Dispo) |
| fuhrpark | oui, tout | non | non | lit (Dispo) |
| material | oui, tout | non | non | lit (Dispo) |
| qm | oui, tout | non | non | lit (Dispo) |
| ma (Mitarbeiter) | non par REST (0 ligne) ; par `app_state_eigen_lesen` : SES signalements seulement (maId, nom en repli) | non par REST (0 ligne) ; par `app_state_eigen_schreiben` : AJOUTE un signalement à son nom, statut `offen` | non | eigen_spec `uk_probleme`, leseliste `teil`, schreibregel `nur_neu`, `kein_weg`, `eigen id:maId` |

Mesures du banc (②bis, Mitarbeiter, porte `app_state_eigen_schreiben`) :
ajouter le sien = ok ; changer un statut = 42501 ; signaler au nom d'un autre = 42501 ;
ajouter un cas déjà « erledigt » = 42501 ; retirer un cas = 42501. REST direct : 0 ligne.

**Les 10 profils hors domaine qui lisent tout** (ils lisent la clé entière, avec le nom et le texte de chaque Mitarbeiter) :
teamleiter, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, material, lnb, qm.
(« Domaine » = `schreiben.unterkunft` standard du client : master, chefin, einsatzleiter, verwaltung, unterkunft.)
lnb est à part : hors domaine dans le client, mais ÉCRIVAIN au serveur.

## Client (app) — qui voit l'écran, qui a les boutons

Tout est sous l'interrupteur `read_from["unterkunft:meldung_status"] = "an"` (AUS par défaut : sans lui, rien ne s'affiche et l'app n'écrit pas la clé).

| Où | Qui | Quoi |
|---|---|---|
| Unterkunft › bloc « GEMELDETE PROBLEME » (`UkProbleme.jsx`) | les profils qui ont la vue `unterkunft` : master, chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, qm | la liste entière (texte, maison, nom, photo) |
| boutons « Übernehmen » / « Erledigt » | `darfSchreiben("unterkunft")` : master, chefin, einsatzleiter, verwaltung, unterkunft | prendre en main, clore avec réponse au MA |
| Profil MA › « Meine Meldungen » | le Mitarbeiter | ses signalements, leur statut, la réponse |
| Cloches à chaque signalement | unterkunft, verwaltung, einsatzleiter | (`UNTERKUNFT_PROBLEM_EMPFAENGER`) |

Écarts entre client et serveur (constat, rien changé) :
- lnb écrit au serveur mais n'a pas l'écran ;
- lohn, kraftstoff, fuhrpark, material, projektmanager, statistiker et lnb lisent la clé au serveur sans avoir l'écran.

## Question au propriétaire (posée par M2)

M2 la pose. En attendant, (b) s'applique dès la création. Si le propriétaire répond (a) (lecture par les 15 profils du bureau), il suffit de retirer la ligne de lesematrix avant la pose. Si la clé est déjà en prod, ce serait alors un élargissement.
Question : les signalements Unterkunft d'un Mitarbeiter (nom, maison, texte, photo) doivent-ils être lus par
(a) les 15 profils du bureau, (b) le domaine Unterkunft seulement (master, chefin, einsatzleiter, unterkunft, verwaltung, et lnb qui écrit), plus le MA pour les siens, ou (c) une autre liste ?
Et lnb doit-il écrire dans « unterkunft » ?
