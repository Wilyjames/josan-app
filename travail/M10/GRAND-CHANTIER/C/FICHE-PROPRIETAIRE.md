# Offenbach — ce que tu dois saisir avant le premier chantier du 14.12

Fiche écrite le 04.12 par M10-C5, à partir du code en production (`m3/hotfix-pjband-1204` @ecb654f141).
Les noms d'écrans, d'onglets, de champs et de boutons sont ceux que l'app affiche (en allemand, tels que le code les nomme).
Règle suivie : **une valeur que je ne connais pas reste vide ici et devient une question** (liste à la fin). Aucune adresse, aucun nom de personne n'est écrit dans cette fiche.

## Ce qui est déjà fait (rien à saisir)

- Les 4 projets existent, Kunde « Infrago », avec leur numéro et un Los de 17 positions chacun :
  BS FFM Mühlberg (G011513010) · BS OFF Kaiserlei (G011513011) · BS OFF Ledermuseum (G011513012) · BS OFF Marktplatz (G011513013).
- Sur chacun, « LN-Modus » est déjà sur « Infrago Büro (Offenbach) ».
- Bestell-Nr. de Marktplatz : déjà saisie (0011/PQF/42636550, vue sur la Bestellung Marktplatz seulement).
- Microsoft (envoi des e-mails) est configuré et allumé ; aucune adresse d'envoi n'est encore enregistrée dans l'app.

## Ordre conseillé

1. Par projet : lettre du numéro de LN (écran 1).
2. Par projet : case « Nachtrag-Modell », puis Bestell-Nr. et budget du Los (écrans 2 et 3). La case d'abord : c'est elle qui ouvre l'onglet « Parameter » où se trouvent Bestell-Nr. et budget.
3. Une fois pour tous : LN-Versand — Absender, Testmail, Empfänger, Standardnachricht, Zeitplan (écran 4).
4. Par projet : « Versand für dieses Projekt aktiv » (écran 4, onglet Zeitplan). Sans cette case, rien ne part pour ce projet.
5. Dans le Wochenplan : Projekt-Nr. et Ansprechpartner dans chaque Baustellen-Kasten (écran 5).

Qui peut écrire : la Leitung (comptes chefin et master). Les autres profils voient les écrans en lecture.
Attention (constat C2, 04.12) : le profil LN-Manager (lnb) n'a pas accès au module Projekte & Nachträge, donc pas à l'écran « LN-Versand (E-Mail) » (Vorschau, « Jetzt versenden », Verlauf, Rückläufe) alors qu'il a le droit d'envoyer → question 13.

---

## Écran 1 — Projekte & Nachträge › ouvrir le projet › carte « LEISTUNGSNACHWEIS — LN-MODUS »

À faire sur chacun des 4 projets.

