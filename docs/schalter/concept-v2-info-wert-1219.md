# `concept:v2_info_wert_1219` — ce que vaut une information qui manque : « Diese Auskunft entscheidet » (K-INFO-WERT, compte 3)

**Clé** : `read_from["concept:v2_info_wert_1219"] = "an"` — AUS par défaut (absente), client seulement. Lecteur :
`src/modules/v2/ziel/infoWert.js#infoWertAn(karte)` : la carte des clés est passée par l'appelant (le moteur ziel reste pur), « an » strict ;
sans carte → AUS. Aucune migration, rien côté serveur.

**Profil** : Geschäftsführung und Disposition, die im umgekehrten Zwilling (Ziel → Varianten) entscheiden. Noch kein Bildschirm:
Rechenbaustein für die V2 (concept 8.1 : „die nützlichste Antwort kann die Frage sein, die die Varianten wirklich trennt“).

**Ce que fait la clé AN** (pour l'écran qui l'utilisera)
- Pour chaque dépendance non confirmée des variantes (personne, véhicule, lit, location à confirmer) : « wenn ja » = la variante qui gagne
  aujourd'hui ; « wenn nein » = la recherche refaite sans cette ressource (zielSuche, copie de calcul), classée par le même ordre
  (abwaegung.js, même choix « Reserve vor Kosten » ou « Kosten vor Reserve »).
- Classement : « Diese Auskunft entscheidet » (une autre variante gagne, ou plus aucune) · « ändert die Variante » (même variante, autre
  composition ou autre coût) · « ohne Einfluss ». Les questions décisives d'abord, celles qui coûtent le plus de volume en tête.
- Prix : un poste sans prix ne compte que s'il ne manque que d'un côté des deux premières variantes et que le coût les départage ;
  texte « Preis nicht festgelegt », jamais un prix inventé.
- Les questions du mandat marquées « entscheidet » sont reprises telles quelles.
- Les ressources sont nommées par leur rôle et leur site (« eine Verstärkung (SI) für A »), jamais par un identifiant.
- État non lu ou sans engagement → « nicht gelesen ». Rien n'est écrit ni réservé ; zielSuche et abwaegen ne changent pas.

**Empfehlung: an** — dès qu'un écran du jumeau inversé l'affiche : c'est la question à poser en premier au lieu d'un choix à l'aveugle.

**Standardwerte** : au plus 12 dépendances recalculées (`varianten.js#ANALYSE_MAX`, le reste est signalé) ; ordre par défaut
« Reserve vor Kosten » (proposition 8.2, `abwaegung.js#VORRANG_STANDARD`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie ni de projet lue ou écrite ; aucun montant inventé.

**Rückweg** : clé absente ou ≠ "an" → aucun effet : aucun fichier de l'app n'importe `infoWert.js` (banc), l'app est identique. Rien n'est
écrit : rien à défaire.

**Limites** : chaque question est évaluée seule (les autres hypothèses tenant) ; pas de combinaison de deux refus ; temps de calcul = une
recherche par dépendance (au plus 12).

**Banc** : `src/modules/v2/ziel/__tests__/info-wert-1219.test.js` (exercice fictif du ch. 09 ; UTC et Europe/Berlin, sous le surveillant de paie).
