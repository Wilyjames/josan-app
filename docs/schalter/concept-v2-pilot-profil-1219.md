# concept:v2_pilot_profil_1219 — V2 · Pilot je Profil : ein Schlüssel je Profil (concept 17.3, 17.4 ; R11 Pilot ; compte 2, C2-PILOT-PROFIL)

**Clé** : `read_from["concept:v2_pilot_profil_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (après la pose, avec la phase « Pilot auf Lesen »).
**Clés par profil** (une par profil, AUS par défaut) : `concept:v2_pilot_profil_1219:master` `concept:v2_pilot_profil_1219:chefin` `concept:v2_pilot_profil_1219:teamleiter` `concept:v2_pilot_profil_1219:einsatzleiter` `concept:v2_pilot_profil_1219:statistiker` `concept:v2_pilot_profil_1219:kraftstoff` `concept:v2_pilot_profil_1219:fuhrpark` `concept:v2_pilot_profil_1219:verwaltung` `concept:v2_pilot_profil_1219:lohn` `concept:v2_pilot_profil_1219:material` `concept:v2_pilot_profil_1219:lnb` `concept:v2_pilot_profil_1219:projektmanager` `concept:v2_pilot_profil_1219:unterkunft` `concept:v2_pilot_profil_1219:fahrgemeinschaft` `concept:v2_pilot_profil_1219:qm`
Moteur : `src/modules/v2/pilot/profilSchalter.js` (pur) ; lecteur : `src/modules/v2/pilot/profilTor.js` (`v2PilotProfilAn`, `v2SichtbarFuer`) ;
registre : `src/modules/v2/vergleich/jeProfil.js` ; carte : `src/modules/v2/ansicht/pilotprofil/ProfilPilot.jsx`, montée dans l'écran « Pilot » (`V2Pilot.jsx`).

**Profil** : Geschäftsführung und Administrator lesen die Karte „Pilot je Profil“ (Bildschirm „Pilot“, Zwilling-Steuerung); die Schlüssel je Profil wirken für jedes der 15 Profile, aber nur auf V2-Bildschirme, die dieses Profil schon sehen darf.

**Rückweg** : clé maître absente ou ≠ "an" → `sichtbarFuer(clé, profil)` = `read_from[clé] === "an"`, exactement comme aujourd'hui, et la carte « Pilot je Profil » rend `null`. Une clé d'écran mise à "pilot" n'est « an » pour aucun hôte actuel (`schalterAn` exige "an") : sans hôte branché sur `v2SichtbarFuer`, elle reste éteinte pour tous. Aucune migration, aucune table, aucune écriture : rien à défaire côté serveur. Banc « clé AUS = app identique » : `src/modules/v2/pilot/__tests__/pilot-profil-1219.test.js`.

## Le mécanisme
| Carte read_from | Effet |
|---|---|
| `<clé écran>` = "an" | visible pour tous ceux que l'hôte laisse passer (inchangé, global) |
| `<clé écran>` = "pilot" + clé maître "an" + `…:<profil>` = "an" | visible pour ce profil **seulement s'il est déjà dans la population de l'écran** (`sieht`, plan.js `SCHLUESSEL`) |
| `<clé écran>` = "pilot", clé maître AUS | éteinte pour tous (comme aujourd'hui) |
| clé de moteur, clé de paie ou de projet | jamais pilotable par profil |

La clé par profil n'élargit **aucun** droit : un profil du pilote hors de la population d'un écran est listé « Recht fehlt » (registre), jamais ouvert.

## Valeurs par défaut posées (sources) — `pilotVorschlag()`, affichées, jamais écrites
| Valeur | Défaut | Source |
|---|---|---|
| Population | einsatzleiter, fuhrpark, chefin, master | concept 17.4 « Périmètre » (plan.js `UMFANG.kreis`) + Fachverantwortlicher (`UEBERGANG.fach_validiert`, jour 6) |
| Écrans à "pilot" | clés des phases « Vergleich » et « Pilot auf Lesen » (plan.js `SCHLUESSEL`) | concept 17.3 tableau des phases |
| Exclu du défaut | `concept:v2_echte_daten_1217` | LISTE-RESTE-V2-1218 l. 38 : données réelles seulement après R5 |
| Fachbereich d'une différence V1/V2 | personal → Einsatzleitung + Teamleiter ; fahrzeug → Fuhrpark ; bett → Unterkunft ; material → Materialwirtschaft ; buero → Verwaltung ; Leitung (chefin, master) : tout | concept 17.4 « décision motivée du responsable » ; domaines `anschluss/gesamtEcht.js` `DOMAENE_NAME` |
| Critère par profil | 0 différence importante non expliquée | concept 17.3 phase « Comparaison » |
| Signal | aucun nouveau : l'arrêt reste `v2_pilot_anhalten` (plan.js, déjà en BESOIN COMPTE 1) | — |

Lohn/Projekte : manuell, auf Wunsch des Chefs — Lohnbuchhaltung et Projektmanager ne reçoivent aucune différence ; aucune clé de paie ni de projet n'est pilotable. Paie : rien lu, rien écrit.

## Hôtes branchés (C2-MONTAGES-C2, lot F33)
Les hôtes des phases « Vergleich » et « Pilot auf Lesen » lisent `v2SichtbarFuerIch(clé)` (`v2/ansicht/schalter.js` → `pilot/profilTor.js` : vrai si UN des profils du compte passe `v2SichtbarFuer(clé, profil)`) au lieu de `v2…An()` :
`V2LageKopf.jsx` (Lage + bouton Dossier), `V2Dossier.jsx`, `V2Vergleich.jsx`, `V2Krise.jsx`, `lage/V2LageVoll.jsx` — lignes existantes complétées, aucune ajoutée.
Clé maître AUS → `v2SichtbarFuerIch(clé)` ≡ `schalterAn(clé)` pour toute carte et tout acteur (banc `src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx` ①).
Non tranché (décision du Chef) : `pilotLuecken` / `REGLER_SICHT` — einsatzleiter et fuhrpark restent hors de la population Leitung tant que le droit n'est pas décidé.
