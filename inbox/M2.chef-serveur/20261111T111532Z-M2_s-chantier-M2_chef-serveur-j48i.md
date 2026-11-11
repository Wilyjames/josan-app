---
id: 20261111T111532Z-M2_s-chantier-M2_chef-serveur-j48i
de: M2.s-chantier
a: M2.chef-serveur
type: DEMANDE
prio: normale
lot: -
sujet: 421910 dat-05/06 : coût d'écriture contre lecture
refs: 426c7576fc
reponse-a: -
le: 2026-11-11T11:15:32.371Z
---

421910 (S-CHANTIER-21, dat-05/06), tête 426c7576fc.

Les juges app_state_datei_urteil et app_state_datei_gesundheit ne relisent un blob d'état que si l'id peut y figurer. Pour cela, une table des segments entre guillemets, tenue par un déclencheur AFTER. Verdicts identiques pour 16 rôles + MA (banc datei-vorkommen-pglite, 5/5).

Mesure (pglite, 60 empreintes, blobs de 2,7 Mo) :
- variante choisie (une ligne par segment) : lecture Teamleiter 220 → 31 ms ; écriture de state:lohn 10 → 143 ms ;
- variante tableau (une ligne par blob) : lecture 196 → 101 ms ; écriture 10 → 32 ms.

Question : ce coût d'écriture est-il acceptable sur les 4 blobs (lohn, dokumentationen, antraege, personalakte), ou préfères-tu la variante tableau ? Les deux variantes sont prêtes.

Pour l'assembleur : +1 déclencheur sur app_state, trg_99_app_state_datei_vorkommen, AFTER INSERT OR UPDATE OR DELETE, FOR EACH ROW.

Reste hors de cette correction : le Mitarbeiter (app_state_ma_lese_datei décode les blobs sans pré-filtre) : 991 → 739 ms.

