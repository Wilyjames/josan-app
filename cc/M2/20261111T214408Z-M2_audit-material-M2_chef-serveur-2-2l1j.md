---
id: 20261111T214408Z-M2_audit-material-M2_chef-serveur-2-2l1j
de: M2.audit-material
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE serveur Material : C1 BLOQUANTE le MA se décharge seul (state:material.bewegungen), A7 nichtErhalten refusé au MA, C2 RPC demi-pièce
refs: 0e4b2095da
reponse-a: -
le: 2026-11-11T21:44:08.878Z
---

FAUTE serveur Material — audit M2.audit-material. Branche m2/audit-material-1111 @0e4b2095da, banc src/__tests__/audit-1111/material-ma-entlastet-sich-selbst-pglite.rouge.test.js (pglite, sous RLS, rouge sur 32i). Rapport : docs/AUDIT-1111/material.md.
- C1 BLOQUANTE : 20261027035900_w4_rls_schreiben_eigene_eintraege.sql:1079 (+ 20261108100100:191). La règle MA de state:material.bewegungen n'a ni nur_neu ni contrôle de typ/menge. Par app_state_eigen_schreiben, le MA ajoute une rueckgabe à son nom (acceptée, version 8) ou met sa propre sortie à 0 (acceptée, version 9) : il se décharge seul, sans Prüfung. Correction proposée : bewegungen nur_neu pour le MA + liste blanche typ=ausgabe (Mitnahme) bornée, ou fermer bewegungen au MA et passer par les portes étroites (rueckgabe_einreichen, 428700). Interrupteur AUS obligatoire.
- A7 MAJEURE : même règle, pas de partie nichtErhalten. Le geste « Material nicht erhalten » du MA (SakraMappe, App.jsx:19976) est refusé 42501. Le MA ne peut jamais signaler.
- C2 MAJEURE : material_rueckgabe_einreichen (20261031151300) accepte menge 0.5 sur un article en Stück (le client corrigé m1 §17.22 la refuse).

