# `kraftstoff:beleg_nur_eigene` — FAUTE-KRAFTSTOFF-02 : un Tankbeleg seulement pour SA propre Anfrage (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["kraftstoff:beleg_nur_eigene"]` = « an ». Absente = AUS. Client : `src/modules/kraftstoff/repository.js` (`BELEG_NUR_EIGENE_SCHALTER`, `belegNurEigeneAn`, contrôle dans `belegEinreichen`).

**Profil** : Mitarbeiter, der einen Tankbeleg hochlädt.

**Ce que fait la clé** : AN : `belegEinreichen` refuse la transaction d'un AUTRE Mitarbeiter, avec le texte « Diese Tankzahlung gehört zu einer anderen Anfrage — den Tankbeleg nur für die eigene Anfrage hochladen. »

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : le dépôt accepte la transaction comme avant (sans ce contrôle). Rien en base n'est écrit par la clé.

**Banc** : `src/__tests__/m8-nuit-1121/fuelreq-ecart-vorbehalt-pglite.test.js`, `src/__tests__/m8-nuit-1121/fuelreq-portes-mesure-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
