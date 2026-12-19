# fix:planspiel_demo_netzverlauf_1219 — Planspiel · Demo-Welt : ein erfundener, markierter Verlauf des Netzes für die Probe

**Clé** : `read_from["fix:planspiel_demo_netzverlauf_1219"] = "an"` — AUS par défaut (absente). Ne sert QUE dans le monde de démo
(`?dev=dispo`, `demoAktiv()`) ; en prod, en staging et sur les bancs avec client, sans effet même AN.
Lue par `src/modules/planspiel1215/host/demoNetzVerlauf1219.js`, appelée par `host/appDaten.jsx` (2 lignes complétées : import,
porte « netz » de l'onglet Einstellen) et `host/einstellen/steuerung.js` (`probeMachen`, 1 ligne complétée + import). Nombre de
lignes inchangé. Clé client : aucune migration, aucune écriture, aucune paie lue.

**Relevé** (ROUGES 19.12, app-pruefen 1440 sur l'essai 7f29601cca, ④ strict) : 92 Probes « Die Steuerung konnte nicht geladen
werden. » sur les lignes netz.signal.* — le monde de démo n'a pas de Verlauf (steuerungRepository.verlauf : « in der Demo nicht
verfügbar »). Ce n'est pas un défaut de la Probe.

**AN (démo seulement)** :
- la porte « netz » de l'onglet Einstellen reçoit un Verlauf INVENTÉ de la forme `netz_zwilling_verlauf` (format 1) : réglages
  STANDARD du jumeau, aucun Vorgang, aucune action, aucune fonction, aucun nom, aucune personne ; marqué `demo: true`,
  `quelle` = « Demo-Daten — erfunden, kein echter Verlauf », `stand` = `demo:<jour de Berlin>` ;
- la Probe tourne pour de vrai sur ce Verlauf vide ; sa phrase se termine par « Demo-Daten: erfundener Verlauf ohne Vorgänge,
  keine echte Messung. » — jamais une mesure présentée comme réelle ;
- les autres lecteurs (Spiegel, pupitre, Was wäre) ne le reçoivent PAS : ils restent « nicht gemessen » ;
- « Ja » dans la démo : le geste existant refuse (« in der Demo nicht verfügbar »), rien n'est écrit.

**AUS** : `undefined` / la même phrase → l'app d'avant, à l'octet.

**Banc** : `src/modules/planspiel1215/host/__tests__/demo-netzverlauf-1219.test.js` (UTC + Europe/Berlin, contre-épreuve) ;
app-pruefen 1440 avec la clé AN : ④ strict vert pour les lignes netz.signal.* hors `.zuordnung`
(les `.zuordnung` : Probe propre de fix:planspiel_einstellen_lesbar_1219).