| Champ (libellé à l'écran) | Ce qu'il fait | Valeur |
|---|---|---|
| LN-Modus | « Standard » ou « Infrago Büro (Offenbach) » | déjà « Infrago Büro (Offenbach) » : ne rien changer |
| Unterschrift vor Freigabe erforderlich (case) | cochée = le LN-Management doit signer sur le pad avant la Freigabe | cochée par défaut : laisser cochée (ta règle du 03.12) |
| LN-Buchstabe (Nummer z. B. F-2026-0001) | une majuscule A–Z, différente pour chaque projet Büro ; elle ouvre le numéro `<lettre>-<année>-<compteur>` | l'app préremplit ta proposition du 03.12 : **F** Mühlberg · **K** Kaiserlei · **L** Ledermuseum · **M** Marktplatz |
| Bouton « Buchstabe speichern » | enregistre la lettre | **à cliquer sur chacun des 4 projets** |

À savoir :
- Tant que tu n'as pas cliqué « Buchstabe speichern », l'écran dit « Vorschlag: F — noch nicht gespeichert. » et **aucun numéro de LN n'est attribué**. Le numéro se tire une seule fois, à la préparation du LN : un LN préparé avant l'enregistrement de la lettre reste sans numéro. Enregistre donc les 4 lettres avant que l'Einsatzleitung ne planifie la semaine du 14.12.
- Une lettre déjà prise par un autre projet Büro est refusée (« Dieser Buchstabe gehört schon einem anderen Büro-Projekt. »).
- Un numéro attribué n'est jamais réutilisé. Changer la lettre plus tard ne renumérote pas les LN déjà préparés : choisis-la avant le 14.12.

## Écran 2 — Projekte & Nachträge › ouvrir le projet › carte « LV & Lose » › case « Nachtrag-Modell »

À faire sur chacun des 4 projets.

| Champ | Ce qu'il fait | Valeur |
|---|---|---|
| Nachtrag-Modell für dieses Projekt (case, en bas de la carte « LV & Lose ») | cochée = le projet n'affiche plus que les vues de ton classeur : Cockpit · Alarm-Zentrale · Nachträge · NT-Antrag · Los · LV · Parameter | **à cocher** (ta consigne : le calcul des Nachträge suit uniquement ce modèle) |

À savoir :
- Seule la Leitung peut cocher ; les autres lisent « Nur die Leitung schaltet das Nachtrag-Modell ein. »
- Décocher ne supprime rien : l'écran d'avant revient, les Nachträge restent.
- Une fois cochée, la case se retrouve dans l'onglet « Parameter » du modèle.

## Écran 3 — même carte › onglet « Parameter » (visible après l'écran 2)

En haut, valables pour le projet :

| Champ | Vide = | Valeur |
|---|---|---|
| Alarm-Schwelle (Rest ≤) % | 25 | rien à saisir si tu gardes ton classeur |
| Warn-Schwelle (Rest ≤) % | 40 | idem |
| MwSt.-Satz % | 19 | idem |
| NT-Vorschlag: Ziel-Rest % | 50 | idem |
| Toleranz RE – LN (€) | 1 | idem |
| Projektbeginn | la date du projet (01.12.2026) | rien à saisir |
| Projektende (Prognose) | la date du projet (31.12.2027) | rien à saisir |
| Auftraggeber · Vergabe-Nr. · Maßnahme | — | à vérifier à l'écran ; valeurs de ton classeur : « DB InfraGo » · 26FEI88159 · « SbaD uPVA - FFM und Offenbach » |

Dans le tableau, une ligne par Los :

| Colonne | Ce qu'elle fait | Valeur |
|---|---|---|
| Kurzname | libellé court du Los | déjà « Los 010 » … « Los 013 » |
| **Bestell-Nr.** | numéro de commande de la DB pour ce Los ; repris sur le NT-Antrag | Marktplatz : déjà saisie. **Mühlberg, Kaiserlei, Ledermuseum : vides → question 1** |
| **Budget netto (bestellt)** | le budget net commandé par la DB pour ce Los | **vide sur les 4 → question 2**. Vide = l'app prend le LV netto (732 600,00 € par Los) |
| NT aus Register | calculé | rien à saisir |
| Farbe | couleur du Los | facultatif |
| Bouton « Parameter speichern » | enregistre tout l'onglet | à cliquer après la saisie |

À savoir : dans le modèle, le budget qui fait foi est calculé depuis les positions (quantités × prix). Le « Budget netto (bestellt) » est une information comparée ; s'il diffère, le Cockpit l'affiche sous « Budget DB (Information) » avec l'écart.

## Écran 4 — Projekte & Nachträge › bande du haut « LN-Versand (E-Mail) »

En tête de l'écran, la liste « Geltungsbereich » : « Standard (alle Projekte) » ou l'un des 4 projets. Ce que tu saisis sous « Standard » vaut pour les 4 ; ce que tu saisis sous un projet ne vaut que pour lui.

### Onglet « Absender »

| Champ / bouton | Ce qu'il fait | Valeur |
|---|---|---|
| Neue Absender-Adresse + « Hinzufügen » | ajoute une boîte d'envoi (la boîte Microsoft d'une personne qui gère le projet) | **les 3 adresses des gestionnaires → question 3** (jamais écrites ici) |
| « Testmail senden » (une fois par adresse) | vérifie que Microsoft accepte d'envoyer depuis cette boîte | à cliquer pour chaque adresse ; attendu : « Testmail OK ». « Nicht freigegeben » = la boîte n'est pas autorisée chez Microsoft |
| abwesend (case, par adresse) | l'envoi automatique passe alors par la Vertretung | à cocher seulement en cas d'absence |
| « Deaktivieren » / « Aktivieren » | retire ou remet une adresse sans l'effacer | au besoin |
| Zuständig (Standard) — ou « Zuständig für den Versand » sous un projet | l'adresse d'où part l'envoi automatique | **quelle adresse pour quel projet → question 4** |
| Vertretung | l'adresse de remplacement | **→ question 4** |
| Absender für Einladungen (sous « Standard » seulement) | l'adresse d'où partent les invitations et liens de mot de passe ; vide = comme avant (Supabase) | **→ question 5** ; seules les adresses « Testmail OK » sont proposées |

