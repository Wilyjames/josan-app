# `fehler:klartext_breit` — T44 · I1 : les messages d'erreur des modules passent par fehlerKlartext (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["fehler:klartext_breit"]` = « an ». Absente, carte vide ou lecteur en échec = AUS (le texte d'hier, octet pour octet). Client : `src/lib/klartextBreit.js` (`KLARTEXT_BREIT_SCHALTER`), utilisé par les sites setFehler/setMeldung des modules (ex. `src/modules/dateien/SpeicherView.jsx`).

**Profil** : Alle Profile, die eine Fehlermeldung in einem Modul sehen.

**Ce que fait la clé** : AN : un message d'erreur brut devient une phrase allemande (`fehlerKlartext`) ; un texte déjà allemand reste tel quel ; l'original va dans `letzteRohfehler()` (Diagnose). Lecteur pur de la carte (`lib/schalterKarte.js`), aucun import du magasin.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : chaque module rend son texte d'hier, octet pour octet. Rien en base.

**Banc** : `src/__tests__/bugs947/l02/S008-2-S009-1-S010-4.test.js`, `src/__tests__/bugs947/l07/S134-S136-fuhrpark-low.test.js` (sites enveloppés).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
