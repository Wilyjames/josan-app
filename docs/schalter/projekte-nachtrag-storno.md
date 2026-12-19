# `projekte:nachtrag_storno` — PN-10 : un Nachtrag GENEHMIGT peut être storniert (GF, motif obligatoire) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projekte:nachtrag_storno"]` = « an ». Absente = AUS (le chemin d'avant). Client : `src/modules/projekte/nachtrag.js` (`NACHTRAG_STORNO_SCHALTER`, `nachtragNaechste`), `src/modules/projekte/components/ProjekteBereich.jsx`.

**Profil** : Geschäftsführung (nur sie storniert, mit Grund); Projektmanager sieht den Status.

**Ce que fait la clé** : AN : le passage genehmigt → storniert s'ajoute aux transitions d'un Nachtrag (GF seule, motif obligatoire).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : un Nachtrag genehmigt n'offre plus « storniert » ; les Nachträge déjà stornés le restent (statut écrit).

**Banc** : `src/modules/projekte/__tests__/pn10-storno-genehmigt.test.js`, `src/modules/projekte/__tests__/nachtrag-modell-1203-gesten.test.jsx`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