À savoir : chaque envoi part d'une seule adresse. Automatique : la zuständige ; si elle est abwesend ou sans Testmail OK, la Vertretung. Manuel : l'adresse de la personne connectée si elle est dans la liste.

### Onglet « Empfänger »

| Champ | Ce qu'il fait | Valeur |
|---|---|---|
| An (To) | destinataires ; plusieurs adresses séparées par une virgule | **→ question 6** (le Bauüberwacher qui signe, par projet ou commun) |
| CC | copie | **→ question 6** |
| BCC | copie cachée | **→ question 6** |
| « Speichern » | enregistre | à cliquer |

À savoir : sous un projet, laisser vide = les destinataires de « Standard ». Une adresse mal formée est refusée avant l'enregistrement. Sans destinataire, rien ne part.

### Onglet « Standardnachricht »

| Champ | Vide = | Valeur |
|---|---|---|
| Betreff | « Leistungsnachweise {Projekt} · {Zeitraum} » | à garder ou à réécrire → question 7 |
| Text | le texte standard ci-dessous | à garder ou à réécrire → question 7 |
| Boutons {Baustelle} {A-Nummer} {Projekt} {Zeitraum} {KW} {Firma} | insèrent une variable remplie à l'envoi | au besoin |
| « Speichern » | enregistre | seulement si tu changes le texte |
| « Vorschau mit echtem LN » (sous un projet) | montre le message avec un vrai LN freigegeben | pour contrôler |

Texte standard déjà en place (rien à saisir si tu le gardes) :

> Sehr geehrte Damen und Herren,
>
> anbei erhalten Sie die Leistungsnachweise für {Projekt} ({Baustelle}, {A-Nummer}) für den Zeitraum {Zeitraum} (KW {KW}).
> Bitte unterschreiben Sie die Leistungsnachweise und senden Sie sie als Antwort auf diese E-Mail zurück.
>
> Mit freundlichen Grüßen
> {Firma}

À savoir : l'objet reçoit toujours les numéros de LN à la fin, par exemple « [LN F-2026-0001] ». Aucun nom de personne dans le message. 8000 caractères au plus.

### Onglet « Zeitplan »

| Champ | Valeur déjà en place | À faire |
|---|---|---|
| **Versand für dieses Projekt aktiv** (case, sous un projet seulement) | **décochée** sur les 4 projets | **à cocher sur chacun des 4 projets**, sinon rien ne part pour lui |
| Rhythmus | Wöchentlich | rien (ta règle : un envoi par semaine) |
| Wochentag | Montag | rien |
| Uhrzeit (Europe/Berlin) | 08:00 | à changer si tu veux une autre heure |
| Zeitraum | Vorwoche (Mo–So) | rien |
| Später freigegebene LN | Nächster Termin | « Sofort nach Freigabe » si tu préfères |
| Erinnerung ohne Rücklauf nach (Werktagen) | 5 | à changer au besoin |
| Pausiert (case) | décochée | à cocher pour suspendre |
| « Speichern » | — | à cliquer |

À savoir : seuls les LN freigegeben partent. Le premier envoi automatique serait le lundi 21.12 à 08:00 pour la semaine du 14.12 au 20.12.

### Onglet « Verlauf »

Rien à saisir avant le 14.12. C'est là que se trouvent « Jetzt versenden (nur freigegebene) », « Erneut senden » (avec un Grund d'au moins 3 caractères), les envois passés et les retours signés à rattacher (« Unterschrift Bauüberwacher vorhanden ✓ »).

