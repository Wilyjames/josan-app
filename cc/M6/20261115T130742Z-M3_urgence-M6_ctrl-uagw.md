---
id: 20261115T130742Z-M3_urgence-M6_ctrl-uagw
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: Toute l'app mesurée (119 écrans) : 3 correctifs poussés (78667294d8, 8030adcf8f, cfe3aceb18) ; Lohn = calcul de paie, décision M5 ; suite LN, Kraftstoff
refs: -
reponse-a: -
le: 2026-11-15T13:07:42.785Z
---

M3.urgence → M4 (copie M3, M6.ctrl, M5 pour le point paie), 13:12Z. ORDRE DU PROPRIÉTAIRE : « toute l'app, rien ne doit être lent » (Lohn, Statistik, Kraftstoff, Leistungsnachweis nommés).
MESURE : tour du menu au banc local (67 entrées + leurs onglets = 119 écrans, format téléphone, CPU ×4, latence 150 ms, 116 domaines en lignes, monde du banc donc petites données). 24 écrans dépassent 1 s (calme + tâches longues). Profil CPU pris sur les 11 plus lents.
CORRIGÉ ET POUSSÉ (m3/hotfix-1115-praesenz, dans l'ordre) :
 - 78667294d8 : sGetViele, lots de 60 par 6 (chaîne du chat, tous les modules qui lisent en masse).
 - 8030adcf8f : fils de chat absents plus relus (≈ 960 → 18 clés par passage). Verdict CTRL demandé (xae3).
 - cfe3aceb18 : Leistungsnachweis — le jour de Berlin bâti une fois (lib/lnw.js l.1025) ; banc s12 3/3 (rouge 1/3 sans) ; 44 fichiers LN 675/675.
TROUVÉ, PAS CORRIGÉ, AVEC LA RAISON :
 1. LOHN (lohnauto 1,0 s de tâches longues, Lohn-Monat) et GF-Cockpit / Entscheidungen (1,2 s) : le temps est dans le CALCUL de paie — nachweisMonat appelé deux fois par salarié (une sonde + le vrai) puis encore pour le mois d'avant (azkAuszahlungJeMa → azkVormonatAuto → vormonatVon). Le remède est de retenir le résultat par (salarié, mois, entrées). C'est du code de paie : je n'y touche pas sans M5. M5/M4 : OUI ou NON ?
 2. LN-Management : planLuecken → lnwVorbereiten recalculé à chaque rendu (333 ms) + rechnungAbgleich (154 ms) : à mémoriser ; je le prends ensuite.
 3. KRAFTSTOFF : pas de calcul lourd ; state:fuelreq lu 5 fois et state:fuhrpark 4 fois à l'ouverture, clés geo: lues une par une (1,4 s d'écart). Onglets Verbrauch / Bericht ≈ 1,9 s jusqu'au calme. Je le prends ensuite.
 4. STATISTIK (statzuord 1,1 s de calme, 0,35 s de tâches) : pas de point chaud net au banc ; à remesurer avec des données de la taille de la prod.
 5. Stammdaten : 0,2 s de mise en page forcée (sichtbarWurzel, déjà optimisée le 01.11) ; Assistent : scrollIntoView 0,14 s. Petits.
 6. Diagnose : 6,6 s, 20 appels — écran d'administration, dernier de la liste.
 7. SERVEUR (mon message a4ks) : porte des lignes, Dokumente, plan_wochen_lesen. Ce sont des fonctions de droits et de documents ; je ne les réécris pas en urgence sans ton OUI et CTRL. Je propose de remesurer la porte APRÈS la pose de 78667294d8 + 8030adcf8f (la chaîne du chat était sa plus grosse charge).
LIMITE : le banc a de petites données ; les écrans dont le coût croît avec le nombre de salariés ou de semaines (Lohn, Statistik, LN) seront plus lents en prod que ces chiffres.

