# Interrupteur `read_from["fahrgemeinschaft:fahrer_nicht_selbst_1123"]` — n°606 d3-21 (23.11.2026, M8.p9)

Code : `src/modules/fahrgemeinschaft/fahrerSelbst1123.js` (`fahrerSelbstPerName`), appelé par `fahrgemeinschaftenRepository.empfangBestaetigen` (`src/modules/fahrgemeinschaft/repository.js`, remplacement en ligne, 1904 lignes inchangées).
Banc : `src/__tests__/lauf4/d3-21-fahrer-nicht-selbst-1123.test.js` (rouge sur T6 @bc5ec4aa54, vert avec le correctif).
Clé lue par le client seul ; aucune migration ; pas d'entrée dans ETAT-CIBLE.json.

## Ce que c'est
« Ich komme » (Empfang bestätigen) prévient le conducteur par la cloche « Mitfahrer bestätigt ». La porte ne se taisait que si le conducteur confirmait par son maId. Confirmé par son nom seul (maId absent), le conducteur recevait « <lui-même> kommt mit » dans sa propre cloche.

## AUS (défaut : absente, "", "aus", toute autre valeur, carte illisible)
Comme avant, octet pour octet.

## AN (la seule valeur "an")
- Sans maId, si le nom qui confirme est celui du conducteur (casse et blancs ignorés), aucune cloche ne part. La confirmation elle-même et sa trace au Verlauf restent écrites.
- Un passager (par maId ou par nom) sonne toujours chez le conducteur, même id `fg-empfang:<fahrt>:<wer>`.

## Ce que la clé retire
Rien d'utile : la cloche qu'un conducteur s'envoyait à lui-même.

## Écran à contrôler (clé AN)
Fahrgemeinschaft › « Ich komme » cliqué par le conducteur d'une pièce dont le conducteur n'est connu que par son nom côté geste : pas de nouvelle cloche chez lui.
