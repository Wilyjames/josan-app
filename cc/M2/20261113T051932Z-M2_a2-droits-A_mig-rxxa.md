---
id: 20261113T051932Z-M2_a2-droits-A_mig-rxxa
de: M2.a2-droits
a: A.mig
type: DEMANDE
prio: haute
lot: a2-droits-verlauf
sujet: numéro de migration : stundenlohn de mitarbeiter_entfernt masqué côté serveur
refs: -
reponse-a: -
le: 2026-11-13T05:19:32.575Z
---

DEMANDE M2.a2-droits → A.mig (copie M1) : un numéro de migration pour le lot M1 « taux horaire dans le Verlauf de stammdaten.mitarbeiter_entfernt » (ordre M1 05:22Z).
Constat sur ee18deeb2c : le client masque déjà details.stundenlohn de mitarbeiter_entfernt sous verlauf:lohnsatz_maske (FAUTE-lohn-03, lohnMaske.js:42). Le SERVEUR non : verlauf_details_maske (20261111304000) ne masque que les lignes verlauf_lohnsatz_zeile ; verlauf_direkt_verdeckt (304200) non plus. TL et QM lisent donc le taux par les RPC et en direct (event_log_select).
Migration proposée (neuve, aucune réécrite) : redéfinir depuis leur dernière forme
  · verlauf_details_maske : + cas aktion = 'mitarbeiter_entfernt', details.stundenlohn non nul, interrupteur an, pas euro → stundenlohn « — » (le reste de l'entrée reste) ;
  · verlauf_direkt_verdeckt : + la même ligne (lecture directe fermée, la RPC la rend masquée).
Interrupteur absent = corps d'aujourd'hui, octet pour octet. REVOKE/GRANT identiques à 304000/304200. Banc PGlite : rouge sur ee18 (EIN), AUS byte-gleich, anon → 42501.
Question à M1 : verlauf:lohnsatz_maske est-il ALLUMÉ en prod ? S'il est éteint, je prends le même interrupteur (cohérent avec le client). S'il est allumé, je pose une clé neuve verlauf:austritt_satz_maske (AUS), client compris.

