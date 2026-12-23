# planspiel:fassung_stopp_1223 — Planspiel : le vrai Stopp par Bereich (compte 4, K7, L3, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_stopp_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/stopp/schalter.js` (`fassungStoppAn`), appelée par `src/modules/planspiel1215/host/plan1222/hand/fenster.js`.

**AUS** : rien n'est chargé, l'app n'écoute aucun message de Stopp. La page ne trouve pas la marque de l'app (`josan-planspiel-stopp-an`
dans sessionStorage) : le bloc « Echter Stopp je Bereich » n'existe pas, « Unterbrochen » reste la probe d'hier.

**Migration** : aucune. Les fonctions sont en ligne depuis `20261218450000_bereich_stopp.sql`. **Droits** : aucun nouveau ; Geschäftsführung seule, vérifiée par le serveur.

## Ce que fait la clé AN

1. Autopilot, « Rechte » : les dix Bereiche avec leur état lu au serveur (« läuft », « gestoppt · seit … », le Grund) ; Lohn : « kein Stopp nötig ».
   Autopilot, « Steuern » : une phrase dit que « Unterbrochen » ne vaut que pour la probe, et ce qui est arrêté pour de vrai.
2. « Stopp » ou « Wieder starten » nomme le Bereich à l'app. La page n'écrit rien. L'app relit l'état et le droit, puis pose la question du Steuerpult.
3. « Ja, stoppen » / « Ja, wieder starten » passe par `pultPorten` (`zwilling_bereich_stopp_setzen` / `_aufheben`), avec la même trace au Verlauf.
4. L'app relit l'état et l'envoie à la page. C'est cette relecture qui dit le résultat, même si la réponse du geste s'est perdue.

**Dit, jamais deviné** : lecture ratée → « nicht gelesen » ; un état plus ancien reste seulement avec son heure, sans bouton. Les autres profils voient l'état sans bouton.

**Dépend de** : `planspiel:pupitre_stopp_1217` (le serveur refuse sans elle, et c'est dit) et la page `/planspiel-fassung/` ouverte dans « Mein Zwilling ».
**Limite du serveur, connue** : les anciens Abläufe du Netz v1 (`netz_motor_stufen`) suivent leur propre Stufe ; le Stopp ne les arrête pas.

## Empfehlung

**Empfehlung: an** — rien n'est écrit sans le Ja de la Geschäftsführung, par la fonction et le droit existants.
