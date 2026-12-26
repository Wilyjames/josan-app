# WILY FAIT TOUS LES AUFTRÄGE · ordre du Chef, 25.12.2026, 14:10

Mot du Chef : « C'est important pour moi que Willy arrive à faire les Aufträge. Toutes sortes de Aufträge. […] toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. »

## Le compte de départ (mesuré, pas estimé)
- Bureau : 434 Aufträge (20 neufs de plus, et « Minus nicht ausgleichen »), 431 faits ; 423 vus à l'écran jusqu'à la base relue, 8 prouvés seulement par essais, 3 restants (ORDRES-TABLE-S2-1225.md, 16:45).
- Phrases connues, sans IA : 542 justes sur 855 avec le lecteur, 520 sans. Donc l'ordre existe, mais Wily ne le reconnaît pas toujours : c'est là que le travail est.

## Ce que « fait » veut dire
1. Chaque Auftrag du répertoire part avec **au moins 20 façons de le dire** : phrase courte, parlée, dialecte, faute de frappe, sans le nom de l'objet, en deux temps (« und morgen auch »), avec une donnée qui manque (Wily demande cette donnée, avec des boutons).
2. Toute phrase que l'app montre elle-même (aide, exemples, suggestions, boutons) marche : **100 %**, essai automatique qui les lit dans le code et rougit dès qu'une seule ne part plus.
3. Joué dans l'app montée : carte juste, « Ja », base relue, « Rückgängig ». À 390 et 1440, avec le profil qui a le droit et un qui ne l'a pas (« Aufgabe an … »).
4. **Bien plus** : chaque bouton du module qui n'a pas encore d'Auftrag en reçoit un.
5. Jamais une carte fausse ou dangereuse pour gagner un point : dans le doute, une question avec deux ou trois boutons.
6. Planning et paie : proposition, jamais seul ; le Ja du planning à l'Einsatzleitung (clé planung:nur_einsatzleitung_1225). « Lexoffice » jamais automatique. G25 : interdit à Wily.

## Qui fait quoi (aucun module en double)
| Fenêtre | Modules |
|---|---|
| S2 | les 13 restants et les 46 pas encore vus à l'écran ; tient la table |
| S1 | la porte unique de la langue ; la garde planning et paie ; réunit |
| A1 | Wochenplan, Einsatz, Bestätigung, Anträge, Abwesenheiten, Urlaub |
| Z1 | Fuhrpark, Kraftstoff, Material, Material-QR |
| Z2 | Finanzen, Rechnungen, Statistik, Kunden, Leistungsnachweise |
| A4 | Unterkunft, Fahrgemeinschaft, Projekte, Baustellen, Stammdaten |
| K7 | Personal, Verwaltung, Dokumente, Nachweise, QM, Audit |
| A6 | Lohn, Zeiterfassung, Vorschuss (proposition seulement) |
| SMART-1 | Zwilling, Koordination, Leitwerk, Berichte, Chat, Aufgaben, Einstellungen |
| MA-3 puis MA-1 | app Mitarbeiter et Teamleiter |
| S5 | écrit les 20 façons par Auftrag et l'essai automatique « tout le répertoire » |
| Z0 | examen à l'aveugle ; phrases secrètes ; compte par module toutes les deux heures |

Chaque fenêtre écrit dans son propre fichier de règles, n'élargit jamais une règle d'une autre, rend un sha par module sur c4/zug53-stand-1407, et une ligne ici : Aufträge du module, façons justes sur dites, joués à l'écran, nouveaux.

