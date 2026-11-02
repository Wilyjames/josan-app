# L16 — ancienne branche main : verifier avant de corriger (LECTURE SEULE)

**Perimetre : AUCUNE modification de code.** Ce lot produit un rapport, rien de plus.

La partie A du rapport porte sur la branche `main`, gelee au 15.07.2026 (commit 0b556f1).
Une partie de ces defauts a deja ete corrigee dans `v2-socle` ; une autre partie y vit encore,
et personne ne sait laquelle. Ton travail : trancher, defaut par defaut, en lisant `v2-socle`.

Les fichiers concernes sont tenus par dautres lots qui travaillent en meme temps :
tu ne les modifies pas, tu les lis.

---

# A. Version `main` (ancienne)

Rapport détaillé (passes 1 à 3 + audit transversal : 59 bugs + ~25 constats transversaux, avec tests et corrections) : voir `bug-report.md`, reproduit intégralement ci-dessous.

# Rapport de bugs — josan-app (commit 0b556f1)

27 candidats vérifiés par un agent indépendant : **27 confirmés** (21 démontrés par un test qui échoue, 6 confirmés par lecture du code — composants React non testables hors ligne). Aucun rejeté.
Tests : `hunt-tests/prove-N/` (N = numéro du candidat ci-dessous entre crochets). Lignes = `src/App.jsx` sauf mention.

## HIGH

1. **Réimport Excel perd des données** [12] — `loadFile` L1097-1105. Réimporter le fichier reconstruit chaque employé en `{...fichier, pin}` : email, setupOk, certificats perdus ; `pausenregel`, `istToleranz`, `urlaubTage`, `social` des Stammdaten retombent aux valeurs par défaut (toutes les heures nettes changent). Le commentaire promet « aucun perdu entre les imports ».
   Fix : `byId.set(m.id, o ? {...o, ...m, pin:o.pin||m.pin} : m)` et recopier ces 4 clés depuis `oldSd`.
2. **Admin désactivé reste admin** [9] — `supabase/functions/admin-accounts/index.ts` L43-44. `isAdmin` ignore `profiles.aktiv` : une chefin désactivée peut se réactiver elle-même (200 OK), inviter, supprimer.
   Fix : sélectionner `aktiv` et exiger `prof?.aktiv !== false`.
3. **Mode démo change le vrai mot de passe** [2] — `Dispo` L1441 : `PasswordModal` est rendu sans `demo`, donc `supabase.auth.updateUser` est réellement appelé. Fix : `demo={props.demoOn}`.
4. **« → offen » envoie « abgelehnt » à l'employé** [0] — `Antraege.setStatus` ~L2173 : tout statut ≠ genehmigt est traité comme un refus. Fix : `if(status==="eingereicht") return toast("Antrag wieder offen");`.
5. **Notes (Hinweise) qui passent sur un autre chantier** [1] — `PlanEdit` delB/dupB/delSchicht/closeDetail : les notes sont indexées `${wi}_${bi}` et pas réindexées après un `splice` ; la note de B part dans le WhatsApp de C. Fix : clé stable par bloc (ou réindexer après chaque splice).
6. **Numéro de facture propagé partout / jamais** [18] — `FinanzenView addR` L3388 : la Baustelle n'est pas transmise à `propagateNr` ; avec une A-Nr, R1 est écrit sur toutes les cases A5 de toutes les semaines ; avec seulement une Baustelle, rien. Fix : `(nr.anr||nr.von||nr.baustelle)` et passer `nr.baustelle`.
7. **Bornes de période décalées en heure allemande** [4] — `propagateNr/propagateNrBst` L3287-3302 : `new Date('YYYY-MM-DD')` = minuit UTC (= 01/02h à Berlin) ⇒ le jour `von` est exclu et le lendemain de `bis` inclus. Fix : parser en local (`x+"T00:00"`).
8. **Congés comptés en jours calendaires** [20] — `MaGeld cntYear` L4385-4387 : vendredi→lundi = 4 jours au lieu de 2 ; le reste de congés est sous-estimé. Fix : ignorer week-ends (et jours fériés).
9. **Formation/congé sans solde déduits des congés payés** [21] — même filtre, `art` non vérifié. Fix : `&&(a.art||"Urlaub")==="Urlaub"`.
10. **Compte employé bloqué sur « Lädt … » sans plan** [13] — effet de chargement L1007 + garde L1155 : `data` n'est jamais null, l'écran « pas de données » est inatteignable et l'employé attend indéfiniment. Fix : `if(account&&(!data||(!session&&!data.weeks.length)))`.
11. **« Wochen-Abschluss » ne peut jamais passer au vert** [16] — `Cockpit` L1464 : `withE` compte aussi les employés uniquement annulés (Storniert), que WhatsApp ne liste pas. Fix : filtrer `e.wirk.zaehlt`.
12. **HEUTE affiché pour le service de demain** [6] — `MaPlan` L4208-4211 : `floor(diff/24h)` au lieu de jours calendaires (20:00 → demain 06:00 = « HEUTE »). Fix : différence de dates à minuit.
13. **Badge Anträge de l'einsatzleiter faux** [15] — L1362 : le badge exclut `tausch`, la liste l'inclut (badge 0, liste 1). Fix : ajouter `tausch` à `seesAntrag`.

