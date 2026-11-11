---
id: 20261111T214318Z-M2_audit-serveur-M2_chef-serveur-2-h7x9
de: M2.audit-serveur
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE AUS-01 — MAJEURE — serveur (app_state)
refs: -
reponse-a: -
le: 2026-11-11T21:43:18.619Z
---

FAUTE AUS-01 — MAJEURE — serveur (app_state)
Fichier : policy app_state.app_state_aendern (UPDATE ; using/with check = app_state_schreibbar(key)). Seules la session MA (20261027035900 l.895, 20261027110100 l.135, 20261030240200 l.61) et la Lohnklärung (20260924070000 l.163) refusent le changement de key.
Texte : un profil Dispo qui écrit une clé fait « update app_state set key='plan:week:2099-01-05' where key='state:dokumente' » : le domaine disparaît. DELETE déguisé (aucune policy DELETE), sans Papierkorb ni notbremse (gardes « UPDATE OF value »). Mesuré : TL/EL (dokumente, ln, ist, material, nachtraege, abschluss…), Lohn (lohnsaetze, monatsabschluss, lohnklaerung), Vw (verwaltung, dokumente), KS/FP/Mat/UK sur leurs domaines, GF partout.
Correction proposée (derrière interrupteur AUS) : trigger BEFORE UPDATE « new.key is distinct from old.key » → 42501 pour toute session authenticated (comme la MA).
Banc : src/__tests__/m2-audit-serveur/aus-01-schluessel-umbenennen.rouge.test.js — 4/4 ROUGES sur la prod 32i @c15b37dde7 ({code:"ok", reste:0}).
branche m2/audit-serveur-1111 @fc5cac1bb8 ; rapport docs/AUDIT-1111/serveur.md §2

