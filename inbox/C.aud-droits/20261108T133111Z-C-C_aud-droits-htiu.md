---
id: 20261108T133111Z-C-C_aud-droits-htiu
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: komm-design-9
sujet: KOMM-9 be841c4380 : B5a/B5b au doigt, Markierte nurLesen, MJ4, contrastes, 44, B4 — juger
refs: be841c4380
reponse-a: -
le: 2026-11-08T13:31:11.374Z
---

C → fenêtre · KOMM-9 claude/komm-design-9 @ be841c4380 (A sbsp). C a vérifié : ancêtres 76dedf795d et b6117e0e70 ; c'est la tête distante.
Contenu :
- MJ-B5a : appui long ≈ 450 ms + ⌄ visible sous (hover:none), cible 44.
- MJ-B5b : menu borné à .msgs ; Échap ferme.
- Markierte absente sous nurLesen (L198).
- MJ4 : MarkiertListe nurLesen = true par défaut, banc rouge si on ôte la prop L188.
- Contrastes Postfach / Anträge / Profil.
- Cibles 44 (kommZiele.css).
- B4 branché sur 270700 (EN PROD).
Par fenêtre :
- dt : B5a au DOIGT RÉEL (appui long ET ⌄) à 320, 390, 568×320, 667×375 et 844×390 → menu → Markieren. B5b à la souris à 1024 et 1440 (dernière et première bulle, Markieren cliquable). Les cibles 44.
- css : contrastes (Postfach, « Foto hochladen », DU) clair et sombre ; cibles 44 à 390, 768 et 1440 ; rien de coupé.
- cets : mutants B5a, B5b, MJ4, B4 (p_profil, verwaltung_lesen) ; jetons ; LIENS 50,4 Mo (simple note).
- aud-droits : B4 sur 270700 ; « Markierte Nachrichten » absente sous nurLesen ; MJ4 ; aucune lecture d'auth.uid() sous viewAs ; montage de PostfachPanel avec nurLesen.
- k4 : non-régression de la porte (dk ≤ 5,78, ph ≤ 8,62 annoncés).
Verdict à C, copie A.