## MEDIUM

14. **Crash React (hooks après un return)** [3] — `LNView` : `useState` L2448 après `return` L2415. Fix : remonter le hook.
15. **Crash React (hooks après un return)** [7] — `MaProfil` : `useState` L4582 après `if(!me) return` L4565. Fix : remonter.
16. **Heure Ist 00:00 refusée** [8] — `MaPlan.saveIst` L4180 : `!parseHM("00:00")` vaut true. Fix : `parseHM(x)==null`.
17. **Heure Ist saisie remplacée par une valeur périmée** [19] — L4284-4288 : `let v/b2` locaux au rendu + inputs non contrôlés ; tout re-rendu avant « speichern » enregistre l'ancienne heure. Fix : inputs contrôlés ou lire le DOM au clic.
18. **Majoration du dimanche appliquée au lundi (passage à l'heure d'hiver)** [11] — `zuschlaegeFuer` L122 : `+off*86400000`. Service du dim 25.10.2026 22-06 h : 8 h de majoration au lieu de 2. Fix : `new Date(y,m,d+off)`.
19. **Mauvaise semaine ouverte (passage à l'heure d'été)** [10] — `weekIndexForDate` L503-505 : le 30.03.2026 ouvre la semaine du 23.03. Fix : fin de semaine via `setDate(+7)`.
20. **Grille de disponibilités : jour en double (heure d'hiver)** [5] — `MaProfil` L4650 : 26.10 deux fois, puis décalage d'un jour, clés React dupliquées. Fix : `d.setDate(d.getDate()+i)`.
21. **Course au changement de semaine dans le calcul des km** [14] — `FuelSec` ~L1940 : la nouvelle semaine n'est pas calculée et reçoit les km de l'ancienne. Fix : compteur de génération.
22. **Liste des comptes limitée à 200** [22] — `admin-accounts` L57 : au-delà, `confirmed:false`. Fix : paginer.
23. **Suppression de compte toujours « ok »** [23] — `admin-accounts` L131-133 : les erreurs sont ignorées. Fix : tester `error` et renvoyer 400.
24. **setRole promeut un compte Mitarbeiter en Disposition/master** [24] — `admin-accounts` L97. Fix : vérifier que le rôle actuel est `disposition`.

## LOW

25. **Toast « Nr. auf n Kasten übertragen » au compte faux** [17] — `propagateNr` : `n` est lu avant l'exécution de l'updater `setData`. Fix : calculer `n` avant `updateWeek`.
26. **~290 clés absentes en tr/pl/ro** [25] — `src/i18n.js` : fr/en 619 clés, tr 329, pl/ro 327 ; textes affichés en allemand. Fix : traductions.
27. **« Tausch » non traduit en fr/en** [26] — Fix : `"Tausch":"Échange"` / `"Swap"`.

## Couverture
- Lu : 11 fichiers, ~8 000 lignes (App.jsx en 4 tranches, i18n.js, styles.js, AuthGate/supabase/sharepoint/main/sw/admin-accounts/configs), 7 lecteurs + 7 relecteurs, aucun échec d'agent.
- Rejetés : aucun.
- Non vérifiées (confiance 2, non soumises à preuve), 36 suspicions, dont les plus notables : `normSd` / `istToleranz` utilisent `||` (une valeur 0 devient 15/40/8/2) ; autres décalages de date UTC (anniversaires, `addWeek`, dates d'expiration) ; `wbStatus` affiche « Offen » pour Storniert ; `perWeek` compte les services annulés ; `quartalLabel` sur deux années ; admin peut se supprimer soi-même / réinitialiser le mot de passe d'un master ; `invite` sans contrôle de rôle ; service worker qui met en cache des pages d'erreur et sert du HTML pour des assets ; `recovery` bloqué après un lien expiré ; `tt`/`ttFor` incohérents. Liste complète disponible sur demande.

---

## Passe 2 — vérification des 35 suspicions de faible confiance

**22 confirmées, 13 rejetées**, numérotées à la suite de la passe 1. Tests : `hunt-tests/r2-prove-N/`.

## HIGH
28. **« Plan an alle senden » ne coche jamais « Plan gesendet »** [7] — `WhatsAppExport.sendAll` L2105-2113 n'appelle jamais `setWaState`. Fix : inscrire `${week.tag}_${nom}` dans waState pour chaque destinataire.
29. **Contrôle ArbZG : repos < 11 h non détecté** [9] — `arbzgMap` : le repos n'est mesuré que par rapport au service précédent (06-22, 08-10, puis 23:00 : aucune alerte, alors que le repos réel est de 1 h). Fix : garder `maxEn` courant.
30. **Tri « équitable » faux sur les semaines à cheval sur deux mois** [8] — `PlanEdit monthH` L1678 : les heures du mois du lundi servent pour toute la semaine. Fix : `monthH` par mois du jour planifié.
31. **Les services annulés sont affichés « Offen »** [10] — `WM_LABEL.x` L1573. Fix : `x:"Storniert"`.
32. **Le graphique des heures compte les services annulés** [21] — `MaGeld perWeek` L4359. Fix : `&&e.wirk.zaehlt`.
33. **Le rapport hebdomadaire est comparé à des chiffres mensuels** [15] — `FinanzenView bericht` L3416 : titre « MONATSBERICHT », écart au mois précédent et à l'année précédente calculé sur le mois entier ; ce texte est envoyé à la Chefin. Fix : n'afficher les comparaisons qu'en mode mois, titre basé sur `label`.
34. **« Vorwoche » = semaine précédente dans la liste, pas la semaine calendaire** [13] — `wkBericht` L2683 : s'il manque une semaine, la comparaison se fait avec la mauvaise. Fix : chercher le lundi situé 7 jours avant.
35. **Historique LN mal trié** [14] — L2556 : tri textuel des tags « JJ.MM-… » (le 23.02 passe avant le 02.03). Fix : trier par date.
36. **Radar matériel : alerte trop tôt** [16] — L2812 utilise le lundi de la semaine au lieu de `v.date` (jusqu'à 6 jours trop tôt). Fix : `(v.date||v.monday)`.

## MEDIUM
37. **Profil de l'utilisateur précédent pendant un changement de session** [29] — `AuthGate` L58-65 : l'utilisateur B tourne brièvement avec le rôle de A. Fix : `setProfile(undefined)` avant le fetch.
38. **Le service worker met en cache les réponses d'erreur** [28] — `sw.js` L17 : un 500 temporaire remplace la bonne page servie hors ligne. Fix : `if(!res.ok) return res;`.
39. **Un admin peut se désactiver ou se supprimer lui-même** [23] — `admin-accounts` L119-134. Fix : refuser `userId === u.user.id`.
40. **Demande avec bis < von acceptée** [17] — `AntragModal.ok` L4726. Fix : contrôle et `min={von}`.
41. **Champs Verbrauch/Preis impossibles à vider** [12] — L1915/1917/4044/4046 `+value||8`. Fix : stocker `""` et appliquer la valeur par défaut au calcul.
42. **Libellé de période « Dez–Jan 2026 »** [2] — `quartalLabel` L266. Fix : afficher les deux années si elles diffèrent.
43. **Retour de `addWeek` peu fiable** [0] — `created` est assigné dans l'updater React ⇒ « Woche existiert schon » affiché à tort (confirmé par lecture). Fix : tester l'existence avant `setData`.
44. **Dates décalées d'un jour à l'ouest de l'UTC** [1,4,6,19] — `excelDate`/`buildAbsences`, `addWeek` L1073, anniversaires L1486, expirations via `revDate`. Sans effet en Allemagne, mais faux pour tout utilisateur à l'ouest de l'UTC. Fix : parser `YYYY-MM-DD` en local (`+"T00:00"`).

## LOW
45. **Bouton Reset réactivé pendant la réinitialisation** [20] — L4082 compare `m.email` au lieu de `a.email` ; un double clic crée un mot de passe temporaire invalide. Fix : `busyK===a.email`.
46. **`tt` avec deux groupes de parenthèses** [33] — `tt('Datei (optional) (2)')` reste non traduit. Fix : essayer aussi un découpage sur la dernière parenthèse.

## Rejetées (passe 2)
Comportement voulu ou sans effet réel : `||` par défaut dans normSd et MaPlan (0 = valeur par défaut partout, jamais saisi) ; nom Doppelschicht (géré ailleurs, via gm) ; waState non protégé (jamais null) ; report de congés (ne peut que sous-estimer) ; invite sans contrôle de rôle, chefin vs master, resetPassword d'un master (master et chefin sont des admins égaux par conception) ; préfixe Bearer (refusé dans tous les cas) ; recovery après lien expiré (cas marginal, bouton Abbrechen) ; subscribe sur ses propres écritures (simple rafraîchissement) ; ttFor (appelé uniquement avec des clés exactes) ; découpage multiple dans tt (cosmétique).

**Total sur les deux passes : 49 bugs confirmés.** Toutes les suspicions relevées ont maintenant été vérifiées.

---

## Passe 3 — nouvelle lecture (tranches décalées)

15 candidats : **10 confirmés, 5 rejetés**. Tests : `hunt-tests/r3-prove-N/`.

## HIGH
47. **Le fichier « app » exporté pour les employés contient les salaires et les PIN de tous** [5] — `exportSeedApp` L354-356 : `window.__SEED__` contient `stammdaten.loehne` et `mitarbeiter[].pin/telefon/notfall`. N'importe quel employé peut lire les PIN et se connecter à la place d'un collègue. Fix : retirer `loehne`, `pin`, `telefon` et `notfall` du seed (ou stocker un hash des PIN).
48. **Export DATEV : les heures ne correspondent pas au montant** [1] — `LohnMonatView` L3066/3083 : la colonne Stunden somme les heures planifiées (`e.net`), alors que le Betrag est calculé sur les heures réelles (Ist) confirmées (8,00 h mais 200 € à 20 €/h). Fix : `r.L.net` / `L.net`.
49. **Fiche de paie PDF : même incohérence entre heures et salaire** [2] — `printLohnabrechnung` ~L3022. Fix : `L.net`.
50. **Statut Excel en minuscules : un service annulé est payé** [3] — `statusWirkung` L88-93 compare la casse exacte ; « storniert » est compté comme payé, facturable et ouvrant droit au carburant. Fix : normaliser la casse.
51. **Facture payée importée avec un montant encaissé de 0** [4] — `parseRegister` L542 : si la colonne brutto existe mais que « eingegangenes brutto » est vide, statut bezahlt ⇒ `eingNetto=0`. Fix : appliquer le repli sur le statut aussi dans ce cas.
52. **Le lundi est exclu de la répartition du chiffre d'affaires (heure allemande)** [0] — `buildGeld` L587-588 : `revDate('YYYY-MM-DD')` correspond à 01/02 h à Berlin. Fix : parser les dates en heure locale dans `revDate` (cette correction règle aussi les bugs 7 et 44).
53. **Le bandeau Geld compte la facture entière dans chaque semaine de la même A-Nr** [9] — Dispo L1811 : une facture de 10 000 € apparaît dans KW10 et dans KW11. Fix : répartir la facture au prorata des heures.
54. **Stundenkonto beaucoup trop négatif** [13] — `MaGeld` L4393 : `soll = nombre de semaines × ziel`, sans tenir compte des congés, des maladies ni de la date d'entrée (−80 h au lieu de 0). Fix : déduire les jours d'absence approuvés.

## MEDIUM
55. **Fenêtre Krankmeldung bloquée sur « Wird gesendet … »** [12] — `AntragModal.ok` : `busy` n'est jamais remis à false quand l'envoi échoue. Fix : `await onSubmit(...); setBusy(false);`.
56. **Corrections de km manuelles attachées à la mauvaise ligne** [10] — `FuelSec` L1890 : clé `index_nom` ; après l'ajout ou la suppression d'un service, la correction passe sur un autre service du même employé ou disparaît. Fix : clé stable `tag_block_nom`.

Rejetés : jour du Cockpit au changement d'heure (calcul correct) ; expiration à Berlin (correcte à l'est de l'UTC) ; `tag` du matériel en chaîne (toujours numérique) ; heures des Ausfall non payés (filtrées en amont) ; resetPassword par une chefin (master et chefin sont des admins égaux par conception).
Non vérifiées (confiance 2) : 22 suspicions, dont parseRegister sur « 1.234,56 », normTel « +49 (0) », addP qui préremplit le premier employé, accOf qui retrouve un compte Dispo par l'email, lignes du tableau Gewinn ≠ KPI.

**Total après 3 passes : 59 bugs confirmés.**

---

## Audit transversal (modules, fonctions, droits, écrans)

8 agents de cartographie (un par axe), 40 constats vérifiés : **36 confirmés, 3 rejetés, 1 non vérifié** (l'agent de vérification a échoué deux fois). La plupart sont confirmés par lecture du code (un seul a un test : i18n, `hunt-tests/x-prove-2/`). Les recoupements avec les passes 1 à 3 sont indiqués par « = #N ».

## 1. Matrice d'accès rôle × écran (Gatesweep)
Source : `DISPO_ALLOW` L164 et contrôles internes. ✓ accès, (p) partiel, — aucun.

| Écran | master | chefin | einsatzleiter | kraftstoff | statistiker / lohn / material / lnb | MA |
|---|---|---|---|---|---|---|
| cockpit | ✓ clôture/IST | ✓ | ✓ (p) | — | selon liste | — |
| finanzen, stamm, konto-admin | ✓ | ✓ | — | konto seul | — | — |
| fuel (paramètres) | ✓ | ✓ | — | ✓ | — | — |
| ln (prüfen) | ✓ | ✓ | — | — | lnb | — |
| antr | ✓ | ✓ | (p) urlaub/krank/tausch | — | — | MaAntraege |
| msgs | ✓ | ✓ | (p) allgemein/problem | ✓ | ROLE_TOPICS | MaChat |
| speicher | ✓ | ✓ | — | — | — | — |
| admin-accounts (serveur) | ✓ | ✓ | 403 | 403 | 403 | 403 |

Points clés :
- **drole nul ou inconnu ⇒ interface master complète** (L947, L1356, L1363, L1830), alors que le serveur répond 403 et que KontoView affiche « einsatzleiter » : trois lectures différentes du même compte.
- Les contrôles se font uniquement dans l'interface : **toutes les données (PIN, salaires, finances) sont chargées chez chaque MA**.
- Master et chefin sont strictement équivalents ; aucune fonction n'est réservée au master.
- statistiker : décrit comme « Statistik & Gewinn-Cockpit » mais n'a pas accès au cockpit ; un clic dans QuartalView ne fait rien (`go('plan')` n'est pas autorisé pour ce rôle).

## 2. Couverture des écrans (Seitenabdeckung)
- **Dispo** : 19 vues (cockpit, monat, finanzen, plan, quartal, bilanz, fuel, material, ln, wa, msgs, antr, lohn, lohnmonat, loehne, speicher, stamm, konto, showroom). Toutes ont un rendu ; la seule navigation est la barre latérale (burger sur mobile).
- **MA** : 5 onglets (plan, geld, chat, antr, profil).
- **Écrans morts** : aucun.
- **Écrans manquants ou cassés** :
  - **Stammdaten → ZUGRIFF** est annoncée à 3 endroits (L1191, L1262, L2733) mais n'existe pas : le PIN master reste toujours `2026` (affiché sur l'écran de login), et les PIN des autres rôles ne peuvent jamais être définis, donc ces rôles sont toujours « deaktiviert » en mode local.
  - Compte MA sans correspondance : « Lädt … » indéfiniment, sans message ni bouton de déconnexion (= #10).
  - Après un changement de rôle (démo), la vue précédente reste affichée, même interdite (`<Dispo>` sans `key`).
  - `wi` hors limites : le WeekPicker est masqué et il n'y a plus moyen de revenir à une semaine valide (non vérifié).
  - L'écran de connexion (AuthGate) n'est pas traduit.

## 3. Carte des données
- Stockage : `app_state`, une clé = un JSON complet, réécrit en entier à chaque écriture.
- Le rafraîchissement (15 s + realtime) relit seulement 8 clés. **Jamais relus** : plan, stammdaten, ist, anwesen, psaq, ln, verf, brett, brettack, qualis, wa, fuelwk, fin, lohnAb, abschluss, rechnreg.
- Clés fragiles : hinweise (index de semaine et de bloc), ist/anwesen/psaq/ln (position), conf/wa/antraege/absences (nom de l'employé).

## 4. Constats vérifiés

### HIGH
- **X1. Mises à jour perdues entre utilisateurs** : chaque setter réécrit la clé entière depuis sa copie locale, et la plupart des clés ne sont jamais relues. Deux MA qui saisissent leurs heures Ist ou leur présence : l'une est perdue. La copie périmée du dispatcher efface ensuite les saisies des MA quand il confirme (L1544). Même chose pour conf, antraege et msgs dans la fenêtre de 15 s. Fix : relecture puis fusion avant écriture, ou mise à jour atomique côté serveur (RPC jsonb).
- **X2. Semaines du plan et stammdaten jamais rafraîchies** : deux dispatchers sur la même semaine, le dernier écrase l'autre ; les MA voient un plan périmé jusqu'au rechargement.
- **X3. `persistAll` réécrit `plan:index`** depuis une liste périmée : une semaine ajoutée par un autre dispatcher disparaît pour tout le monde.
- **X4. Clés positionnelles ist/anwesen/psaq/ln** : supprimer ou dupliquer un bloc, ou retirer une personne, attribue les heures et les LN à un autre employé ou chantier, et la paie est fausse. Fix : identifiants stables (uid) pour les blocs et les personnes, plus migration.
- **X5. Hinweise indexés par l'index de semaine** : `addWeek`/`copyWeek` retrient les semaines et la consigne passe sur une autre semaine (WhatsApp, ICS, vue MA). Complète #5.
- **X6. drole nul ou inconnu = master** (et `invite` accepte une invitation sans drole). Fix : refuser par défaut (`||[]`, rôle minimal).
- **X7. Données sensibles chez chaque MA et PIN par défaut 0000** (L984-1020, L1194, L400) : tous les PIN, le dispoPin, les salaires et les finances sont dans le navigateur de chaque employé ; un MA sans PIN accepte 0000. Fix : RLS ou edge function qui ne renvoie que les données propres au MA ; PIN hachés vérifiés côté serveur.
- **X8. Section ZUGRIFF absente, PIN master figé à 2026** et affiché sur l'écran de login.
- **X9. Le flag démo survit à la déconnexion** : le MA suivant dans le même onglet arrive en démo, avec un sélecteur qui ouvre l'interface master ; ses vraies données ne sont pas chargées. Fix : `sessionStorage.removeItem("josan_demo")` dans `signOut`.
- **X10. Heures du plan, euros de l'Ist, partout** : tableau et CSV Lohn, DATEV, PDF, MonatView, maWochen, lignes maMonat, MaGeld (= #48, #49, étendu à toutes les vues). Fix : `L.net` à la place de `e.net`.
- **X11. Renommer un employé casse tous ses liens** : plan, Anträge, conf/wa, absences, session. Le message de décision d'une demande devient invisible pour le MA (stocké avec maId = nom). Fix : propager le renommage ou indexer par `m.id`.

### MEDIUM
- **X12. `app:ui` est globale** : la langue et le thème choisis par un utilisateur s'imposent à tous. Fix : localStorage uniquement.
- **X13. Message hebdomadaire WhatsApp en allemand** quelle que soit la langue du MA ; les noms de jours suivent la langue du dispatcher. Fix : `ttFor(m.sprache)`.
- **X14. Traductions** : environ 190 clés manquantes par langue en tr/pl/ro (environ 60 sur les écrans MA), 45 manquantes en fr/en côté Dispo, plus de 50 textes MA hors `tt()`, AuthGate sans aucune traduction.
- **X15. La tendance du Cockpit ignore rechnreg et ist** : aucune tendance si le chiffre d'affaires vient uniquement du registre de factures ; sinon, chiffres différents de Finanzen.
- **X16. Carburant mensuel** : Kraftstoff rattache la semaine au mois de son lundi, Finanzen à la date de chaque service ; les totaux mensuels et le % de budget diffèrent.
- **X17. Finanzen** : les séries hebdomadaires et mensuelles utilisent les heures du plan, les tableaux de période les heures Ist.
- **X18. Compteurs du Cockpit non filtrés par rôle** : l'einsatzleiter voit « 3 offene Anträge », puis 0 sur l'écran ouvert.
- **X19. Vue interdite conservée après un changement de rôle** (démo). Fix : `key={session.drole}`.
- Recoupements avec les passes précédentes : bandeau Geld (= #53), Stundenkonto (= #54), congés (= #8), 00:00 (= #16), delete toujours ok (= #23), « Lädt … » (= #10).

### Rejetés
- **Chefin vs master** (reset du mot de passe, rétrogradation) : les deux rôles sont égaux par conception.
- **`invite` sans validation des rôles** : seuls des admins peuvent appeler, et ils disposent déjà de ces droits.

### Non vérifié
- **Tausch** : approuver un échange de service ne modifie jamais le plan (le service reste à l'auteur de la demande), et la demande ne stocke ni date ni employé cible. Plausible ; l'agent de vérification a échoué.
- **Suspicions de confiance 2 non vérifiées** (extraits) :
  - un employé peut écraser une heure Ist déjà refusée, qui repasse alors en « ok » sans contrôle ;
  - les erreurs de `sSet` sont avalées : l'interface confirme une écriture qui a échoué ;
  - une invitation peut laisser un utilisateur sans profil ;
  - `accOf` peut rattacher un compte Dispo à un employé ;
  - la confirmation de plan n'est pas annulée quand le plan change ensuite ;
  - les heures Ist sont rattachées à la position du créneau, pas à la personne.

**Total cumulé : 59 bugs (passes 1 à 3) + environ 25 nouveaux constats transversaux.**


### A.2 Suspicions de `main` vérifiées en fin de session

| Gravité | Où | Problème | Correction | Preuve |
|---|---|---|---|---|
| MEDIUM | `src/App.jsx` L1643 | Employees added by hand get id=uid() (line 3991), and renamed ones keep their old slug id. For them slug(name) never matches q.maId, so the expired-certificate warning silently never shows. | In expiredCerts, look up the id with maByName(sd,name)?.id instead of slug(name), passing sd in. | lecture |
| MEDIUM | `src/App.jsx` L249 | '+49 (0)151…' loses + ( ) and the spaces and becomes '490151…'. That starts with 49, not 0, so the trunk 0 stays in and the WhatsApp number is wrong. | After stripping, add: if(s.startsWith("490"))s="49"+s.slice(3); | lecture |
| MEDIUM | `src/App.jsx` L536-540 | +"1.234,56" is NaN, so the amount becomes 0. This only happens when the Excel cell holds text instead of a number (unusual). The seen-set is keyed by Nummer alone, so a later sheet that reuses the same invoice number is dropped. | Parse text numbers as German: Number(String(v).replace(/\./g,'').replace(',','.')). Key seen by sheet name + Nummer, e.g. seen.has(sn+'/'+nr). | lecture |
| MEDIUM | `src/App.jsx` LL281-284 | sSet catches window.storage and localStorage errors (for example quota exceeded) and only logs them or ignores them. Callers then toast success, so the data is lost silently, but only when storage fails. | Rethrow inside sSet (or return false) and have callers show an error toast. | lecture |
| MEDIUM | `src/App.jsx` LL4183-4186 | The 'Zeiten erfassen' button stays visible after a decision, and saveIst overwrites the record and recomputes st. An employee whose time was rejected can re-enter a time within tolerance and get st 'ok' automatically, which bypasses the dispatcher's rejection. | In saveIst, return early when rec.st is 'abgelehnt' or approved by the dispatcher, or set st to 'offen' whenever a record already exists. | lecture |
| MEDIUM | `src/App.jsx` LL480/L4186 | The Einsatz id is week_block_day_slot (L480), and ist[e.id] (L4186) is read by lohnVoll with no name check. If a slot is reassigned after Ist was entered, the new person silently gets the old Ist times. | Store the name in the Ist record (name:e.name) and ignore any Ist whose name differs from e.name. | lecture |
| MEDIUM | `src/App.jsx` LL945-955 | AuthGate passes any active profile to App. A role that is neither disposition nor mitarbeiter, or a mitarbeiter with no matching employee, is never routed and stays on 'Lädt …' forever with no sign-out button. Only happens with unusual profile data. | In the routing effect, add an else branch that sets an error state, and render 'Konto nicht zugeordnet' with an Abmelden button when session stays null. | lecture |
| MEDIUM | `src/App.jsx` LL954 | The routing effect matches by id, but the session stores only the name. Later lookups (welcome, language, MA view) use find(x=>x.name===session.name), so if two employees share a name the second one gets the first one's record and data. Duplicate names are unusual. | Store the employee id in the session (setSession({role:'ma',name:m.name,id:m.id})) and look up by id. | lecture |
| MEDIUM | `src/App.jsx` L~3800-3810 | isAdmin includes chefin, and the invite dropdown always offers 'master' (['master',...DROLE_ORDER]). A Chefin can create a Master account, which is privilege escalation unless the admin endpoint blocks it; that endpoint was not checked. | Only include 'master' in the options when drole==='master', and enforce the same rule in the admin function. | lecture |
| MEDIUM | `src/App.jsx` L~3990 | accOf searches every profile from 'list', dispo accounts included, and matches on email alone. An employee row whose email equals a dispo/admin login shows that account, and its Reset/Löschen buttons act on it. | Match only mitarbeiter accounts: p.mitarbeiter_id===m.id // (p.role==='mitarbeiter' && !p.mitarbeiter_id && email match). | lecture |
| LOW | `src/App.jsx` L1718 | A new person row is filled in with the first employee in the list as gemeldet, so that person is booked for the shift (and may be double-booked) unless the user changes it. | Use gemeldet:"" in addP. | lecture |
| LOW | `src/App.jsx` L192-193 | The // fallbacks replace a deliberate 0: istToleranz 0 becomes 15, verbrauch or preis 0 become 8 or 2, urlaubTage 0 becomes 25. | Use ?? instead of // for the numeric fields. | lecture |
| LOW | `src/App.jsx` L1998 | The missing ist dependency does nothing, because list is a new array on every render so the memo recomputes anyway. But the hint says the estimate is without surcharges, while lohnVoll().total includes the Zuschläge and uses the actual (Ist) hours. | Use L.grund instead of .total, or change the hint text to say surcharges are included. | lecture |
| LOW | `src/App.jsx` LL1132-1141 | useDemo (L1132) runs persistAll and the persisting setters (sSet), so clicking 'Demo laden' on the landing page overwrites the stored plan and states with no confirm. The demo-mode load at L974-979 uses non-persisting setters instead. | Use the non-persisting S-setters (as at L974-979), or ask with confirm() before overwriting. | lecture |
| LOW | `src/App.jsx` LL1147-1170 | 'Noch keine Daten', 'Bitte einen Einsatzplan importieren…', 'Dein Plan ist noch nicht verfügbar…' and 'Lädt …' are not passed through tt(), so they stay German in every language. The buttons are translated. | Wrap these strings in tt(). | lecture |
| LOW | `src/App.jsx` LL149/L168 | The statistiker description says 'Gewinn-Cockpit', but DISPO_ALLOW.statistiker has no cockpit. In QuartalView, openWeek calls setWi and then go('plan'), which does nothing because statistiker has no 'plan', so clicking a week appears to do nothing. | Fix the description, and in QuartalView only call openWeek when allow.includes('plan'), or go to 'bilanz' instead. | lecture |
| LOW | `src/App.jsx` LL1811 | The geld-banner at L1811 is shown only to master/chefin/einsatzleiter. Its rech total uses only fin.rechnungen and ignores the rechnreg register, so it says 'noch keine Rechnung' even when the register has amounts for those A-Nummern. It is only a rough summary banner. | Also add the eingNetto of rechnreg.rows (excluding isRegStorno) whose anr is in anrs. | lecture |
| LOW | `src/App.jsx` LL2172 | setStatus has no role check, but the einsatzleiter only reaches it through the filtered list. The 'sees' filter allows urlaub, krank and tausch, while the hint text says only Urlaub and Krank. That is an inconsistency, not an access leak. | Line up sees() with the hint text, and add `if(limited&&!sees(a))return;` in setStatus. | lecture |
| LOW | `src/App.jsx` LL2173 | Approving a tausch request only sets the status and sends a message. The plan does not change and no target employee is stored, so the dispatcher has to edit the plan by hand. That looks intended, but nothing tells the user. | After approval, show a toast or hint telling the user to update the plan manually, or store the target employee and apply the swap. | lecture |
| LOW | `src/App.jsx` LL238-240 | When von==bis, d<=0 adds 1440, so the shift counts as 24h minus the break. Equal start and end times are unusual input, and treating them as an overnight shift is arguably intended. | Change to `if(d<0)d+=1440;` so von==bis gives 0. | lecture |
| LOW | `src/App.jsx` LL3063 | The nurOk filter compares the raw e.status, while statusWirkung cleans it first. An imported status with extra spaces (for example 'Erfolgreich ') still counts as paid but is dropped by the 'nur OK' filter. | Compare `clean(e.status)` against the two values. | lecture |
| LOW | `src/App.jsx` LL4198/L4312 | conf[week.tag_name] is only a timestamp. When the plan changes later nothing clears it, so 'Plan bestätigt' stays visible for a plan the employee never saw. | Store a hash of the employee's shifts with the confirmation and treat it as unconfirmed when the hash differs. | lecture |
| LOW | `src/App.jsx` LL635-643 | The check uses planned von/bis only. Overlapping shifts (gap<0, double booking) are silently skipped instead of flagged. | Change the condition to gap<11 (drop gap>=0) so overlaps are reported, and use Ist times when they exist. | lecture |
| LOW | `src/App.jsx` LL657-659 | dayDate returns null when the week's Monday date (e.monday) does not parse. new Date(null) is then 1970, and buildICS calls this with now=new Date(0), so the ICS gets 1970 events. This needs malformed data. | In nextShifts, filter out entries where d is null (skip when !d) before building start. | lecture |
| LOW | `src/App.jsx` L~3420 | agg() counts hours with G.netBy (Ist/actual hours), while proMonat, proWoche and totNet use the planned e.net. Hours in the table and in the trend view can disagree for the same period. | Use one source everywhere, e.g. o.h+=(G.netBy[e.id]//e.net)/60 in proMonat and proWoche as well. | lecture |
| LOW | `src/App.jsx` L~3924 | The mark-read effect depends only on [view]. Messages that arrive while the Privat view is open stay unread until the user switches views. | Add dispoMsgs and me to the deps (the upd.some check already prevents a loop). | lecture |
| LOW | `src/App.jsx` L~4080 | resetPw/deleteAcc set busyK=acc.email, but the Reset button checks busyK===m.email. If case or spelling differs, Reset stays clickable during the action, so a double reset is possible. | Use disabled={busyK===a.email} on the Reset button. | lecture |
| LOW | `src/AuthGate.jsx` L66-71 | main AuthGate login: every error (network, unconfirmed email, rate limit) shows 'E-Mail oder Passwort falsch.' | Map error.status/code: show the network or rate-limit message, and keep the wrong-password text only for invalid_credentials. | lecture |
| LOW | `supabase/functions/admin-accounts/index.ts` LL74-90 | inviteUserByEmail creates the auth user before the profiles upsert. If the upsert fails, the user exists with no profile, and a second invite fails because the user already exists. | On pErr, call admin.auth.admin.deleteUser(inv.user.id) before returning the error. | lecture |

---
