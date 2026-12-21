# concept:v2_population_1219 — V2 · Aktivierung je Population : Konten, Profile, Baustellen, Teams, Beginn und Ende (concept 17.3 « Erweiterung » ; audit K3 ; compte 2, C2-POPULATION, lot F31)

**Clé** : `read_from["concept:v2_population_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (après la pose, avec la phase « Pilot auf Lesen », en même temps que `concept:v2_pilot_profil_1219`).
**Valeur d'écran** : une clé d'écran V2 (plan.js `SCHLUESSEL`) mise à `"population"` (au lieu de `"an"`).
**Clé de population** (une par écran, AUS par défaut) : `concept:v2_population_1219:<clé d'écran>` = une chaîne
`profile=einsatzleiter,fuhrpark;konten=<id>,<id>;baustellen=<id>;teams=<id>;von=2026-12-21;bis=2026-12-27`
(ou le même contenu en objet jsonb `{ "profile": [...], "konten": [...], "baustellen": [...], "teams": [...], "von": "…", "bis": "…" }`).
Moteur : `src/modules/v2/pilot/population.js` (pur) ; lecteur : `src/modules/v2/pilot/populationTor.js` (`v2PopulationAn`, `v2SichtbarFuerKontext`, `v2BildschirmFuer`, `berlinHeute`).
Dépend de : `src/modules/v2/pilot/profilSchalter.js` et `profilTor.js` (C2-PILOT-PROFIL, `reprise/c2-pilot-profil-1219` @6ac0003512).

**Profil** : Wirkt für jedes der 15 Büro-Profile, aber nur auf V2-Bildschirme, die dieses Profil schon sehen darf; eine Population gibt kein neues Recht. Mitarbeiter-Konten gehören nie zu einer Population und sehen nie einen Leitungs-Bildschirm. Pforte der Hosts (I147): Gilt für die V2-Bildschirme Lage, Lage vollständig, Dossier, Krise und Vergleich, wenn ihr Schlüssel auf "population" steht: nur die Büro-Profile der Population, die den Bildschirm schon sehen dürfen (Chefin, Master), und nur im Zeitraum (Berliner Datum). Mitarbeiter sehen nur sich selbst und nie einen dieser Bildschirme. Die Population schränkt ein, sie erweitert kein Recht.

**Rückweg** : clé maître absente ou ≠ "an" → `sichtbarFuerKontext(clé, kontext)` = `sichtbarFuer(clé, profil)` de profilSchalter.js, et, la clé pilote AUS aussi, = `read_from[clé] === "an"` = `schalterAn(clé)`, exactement comme aujourd'hui, app identique (banc ①, toutes les clés lues par l'app). Une clé d'écran mise à "population" n'est « an » pour aucun hôte actuel : sans hôte branché sur `v2SichtbarFuerKontext`, elle reste éteinte pour tous. Aucune migration, aucune table, aucune écriture : rien à défaire côté serveur. Depuis I147, seule la porte des hôtes `profilTor.js` importe `populationTor.js` (voir « Die Pforte der Hosts ») ; clé maître AUS ou valeur ≠ "population" → `v2SichtbarFuerIch` rend à l'octet ce qu'il rendait (banc `population-porte-1219` ①). Banc : `src/modules/v2/pilot/__tests__/population-1219.test.js`.

## Le mécanisme
| Carte read_from | Effet |
|---|---|
| `<clé écran>` = "an" | global, inchangé |
| `<clé écran>` = "pilot" | règle de profilSchalter.js, inchangée |
| `<clé écran>` = "population" + clé maître "an" + définition valide + jour (Berlin) dans [von, bis] + contexte dans chaque liste donnée + profil dans `sieht` | visible pour ce compte |
| définition absente, vide, sans `von` ET `bis` valides, `bis` < `von`, jour hors période | **personne** (population vide = personne) |
| clé de moteur, clé de paie ou de projet | jamais par population |

