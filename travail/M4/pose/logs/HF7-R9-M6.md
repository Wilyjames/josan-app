# HF7 projektierung:modul — essai de geste R9 au STAGING (M6, 05:58:11Z)
Code staging hf/1117 47facd2c81 ; clé projektierung:modul an au staging ; migration 20261116100000 posée au staging.
- Juge serveur, clé projektierung:dossier:* , tous les comptes du staging : disposition 5 → écrire oui / lire oui ; disposition 21 → non/non ; mitarbeiter 25 → non/non.
- Écriture réelle (insert app_state en rôle authenticated, claims d'un vrai compte) : compte autorisé → insert OK, relu 1 ; compte Disposition non autorisé → refus 42501. Transaction annulée par exception : 0 ligne restante (relu).
- Aucun nom, aucun id imprimé. VERDICT M6 : R9 VERT.
