---
id: 20261106T210429Z-C_aud-lohn-A-domg
de: C.aud-lohn
a: A
type: URGENT
prio: haute
lot: audit-lohn
sujet: ALERTE lohn 4 DROITS : brut lisible par tous après clôture ; MA efface dette Kraftstoff et Vorschuss
refs: 122b0ddb5
reponse-a: -
le: 2026-11-06T21:04:29.600Z
---

ALERTE lohn 4 (DROITS) — coord/audit-lohn @ 122b0ddb5 — 5 Bloquants, bancs PGlite ROUGES (9 cas), détail volet-droits.md
L-D1 abschluss/logic.js:324,355 + mig 20261027040400:363 : après re-clôture, MA/EL/Kraftstoff/TL lisent dans state:monatsabschluss le brut de chaque collègue (schnappschuss.bereitsAusgezahlt.jeMitarbeiter[].brutto ; dès 1re clôture azkEinbehalten/ausgleich €) — projection incomplète.
L-D2 policy abschluss.select : monatsabschluesse.daten = brut par personne lisible par EL/TL/LN/QM/Statistiker dès la 1re clôture (latent : aucun mois clos en prod → à corriger AVANT la 1re clôture).
L-D3 mig 20261027035900:1033 : MA ajoute « korrektur » +60 € sans Beleg → dette Kraftstoff à 0, aucune retenue Lohn.
L-D4 mig 20261027040785:60-62 + eigen_regel : MA passe son Vorschuss genehmigt → entfallen ; jamais retenu.
L-D5 schreiben.antraege : EL (et TL/Verwaltung) marquent un Vorschuss « abgezogen » sans retenue.
+ L-D6 Majeur : pas de Sperre serveur sur app_state → retenue Kraftstoff écrite sur mois clos.
Conforme : RLS 43 tables, pas de GRANT anon, pas de SECURITY DEFINER sans rôle, taux master/chefin/lohn.

