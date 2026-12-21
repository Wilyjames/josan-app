# concept:v2_population_1219 — V2 · Aktivierung je Population : Konten, Profile, Baustellen, Teams, Beginn und Ende (concept 17.3 « Erweiterung » ; audit K3 ; compte 2, C2-POPULATION, lot F31)

**Clé** : `read_from["concept:v2_population_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (après la pose, avec la phase « Pilot auf Lesen », en même temps que `concept:v2_pilot_profil_1219`).
**Valeur d'écran** : une clé d'écran V2 (plan.js `SCHLUESSEL`) mise à `"population"` (au lieu de `"an"`).
**Clé de population** (une par écran, AUS par défaut) : `concept:v2_population_1219:<clé d'écran>` = une chaîne
`profile=einsatzleiter,fuhrpark;konten=<id>,<id>;baustellen=<id>;teams=<id>;von=2026-12-21;bis=2026-12-27`
(ou le même contenu en objet jsonb `{ "profile": [...], "konten": [...], "baustellen": [...], "teams": [...], "von": "…", "bis": "…" }`).
Moteur : `src/modules/v2/pilot/population.js` (pur) ; lecteur : `src/modules/v2/pilot/populationTor.js` (`v2PopulationAn`, `v2SichtbarFuerKontext`, `v2BildschirmFuer`, `berlinHeute`).
Dépend de : `src/modules/v2/pilot/profilSchalter.js` et `profilTor.js` (C2-PILOT-PROFIL, `reprise/c2-pilot-profil-1219` @6ac0003512).

**Profil** : Wirkt für jedes der 15 Büro-Profile, aber nur auf V2-Bildschirme, die dieses Profil schon sehen darf; eine Population gibt kein neues Recht. Mitarbeiter-Konten gehören nie zu einer Population und sehen nie einen Leitungs-Bildschirm.

**Rückweg** : clé maître absente ou ≠ "an" → `sichtbarFuerKontext(clé, kontext)` = `sichtbarFuer(clé, profil)` de profilSchalter.js, et, la clé pilote AUS aussi, = `read_from[clé] === "an"` = `schalterAn(clé)`, exactement comme aujourd'hui, app identique (banc ①, toutes les clés lues par l'app). Une clé d'écran mise à "population" n'est « an » pour aucun hôte actuel : sans hôte branché sur `v2SichtbarFuerKontext`, elle reste éteinte pour tous. Aucune migration, aucune table, aucune écriture : rien à défaire côté serveur. Aucun fichier de l'app n'importe le module (banc ⑤). Banc : `src/modules/v2/pilot/__tests__/population-1219.test.js`.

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

## Sichtbar (Simulation C2-ALLUMAGE-REJEU, I133, 19.12.2026)

- **Bildschirm** : keiner direkt — die Clé ändert, **welche Konten** ein V2-Bildschirm sieht, dessen Clé auf `"population"` steht.
- **Stand 19.12 (Tête pose n 940486de62)** : `src/modules/v2/pilot/populationTor.js` wird von **keinem** Host gelesen ; die Hosts lesen
  `pilot/profilTor.js` (`v2SichtbarFuer`, über `ansicht/schalter.js`). Ein Wert `"population"` wirkt also noch nirgends, mit oder ohne diese Clé
  (Simulation : Pilot unverändert, an = AUS = Oktett). Vor dem Allumage : `v2SichtbarFuerKontext` an der Stelle von `v2SichtbarFuer` lesen
  (eine Zeile in `ansicht/schalter.js`) — Verdict CORRIGER.
