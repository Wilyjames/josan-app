# concept:verhalten_rest_1214 — les comportements du registre restés « codiert: false » (AUTO-TERRAIN, 14.12.2026)

**Clé** : `read_from["concept:verhalten_rest_1214"] = "an"` — AUS par défaut. Clé client, sans migration.

**Pourquoi.** Audit AUTO-LN (#202, #382) : trois comportements de `verhalten/register.js` sont `codiert: false`
(l.34 plan_wirkung_vor_speichern, l.49 speicher_rueckgaengig, l.76 dokumentation_leitfaeden). Règle : un comportement ne
passe `codiert: true` que s'il est ENTIÈREMENT codé, monté sur son écran, et sa clé allumée.

## AN
- **speicher_rueckgaengig — codé.** Speicher (`dateien/SpeicherView.jsx`, via `SpeicherZwillingPanel`) : sous « Belege vor
  der Freigabe », le bloc **Zwilling · Rückgängig im Speicher** : chaque LN-Datei déjà freigegeben (par jour, date de la
  Freigabe), avec sa porte de retour — aucune, dite : « Kein Rückweg in der App: die Datei ist gelöscht » ; belegt bleiben
  Status, Namen, wer/wann geprüft. Logique pure `verhalten/speicherRueckweg.js`, lnState seulement (jamais AU ni paie).
  `codiert` devient vrai (getter sur la clé) : la phrase du Speicher passe de « geplant » à fait.
- **plan_wirkung_vor_speichern — reste codiert: false.** L'effet du geste est en prod (zwilling:plan_wirkung_1213) mais la
  cellule s'écrit à 400 ms : « vor dem Speichern » exige de retenir l'écriture du Wochenplan (décision produit). **Complément 15.12 (AUTO-LN, #202 l.34, GO DOK)** : sous la clé EXISTANTE `concept:impakt_vor_speichern_1214` (voie B, `vorSpeichern/WirkungVorab.jsx`, monté `App.jsx:10948`), l'entrée devient codiert (getter sur cette clé, lue dans `register.js` l.14 sans importer le .jsx), avec la phrase honnête « Wirkung vor dem Speichern beim Hinzufügen einer Person (+ Mitarbeiter); andere Änderungen zeigen ihre Wirkung erst nach dem Speichern ». Clé AUS : codiert faux et la phrase d'hier, au caractère près. Banc : `zwillingRegler/__tests__/vor-speichern-register-1215.test.js`.
- **dokumentation_leitfaeden — reste codiert: false.** L'app ne tient aucun Leitfaden : rien à rattacher sans inventer.

## AUS
L'app d'aujourd'hui au caractère près : `codiert` faux, phrase « geplant », rien monté.

## Exige
`zwilling:modul_verhalten_1213` = an (le panneau du Speicher) — « an » en prod (carte 07:40Z).

## Limite
Aucune étiquette de capacité (`faehigkeiten.js`) pour speicher_rueckgaengig : une étiquette permanente contredirait,
clé éteinte, l'invariant « toute étiquette est codiert ».

## Bancs
`src/modules/zwillingRegler/__tests__/verhalten-rest-1214.test.jsx`.
