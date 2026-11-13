# t03 v2 — table des droits de `state:unterkunft_probleme`

M1.ba-18, 13.11.2026. Branche `m1/ba-18-t03-v2-1113`. À relire par M2.chef-serveur-2.

Cette table décrit l'état du code AUJOURD'HUI (migration 20261112418420 + droits déjà posés).
Elle ne change aucun droit. Chaque ligne « serveur » est mesurée par le banc
`src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js` (①, ①bis, ②, ②bis)
et par `src/__tests__/m1-ba01-unterkunft-probleme/uk-probleme-pglite.test.js`.

## Ce que contient la clé

`{ probleme: [ { id, maId, von, haus, text, fotoId?, status: offen | in_bearbeitung | erledigt, kommentar?, antwort?, ts, erledigtAm? } ] }`.
Le texte est écrit par le Mitarbeiter (il commence par son nom). Donnée inventée dans les bancs.

## Serveur (base) — rôle par rôle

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

## Question au propriétaire (posée par M1 / M2)

Les signalements Unterkunft d'un Mitarbeiter (son nom, sa maison, son texte, parfois une photo) sont aujourd'hui
lisibles au serveur par les 15 profils du bureau, dont 10 hors du domaine Unterkunft
(teamleiter, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, material, lnb, qm).
À l'écran, 8 profils les voient. Qui doit voir ces signalements ?
(a) on garde tel quel (même règle que les 8 autres clés du logement) ;
(b) seulement le domaine Unterkunft (master, chefin, einsatzleiter, unterkunft, verwaltung), plus le MA pour les siens ;
(c) une autre liste.
Si (b) ou (c) : ce serait un droit RETIRÉ, donc livré derrière un interrupteur AUS, dans un train à part.
