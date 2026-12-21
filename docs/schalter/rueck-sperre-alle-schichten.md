# Interrupteur · `rueck:sperre_alle_schichten` — « Rückmeldung validieren » vérifie toutes les Schichten couvertes (T42, mois clos)

M1.a2-ma, T42 (ordre M4 lp05 via M5). Client seul, **aucune migration**, aucune correction de données. **Standard AUS.**

## Clé
`app_config.read_from["rueck:sperre_alle_schichten"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/bestaetigung/sperreAlleSchichtenSchalter.js` → `sperreAlleSchichtenAn()` (carte illisible = AUS).

## AUS (défaut) = la prod d'aujourd'hui, mot pour mot
`rueckRepository.validieren` passe par la garde du mois clos (A2-gestes-03, `monatGeschlossenSperre`) avec les seules
Schichten **écrites** (`angewendet`). Une Schicht couverte mais **sautée** (une réponse plus récente existe déjà, règle
LWW) n'est pas regardée : un retour dont toutes les Schichten d'un mois clos sont sautées passe « validiert » dans ce
mois, et ses cloches sont soldées.

## EIN
La garde lit **toutes** les Schichten couvertes (`anwendungen`), écrites ou sautées.
- Une seule Schicht couverte dans un mois clos : refus « Monat abgeschlossen: keine Änderung mehr möglich. », rien n'est
  écrit (ni conf2, ni le retour, qui reste « offen », ni les cloches).
- Mois ouvert : rien ne change.
- `zuruecknehmen` (« Rückgängig ») n'est pas touché.

## Qui perd / gagne quoi
Personne ne perd un droit. EIN : un mois clos ne reçoit plus de décision « validiert », même sans Schicht réécrite ; pour
valider, rouvrir le mois.

## Banc
`src/modules/bestaetigung/__tests__/t42-rueck-sperre-alle-schichten.test.js` (AUS + EIN, par la vraie saisie et la réponse
de l'app ; le cas EIN « mois clos » est rouge sans le code). Témoin d'aujourd'hui :
`src/__tests__/audit2-1113/a2-gestes/a2-gestes-03-board-monat-abgeschlossen.test.js`.

## Écran à vérifier (local, clé EIN)
Einsatzleitung → « Wer hat nicht bestätigt » : retour saisi, réponse plus récente du Mitarbeiter, mois clos, « Validieren » : refus.
