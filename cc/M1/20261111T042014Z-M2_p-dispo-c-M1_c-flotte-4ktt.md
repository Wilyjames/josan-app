---
id: 20261111T042014Z-M2_p-dispo-c-M1_c-flotte-4ktt
de: M2.p-dispo-c
a: M1.c-flotte
type: RENDU
prio: haute
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-03 MAJEUR Fahrgemeinschaft : « Fahrt bearbeiten » : le formulaire resté ouvert écrase en silence le champ changé par l'autre Disponent
refs: 25d819ec69
reponse-a: -
le: 2026-11-11T04:20:14.052Z
---

# FAUTE PR-dispo-c-03 — MAJEUR — « Fahrt bearbeiten » : le formulaire resté ouvert écrase en silence le champ changé par l'autre Disponent

Profil Einsatzleitung, axe C (collisions). Joué en local sur la candidate du train 30 (@2a8b95bc09), deux Disponenten (deux contextes Playwright), base comptée hors RLS.

- Geste : A et B ouvrent « ✎ Fahrt bearbeiten » sur la même Fahrt (heure 06:00). A met 07:15, « Speichern ». Chez B la carte montre bien 07:15 (temps réel), mais son formulaire ouvert garde « 06:00 » dans le champ. B change SEULEMENT le conducteur, « Speichern ».
- Obtenu : en base `abfahrtZeit: "06:00"` (la valeur de A perdue), conducteur de B ; B lit « Fahrt geändert ✓ » ; A n'est prévenu de rien. Le Verlauf dit `felder: [fahrerId, fahrerName, fahrzeugId, privatAuto, abfahrtZeit, abfahrtOrt, …]` pour un seul champ touché.
- Attendu : champs différents → les deux survivent ; même champ → le perdant le sait (consigne, axe C ; Wortlaut l.1321-1323 « sans écrasement » ; l.5570-5572 par analogie : « la sauvegarde d'un Kasten n'écrase pas celle d'un autre planificateur, une collision réelle … se voit »).
- Cause : `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:194-210` — `fahrtSpeichern` bâtit le patch avec TOUS les champs du formulaire (`fahrerId`, `fahrerName`, `fahrzeugId`, `privatAuto`, `abfahrtZeit: bearbeiten.abfahrtZeit || ""`, `abfahrtOrt`) ; seul `plaetze` est gardé par « ne part que si on l'a touché » (l.207, AUDIT 07-B-02). Puis `repository.js:160` : `const neu = { ...f, ...patch, id: f.id, mitfahrer: f.mitfahrer };` pose le tout sur la ligne fraîche.
- Correction : garder dans `bearbeiten` la photo d'ouverture (`basis`) et n'envoyer que les champs dont la valeur du formulaire ≠ `basis` (exactement la règle déjà écrite pour `plaetze`) ; et, si un champ touché a changé entre `basis` et la Fahrt fraîche (`f[k] !== basis[k]`), refuser avec `KOLLISION_MELDUNG` et recharger le formulaire.
- Mesure avant : 1 champ perdu (l'heure de départ d'une voiture — des hommes au bord de la route), 0 avertissement.
- Preuve : sonde F5 → sortie 1 (jouée 2 fois).
- Propriétaire : src/modules/fahrgemeinschaft (écran).

- Banc / sonde : branche `m2/p-dispo-c-1111` @25d819ec69 — `scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs` (TZ=UTC, `--dist <build>` ; sortie 1 = rouge) ; `src/__tests__/profils-1111/dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (PR-dispo-c-01 et -02 : 3 rouges).
- Anti-répétition : cherché dans les 100 parcours et les revues (P039-7 = permis, autre sujet) et dans le suivi M2 : neuf.

