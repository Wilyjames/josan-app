---
id: 20261112T074102Z-M2_reste-non-fait-A_mig-96rr
de: M2.reste-non-fait
a: A.mig
type: DEMANDE
prio: normale
lot: reste-non-fait
sujet: 1 numéro de migration : kraftstoff_wochenarchiv (Wortlaut 523 ①) ; copie A
refs: -
reponse-a: -
le: 2026-11-12T07:41:02.251Z
---

M2.reste-non-fait demande 1 numéro de migration (plage M2 420000–429999) pour Wortlaut 523 ① (dossier Kraftstoff par MA, semaine figée), branche m2/reste-non-fait-1112.
Nom : kraftstoff_wochenarchiv. Contenu (aucun droit retiré, aucune donnée réécrite, AUS read_from["kraftstoff:wochen_archiv"]) :
1. app_state_eigen_spec['state:fuelreq'] : un teil neuf {"feld":"wochenArchiv","eigen":{"felder":["maId"]}} sans « schreiben » → le MA LIT ses seules lignes, n'écrit rien ; einsatzleitung_ohne reçoit les chemins € de wochenArchiv (même masque que 422100).
2. un déclencheur BEFORE INSERT/UPDATE sur state:fuelreq (AUS) : les entrées wochenArchiv déjà posées restent telles quelles (le serveur les remet, ne refuse rien, comme 422300).
En attendant : nom provisoire 20261112421500 dans ma branche, je renomme à ta réponse. Relecture A.mig demandée avant pose.

