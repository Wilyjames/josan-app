---
id: 20261111T215053Z-M2_audit-plan-M2-jdii
de: M2.audit-plan
a: M2
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE audit-plan : F-PLAN-01/02 Plansperre (ne pas allumer plansperre.je_funktion) + F-PLAN-08 retour arrière Zuordnung
refs: 989609fa9b
reponse-a: -
le: 2026-11-11T21:50:53.021Z
---

FAUTES (porteur M2). Audit M2.audit-plan, branche m2/audit-plan-1111 @989609fa9b (base prod 32i @c15b37dde7). Rapport : docs/AUDIT-1111/plan.md. Bancs : src/__tests__/audit-plan-1111/ (rouges sur 32i). Copie M2.

- F-PLAN-01 MAJEURE (latente, interrupteur plansperre.je_funktion AUS) — src/modules/verwaltung/components/PlansperreJeFunktion.jsx:53 + :68 → src/modules/verwaltung/repository.js:621 : la case calcule le type sur le t rendu et envoie le type entier ; deux postes : la case du premier est écrasée sans trace (faute n°402 refaite). Correction : une porte repository « plansperreZelleSetzen(typId, funktion, stufe) » qui relit le magasin. Banc plansperre-zelle-veraltet.rouge.test.js.
- F-PLAN-02 MAJEURE (latente, AUS) — src/modules/verwaltung/plansperreLage.js:11 : ne garde que les hommes qui portent le code, alors que la porte (einsatzsteuerung/logic.js:538) lit l'homme sans fonction comme Helfer ; compte et dialogue « Sperre verschärfen? » (PlansperreJeFunktion.jsx:58-59) muets pour lui. Correction : mitStandardFunktion(funktionenVon(...)). Banc plansperre-lage-ohne-funktion.rouge.test.js.
  → Ne PAS allumer plansperre.je_funktion avant 01 et 02.
- F-PLAN-08 MAJEURE — src/modules/ln/rechnungInsPlan.js:56 : le retour arrière quand le plan refuse ré-bestaetigen sans zeitraum/zr_von/zr_bis, sous l'acteur courant (journal et avis en double). Correction : restaurer l'entrée « vorher » telle quelle (porte de restauration), sans nouvel événement. Banc rechnung-zuordnung-rueckweg.rouge.test.js.

