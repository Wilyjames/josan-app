# zwilling:ln_ruecklauf_karte_1224 — « Leistungsnachweise: wie schnell kommen sie zurück? » (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:ln_ruecklauf_karte_1224"] = "an"`. Client seulement ; aucune migration (la lecture `v2_ln_ruecklauf_lesen` est au serveur depuis le 19.12., migration 20261219693000) ; aucune écriture.
Modules : `src/modules/zwillingRegler/lnRuecklauf1224/modell.js`, `LnRuecklaufKarte.jsx` ; montée dans `reglerPremium/GliederPremium.jsx` (une ligne existante complétée, import sur la dernière ligne ; 181 lignes gardées).

**Retour / Rückweg** : « aus » ou absente → la carte ne rend rien et rien n'est lu au serveur ; l'onglet « Glieder » d'hier.

## Le défaut

Deux moteurs existaient et aucun écran ne les appelait : `v2/ln/ruecklauf.js` (délai médian entre la prestation et la première remise, parts à 7, 14 et 28 jours) et `v2/gedaechtnis/lernenLn1220.js` (les pièces par semaine de prestation). Leurs clés (`concept:v2_ln_ruecklauf_1219`, `concept:v2_lernen_ln_1220`) sont allumées en production, mais la lecture n'était jamais demandée : le Zwilling ne disait nulle part en combien de jours un Leistungsnachweis revient.

## Ce qui change, clé allumée

Onglet « Glieder » des réglages du Zwilling, sous la liste des maillons, une carte « Leistungsnachweise · Wie schnell kommen sie zurück? » :

- « Median » : le délai médian en jours (première remise seulement) ;
- « Innerhalb 7 Tagen » : combien des pièces assez anciennes sont revenues dans les 7 jours ;
- « Ohne Eingang » : combien n'ont pas de remise ;
- replié, « Je Leistungswoche » : les quatre dernières semaines de prestation, la plus récente d'abord.

Lecture refusée, absente ou illisible : « nicht gelesen » avec la raison du serveur, jamais un zéro. Tant que la réponse n'est pas revenue, la carte ne montre rien.

## Ce qui ne change pas

Rien n'est écrit. Aucun nom, aucun montant, aucun identifiant de pièce. Les justificatifs (Belege) restent « nicht gelesen » : aucun lecteur ne donne leur jour de prestation.

## Essais

`src/modules/zwillingRegler/lnRuecklauf1224/__tests__/ln-ruecklauf-karte-1224.test.jsx` : clé éteinte (aucun appel, rien rendu), nombres, refus du serveur, semaines repliées.