Listes : ET entre listes, OU dans une liste. Une donnée que l'hôte ne passe pas (compte, Baustelle, équipe : « nicht gelesen ») ne correspond pas. Un profil listé hors `sieht` de l'écran est rendu « Recht fehlt » par `populationStand`, jamais ouvert. Le jour est la date de Berlin (`Europe/Berlin` explicitement), bornes incluses.

## Serveur
Aucune migration : la population ne règle que l'AFFICHAGE d'un écran V2 qui lit des données déjà autorisées par les droits existants (aucune porte de droits redéfinie). Le serveur lit `read_from` comme avant ; une valeur "population" n'y vaut jamais "an".

## Valeurs par défaut posées (sources) — `populationVorschlag(heute, clés)`, rendues, jamais écrites
| Valeur | Défaut | Source |
|---|---|---|
| Profils | einsatzleiter, fuhrpark, chefin, master | concept 17.4 « Périmètre » (plan.js `UMFANG.kreis`) + Fachverantwortlicher (`UEBERGANG.fach_validiert`), = `PILOT_POPULATION` |
| Début | lundi suivant le jour de pose (date de Berlin) | concept 17.4 « une semaine » |
| Fin | début + 6 jours (7 jours) | concept 17.4, plan.js `UMFANG.tage` = 7 |
| Écrans à "population" | ceux que `pilotVorschlag()` met à "pilot" (phases Vergleich et Pilot auf Lesen), sans `concept:v2_echte_daten_1217` | concept 17.3 tableau des phases ; LISTE-RESTE-V2-1218 l. 38 |
| Baustellen | non posées : concept 17.4 dit « deux sites » sans les nommer → choix d'organisation du Chef, affiché « nicht gesetzt » | concept 17.4 ; AUDIT-17 l. 1342 « décision d'organisation » |
| Konten, Teams | non posés (la population par profil suffit au pilote) | concept 17.4 |
| Signal | aucun nouveau : l'arrêt reste `v2_pilot_anhalten` (plan.js) | — |

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune clé de paie ni de projet n'est pilotable par population. Paie : rien lu, rien écrit.

## Die Pforte der Hosts (I147, C2-POPULATION-PORTE)
Défaut I133 : les hôtes V2 (V2LageKopf, V2Krise, V2Vergleich, V2Dossier, lage/V2LageVoll) passent par `ansicht/schalter.js` → `pilot/profilTor.js` `v2SichtbarFuerIch`, qui ne consultait jamais la population : une clé d'écran à "population" n'ouvrait l'écran pour personne. Correctif : quand `read_from[<clé>] = "population"` ET `concept:v2_population_1219 = "an"`, `v2SichtbarFuerIch` demande `v2SichtbarFuerKontext(clé, { profil, konto, baustellen, teams })` pour chacun des profils du compte connecté (`droles`, à défaut `drole`), indépendamment de `concept:v2_pilot_profil_1219`. Aucun hôte modifié.
Contexte : `profil` = le profil ; `konto` = l'e-mail du compte connecté (acteur de la session) ; `baustellen`, `teams` = seulement si l'acteur les porte — l'acteur de la session ne les porte pas aujourd'hui, donc une liste `baustellen=` ou `teams=` n'ouvre rien (« nicht gelesen »). Ni motif d'absence, ni ville.

**Rückweg** : `concept:v2_population_1219` entfernen (oder ≠ "an") oder den Bildschirm-Schlüssel ≠ "population" setzen → `v2SichtbarFuerIch` = die Pforte vor I147, byte-gleich (`schalterAn`, dann die Pilot-Pforte). Kein Server, keine Migration. Commit zurücknehmen: `git revert` des I147-Commits.

Empfehlung: an (mit der Phase „Pilot auf Lesen“). Lohn/Projekte : manuell, auf Wunsch des Chefs. Banc : `src/modules/v2/pilot/__tests__/population-porte-1219.test.js`.