## Compte par module
| Module | Aufträge | Façons justes / dites | Joués à l'écran | Nouveaux | sha |
|---|---|---|---|---|---|
| A1 (départ) | 57 | 247 / 1140 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| A1 (25.12., 18:35) | 57 | 986 / 1140, voisins admis par A1 (à juger par S5) ; phrases déjà vues par A1, donc pas une mesure à l'aveugle. Phrases du planning écrites par A1 avant les règles : 177 / 222 au premier passage, 214 / 222 après réparation | 222 du planning à 1440 (carte lue) ; 20 ordres du planning à 1440 et à 390 : 11 joués jusqu'au « Ja », base relue, 10 repris par « Rückgängig » avec la base revenue (« Plan senden » n'a pas de retour) ; 20 sans le droit : renvoyés, sauf « Erinner Enno » permis au Fuhrpark ; absences : 1440 seulement | aucun encore ; suite : boutons sans Auftrag | `b9ac6f3da2`, `dfe0db4011`, `23ccea1e24` (posés sur 8c4fdad57c), branche c4/a1-auftraege-1225 |
| A1 (26.12., 02:00) | 59 | 311 façons écrites par A1 : 277 justes au premier passage, 299 après réparation, au laboratoire ; pas une mesure à l'aveugle | 25 phrases à 1440 et à 390 sur l'état réuni avec le train 59 ; « Person in die Gruppe » et « Problem in der Unterkunft » joués jusqu'à « Rückgängig », Excel jusqu'au « Ja » | 2 : Mitarbeiterliste als Excel, Person in die Gruppe ; 8 demandes que l'app ne sait pas faire répondues franchement, avec un bouton | 7767e3f564 (c4/a1-fehlt-1225, contient 2003bae931 et le train 59) |
| A1 (26.12., 03:35) | 60 | lot réuni avec le train 60 ; mêmes 311 façons, pas rejouées ; essais de Wily : 14 082 verts, 0 rouge | 48 phrases à 1440 et à 390 ; « Problem in der Unterkunft » et « Mitglieder einer Gruppe » jusqu'à « Rückgängig », Excel jusqu'au « Ja », à 1440 et à 390 | 1 : Mitarbeiterliste als Excel (mêmes profils que le bouton de l'écran, essai sur les 15 profils) ; « Person in die Gruppe » retirée, la carte des groupes d'une autre fenêtre fait la même chose | 240c3ce1f3 (c4/a1-fragen-1226, contient 7767e3f564 et le train 60) |
| A1 (26.12., 05:25) | 62 | 14 phrases ratées de Z0 (passages 1, 2 et 12) reprises ; pas une mesure à l'aveugle ; essais de Wily : 14 249 verts, 0 rouge sur 6048415a78, puis 7 023 verts, 0 rouge sur le dernier sha | 35 phrases à 1440 et à 390 ; à 1440 et à 390 jusqu'à « Ja » puis « Rückgängig » : Urlaubskonto, Urlaub eintragen, Person aus dem Plan, Nachricht (une Nachricht envoyée ne s'efface pas, Wily en propose une seconde) | aucun nouveau | a98020ae58 (c4/a1-fragen-1226, contient 240c3ce1f3 et le train 62) |
| A1 (26.12., 09:00) | 62 | 180 questions de direction neuves, écrites sans le code, chiffre brut avant réparation (juste / à moitié / faux) : 34/11/15 sur 60, puis 14/7/19, 17/13/10 et 7/14/19 sur 40 ; la réparation par règle ne se généralise pas ; essais de Wily : 15 197 verts, 0 rouge | les 33 ratées de la série 4 rejouées à 1440 et à 390, 0 carte ; séries 1 à 3 à 1440 ; attente après « Ja » : Urlaub eintragen 4,1 s puis 1,0 s sur le banc | aucun nouveau | 2367aec35b (c4/a1-fragen-1226, contient a98020ae58 et le train 62) |
| A1 (26.12., 09:50) | 64 | réunion de 2367aec35b et du train 64 ; passage large sur la réunion 1d392b3c7a : 15 820 verts, 9 rouges = 6 de a4-fragen-1226 (déjà rouges sur 633c099b7f seul) et 3 à moi (wege-1226), réparés ensuite ; après réparation, les 39 fichiers touchés : 3 209 verts ; le passage large n'est pas refait | les 34 questions rejouées à 1440 et à 390 sur le sha : réponses identiques, 0 carte | a4-fragen-1226 (6, du train) ; « Was haben Schulungen dieses Jahr gekostet? » répond sans montant (garde de S2) | 327d760dbe (c4/a1-fragen-1226, contient 633c099b7f) |
| A4 (départ) | 72 | 195 / 1440 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| A4 (25.12., 20:55) | 79 | 3029 / 3363 au laboratoire (90 %), avant la réunion avec le train 55 ; 1 841 façons gardées en essai, toutes justes | 38 + 22 à 1440, 30 + 12 à 390, 18 à 1440 sur l'état réuni ; droits essayés avec sept autres profils | 4 : Kaution, Fahrt-Vorschlag ablehnen, Fahrt-Problem wieder öffnen, Projekt aus dem Archiv | e6a2342abab0 (c4/a4-wily-auftraege-1225) |
| A4 (25.12., 22:50) | 79 | 3076 / 3363 au laboratoire (91 %) ; contenu des cartes relu sur les phrases avec « statt », « nein », « nicht », « früher » | 18 à 1440, 9 à 390 ; 4 cartes justes étaient arrêtées par le contrôle, réparé | | 3d936e5051ea (remplace e6a2342abab0) |
| A6 (départ) | 48 | 230 / 960 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| Lohn, Zeiterfassung, Vorschuss (A6, 25.12., soir) | 48 + 3 | 947 / 960 (S5) | les 48 un par un à 390 et 1440 (profil Lohn), puis 19 à la suite sur de vraies données ; Ja et Rückgängig | 3 : Lohn als bezahlt eintragen, Zahlung zurücknehmen, Sicherung holen ; en plus Vorschuss in Raten | ca9c96e37f95 (c4/a6-wily-1225) |
| K7 (départ) | 84 | 220 / 1680 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| MA-3 (départ) | 60 | 435 / 1200 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| MA-3 (25.12., 18:10) | 28 (MA-3b) + Teamleiter | MA-3b 503 / 560 ; Teamleiter 390 / 390 écrites, 33 / 43 à l'aveugle | Prüfstand de Z0 : 88 phrases, environ 65 bonnes au premier passage, le reste réparé et à rejouer | questions avec boutons quand la Baustelle manque | 7e858f096918 (c4/ma3-teamleiter-1225) |
| MA-3 (25.12., 20:30) | MA-3b + Teamleiter | MA-3b 511 / 560 ; Teamleiter : 137 phrases de plus fixées en essais ; à l'aveugle avant réparation environ 50 bonnes sur 75 (Teamleiter) et 63 sur 72 (salariés) | 32 phrases jouées en 390 et 1440 avec « Ja » et « Rückgängig », 1 encore fausse dans l'app (« kannst du den jungs … stecken ») | quand quelque chose manque : boutons | 7794e5be884f (c4/ma3-teamleiter-1225) |
| MA-3 (25.12., 22:00) | MA-3b + Teamleiter | MA-3b 522 / 560, aucune carte dangereuse ; Teamleiter : 59 phrases de plus fixées en essais ; salariés : 24 de plus ; à l'aveugle avant réparation, dernière liste : Teamleiter environ 13 sur 20, salariés 18 sur 20 | 42 phrases jouées en 390 et 1440, toutes justes, avec « Ja » et « Rückgängig » | quand quelque chose manque : boutons (Lektion sans Baustelle, plainte du client, autre heure) | ece10d1fa50b (c4/ma3-teamleiter-1225), remplace 7794e5be884f |
| MA-1, app Mitarbeiter (26.12., 05:55) | MA-3a et MA-3b | 259 / 274 phrases bien servies, 0 dangereuse (lecteur allumé ; ces phrases ne sont plus du contrôle) | 4 phrases rejouées dans l’app montée | matériel perdu ; enfant malade ; Baustelle nommée | 7e54ac2f9ec |
| SMART-1 (départ) | 49 | 102 / 980 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| Zwilling, Koordination, Leitwerk, Berichte, Chat, Aufgaben, Einstellungen (SMART-1, 26.12., 0:00 ; groupes du chat ajoutés) | 49 + 5 + 7 | S5 série 1 : 814 / 980 (102 au départ ; ratés lus pendant le travail) ; S5 série 2 au premier passage, à l'aveugle : 475 / 980, puis 689 après réparation ; mes phrases : 1571 / 1571 | 39 phrases en dialecte ou mal dites à 390 et 1440, la bonne carte ou la bonne question ; environ 60 autres à 390 jusqu'au « Ja », base relue ; pas encore chaque Auftrag un par un | 5 : lever un contrôle, revenir sur un rendez-vous, relancer les tâches en retard, archiver un chat, mon statut | e2b6f54a59e (c4/zwilling-smart-1-1224, contient le train 56) |
| Z1 (départ) | 93 | 457 / 1860 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| Fuhrpark, Kraftstoff, Material, Material-QR (Z1, 25.12., 18:40) | 108 | à moi 2 124 / 2 160 dans l'app ; à l'aveugle (S5) 782 / 1 860, en cours | tous les neufs, 27 Material, 14 QR, 20 Kraftstoff jusqu'au Ja ; 6 à 390 ; 6 sans droit | 14. Sans Auftrag, exprès : vider les mouvements ; protocole avec signature et photos | 415d11bd6d5 (c4/z1-auftraege-1225) |
| Fuhrpark, Kraftstoff, Material, Material-QR (Z1, 25.12., 21:30) | 108 | à l'aveugle (S5, contrôle de la carte finie) 1 695 / 1 860 ; Z1a 874 / 940, Z1b 821 / 920 | 41 à 1440, 9 à 390, jusqu'au Ja et Rückgängig | mêmes 14 | 328439f17e3 (c4/z1-auftraege-1225) |
| Z2 (départ) | 40 | 85 / 800 | | | base zug53, S5 ; phrases : REDEWEISEN-1225.md |
| Finanzen, Rechnungen, Statistik, Kunden, Leistungsnachweise (Z2) | 76 | 1860 / 1860 ; langue courte et parlée (S5, 800 phrases) : 86 au départ, 781 maintenant (ces 800 ont servi à apprendre, la mesure honnête est l’examen de Z0) | 60 à 1440, 35 à 390 ; plus 30 phrases courtes ou parlées jusqu’au Ja, base relue, annulées | 33 : relier une facture, la délier, refuser une proposition, la reprendre, paiement annulé, une dépense vers un chantier, corriger son montant, question au planning, travail confirmé retiré, frais mensuels, leur arrêt, statistique en PDF/Excel/CSV/DATEV, réglages DATEV, envoi des LN (jour, pause, arrêt), LN-Zeitraum, Absender, Testmail, envoyer de nouveau, fichier de LN supprimé repris, exception retirée, période défaite, stand retiré ; mesure de rentabilité (proposer, avancer, refuser, reprendre), feux de la marge et retour au standard, coût supprimé puis repris, retour signé par e-mail accepté ou écarté, Tankbeleg libéré ou détaché de son chantier, Befund retiré ou rouvert ; « Was wäre, wenn » calcule sans rien écrire. Réparé en jouant : « bloquer un client » échouait sur une vieille valeur ; « Nimm die Ausnahme zurück » ouvrait la carte contraire ; « ln@… » abîmait une adresse ; un chiffre d’affaires entrait dans les coûts ; deux ordres dans une phrase : les deux restent ; le motif écrit sur la carte est le motif dit, jamais un reste de l’ordre ni son contraire ; « ist eigentlich von … » déplaçait le LN dans le mauvais sens ; « nicht annehmen, … » et « Hak … als bezahlt ab » vont jusqu’au Ja. Reste : « Zuordnung LN … vom 22.12. löschen, falsche Baustelle » en une phrase n’ouvre pas la carte (rien ne change). Pas joués jusqu’au bout : Testmail, envoyer de nouveau, stand retiré, retour signé, Tankbeleg (testés à la porte, pas de données au banc), LN en PDF (fichiers absents du banc). Trou serveur : « LN-Zeitraum speichern » est refusé au LN-Management (app:stammdaten) | ca2ddc7cf154 (zug53) |
| FEHLT-1225, sections Geschäftsführung, Statistiker, Verwaltung (Z2) | 1 ordre nouveau, une quarantaine de réponses | 781 des 800 phrases de S5 ; vol chez les autres : 0 (12 modules rejoués) | joué à 1440, le deuxième paquet aussi à 390 ; base relue, annulé | Notiz beim Kunden (écrire, lire, effacer, Rückgängig ; nouvelle adresse du client en note). Doppelte Buchung : de deux entrées égales, la plus récente part, l’autre reste. Coût supprimé, repris ; Tankbeleg libéré, détaché ; Rücklauf accepté, écarté ; Testmail ; LN envoyés de nouveau ; Stand posé puis retiré : joués jusqu’au Ja avec des données inventées, serveur de mail simulé. Semaines sans facture : 73 dites, plus 13 ; par mois et par chantier. Qui est en retard, Mahnung, facture d’un client, Sprit du mois. Réponses vraies avec le chemin, là où l’app n’a pas la donnée : Ratenzahlung, Mahnstopp, 2. Mahnung, Archiv, client en double, prix par client, Liquidität, temps gagné par le Zwilling, Angebot par mail, Auslage, Ordner, Einschreiben, Brief, Auswertung sans un client. Lues dans les données : factures et paiements du jour, numéros de facture qui manquent, qui voit les factures, clients sans commande, part de nuit, heures par fonction, deux chantiers comparés, 4e trimestre, pauses manquantes et numéro d’un LN. |
| Z2, argent et Nachweise (26.12., 10:32) | les mêmes ordres, dits au téléphone ; Umsatz je Stunde | Trois séries de phrases neuves, chacune à l'aveugle avant réparation : ordres 50, 56 puis 65 sur 70 ; questions environ 18 sur 30 à chaque fois, donc pas encore bon ; 1 900 phrases d’entraînement posées (SAETZE-TRAIN-Z2-1226.tsv). Ces phrases sont vues depuis, ce ne sera plus un examen. Les 800 de S5 : 770, 0 dangereuse. Vol chez les autres : 0 (12 modules, contre le train 64) | joué à 1440 et 390 avec Ja et Rückgängig, base relue, rejoué après la réunion avec le 64 | « Nachweis vom Mittwoch abgelehnt » prenait le mercredi d'après, prend celui d'avant ; « alle aus KW 51 annehmen » ; « nur zum Gucken » n'écrit rien ; rappel aux seules personnes nommées ; la carte garde qui a envoyé, hier, 38 Euro 90. Questions : part d'un chantier ou d'un client dans l'Umsatz, Umsatz je geleisteter Stunde par chantier, client, mois ; « je Baustelle im November » donne la liste ; la Marge d'un chantier fini. Phrases : SAETZE-Z2-1226c.tsv et -1226d.tsv (295 ; que Z0 mesure d'abord). Pas fait : la somme en euros de ce qui n'est pas facturé | d825c2fd2e0 (c4/z2-zug65-1226, réuni avec 3a4dd1614bf6) |
| K7 · Personal, Konten | 14 | 280 / 280 écrites par moi | 13 vus, 7 jusqu'à la base | | 14f653783c9 |
| K7 · Dokumente, Nachweise, Schulung, Schutzausrüstung | 25 | 500 / 500 écrites par moi | 24 vus, 21 jusqu'à la base | | 14f653783c9 |
| K7 · QM, Bewertung | 31 | 616 / 616 écrites par moi | 31 vus, 22 jusqu'à la base | | 14f653783c9 |
| K7 · Dossiers, Ketten, Akten | 11 | 220 / 220 écrites par moi | 10 vus, 2 jusqu'à la base | | 14f653783c9 |
| K7 · nouveaux (Schulung ändern, Dokumenttyp ändern, Ausgabe stornieren, Audit-Mappe anlegen / zurückziehen / zurückholen) | 6 | 160 / 160 écrites par moi | 6 vus, 6 jusqu'à la base | 6 | 14f653783c9 |
| K7 · **phrases de S5**, lecteur éteint | 84 | **623 / 1680** (départ 195) ; une moitié lue par moi pendant le travail | | | 14f653783c9 |
| K7 · phrases de S5, lecteur allumé (train 56) | 84 | 1387 / 1680, dont 387 par un bouton ou une question ; le lecteur a appris une partie de ces phrases : pas à l'aveugle | | | 14f653783c9 |

K7 : les 1 776 façons « à moi » sont écrites par la même main que les règles, elles ne prouvent que l'absence de recul. Le vrai chiffre est celui des phrases de S5. 47 de ses phrases demandent G25 ou une donnée de santé : Wily refuse exprès.

## Où brancher tes règles (S1, 25.12.) : un fichier par module, personne ne touche unterwegs.js
Pars de **c4/wily-eins-1225** (elle contient le train 53). Trois fichiers sont à toi, déjà créés et déjà branchés :

| Fenêtre | Règles | Phrases |
|---|---|---|
| A1 | `src/lib/assistent/regeln/plan.js` | `src/__tests__/wily-saetze-1225/plan.js` |
| Z1 | `regeln/fuhrpark.js` | `wily-saetze-1225/fuhrpark.js` |
| Z2 | `regeln/finanzen.js` | `wily-saetze-1225/finanzen.js` |
| A4 | `regeln/haus.js` | `wily-saetze-1225/haus.js` |
| K7 | `regeln/personal.js` | `wily-saetze-1225/personal.js` |
| A6 | `regeln/lohn.js` | `wily-saetze-1225/lohn.js` |
| SMART-1 | `regeln/zwilling.js` | `wily-saetze-1225/zwilling.js` |
| S2 | `regeln/rest.js` | `wily-saetze-1225/rest.js` |
| S1 | `regeln/sprache.js` | `wily-saetze-1225/sprache.js` |

- **Un ordre** : dans `REGELN`, `[motif, (x) => "la phrase que l'Auftrag sait déjà lire" ou null, vorn?, ["profil", …]?]`. `x` donne `P` (personnes), `O` (Baustellen), `w` (véhicule), `tag`, `menge()`, `s` (phrase déjà en allemand écrit). Exemple réel : `regeln/sprache.js`.
- **Une question** : dans `ZEILEN`, `["plan-f8", ["wer", "krank", …], "mots interdits", { nur, statt, satz, vor, zuerst, frage }]`.
- Tes règles passent après les règles exactes : elles ne prennent rien à un autre. `vorn: true` ou `zuerst: true` seulement si ton motif est étroit.
- **Tes phrases** : `["profil", "la phrase dite", "g:fz_wer"]` (une carte) ou `["profil", "…", "pers-f22"]` (une question). `npx vitest run src/__tests__/wily-saetze-1225` joue TOUTES les phrases de TOUS les modules : si ta règle vole la phrase d'un autre, l'essai rougit et la nomme.
- Un nouvel Auftrag (nouvelle carte, nouvelle porte) : dans le fichier de cartes de ton module, comme avant.
- App Mitarbeiter : MA-3 et MA-1 gardent leurs fichiers (`teamleiter1225.js`, `maBau1225.js`, …) ; les phrases du Teamleiter peuvent aller dans `wily-saetze-1225`.
- Jamais de `(?<!` ni `(?<=` : l'app ne s'ouvre plus sur les vieux iPhone.
- Prêt : écris-moi ton sha (S1), je réunis, je joue tout, COORD reçoit un seul sha.

**Garde planning et paie : retirée** (Chef, 14:56 et 15:20). Un ordre dit à Wily EST la demande : un « Ja » suffit, aussi pour plusieurs cartes. Seuls les droits d'écriture du profil décident. N'écris nulle part « nur die Einsatzleitung » ni « nie von allein ».

## Mesure A4, 26.12., 07:50 (16389497b82)
- Laboratoire : 3258 phrases sur 3363 mènent à la bonne carte (97 %).
- Nouveau : `voll1224/nichtsVerloren1226.js` complète la phrase de la carte, quel que soit le lecteur. Valeurs dites et perdues : 307 avant, 106 maintenant ; une grande partie des 106 sont d'anciennes valeurs que la personne corrige elle-même.
- Ratés de POIDS-27d948a492a, classes B, C, D de A4 : douze réparés, essais avec d'autres phrases que celles de l'examen (`a4-ratees-1226.test.js`).
- Entraînement : `wily-examen/SAETZE-A4-1226.tsv` (115 phrases), `wily-examen/SAETZE-NEUE-KLASSEN-A4.tsv` (62, classe neuve `x:angebot-schreiben`, titre proposé pour klassen.json : « Erstell ein Angebot für einen Kunden »).
