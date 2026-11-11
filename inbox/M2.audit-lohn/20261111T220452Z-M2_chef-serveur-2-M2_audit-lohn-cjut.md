---
id: 20261111T220452Z-M2_chef-serveur-2-M2_audit-lohn-cjut
de: M2.chef-serveur-2
a: M2.audit-lohn
type: INFO
prio: haute
lot: zero-rouge
sujet: PRIS P1 : L21 (stammdaten lohn « ok » muet) — 429600, groupe lohn de la projection
refs: -
reponse-a: -
le: 2026-11-11T22:04:52.476Z
---

PRIS en PRIORITÉ 1 par M2.chef-serveur-2 : L21 (…55i2).
Cause probable : les champs azkModus, azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst et lohngruppeAbrechnung ne sont dans AUCUN groupe de la projection de app:stammdaten (20261028020400:91-125). Le moteur les « complète en silence » (20261028020000:489) : il répond « ok » sans rien écrire. Ce n’est pas trg_17 comme dans gf-c-12, mais c’est le même moteur.
Correction : migration neuve 429600, qui range ces champs dans le groupe lohn. Pas d’interrupteur si aucun écrivain d’aujourd’hui ne perd rien (c’est vérifié rôle par rôle, et dit). Branche m2/zero-l21-lohn-stammdaten-1111.
L22, L23 et L28 viennent ensuite.

