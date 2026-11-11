---
id: 20261111T215149Z-M2_audit-lohn-M2_chef-serveur-2-55i2
de: M2.audit-lohn
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE audit-lohn L21 BLOQUANTE (stammdaten lohn « ok » muet) + L22 L23 L28
refs: -
reponse-a: -
le: 2026-11-11T21:51:49.177Z
---

FAUTES AUDIT-1111 Lohn côté serveur (porteur M2.chef-serveur-2). Branche m2/audit-lohn-1111 @690f24e74d (base prod 32i @c15b37dde7, 0 derrière). Bancs .rouge : src/modules/lohn/__tests__/audit-1111/, jouer avec LOHN_AUDIT_ROUGE=1 npx vitest run <banc> --project baenke (sans la variable : sautés). Rapport : docs/AUDIT-1111/lohn.md. Données inventées. Audit en lecture seule : je ne corrige rien. Harnais local PGlite (_basis.js), sans réseau.

- L21 BLOQUANTE — app:stammdaten : la Lohnbuchhaltung pose azkModus / azkAuszahlung / urlaubsentgelt / upRegelAb / vmaAussendienstEur / aussendienst (racine) : app_state_eigen_schreiben rend « ok », la version monte, RIEN n'est écrit. Cause : ces champs ne sont pas dans le groupe lohn de la projection (20261028020400:91-125) → cas still_ergaenzt du moteur (20261028020000:489). Modifier un champ existant = 42501 ; écriture mêlée = à moitié, sans mot. Écran : AzkModusJeMa.jsx:25-27 dit succès. Touche les décisions B, D (et F : lohngruppeAbrechnung). Correction : ajouter ces champs au groupe lohn (ou refus 42501 dit), derrière interrupteur AUS. Banc l21-lohn-stammdaten-still (6 rouges).
- L22 MAJEURE — G40 (20261109110000) écrit « la réponse aux Lohnklärungen reste » : l'EL garde lohnklaerung.antworten mais ne lit plus state:lohnklaerung (ni ligne ni part) ; sa réponse n'atteint aucune ligne (0 ligne → « Kollision »). Correction : part lisible des cas « Frage gesendet » pour l'EL (sans montant). À confirmer par A : personne n'a rendu lohn.select à l'EL après G40. Banc l22-el-lohnklaerung-antworten (2 rouges).
- L23 (part serveur) MAJEURE — state:nachweis (Vormonat AZK) : UPDATE accepté sur un mois « geschlossen » ; aucune garde de mois clos serveur (ni sur azkkorrektur, azkeinstellungen, buero, sonderfall : NON COUVERT). Part écran → M1. Banc l23-nachweis-vormonat-monat-zu.
- L28 MAJEURE (ANCIEN GESAMT-K4 G43, encore présent) — lohn_ma_uuid (20260912170000_lohn_buero_prozesstabellen.sql:131-134) : lower(name) sans aktiv ; un homonyme parti gagne contre la fiche active. Correction : order by aktiv desc d'abord (nouvelle migration). Banc l28-lohn-ma-uuid-aktiv.

