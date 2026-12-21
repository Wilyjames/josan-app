# planspiel:v2_kanal_ort_1221 — Planspiel : le Tausch et les relances dans le lieu « Kommunikation » (C3, 21.12.2026, ordre n°138, lot L8 P-V2-KANAL-ORT)

**Clé** : `read_from["planspiel:v2_kanal_ort_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/kanalOrt1221.js` (`kanalOrtAn`), par le pied `host/pied1221/kanalOrt.js` (registre `host/innenPied1221.js`, lu par `host/innenMotor.jsx#oeffnen`).
**Retour** : « aus » ou absente → l'intérieur de « Kommunikation » ne reçoit aucun pied, le morceau `host/KanalOrt1221.jsx` n'est jamais chargé : Planspiel identique à l'octet. Aucune donnée écrite.

**Pourquoi** : ordre du Chef n°138. La carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §4.1 en MANQUE : l'historique des échanges (TauschVerlauf) n'existait que dans Einsatzsteuerung › Planung, les relances retirées nulle part dans le Planspiel.

**Profil** : wer heute das Innere von « Kommunikation » öffnen darf ; der Tausch-Verlauf selbst nur mit dem Recht des Bildschirms (Profil der Stadt, `tauschEcht.js#darfTausch`), sonst « dein Profil darf ihn nicht sehen ».

## Ce que fait la clé AN

Planspiel › Karte › clic sur « Kommunikation » (ort.kanal) › l'intérieur d'hier, puis dessous la section **« Tausch und Erinnerungen »** :
- « Tausch · vier Stände » : `v2/ansicht/tausch/TauschVerlauf.jsx` monté tel quel (Zustimmung · Im Plan · Bestätigung an die Mitarbeiter · Ergebnis), données de `tauschVerlaufEcht.js` (vraies demandes ; clés `concept:v2_tausch_verlauf_1220`, `concept:v2_tausch_echt_1219`, `concept:v2_echte_daten_1217`) ; une étape sans source : « nicht gelesen » ; clé de l'écran AUS : « ausgeschaltet, nicht gezeigt ».
- « Erinnerungen nach einer Antwort » : l'état de la règle du serveur `concept:v2_erinnerung_sofort_1218` (eingeschaltet / ausgeschaltet) ; la LISTE des relances retirées : « nicht gelesen (die App hat dafür keine Lesung) » — aucun écran ni lecture n'existe (déclencheur serveur seul).
- Aucun nom, aucun motif, aucune Baustelle.

## Empfehlung

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218` et `planspiel:innen_signale_1218` (sans elles, l'intérieur ne s'ouvre pas).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/kanalOrt1221.js`, `host/KanalOrt1221.jsx`, `host/pied1221/kanalOrt.js`, la ligne de `src/modules/v2/pilot/plan.js`, cette fiche (le registre des pieds reste tant qu'un autre pied existe).

## Fichiers

`src/modules/planspiel1215/host/{kanalOrt1221.js,KanalOrt1221.jsx,pied1221/kanalOrt.js}` ; registre commun aux lots L2, L8, L9 (identique dans les trois branches) : `host/innenPied1221.js`, lignes « PLANSPIEL 1221 » de `host/innenMotor.jsx`, prop `fuss` de `host/innenSchicht.jsx` ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche. Aucun fichier épinglé touché.

## Bancs

`src/modules/planspiel1215/host/__tests__/kanal-ort-1221.test.jsx`. Captures : `scripts/planspiel-carte-1221/carte-390.mjs --lot=kanal-ort`.

## Standardwerte

Aucun seuil, aucune durée.
