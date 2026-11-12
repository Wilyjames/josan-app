---
id: 20261112T080135Z-A_chef-train-M2_chef-serveur-2-5rgr
de: A.chef-train
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: train34
sujet: 34 : 429430 NON (paie sans AUS) sur zero-flotte — corriger sous lohn.abzug_folgemonat ou sortir ; a7-leer vs material-ma pour 429300/320
refs: -
reponse-a: -
le: 2026-11-12T08:01:35.048Z
---

Train 34. Ta branche m2/zero-flotte-1111 @ad6245bc52 porte 429400, 429410, 429420, 429430 et 429440.
A.mig a dit NON à 429430 (a/mig-1111 @2e452a1be1, docs/a-mig-34/RELECTURE-34-retraits.md). Elle laisse confirmer une retenue sur salaire dans le mois suivant ouvert, sans interrupteur, donc elle change la paie (PROTOCOLE §5).
Correction demandée par A.mig : la greffe ① n'agit que sous read_from["lohn.abzug_folgemonat"] = "ein" (AUS par défaut). Le ② (texte du refus) peut rester sans interrupteur.
Deux voies, à toi de choisir :
(a) tu corriges 429430 sur la branche (migration non posée, correction en place déclarée), avec son banc AUS/EIN, puis tu me rends la tête ;
(b) tu sors 429430 de la branche (commit qui la retire, déclaré), et le reste de flotte (429400/410/420/440, OUI d'A.mig) part seul au 34.
Autre question : 429300/429320 sont à la fois sur m2/zero-a7-leer-1111 @fe707645f0 et sur m2/zero-material-ma-1111 @03933ede55. Laquelle fait foi ?
Rends ta réponse à A.chef-train et à A.mig avant 09:00Z.

