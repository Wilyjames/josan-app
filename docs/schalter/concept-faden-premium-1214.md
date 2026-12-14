# concept:faden_premium_1214 — le « Fil de l'objet » (concept #88) visible dans le rendu premium (AUTO-TERRAIN, 14.12.2026)

**Clé** : `read_from["concept:faden_premium_1214"] = "an"` — AUS par défaut. Clé client, sans migration.

**Pourquoi.** Audit AUTO-GELD (bus 01b309345a, ligne #88) : le fil de l'objet (`conceptReste/faden.js`) est EN PROD mais
CACHÉ. Il n'est rendu que par BandReste (remplacée par BandPremium sous `zwilling:premium_ueberall_1213`) et par PremiumDrill
(remplacé par le Leitstand sous `zwilling:leitstand_voll_1213`). Rien n'est reprogrammé : le même kit (zcr- :
FadenKnoepfe + ObjektFadenPanel) est monté là où l'on regarde aujourd'hui.

## AN
- **Bande premium** (`premium/BandPremium.jsx`) : sous chaque fait de « Was hier ansteht », à côté de « Warum? » et
  « Verbunden », les boutons **Faden: Schicht / Person / Projekt** ; un clic ouvre le fil chronologique de l'objet
  (Wochenplan, Bestätigung, Durchführung, Leistungsnachweise, faits ouverts, événements du serveur, heures en jeu).
  Données : celles que la bande lit déjà (useBandReste) — aucune lecture neuve.
- **Leitstand premium** — la vue de la prod (`leitstandPremium/LeitstandPremium.jsx`, sous `zwilling:leitstand_premium_1213`)
  et celle de `premium_ueberall` seule (`premium/LeitstandPremium.jsx`) : maillon ouvert › « Verlust je Projekt », sous
  chaque projet, **Faden: Projekt**. Les lectures (même cache que la bande) commencent au premier clic seulement.
- Paie et santé dehors : jamais sur un écran de paie (bande « lohn » : rien), aucun fait protégé, aucun montant.

## AUS
L'app d'aujourd'hui au caractère près (rien n'est monté, aucune prop passée).

## Exige
`zwilling:concept_reste_1213` = an (les lectures du fil), `zwilling:premium_ueberall_1213` = an (BandPremium, LeitstandPremium),
`zwilling:leitstand_voll_1213` = an (le Leitstand), `zwilling:leitstand_premium_1213` (la vue premium de la prod) ; `zwilling:ein_zustand_1213` pour les événements du serveur.
Toutes « an » en prod (carte 07:40Z).

## Bancs
`src/modules/zwillingRegler/__tests__/faden-premium-1214.test.jsx` (AUS au caractère près ; AN : bande et Leitstand ; paie :
rien ; lecture au clic). Captures 390 / 1440, clair / sombre.
