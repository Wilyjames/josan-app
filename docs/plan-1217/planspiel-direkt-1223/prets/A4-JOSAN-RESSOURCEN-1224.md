# Josan pour Fuhrpark, Kraftstoff et Material (A4, 24.12., 14:45)

Lot : `c4/josan-ressourcen-1224` @ 8defcff5095e409c275104b745d940b8cd6c69d4, réuni avec zug17-stand-1428. Sans migration, sans clé nouvelle (`josan:zwilling_eins_1223`, déjà allumée). Monde inventé, clés de la production.
42 phrases, écrites, profils Fuhrpark, Kraftstoff et Material. **Avant (zug15, à 1440)** : 8 justes, 25 à côté, 9 pas comprises. **Maintenant, à 1440 et à 390** : chacune trouve sa fonction.
Limite : j'ai écrit les règles pour ces phrases-là. D'autres tournures sont dans les essais, mais une phrase nouvelle peut encore manquer.

## Fuhrpark
| Phrase | Avant | Qui répond maintenant | Ce que Josan fait |
|---|---|---|---|
| Wann hat der Kastenwagen 1 TÜV? | juste | fz-f3 | sa date |
| wann muss der 103er zum tüv | à côté | fz-f3 | sa date (avant : la liste de tous) |
| Gib dem Neuen den Schlüssel | pas compris | geste fahrzeug | demande le nom |
| Gib Hanno Scheinbar den Kleinwagen 8 | à côté | geste fahrzeug | demande la période (avant : préparait une nouvelle « Den Kleinwagen 8 ») |
| Nimm Enno Sandmark das Auto weg | pas compris | geste fz_weg | montre son véhicule, ouvre « Auto ↔ Mitarbeiter » |
| Der Bus 5 ist wieder ganz | pas compris | geste fz_ganz | statut et pannes, ouvre les Ereignisse |
| Der Kombi 3 ist kaputt | à côté | geste fz_kaputt | conducteur du jour, véhicules libres, ouvre les Ereignisse |
| Mach mir einen Termin in der Werkstatt für den Bus 6 | à côté | geste termin | demande le jour |
| Wer hat kein Auto? | à côté | fz-f6 | les personnes sans véhicule |
| Welche Autos darf morgen keiner fahren? | à côté | fz-f8 | atelier, arrêt, TÜV dépassé |
| Hat Arvid Brachfeld einen Führerschein? | juste | fz-f4 | sa date |
| Wer hat sein Auto noch nicht unterschrieben? | à côté | fz-f2 | les remises sans Protokoll |
| Was kostet uns der Fuhrpark im Monat? | à côté | fz-f5 | les coûts du mois |
| Kann Joris Fernbach am Montag den Kleinwagen 8 haben? | juste | fz-f1 | libre ou non ce jour-là |

## Kraftstoff
| Phrase | Avant | Qui répond maintenant | Ce que Josan fait |
|---|---|---|---|
| Wer hat diese Woche zu viel getankt? | à côté | fuel-f5 | ce qui est auffällig |
| Lehn die Anfrage ab, zu teuer | à côté | geste tank_entscheiden | la plus ancienne, avec le motif dit, ouvre Kraftstoff |
| Lehn die Anfrage von Enno Sandmark ab, zu teuer | à côté | geste tank_entscheiden | la sienne |
| Gib die Anfrage von Linus Tannreich frei | à côté | geste tank_entscheiden | la sienne |
| Ist die Anfrage von Enno Sandmark ok? | à côté | fuel-f5 | auffällig ou non, sans montant |
| Erinner Arvid Brachfeld an seinen Beleg | juste | rappel (existant) | la nouvelle, après le Ja |
| Wem schulden wir noch Geld fürs Tanken? | à côté | fuel-f1 | les demandes qui attendent |
| Wer schuldet uns Geld? | juste | wi-f10 | « gehört nicht zu deinem Bereich » |
| Zieh Joris Fernbach das Geld vom Lohn ab | à côté | geste kf_lohn | ne retire rien, ouvre Kraftstoff |
| Was ist heute noch zu tun beim Tanken? | à côté | fuel-f1 | à décider, à vérifier, à réclamer |
| Schick die Belege an Lexoffice | à côté | geste kf_lex | n'envoie rien, ouvre Kraftstoff |
| Welche Belege sind noch nicht in Lexoffice? | à côté | fuel-f7 | dit que Josan ne lit pas cet état, et où il est |
| wieso kriegt der linus so viel tankgeld | à côté | fuel-f6 | ses demandes acceptées ; ne donne pas de raison |
| Was hat uns das Tanken diese Woche gekostet? | juste | fuel-f4 | par Baustelle |

## Material
| Phrase | Avant | Qui répond maintenant | Ce que Josan fait |
|---|---|---|---|
| Gib Enno Sandmark eine Warnweste | à côté | geste ausgabe_geben | dit que l'article n'existe pas ; avec un article connu, la sortie part après le Ja |
| Gib dem Neuen einen Helm | pas compris | geste ausgabe_geben | pareil ; article connu : demande le nom |
| Bestell zehn Warnwesten nach | pas compris | geste mt_bestellen | l'app ne commande pas, elle le dit |
| Haben wir noch Helme? | juste | mat-f12 | pas d'article de ce nom |
| Was hat Enno Sandmark alles von uns? | pas compris | mat-f4 | tout ce qu'il a |
| Hol das Funkgerät von Alba Testmann zurück | pas compris | geste mt_zurueck | article inconnu ; sinon qui l'a, ouvre Material-QR |
| Ein Funkgerät ist weg | pas compris | geste mt_defekt | article inconnu ; sinon stock et porteurs |
| Das Signalhorn ist kaputt | à côté | geste mt_defekt | pareil |
| Was brauch ich morgen für Musterstadt? | pas compris | mat-f1 | la sortie prévue |
| Reicht das Material für Montag? | juste | mat-f3 | oui, 1 position |
| Wer hat noch was, obwohl er nicht mehr da ist? | à côté | mat-f4 | les partis qui ont encore du matériel |
| Welche Rückgaben muss ich noch prüfen? | à côté | mat-f4 | les retours à vérifier |
| Nimm die Rückgabe an | à côté | geste mt_zurueck | les retours à vérifier, ouvre Material-QR |
| Wer hat die meisten Sachen? | à côté | mat-f4 | le classement |

## À savoir
- Les nouveaux gestes montrent les faits et ouvrent l'écran ; décider reste à la personne. Écrivent après le « Ja », comme hier : attribuer un véhicule, Termin, sortie de matériel. Aucun droit ne change. Rien ne part à Lexoffice.
- Joué jusqu'au bout : la Tankanfrage (390) ouvre Kraftstoff, la panne (1440) ouvre les Ereignisse, « Gib Enno Sandmark eine Warnleuchte » (1440) est écrit une seule fois, et un véhicule pour une personne sans permis est refusé avec la raison.
- Pas joué dans l'app : une attribution de véhicule qui réussit (le geste existait, son essai est vert), les autres profils du bureau, la voix.
- Essais : 9 nouveaux ; 6 013 verts sur 308 fichiers. 7 rouges, les mêmes sur zug17 sans mon lot (App.jsx et AssistentFrage.jsx épinglés, une feuille CSS).
- **Conflit à réunir** : avec c4/josan-auftraege-voll-1224 et c4/josan-uebersetzen-1224, dans handelnBuero.js et unterwegs.js. S2 a proposé de le faire.
