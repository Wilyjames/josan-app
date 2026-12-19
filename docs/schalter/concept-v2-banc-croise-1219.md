# concept:v2_banc_croise_1219 — V2 · Gleiche Regeln vorwärts und rückwärts (concept 8.1, banc croisé direct ↔ inversé)

**Profil** : kein eigenes Profil und kein eigenes Recht — Rechenregel des Zwillings für jedes Büro-Profil, das „Ziel suchen“ (Geschäftsführung, Disposition) sieht; kein Mitarbeiter-Profil.

**Livrée : AUS. Empfehlung: an** (après la pose, par la COORDINATION 1). Clé `read_from["concept:v2_banc_croise_1219"] = "an"`, client seulement.
Lue par `src/modules/v2/ansicht/haus/hausSchalter.js` (`kreuzAn`, `sucheFuer`). AUS, absente, illisible ou autre valeur :
`sucheFuer()` rend `zielSuche` lui-même (ou `zielSucheHaus` si seule `concept:v2_ziel_haus_1219` est « an »), comme avant ;
`regeln.fahrerRegel` n'est posé nulle part ailleurs que dans `kreuzRichter.js` : sortie identique (banc : empreinte de la sortie
de `zielSuche` sur 600 tirages, ch. 09 et 8.2, identique avant et après ce lot ; les écrans 8.2 et 8.5 rendent le même JSON).
AN : `sucheFuer()` rend `zielSucheKreuz` ; les écrans `ansicht/choix/choixWelt.js`, `ansicht/inverse/strategieWelt.js` et
`ansicht/inverse/reelWelt.js` suivent, sans ligne ajoutée chez eux.

## Ce que la clé couvre

- **`src/modules/v2/ziel/weltBruecke.js`** (pur, aucun import) : `zustandAusWelt` / `weltAusZustand`, la traduction sans perte
  entre l'état du simulateur direct (`szenario/gesamt.js`) et celui du jumeau inversé (`ziel/schnittstelle.js`).
- **`src/modules/v2/szenario/kreuzRichter.js`** : `kreuzZustand` / `zielSucheKreuz` = le jumeau inversé jugé par les MÊMES
  règles que le direct :
  - personnes : juge R-B (`ziel/rbPruefer.js`), comme aujourd'hui ;
  - **véhicules : juge R-C** (`ressourcen/fahrzeug.js` `fahrzeugEignung`) — atelier, stillgelegt, gesperrt, déjà pris
    ailleurs (`fahrzeug.belegt`), places ; disponibilité non lue = « zu bestätigen » (comme R-C), plus un refus ;
  - **conducteur : règle de R-C** — une équipe avec véhicule a au moins un permis « gültig » (ou « unbekannt », à
    confirmer) ; `regeln.fahrerRegel` l'allume dans `ziel/suche.js` (`fahrerDa`) ;
  - repos de la maison 11 Std. (`ziel/hausregeln.js`, clé `concept:v2_ziel_haus_1219`).
- Aiguillage (I37b) : `ansicht/haus/hausSchalter.js` `sucheFuer()` → `zielSucheKreuz` quand la clé est « an » (elle contient
  déjà les règles de `concept:v2_ziel_haus_1219` : les deux clés peuvent être allumées dans n'importe quel ordre).

## Valeurs par défaut posées (sources)

| Valeur | Défaut | Source |
|---|---|---|
| Ruhezeit | 660 Min. (11 Std.) si absente | `personal/motor.js` `RUHE_STANDARD` = ARBZG_MINUTEN.ruhe |
| Fahrzeug in der Werkstatt / stillgelegt | nicht einsetzbar | `ressourcen/fahrzeug.js` (FAHRZEUG_STATUS, fuhrpark/logic.js) |
| Fahrzeug anderweitig belegt | nicht einsetzbar | `fahrzeug.belegt` (R-C) |
| Verfügbarkeit eines Fahrzeugs nicht gelesen | „zu bestätigen“, nie „bereit“ | R-C `FZ_VERFUEGBARKEIT_UNBEKANNT` |
| Führerschein im Team | mindestens einer „gültig“ ; „unbekannt“ = zu bestätigen ; fehlt = nicht möglich | R-C `fahrerStand` |

**Signale** : aucun signal créé (règle de calcul, aucun événement).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les projets, Aufträge, Nachträge
ou Angebote. Aucun montant, aucun nom, aucun motif d'absence, aucune ville.

**Rückweg** : clé absente ou ≠ « an » → `sucheFuer()` n'appelle pas `zielSucheKreuz` ; sans `regeln.fahrerRegel`, `ziel/suche.js` et
`ziel/varianten.js` rendent exactement la même sortie qu'avant (banc). Aucune donnée écrite, aucune migration.
Retrait complet : supprimer `ziel/weltBruecke.js`, `szenario/kreuzRichter.js`, la fonction `fahrerDa` et sa ligne dans
`blatt` (`ziel/suche.js`), le dernier champ de la ligne `const opt = …` de `ziel/varianten.js`, les 4 lignes C2-BANC-CROISE de `ansicht/haus/hausSchalter.js` (commentaire, import, `V2_BANC_CROISE`,
`kreuzAn`) en rendant à `sucheFuer` sa forme `(an = zielHausAn()) => (an === true ? zielSucheHaus : zielSuche)`, et les bancs. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

## Preuves

- `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` (concept 8.1 ; aller-retour, deux sens, 600 tirages UTC et
  Berlin avec 25.10 et 29.03, empreinte clé AUS).
- `src/modules/v2/ansicht/haus/__tests__/banc-croise-an-1219.test.js` (concept 8.1 ; clé AUS = rien ne change, clé AN :
  permis et véhicule à l'atelier refusés comme dans le calcul direct).
- Rapport : `docs/plan-1217/audit/BANC-CROISE.md`.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**À allumer avec** : `concept:v2_ziel_haus_1219` (même recherche, `hausSchalter.js sucheFuer` : la croisée prime) et `concept:v2_echte_daten_1217`.
