# MA-RECETTE : la liste des écrans du Mitarbeiter, tirée du code (routes MA_ADRESS_TABS, fenêtres des modules ma*, modales d'App.jsx) → le tableau de MA-TOTAL. O = ouvert dans l'app montée, sur la version d'avant ; - = pas encore ouvert.
L = """MA-1|Anmeldung|AuthGate.jsx|O
MA-1|Passwort vergessen|AuthGate.jsx|O
MA-1|Neues Passwort (lien reçu)|AuthGate.jsx|O
MA-1|Kein Netz à l'ouverture|AuthGate.jsx|-
MA-1|Première ouverture (coque)|ma/MaSchlank.jsx|O
MA-1|Ersteinrichtung, étape 1|App.jsx FirstLogin|O
MA-1|Ersteinrichtung, étape 2|App.jsx FirstLogin|O
MA-1|Heute|MaHeute.jsx|O
MA-1|Heute › Kontakte|MaHeute.jsx|O
MA-1|Heute › Hinweise|MaHeute.jsx|O
MA-1|Heute › Arbeit & Sicherung|MaHeute.jsx|O
MA-1|Heute › Dokumente|MaHeute.jsx|O
MA-1|Heute › Material|MaHeute.jsx|O
MA-1|Heute › Abweichung melden|MaAbweichungMelden|O
MA-1|Plan, semaine|Plan.jsx|O
MA-1|Plan › Schicht ouverte|Plan.jsx|O
MA-1|Schicht › Problem melden|Plan.jsx|O
MA-1|Schicht › Kann nicht|planGesten.js|O
MA-1|Schicht › Ablehnen, avec raison|planGesten.js|O
MA-1|Schicht › Nicht mitfahren|planGesten.js|O
MA-1|Schicht › Problem der Fahrt|planGesten.js|O
MA-1|Plan › Notfall|Plan.jsx|O
MA-1|Entzogene Schichten|EntzogeneSchichten.jsx|-
MA-1|Demande d'Ersatz reçue|MaPlan / cloche|-
MA-1|Team › Chats|TeamChats.jsx|O
MA-1|Team › Für dich|TeamFuerDich.jsx|O
MA-1|Team › Gesendet|TeamGesendet.jsx|O
MA-1|Team › Gruppe d'une Baustelle|TeamGruppe.jsx|O
MA-1|Team › Sakra-Kanal|TeamSakra.jsx|O
MA-1|Team › Schwarzes Brett|TeamBrett.jsx|O
MA-2|Stunden|Stunden.jsx|O
MA-2|Stunden › Tag|Stunden.jsx|O
MA-2|Stunden › Welche Wochen?|Stunden.jsx|O
MA-2|Stunden › Tag nachmelden|Stunden.jsx|O
MA-2|Stunden › Reklamieren|Stunden.jsx|-
MA-2|Schicht › Zeiten erfassen|Plan.jsx|O
MA-2|Tagesbericht (tous les statuts)|tagesbericht/|-
MA-2|Schicht › équipe du Sakra, anwesend/abwesend|Plan.jsx|O
MA-2|Schicht › Bautagebuch|BautagebuchEintrag.jsx|O
MA-2|LN › hochladen|Plan.jsx|O
MA-2|LN › ma liste (Sakra)|SakraLnSuivi.jsx|O
MA-2|Document ouvert, lire et signer|MaDokument|-
MA-2|Checkliste|SakraMappe|-
MA-2|PSA › liste de la Schicht|Plan.jsx|O
MA-2|PSA › Ausgabe unterschreiben|PsaAusgabeUnterschreiben.jsx|O
MA-2|Meine Unterschriften|MeineUnterschriften.jsx|O
MA-2|Material|MaterialMa.jsx|O
MA-2|Material › Scannen|MaterialScan.jsx|O
MA-2|Material › nach Baustelle|MaterialBlattBs.jsx|O
MA-2|Material › in Prüfung|MaterialBlattPr.jsx|O
MA-2|Material › photo du retour|MaterialBlattFoto.jsx|O
MA-2|Material › Übergabe|MaterialBlattUebergabe.jsx|O
MA-2|Material › Verlust melden|VerlustMaMelden.jsx|O
MA-2|Arbeitsunfall melden|ArbeitsunfallMelden.jsx|O
MA-2|Qualifikationen, Nachweis ajouté|ProfilMaquette.jsx|O
MA-2|Nachweis entfernen|ProfilMaquette.jsx|O
MA-3|Anträge|MaAntraege|O
MA-3|Urlaub|AntragModal|O
MA-3|Urlaub ändern|MaUrlaubAenderung.jsx|O
MA-3|Antrag zurückziehen|MaAntragZurueckziehen.jsx|O
MA-3|Krankmeldung|MaC2Einreichen.jsx|O
MA-3|AU nachreichen|MaAuNachreichen.jsx|O
MA-3|Gespräch|MaC2Einreichen.jsx|O
MA-3|Gespräch, dates proposées|GespraechTerminMaZeile.jsx|O
MA-3|Sonstiger Antrag|MaC2Einreichen.jsx|O
MA-3|Vorschuss|MaSonstigeAntraege.jsx|O
MA-3|Schicht-Tausch|MaSonstigeAntraege.jsx|O
MA-3|Check-in depuis Anträge|MaSonstigeAntraege.jsx|O
MA-3|Stellungnahme|MaStellungnahme|O
MA-3|Erklärung zur Qualität|MaNkErklaerungen|O
MA-3|Tank|TankMa.jsx|O
MA-3|Tank › Neue Anfrage|TankBlattNeu.jsx|O
MA-3|Tank › Ohne Anfrage getankt|TankNachtraeglich.jsx|O
MA-3|Tank › Mein Konto|TankBlattKonto.jsx|O
MA-3|Tank › Detail d'une demande|TankBlattDetail.jsx|O
MA-3|Tank › Beleg senden|TankBlattBeleg.jsx|O
MA-3|Tank › Chat Kraftstoff|TankBlattFil.jsx|O
MA-3|Tank › Beleg ouvert|TankBelegAkte.jsx|O
MA-3|Profil|ProfilMaquette.jsx|O
MA-3|Lohnabrechnung ouvrir, télécharger|ProfilMaquette.jsx|O
MA-3|Meine Dokumente, ouvrir|meineDokumente.js|-
MA-3|Unterkunft|ProfilMaquette.jsx|O
MA-3|Fahrgemeinschaft|ProfilMaquette.jsx|O
MA-3|Fahrzeug › Übernahme et Rückgabe|FahrzeugProtokollSheet|O
MA-3|Fahrzeug › Schaden melden|ProfilMaquette.jsx|O
MA-3|Fil avec une Abteilung|TeamFil.jsx|O
MA-3|Dispo-Faden|DispoFaden.jsx|O
MA-3|Neue Nachricht|NeuNachrichtBlatt.jsx|O
MA-3|Fil › Sprachnachricht|SpracheAufnahme|-
MA-3|Fil › pièce jointe ouverte|DateiVorschau|O
MA-3|Team › « + Antrag » : Anträge & Belege|AntraegeKnopf.jsx|O
MA-2|Team › « + Antrag » › Problem melden, choix|AntraegeKnopf.jsx|O
MA-3|Umfrage et Termin dans un fil|ChatUmfrage, ChatTermin|O
MA-3|Vollbild|TeamVollbild.jsx|O
MA-3|Benachrichtigungen (cloche)|NotificationBell.jsx|O
MA-3|Push aktivieren|pwa/|O
MA-3|Menü du nom|MaKopfTor.jsx|O
MA-3|Deine Lage|MaKopfTor.jsx|O
MA-3|Mein digitaler Zwilling|ZwillingMaAnsicht.jsx|O
MA-3|Frag Josan|AssistentFrage|O
MA-3|Suchen|MaC2Suche.jsx|O
MA-3|Tutorial de la page|SeitenFuehrung.jsx|O
MA-3|Installation de l'app|pwa/|-""".split("\n")
import sys
Z = [z.split("|") for z in L]; assert all(len(z) == 4 for z in Z); o = [z for z in Z if z[3] == "O"]
if __name__ == "__main__":
    print(f"**{len(Z)} écrans et fenêtres ; {len(o)} ouverts, {len(Z) - len(o)} MANQUE.**\n\n| Fenêtre | Total | Ouverts | MANQUE |\n|---|---|---|---|")
    for f in ("MA-1", "MA-2", "MA-3"):
        a = [z for z in Z if z[0] == f]; b = sum(z[3] == "O" for z in a); print(f"| {f} | {len(a)} | {b} | {len(a) - b} |")
    print("\n| Pour | Écran ou fenêtre | Dans le code | Ouvert avant |\n|---|---|---|---|")
    for f, n, c, s in Z: print(f"| {f} | {n} | `{c}` | {'FAIT' if s == 'O' else 'MANQUE'} |")