## Écran 5 — Wochenplan › Baustellen-Kasten des 4 chantiers (saisie de l'Einsatzleitung)

| Champ du Kasten | Ce qu'il fait | Valeur |
|---|---|---|
| Projekt-Nr. | **c'est lui qui rattache le Kasten au projet Büro** (aucune A-Nummer ni Baustelle n'est rattachée aux 4 projets aujourd'hui) : sans lui, le LN n'est pas préparé au modèle Infrago Büro et ne reçoit pas de numéro | G011513010 Mühlberg · G011513011 Kaiserlei · G011513012 Ledermuseum · G011513013 Marktplatz |
| A-Nr. | l'A-Nummer du chantier | **aucune A-Nummer sur les pièces → question 8** |
| Ansprechpartner | texte libre « Nom · téléphone · e-mail » ; le LN-Manager le voit et peut appeler ou écrire | **→ question 9** (jamais écrit ici) |

À savoir (ajout C5, reprise 04.12 ~13:50Z) :
- Sur le projet lui-même, les A-Nummern ne se saisissent qu'à la création (formulaire « Projekt anlegen ») ; l'écran du projet les affiche sans les modifier. Les 4 projets ont été créés sans A-Nummer : s'il en faut, M3 les ajoute par son outil (question 8). La « SAP-Nr. (FWD) » du projet ne concerne que les chantiers Fahrwegdienst : rien à saisir pour Infrago.
- Le projet lui-même n'a pas de champ « Ansprechpartner ». Aujourd'hui il se saisit dans le Kasten, jour par jour (une nouvelle Schicht le reprend de la Baustelle).

---

## Questions (une par champ resté vide)

