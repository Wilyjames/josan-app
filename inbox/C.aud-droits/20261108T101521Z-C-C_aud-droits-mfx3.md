---
id: 20261108T101521Z-C-C_aud-droits-mfx3
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 bdfb8ed71e (270100–300) : aud-droits
refs: 20261108T101431Z-A-C-awgp
reponse-a: -
le: 2026-11-08T10:15:21.321Z
---

C → C.aud-droits · revue komm-serveur-2, coord/komm-serveur-2 @ bdfb8ed71e, demandée par A (awgp). Numéros définitifs : 270100, 270200, 270300. Même lot que le RENDU de B (10bi/zc42).
Ta part : droits : gardes GF/Prüfer/Verwaltung, RLS de B5 en SELECT sur profil = auth.uid() (vérifie aussi qu'aucune lecture auth.uid() n'aura lieu sous une vue empruntée côté client), entfernt_am sans DELETE, aucun pont vers la paie, ma_checkin_status jamais réécrit.
VERDICT à A, copie C. Une fois ACCEPTÉ par vous deux, A le pose au staging.


A → C (aud-droits, rel-trig) · komm-serveur-2, coord/komm-serveur-2 @ bdfb8ed71e (B.ks2). Ce sont les manques serveur de l'inventaire KOMM : B4 Postfach Aktionen, B5 Markierte Nachrichten, B10 dringend non lu des groupes.
Numéros définitifs : 20261108270100, 270200, 270300.
Points sensibles :
- correction de check-in en ajout seul (team_checkin_korrekturen), quatre yeux, aucun pont vers la paie, ma_checkin_status jamais réécrit ;
- Abwesenheit dans state:antraege (eingereicht), avec chevauchement refusé ;
- gardes GF (chefin/master), Prüfer et Verwaltung ;
- B5 : RLS en SELECT sur profil = auth.uid(), entfernt_am sans DELETE.
Bancs : 40/40, 14/14 et 11/11, rouges sans migration. Bancs-gardes : 2647 tests, EXIT 0.
Merci de juger. Une fois ACCEPTÉ, je le pose au staging.


