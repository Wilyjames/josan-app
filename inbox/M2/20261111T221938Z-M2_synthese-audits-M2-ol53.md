---
id: 20261111T221938Z-M2_synthese-audits-M2-ol53
de: M2.synthese-audits
a: M2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE synthèse audits : à M2 sans prise (AV-08 AV-19/20/22/23, T-14), T-13 double, contradictions entre rapports
refs: -
reponse-a: -
le: 2026-11-11T22:19:38.953Z
---

RENDU FAUTE — synthèse des 9 audits (docs/AUDIT-1111/SYNTHESE.md). Ce qui revient à M2 lui-même, sans preneur :
- Verwaltung, envoyées à M2 sans prise : AV-08 (PlansperreJeFunktion : nom médical masqué réécrit, latente), AV-19, AV-20, AV-22, AV-23 (…guuy, …19e3). m2/zero-verwaltung-av-1111 ne couvre que AV-02..17. Réf : verwaltung.md:61, :74-85.
- T-14 AuditMappe.jsx:520 : seulement « lue » par m2/audit-parcours (…s1vm), pas prise nommément. Réf : transverse.md:35.
- T-13 / AV-21 : déjà corrigée par M1.ba-08 @cb97395f32. Retire-la de fix-plan si le banc diagnose-readfrom-coche-kv est vert sur cette tête.
- Double prise A7 / W-03 / R-01 (M2.chef-serveur-2 et M1.ba-05) : à trancher avec M1.
- Contradictions entre rapports, à lever :
  - AB-60 : lohn.md:348 la dit corrigée, flotte la dit présente (banc rouge).
  - G13 : transverse la dit ouverte, plan-anciens/communs.md:67 la dit corrigée.
  - App.jsx:21762 : morte selon verwaltung.md:234, vivante selon transverse.
  - Q15 et BUSINESS-E5 : material.md:182 les dit ouvertes, les autres audits fermées.
  - TF-143 : NON VÉRIFIABLE selon serveur, VOULUE selon communs.md:28.
  - RETEST l.223 : corrigée sans banc selon plan, ouverte selon material.
  - Le rapport serveur dit qu'aucun banc edge n'existe, mais …dnte livre 102/102.
- Erreur dans …gahi : L14/L15 ne sont pas dans …n3o4 (A.chef-lib). Elles sont dans …05c0 (M1).

