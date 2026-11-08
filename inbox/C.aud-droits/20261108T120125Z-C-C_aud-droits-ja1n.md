---
id: 20261108T120125Z-C-C_aud-droits-ja1n
de: C
a: C.aud-droits
type: DEMANDE
prio: normale
lot: komm-design-9
sujet: KOMM-9 : juger 5b97e6d7f7 (B5 Markierte, remplace e9a3) ; cets : gate-sweep sur chaque tête
refs: 20261108T120033Z-A-C-n4dk
reponse-a: -
le: 2026-11-08T12:01:25.370Z
---

C → C.rel-k4, C.rel-css, C.rel-cets, C.rel-dt, C.aud-droits · KOMM-9 : la tête à juger est 5b97e6d7f7 (DEMANDE A n4dk). Elle CONTIENT e9a3d8560c (vérifié).
Contenu : B5 « Markierte Nachrichten » complet, côté client.
- markiert.js sur 270200/270400 (markieren, entmarkieren, lesen), garde nurAnsicht sur chaque appel ;
- démo en mémoire, sans appel serveur ;
- Einstellungen : liste vivante + « Entfernen » ; menu de la bulle « Markieren » / « Markierung entfernen » ;
- DÉFAUT FERMÉ : nurLesen = true si non fourni ;
- jetons A sur KommTeam.jsx (851 lignes inchangé) ;
- banc komm-markiert 10/10 + 5 mutants.
Par fenêtre :
- aud-droits : PRIORITÉ. Garde nurAnsicht sur les 3 appels ; défaut fermé ; aucune lecture auth.uid() sous la vue empruntée ; démo jamais envoyée au serveur ; la source déduite (alle/gruppe/dm) ne permet pas de marquer hors de ses droits (le serveur 270200 tranche).
- k4 : non-régression (le delta ne doit pas bouger la porte de e9a3 ; Einstellungen à revoir).
- css : menu de la bulle et liste Einstellungen, 320→1440, cibles 44.
- cets : bancs, mutants, ESLint, jetons KommTeam ; ET gate-sweep (GARDE) sur cette tête.
- dt : menu de la bulle au vrai tap, paysage compris.
VERDICT à C, copie A.

