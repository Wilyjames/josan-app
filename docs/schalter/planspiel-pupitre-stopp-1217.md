# planspiel:pupitre_stopp_1217

**Clé** : `read_from["planspiel:pupitre_stopp_1217"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
Retour : clé absente ou différente de "an" → le Steuerpult tel quel, à l'octet (rendu), aucune écriture.
N'agit que là où `planspiel:pupitre_1217` est « an » (le Steuerpult sous la ville du Planspiel).

**Pourquoi** : manque relevé par la fenêtre B (« planspiel:pupitre_1217 n'a aucun Stopp par Bereich ») ; maquette V2 « Selbstständigkeit » (« ein Stopp je Bereich ») ; décision de la Chefin déjà tranchée : le Stopp par domaine = Geschäftsführung seule.

**Ce que fait la clé** (lot P4) : au-dessus des onglets des Bereiche, « Stopp je Bereich ».
- Une case par Bereich de la Vernetzung (10) avec son état lu : « läuft », « teilweise gestoppt (n von m) », « gestoppt » (= chaque Ablauf réglable du Bereich a sa ligne propre à 0). Lohn : « kein Stopp nötig », jamais réglé.
- Qui : profil « chefin » ET `darf` du serveur ; les autres profils voient l'état, sans bouton.
- « Stopp » → aperçu (« n Abläufe auf Stufe 0 (Aus) · Selbstständigkeit des Bereichs auf 1. Neue Starts halten an; was schon gesendet ist, bleibt nachprüfbar. ») → « Ja, stoppen (n) ». Portes existantes : `zwilling_ablauf_stufe_setzen` (chaque Ablauf hors paie → 0) et `zwilling_selbststaendigkeit_setzen` (le Bereich → 1 ; 0 n'existe pas au serveur ; Geld : jamais, décision Lexoffice). Grund facultatif (un arrêt n'attend pas) : le serveur reçoit « Stopp <Bereich>: … ». Arrêt au premier refus, la phrase dit combien sont déjà arrêtés.
- « Wieder starten » : dans la même session, les valeurs exactes d'avant le Stopp ; après rechargement (le serveur ne nous rend pas les valeurs d'avant), chaque Ablauf arrêté à son plafond et le Bereich à 4 — l'aperçu le dit en toutes lettres avant le « Ja ».

**Limite connue** : le Stopp agit sur les niveaux des Abläufe et du Bereich (le lecteur unique). Une ligne de Netz-Steuerung posée sur un PAS (« schritt ») ou une Katalogzeile passent avant la ligne de l'Ablauf (`vernetzung_stufe`) ; elles se règlent dans « Motor einstellen » (P3) ou la Netz-Steuerung.

**Ce que la clé ne fait PAS** : aucune clé du moteur allumée ou éteinte, aucune fonction serveur neuve, aucune écriture directe, jamais la paie.

**Fichiers** : `src/modules/planspiel1215/host/pupitre/{stopp.js, StoppLeiste.jsx}`, `host/schalter.js` (`pupitreStoppAn`), `host/pupitre/Pupitre.jsx`.

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-stopp-1217.test.jsx` (+ pupitre-1217, -regeln-1217, -motor-1217), gardes `planspiel-1215-garde/*`, `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.
