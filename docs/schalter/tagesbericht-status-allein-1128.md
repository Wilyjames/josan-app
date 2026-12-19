# `tagesbericht:status_allein_1128` — « ein Status allein gilt nicht als abgegeben » (hotfix TB-28) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["tagesbericht:status_allein_1128"]` = « an » (en plus du module). Absente, « aus », autre valeur ou carte illisible = AUS : TagEditor d'hier aux mêmes octets. Client seul : `src/modules/tagesbericht/schalter.js` (`STATUS_ALLEIN_SCHALTER`, `tagesberichtStatusAlleinAn`), lu par `components/TagEditor.jsx`.

**Profil** : Alle, die ihren eigenen Tagesbericht schreiben (Mein Tagesbericht).

**Ce que fait la clé** : AN : sur SON jour (ni lecture, ni jour futur), un statut de travail sans aucune case remplie montre « Bitte füll deinen Tagesbericht aus — ein Status allein gilt nicht als abgegeben. » ; le statut part quand même. Le calcul « saisi » ne change pas. AUS : rien.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'tagesbericht:status_allein_1128' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Aucune donnée écrite par la clé.

**Banc** : `src/modules/tagesbericht/__tests__/hotfix28-status-allein.test.jsx` (① clé AUS : rendu d'hier au même octet).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