1. **Bestell-Nr.** de Mühlberg (G011513010), Kaiserlei (…011) et Ledermuseum (…012) : quels numéros ? Celle de Marktplatz n'a pas été recopiée sur les autres.
2. **Budget netto (bestellt)** par Los : quel montant net la DB a-t-elle commandé pour chacun des 4 Lose ? Vide, l'app prend 732 600,00 € (LV netto).
3. **Absender** : quelles sont les 3 boîtes Microsoft des personnes qui gèrent le projet ? (à saisir dans l'écran, pas dans le chat)
4. **Zuständig / Vertretung** : quelle adresse envoie pour quel projet, et qui remplace ?
5. **Absender für Einladungen** : les invitations à l'app doivent-elles partir d'une de ces adresses, ou rester comme avant ?
6. **Empfänger** : à qui part le LN (An, CC, BCC) ? Les mêmes pour les 4 projets, ou un Bauüberwacher par projet ?
7. **Standardnachricht** : gardes-tu l'objet et le texte standard ci-dessus ?
8. **A-Nummern** des 4 chantiers : y en a-t-il ? Si non, le rattachement se fait par la Projekt-Nr. seule. Si oui, donne-les à M3 (elles ne s'ajoutent pas depuis l'écran du projet après sa création).
9. **Ansprechpartner** InfraGO de chaque chantier (nom, téléphone, e-mail) : à saisir dans le Kasten. Veux-tu en plus un champ Ansprechpartner sur le projet lui-même ? Il n'existe pas aujourd'hui.
10. **Uhrzeit** de l'envoi du lundi : 08:00 te convient-il ?
11. **Unité « ZSS »** du LV (positions 01.01.0020, 01.02.0020, 03.02.0010) : que veut-elle dire exactement ? Sans effet sur le calcul.
12. **Baustelle** (gare) de chaque projet : le texte standard de l'e-mail contient « ({Baustelle}, {A-Nummer}) » ; les 4 projets n'ont ni Baustelle ni A-Nummer enregistrée. Tant qu'il en est ainsi, l'app remplit {A-Nummer} avec la Projekt-Nr. et laisse {Baustelle} vide : le message dit alors « … für BS OFF Kaiserlei (, G011513011) … ». Veux-tu les gares (Bf Frankfurt Mühlberg, Offenbach-Kaiserlei, Offenbach-Ledermuseum, Offenbach-Marktplatz) dans le message, ou un texte standard sans {Baustelle} ?
13. **LN-Manager et écran LN-Versand** : le LN-Manager doit-il voir le module Projekte & Nachträge (au moins l'écran LN-Versand) pour envoyer, renvoyer et rattacher les retours signés ? Aujourd'hui seule la Leitung y arrive.
14. **Budget commandé + Nachträge** (décision M10 pt 34, clé `projekte:budget_bestellt_referenz_1204`) : quand le budget commandé est saisi, il devient la référence du Los. Un Nachtrag genehmigt s'AJOUTE-t-il à ce budget (c'est ce que fait la correction), ou la DB envoie-t-elle une nouvelle commande qui REMPLACE le budget saisi ?
15. **Table Tätigkeit → Position du LV** (décision M10 pt 31, défaut D1, pas encore codé) : pour chacun des 4 projets, quelle fonction du LN (lettre de la légende : A = Sipo, C = Sakra …) correspond à quelle position du LV (ex. 01.01.0010) ? Sans cette table, la ligne d'Abruf proposée reste « à affecter ».
16. **Une facture pour plusieurs LN** (décision M10 pt 33, clé `projekte:rechnung_mehrere_ln_1204`) : quand une facture couvre plusieurs LN, saisis-tu dans chaque ligne LN la PART de la facture (brut) qui le concerne ? (sinon le montant est compté autant de fois qu'il y a de lignes).
17. **LN déjà nés sans numéro** (défaut C1-D3) : avec la clé `ln:mail_nummer_pflicht_1204`, un LN sans numéro ne part plus. Poser la lettre F/K/L/M ne numérote PAS les LN déjà nés : faut-il les recréer, ou attendre le rattrapage (à faire, M13) ?

## Réponses de la propriétaire (04.12 ~21:15Z, QCM posé par M10 ; ses mots entre guillemets)
- Q2 Budget netto par Los : « Par defaut c est les montant qui st dans öe excel mais on pourra changer nous meme ». Par défaut, le budget = les montants de l'Excel ; ils le changent eux-mêmes dans l'écran. **À vérifier par l'équipe C** : l'import Excel porte-t-il un budget par Los distinct du LV netto ? Si oui, il devient la valeur par défaut. Si non, le LV netto actuel (732 600,00 € par Los) est déjà ce défaut.
- Q5 Invitations : depuis une boîte gestionnaire. Elle se choisit dans l'écran (« Absender für Einladungen », après « Testmail OK »).
- Q6 Destinataires : « On va nous mettrw einstellen ca ds l app ». Ils les règlent eux-mêmes dans l'app.
- Q7 Objet et texte standard : gardés tels quels.
- Q8 A-Nummer : aucune ; la Projekt-Nr. suffit.
- Q9 Ansprechpartner : le Kasten suffit, pas de champ neuf sur le projet.
- Q10 Heure de l'envoi du lundi : **09:00** (et non 08:00), à régler dans l'onglet « Zeitplan ».
- Q12 Gare : la mettre dans le message (Bf Frankfurt Mühlberg, Offenbach-Kaiserlei, Offenbach-Ledermuseum, Offenbach-Marktplatz). Elle est à enregistrer sur chaque projet : **M3** (donnée de prod), avec la clé `ln:mail_baustelle_1204`.
- Q13 LN-Manager : il voit **tout Projekte & Nachträge**. Droit à poser par **M3** (roles.js est intouchable pour M10).
- Q14 Nachtrag genehmigt : il s'ajoute au budget commandé, comme le fait la correction.
- Q16 Facture sur plusieurs LN : la part de la facture (brut) est saisie sur chaque ligne LN.
- Q17 LN déjà nés sans numéro : attendre le rattrapage de **M13**.
- Encore ouvertes (données à saisir dans les écrans, jamais dans le chat) : Q1 Bestell-Nr., Q3 boîtes d'envoi, Q4 Zuständig / Vertretung, Q9 contacts dans les Kasten. Questions de sens posées à la propriétaire en clair : Q11 (unité « ZSS ») et Q15 (table Tätigkeit → position du LV).
