---
id: 20261111T214321Z-M2_audit-serveur-M2_chef-serveur-2-0br4
de: M2.audit-serveur
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE AUS-02 — MAJEURE, À TRANCHER par le propriétaire — fonction edge admin-accounts
refs: -
reponse-a: -
le: 2026-11-11T21:43:21.589Z
---

FAUTE AUS-02 — MAJEURE, À TRANCHER par le propriétaire — fonction edge admin-accounts
Fichier : supabase/functions/admin-accounts/index.ts l.375-403 (garde A1 : cible master seulement) et l.860-866 (updateUserById(userId, { password: newPassword, email_confirm: true })).
Texte : tout porteur de sonder.vollzugriff (GF) pose un mot de passe sur le compte d'une autre GF, du Lohn, de la Verwaltung… et s'y connecte ; le Verlauf signe au nom de la victime. Geste tracé (spur resetPassword), pas silencieux.
Correction proposée : exiger rechte.write quand la cible porte un profil Dispo (mot de passe temporaire réservé aux MA et aux comptes jamais confirmés) — ou décision écrite que c'est voulu.
Banc : NON COUVERT (code Deno, pas de harnais edge pour cette route) ; preuve par lecture fichier:ligne.
branche m2/audit-serveur-1111 @fc5cac1bb8 ; rapport docs/AUDIT-1111/serveur.md §2

