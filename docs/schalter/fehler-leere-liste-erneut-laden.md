# `fehler:leere_liste_erneut_laden` — T44 · I4 : une liste en échec ne rend jamais l'état vide (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["fehler:leere_liste_erneut_laden"]` = « an ». Absente = AUS (`children` tels quels). Client : `src/modules/gemeinsam/LeereListeOderFehler.jsx` (`LEERE_LISTE_SCHALTER`). Clé à part de `ui:fehlerzustand` (déjà allumée) pour qu'un nouvel écran ne change pas au déploiement.

**Profil** : Alle Profile, deren Liste nicht geladen werden konnte.

**Ce que fait la clé** : AN : une lecture tombée (`fehler`, ou le registre pour `quelle`) affiche `LeseFehlerHinweis` (« Konnte nicht geladen werden … », bouton « Erneut laden ») au lieu de l'état vide.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : la liste rend ses enfants comme avant (l'état vide s'affiche aussi en cas d'échec). Rien en base. Relevé : `docs/t44/I4-RELEVE.md`.

**Banc** : `src/__tests__/t44-i4/i4-leere-liste-oder-fehler.test.jsx`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
