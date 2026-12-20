# fix:planspiel_netzverlauf_ehrlich_1219 — Planspiel · Einstellen : ohne gelesenen Verlauf sagt die Probe des Netzes es ehrlich

**Clé** : `read_from["fix:planspiel_netzverlauf_ehrlich_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**. HOTFIX (prod, clé planspiel_1215 AN).
Lue par `src/modules/planspiel1215/host/einstellen/netzEhrlich1219.js`, appelée par `host/einstellen/steuerung.js` (`probeMachen` :
1 ligne complétée + import sur la ligne d'import). Nombre de lignes inchangé. Clé client : aucune migration, aucune écriture, aucune paie lue.

**Relevé** (ROUGES 19.12, app-pruefen 1440 sur l'essai 7f29601cca, ④ strict — relevé repris de la fiche du lot refusé, non relancé ici) : les Probes des lignes `netz.signal.*` (hors `.zuordnung`) disent
« Die Steuerung konnte nicht geladen werden. » quand le Verlauf du Netz n'est pas lu (monde de démo : « in der Demo nicht verfügbar » ;
profil sans droit : 42501). Banc : les 13 lignes du geste « netz » (schwelle, einmal, 4 regler.*, 7 kanal.*) le disent toutes.
Le lot `fix:planspiel_demo_netzverlauf_1219` (baaa381171), qui donnait un Verlauf INVENTÉ marqué « Demo », est REFUSÉ (ordre du Chef :
rien d'inventé, même marqué demo). Ici rien n'est inventé.

**AN** :
- seul le VRAI Verlauf compte : la réponse de `netz_zwilling_verlauf` (steuerungRepository.verlauf(28), lue par quellenLeser.js) —
  un objet, pas une liste, pas une réponse d'erreur, pas marqué `demo` ;
- sans ce Verlauf : la Probe d'une ligne du geste « netz » dit « Kein Verlauf gelesen · Probe nicht möglich. », ok: false ; rien
  n'est écrit ; « Ja » reste fermé (il exige une Probe réussie du même brouillon) ;
- avec ce Verlauf : la Probe du geste, inchangée ;
- les lignes `.zuordnung` gardent la Probe de `fix:planspiel_einstellen_lesbar_1219` quand celle-ci est AN (elle passe avant).

**Profil** : Büro-Leitung mit Planspiel (Geschäftsführung, Administrator) — keine Probe auf nichts, kein erfundener Verlauf.

**Rückweg** : clé absente ou ≠ "an" → `null`, la Probe d'avant, à l'octet.

**Banc** : `src/modules/planspiel1215/host/einstellen/__tests__/netzverlauf-ehrlich-1219.test.js`.
