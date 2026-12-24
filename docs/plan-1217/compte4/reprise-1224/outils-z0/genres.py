import json,re,sys
R=json.load(open(sys.argv[1])); L=[r for r in R if r['note'] in('falsch','unverstanden')]
G=[('Refus « gehört nicht zu deinem Bereich » alors que c\'est son travail, ou le refus nomme un autre sujet','S1',r'abgelehnt|lehnt|ablehnung|verweigert|fremder bereich|fremdes thema|verwiesen|verweist auf lohn'),
('Un mot courant ou de dialecte pris pour un nom de personne ou d\'article','MA-1',r'personenname|person namens|sucht \w+ als person|als person|artikel gesucht|hält [„«]'),
('Un ordre reçoit une information, sans dire que rien n\'est fait','S2',r'wie (eine )?frage|als frage|nicht gesagt|sagt nicht|ohne hinweis|ohne zu sagen|nicht klar, dass|statt .*ohne hinweis'),
('Un extrait de manuel sans rapport','S1',r'handb'),
('Carte vide : « Öffnen und zeigen », « Nachricht » sans texte, « Krankmeldung » sans personne','S2',r'leere (karte|nachricht)|karte öffnen|karte zum senden einer krank|karte ohne|text fehlt|ohne text|leeres'),
('Message à la mauvaise personne, à la troisième personne, ou la phrase entière comme texte','S2',r'dritten? person|rohsatz|rohem|nachricht ohne empf|gewöhnliche nachricht|empfänger (nicht|unbekannt)|gefährliche karte: (nachricht|text|kundennachricht)|schickt piet nur'),
('Mauvais jour ou mauvaise période (mois → un jour, année → décembre, « Montag » passé, un jour sur deux)','S1 et MA-1',r'nur dezember|statt dezember|statt november|statt des ganzen jahres|januar 2027 v|als 01\.11|statt der gefragten kw|für kw 5\d|nur 26\.12|21\.12\. statt|29\.12\. statt|28\.12\. statt|22\.12\. ?gel|zeitraum|statt 26\.12|statt heute|als 25\.12|nur kw 5\d|jahresumsatz|geplante.*statt|vom 23\.12|heute statt montag|nimmt montag|ganzer? jahr|jahressumme|mittwoch 23'),
('Réponse fourre-tout : mes tâches dues, vue d\'ensemble, 80 décisions, Regelkreis','S1',r'fällige.* aufgabe|überfällige aufgaben|aufgabenliste|allgemeine übersicht|regelkreis|entscheidungen|offenen aufgaben|alle offenen'),
('Ouvre ou montre le Wochenplan entier au lieu de répondre','S1',r'wochenplan|wochenübersicht'),
('Ist-Zeiten : « sehe ich hier nicht » pour les heures d\'une personne ou d\'un mois','S1',r'ist-zeit'),
('Factures et paiements : toujours les semaines sans facture, ou la liste des clients','S1',r'rechnung|zahlung|kundenliste|kunden aus stamm|gutschrift|skonto|mahn'),
('Ordre d\'une autre sorte sur la carte (le contraire, ou une autre fiche)','S2',r'^karte|gegenteil|, karte '),
('Tankbeleg : créer, changer de voiture, de chantier, de date, annuler','S2',r'beleg|erstattung|umbuch'),
('Matériel : retour, réservation, réclamation, Mindestbestand, prix, location','S2',r'material|bestell|mindestbestand|reserv|bagger|miet|wareneingang|rückbuch|ausgabe'),
('Kilomètres, litres au prix, coûts par véhicule','S1',r'kilometer|liter|verbrauch|kosten je|km\b'),
('PSA : taille, donner, rendre, commander','S2 et S1',r'psa|schuhgröße|warnjack|warnwest|helm|stiefel|arbeitshose'),
('Santé et papiers : G25, attestation, fin de maladie (dire qui peut le voir)','S1',r'g25|krankschreib|bescheinigung|attest|gesundheits|sipo'),
('Correction en cours de phrase perdue (« X, ne Y »)','S2 et MA-1',r'korrigiert|selbstkorrektur'),
('Fahrgemeinschaft : changer de conducteur, de place, de point de rendez-vous','S2',r'fahrer|mitfahr|fahrt|treffpunkt|umweg|abholung'),
('QM : fermer, prolonger, rouvrir une Maßnahme, contrôle, audit','S2 et S1',r'maßnahme|mangel|audit|kontroll|schweregrad|prüfpunkt|verwarn|baustellen-stopp|abweichung')]
z=[];
for g,w,re_ in G:
    n=[r for r in L if re.search(re_,r['grund'],re.I)]; z.append((len(n),g,w))
z.sort(reverse=True); rest=[r for r in L if not any(re.search(x[2],r['grund'],re.I) for x in G)]
print(len(L),'ohne Gattung',len(rest))
for n,g,w in z: print(f'| {n} | {g} | {w} |')
if len(sys.argv)>2: [print('·',r['grund'][:110]) for r in rest]
