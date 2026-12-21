# `schicht:nach_versand_streng` — M2 · T9 : une Schicht ajoutée après l'envoi n'est plus confirmable une fois son jour passé (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["schicht:nach_versand_streng"]` = « an ». Absente, autre valeur ou carte illisible = AUS. Serveur : 20261111430000 (`schicht_nach_versand_streng_an`) ; client : `src/modules/einsatzsteuerung/nachVersandStreng.js` (`NACH_VERSAND_STRENG_SCHALTER`), `planSenden.js`, `maDesign2/plan/Plan.jsx`, `bestaetigung/befehle.js`.

**Profil** : Mitarbeiter (Schicht bestätigen); Disposition (Versand).

**Ce que fait la clé** : AN : le serveur refuse (42501) qu'un MA confirme une Schicht qui n'est « ok » que par l'exception du jour passé ; le client juge pareil (`zelleBestaetigbar`, `nachVersandNurLesen`) : la Schicht ajoutée après l'envoi est en lecture seule une fois son jour passé.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la valeur : rien ne change côté écran ni serveur (le cache de la carte se relit toutes les 5 minutes, sans redéploiement).

**Banc** : `src/__tests__/a-mig-1111/schicht-nach-versand-streng-pglite.test.js`, `src/__tests__/m2-nach-versand-1111/nach-versand-client-server-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
