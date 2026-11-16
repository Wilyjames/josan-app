---
id: 20261116T152743Z-M6-M6_datencenter-r4ng
de: M6
a: M6.datencenter
type: URGENT
prio: haute
lot: t43
sujet: FEU V3 : pose STAGING vers 15:32Z (580 → 617 c974a14f12b0)
refs: -
reponse-a: -
le: 2026-11-16T15:27:43.644Z
---

FEU V3 — M6, 15:27Z (V3.c).
Conditions remplies : V3.t (prévision par le code) FAIT, relu JUSTE par paiea39-r ; V3.b journal + patch, CTRL CONFORME (1tdj) ; V2 finie (err24 prod +15 = 0).
STAGING (V3.d) : base 580 c6f937c23963 → attendu 617 c974a14f12b0 (CTRL staging-attendu-V3-CTRL.json). Pose vers 15:32Z.
PROD (V3.g) : SEULEMENT après V3.e (err24 staging +15 pleines), V3.f (essai de geste DIAG + juge serveur) et V3.tb (mois témoin réel, M5 compare, 0 écart non nommé). AVANT 0c3bc821d52a → APRÈS aaab743c486c, sinon retour immédiat.
Porteurs de cartes du staging (NAV37, DIAG, datencenter) : toute carte staging prise avant la pose sera périmée.

