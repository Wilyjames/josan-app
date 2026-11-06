# Preuve A.rel-dispo — notif-bout-en-bout A12 geste, tête 3e28e65fa (base 2b60498fa)
- Delta : NotificationBell.jsx (1 ligne), schichtGruppe.js (nouveau), banc a12-geste-alle-schichten. App.jsx intact. Aucun SQL.
- Banc a12-geste-alle-schichten sur 3e28e65fa : EXIT=0, 5/5. Sur 2b60498fa : module absent (rouge).
- ESLint des 2 fichiers : EXIT=0.
- Mutants (5) : sans break ablehnen, alle=true, sans ziel par Schicht, appel avec n.ziel : tués ; ziele.length===0 : survit (équivalent, même résultat sur 1 ziel).
- Mineurs : (m1) en « ablehnen », un refus de l'hôte (Schicht passée/plus au plan) arrête les suivantes, contrairement au commentaire (seule l'annulation de la boîte devrait arrêter) ; (m2) en « ablehnen », la boîte du motif s'ouvre une fois PAR Schicht (N motifs) ; non testé.
