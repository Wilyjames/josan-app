# planspiel:konzept_entscheidung_1221

**Clé** : `read_from["planspiel:konzept_entscheidung_1221"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration, aucune lecture neuve, aucune écriture).
Retour : clé absente ou différente de "an" → l'hôte ne pose ni `PL_APP.entscheidung` ni `PL_APP.entscheidungOeffnen`, `innenMotor` n'ouvre pas l'id « konzept.entscheidung », la ville ne pose aucun bloc : l'onglet Planspiel d'hier, à l'octet (rendu).
N'agit que là où `concept:planspiel_1215` est « an ». **À allumer avec** `planspiel:konzept_engagement_1221` (les Einsatzzusagen ; sinon le bloc dit « ausgeschaltet »). Le bouton « Dossier öffnen » demande `planspiel:v2_dossier_innen_1221` (niveau Dossier) et, pour que les écrans V2 y soient montés, `fix:planspiel_l4_ecrans_v2_1221`.

**Profil** : alle Büro-Profile mit Planspiel. Ce que chacun peut faire est décidé par l'écran de l'app qu'il ouvre (ses droits, ses portes). Le droit affiché « schreiben.plan » est lu par `rechtOderListe1219`.

**Pourquoi** : ordre du Chef (21.12.2026) — « depuis le Planspiel, on DÉCIDE et on EXÉCUTE, en passant par les gestes et fonctions existants ». Concept V2 ch. 14.

**Ce que fait la clé** (fiche d'une Baustelle et « Überblick », sous les Einsatzzusagen qui ne sont pas « bereit ») :
- **Entscheiden und ausführen** : chaque condition ouverte (Funktion frei, Bestätigung fehlt, Fahrzeug, Material, Unterkunft, Durchführung, LN) → son levier, la fonction zuständig, et un bouton « In der App ausführen » qui ouvre l'écran EXISTANT (Wochenplan, Nicht bestätigt, Fuhrpark, Material, Unterkunft, Durchführung, Leistungsnachweise, Entscheidungen) par la porte de la recherche (`suche/ziel.js#zuSchirm`).
- **14.6** : ce que chaque geste a le droit de faire MAINTENANT, par la règle des gestes de la V2 appliquée aux leviers (`host/entscheidung1221.js#planspielTor` : inventaire `autopilotRessourcen/inventar.js` + gestes humains « aufgabe », « tausch_umsetzen » ; le contrat V2 §1 interdit d'importer le dossier d'exécution hors V2) : nur ein Mensch · führt der Server · nur Vorschlag · nach deinem Ja · erst ankündigen · macht Josan allein.
- **Dossier öffnen** : le niveau « Dossier » existant (Entscheidung anlegen, Vorprüfung, Ausführung und Lebenszyklus) s'ouvre directement depuis la ville.
- **14.2–14.4** : le cycle de vie (Entwurf → Vorprüfung → Entschieden → kurz vor dem Ausführen geprüft → ausgeführt / teilweise wieder aufgenommen → Ergebnis gemessen). **14.5** : la Stufe observée pour Planung, Ressourcen, LN (lue ; sinon « nicht gelesen »). **14.7** : Handlung ≠ Ergebnis.

**Fichiers** : `src/modules/planspiel1215/lesen/entscheidung1221.js` (pur), `host/entscheidung1221.js`, `host/spaet.js` (alias local, la ligne `appDatenLaden` inchangée), `host/innenMotor.jsx` (une ligne dans `was`), `docs/planspiel-1215/plan/p9-entscheidung.js` (→ `host/planspiel.gen.js`).

**Ce que la clé ne fait PAS** : aucune écriture depuis le Planspiel, aucun geste neuf, aucune paie (« lohn » n'est pas une vue ouvrable).

**Bancs** : `lesen/__tests__/entscheidung1221.test.js`, `host/__tests__/entscheidung1221-host.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin` ; app montée : `scripts/planspiel-konzept-1221/echt.mjs --pruefung scripts/planspiel-konzept-1221/pruefung-entscheidung.mjs`.

Empfehlung: an

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
**Rückweg** : `update public.app_config set value = value - 'planspiel:konzept_entscheidung_1221' where key = 'read_from';`
