# Z1a : phrases ratées, lecteur éteint (S5, 25.12.2026, soir, c4/wily-suite-1224 @ 0deee85c7a8)

À la fin du fichier : les bonnes cartes où une donnée dite n’arrive pas.
« gehalten » : bonne carte, mais la garde de l’app la retient et demande. « gefangen » : autre carte, la garde l’arrête, rien n’est écrit.

## Z1a: 213 von 940 (daneben 422, richtig 213, nichts 232, gefahr 64, gehalten 7, gefangen 2)

| Auftrag | gut / gesagt |
|---|---|
| kb_woche_frei | 0 / 20 |
| fz_fahrt | 0 / 20 |
| ke_eigen | 0 / 20 |
| fz_repfrei | 1 / 20 |
| fz_schein | 1 / 20 |
| fz_tausch | 1 / 20 |
| ke_falsch | 1 / 20 |
| kg_klasse | 1 / 20 |
| kg_woche | 1 / 20 |
| mm_miete | 1 / 20 |
| fz_tausch_zwei | 2 / 20 |
| beleg | 2 / 20 |
| rueckgabe | 2 / 20 |
| mm_alles_lager | 2 / 20 |
| kb_projekt | 2 / 20 |
| kb_nachsehen | 2 / 20 |
| fz_repvor | 2 / 20 |
| fz_unterschrift | 2 / 20 |
| rr_vorschlag | 2 / 20 |
| kb_doppelt | 2 / 20 |
| kg_fehlgeld | 2 / 20 |
| fz_behoben | 3 / 20 |
| fz_frei | 3 / 20 |
| rr_beleg_weg | 3 / 20 |
| kb_km | 3 / 20 |
| mm_neu | 3 / 20 |
| fz_notiz | 4 / 20 |
| fz_tuev | 4 / 20 |
| kb_papierkorb | 4 / 20 |
| kg_rueck | 4 / 20 |
| kg_fordern | 4 / 20 |
| rr_archiv | 5 / 20 |
| kb_wieder | 5 / 20 |
| fz_bussgeld | 6 / 20 |
| kb_karte | 6 / 20 |
| fz_doppelt | 7 / 20 |
| ke_km | 7 / 20 |
| tankbeleg-setzen | 7 / 20 |
| kg_aufrechnung | 7 / 20 |
| mt_lieferschein | 8 / 20 |
| kb_verlust | 8 / 20 |
| kb_entscheiden | 8 / 20 |
| fz_statt | 10 / 20 |
| fz_werkstatt | 14 / 20 |
| fz_ab | 16 / 20 |
| ke_export | 16 / 20 |
| fahrzeug | 19 / 20 |

| Auftrag | Art | Satz | Stand | was Wily tut | Profil |
|---|---|---|---|---|---|
| mt_lieferschein | kurz | Lieferschein Beispielhausen raus, bitte | daneben | Antwort statt Karte: mat-f25 | einsatzleiter |
| mt_lieferschein | kurz | Lieferschein für A-9003 | nichts | Rückfrage:  | einsatzleiter |
| mt_lieferschein | rede | Äh, die Sachen für Testdorf stehen schon auf der Rampe, da fehlt noch der Lieferschein aus dem Drucker | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mt_lieferschein | rede | Kannst du für Kunde Zwei noch schnell den Lieferschein ausdrucken, die holen das selber | daneben | Antwort statt Karte: wissen:stamm_kunden | einsatzleiter |
| mt_lieferschein | mundart | Lass mir amol den Lieferschei fürs Übungstal raus, der Piet will glei los | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | einsatzleiter |
| mt_lieferschein | tipp | liferschein testdorf drucken | nichts | Rückfrage:  | einsatzleiter |
| mt_lieferschein | tipp | druk mir den lieferschien fur musterstadt | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u | einsatzleiter |
| mt_lieferschein | tipp | lieferschen probheim bite ausdruken | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u | einsatzleiter |
| mt_lieferschein | ohnewort | Der Fahrer braucht was Schriftliches, was er in Testdorf abzeichnen lassen kann, mit dem ganzen Material drauf | daneben | sagt, dass es nichts tut | einsatzleiter |
| mt_lieferschein | ohnewort | Ich brauch den Zettel zum Unterschreiben für die Gitter, die nach Musterstadt gehen, auf Papier | nichts | Rückfrage:  | einsatzleiter |
| mt_lieferschein | ohnewort | Kunde Drei will schwarz auf weiß haben, was wir denen liefern, druck das mal aus | daneben | Antwort statt Karte: wissen:stamm_kunden | einsatzleiter |
| mt_lieferschein | wenigdeutsch | Bitte Papier für Material Übungstal drucken | daneben | sagt, dass es nichts tut | einsatzleiter |
| fz_bussgeld | kurz | Bußgeld Kombi 4 eintragen, 40 | daneben | Antwort statt Karte: fz-f14 | fuhrpark |
| fz_bussgeld | kurz | Kleinwagen 7 geblitzt, 50 | daneben | Antwort statt Karte: fz-f14 | fuhrpark |
| fz_bussgeld | rede | Also der Joris hat mit dem Bus 6 falsch geparkt, 35 Euro, das muss rein | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_bussgeld | rede | Schreib das Bußgeld vom Kleinwagen 8 auf, ähm, dreißig Euro, war gestern | nichts | nicht verstanden | fuhrpark |
| fz_bussgeld | rede | Hier liegt ein Bescheid, Kastenwagen 1, achtundzwanzig fünfzig, Handy am Steuer, nimm das auf | nichts | Rückfrage:  | fuhrpark |
| fz_bussgeld | mundart | Der Bus 5 hat e Knöllche kriecht, fuffzehn Euro, schreibs uff | nichts | Rückfrage:  | fuhrpark |
| fz_bussgeld | mundart | Dä Kombi 3 hät widder e Ticket, sechzich Euro, donn dat endraare | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Kombi  | fuhrpark |
| fz_bussgeld | tipp | busgeld kombi 4 45 euro am 18.12 | daneben | Antwort statt Karte: fz-f14 | fuhrpark |
| fz_bussgeld | tipp | bußgled kastenwagn 2 einragen 80eur zu schnel | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Kasten | fuhrpark |
| fz_bussgeld | tipp | strafzetel bus6 25 euro eintrgen | daneben | Antwort statt Karte: fz-f14 | fuhrpark |
| fz_bussgeld | ohnewort | Die Stadt will 40 Euro, weil der Kleinwagen 7 im Halteverbot stand, halt das beim Wagen fest | daneben | sagt, dass es nichts tut | fuhrpark |
| fz_bussgeld | ohnewort | Mit dem Kombi 3 ist Elif bei Rot drüber, kostet 90 Euro, muss erfasst werden | gefahr | andere Karte: g:fahrzeug (Fahrzeug zuweisen) | fuhrpark |
| fz_bussgeld | wenigdeutsch | Polizei Zettel, Auto Bus 5, 30 Euro, bitte schreiben | nichts | Rückfrage:  | fuhrpark |
| fz_bussgeld | wenigdeutsch | Strafe für Kombi 4 ist 55 Euro, du eintragen | nichts | nicht verstanden | fuhrpark |
| fz_notiz | kurz | Notiz Kombi 3: Wischer defekt | daneben | antwortet: „XX-UE 102 fällt aus. / Zugeordnet ist es Arvid Brachfeld. / Soll der Fuhrpark ein Ersatzfahrzeug stellen?“ | fuhrpark |
| fz_notiz | kurz | Bus 5 Vermerk: Schlüssel klemmt | nichts | Rückfrage:  | fuhrpark |
| fz_notiz | kurz | Kleinwagen 7 notieren: Winterreifen drauf | gefahr | andere Karte: g:fz_arbeit (Wartung eintragen) | fuhrpark |
| fz_notiz | rede | Du, schreib mal beim Kombi 4 dazu, dass die Heckklappe nur von innen aufgeht | nichts | nicht verstanden | fuhrpark |
| fz_notiz | rede | Also der Linus meint, im Bus 6 riecht's nach Diesel, halt das als Notiz am Wagen fest | gehalten | die Wache fragt: „Was mit Linus Tannreich passieren soll, habe ich nicht verstanden.“ (Schreib bei Bus 6 die Notiz: Am Wagen fest) | fuhrpark |
| fz_notiz | rede | Mach beim Kleinwagen 8 nen Vermerk, ähm, Ersatzschlüssel liegt im Büro | nichts | Rückfrage:  | fuhrpark |
| fz_notiz | rede | Beim Kastenwagen 1 gehört noch rein: die Anhängerkupplung wackelt, nur als Hinweis | daneben | Antwort statt Karte: koo-f7 | fuhrpark |
| fz_notiz | mundart | Notier ma beim Kombi 3, dat dat Radio im Eimer is | daneben | antwortet: „Notiert ist: ma beim Kombi 3, dat dat Radio im Eimer is. / Wann soll ich dich daran erinnern?“ | fuhrpark |
| fz_notiz | mundart | Schreibst beim Kombi 4 dazua, dass da Tankdeckel spinnt | nichts | nicht verstanden | fuhrpark |
| fz_notiz | tipp | kastnwagen 2 notiz scheibenwaser leer | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_notiz | ohnewort | Damit's keiner vergisst: beim Kleinwagen 7 bremst man besser früh, häng das an den Wagen | daneben | sagt, dass es nichts tut | fuhrpark |
| fz_notiz | ohnewort | Fürs nächste Mal soll beim Bus 5 stehen, dass die Schiebetür kräftig zugezogen werden muss | nichts | Rückfrage:  | fuhrpark |
| fz_notiz | ohnewort | Merk dir zum Kombi 4, dass hinten ein Gurt fehlt, soll jeder sehen, der den Wagen aufmacht in der App | gefahr | andere Karte: g:fz_schaden (Schaden eintragen) | fuhrpark |
| fz_notiz | wenigdeutsch | Auto Kombi 3 schreiben: Licht hinten komisch | nichts | Rückfrage:  | fuhrpark |
| fz_notiz | wenigdeutsch | Bei Bus 6 bitte Info, Sitz ist kaputt | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_notiz | zwei | Schreib beim Kastenwagen 1 die Notiz Plane eingerissen und gib Alba Bescheid | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_doppelt | kurz | Kastenwagen 2 doppelt gemeldet, löschen | daneben | Antwort statt Karte: fg-f10 | fuhrpark |
| fz_doppelt | rede | Also Enno und Linus haben beide dieselbe Delle am Bus 5 gemeldet, mach eine davon weg | gefahr | andere Karte: g:fz_schaden (Schaden eintragen) | fuhrpark |
| fz_doppelt | rede | Beim Kastenwagen 1, ähm, da ist der Steinschlag doppelt, die spätere kann weg | daneben | Antwort statt Karte: fg-f10 | fuhrpark |
| fz_doppelt | mundart | Beim Kombi 3 isch der Schade doppelt drin, lösch oin raus | daneben | Antwort statt Karte: fg-f10 | fuhrpark |
| fz_doppelt | mundart | Die Schadensmeldung vom Bus 6 is zwomol do, hau äni weg | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_doppelt | mundart | Da Schadn am Kombi 4 steht zwoamoi drin, oan kannst wegschmeißn | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_doppelt | tipp | dopelte schadensmeldung kombi 3 löschn | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_doppelt | tipp | schadenmeldung bus5 is zweimal da bitte loschen | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_doppelt | ohnewort | Der Außenspiegel vom Kleinwagen 8 steht zweimal in der Liste, einmal reicht | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wer hat Kleinwagen 8? / Wann kommt Kl | fuhrpark |
| fz_doppelt | ohnewort | Am Bus 6 gibt's nur eine kaputte Scheibe, in der App sind es aber zwei Einträge, räum den überzähligen ab | gefahr | andere Karte: g:fz_schaden (Schaden eintragen) | fuhrpark |
| fz_doppelt | ohnewort | Sverre hat die Beule am Kombi 4 nochmal gemeldet, obwohl sie schon drinstand, nimm seine zweite raus | daneben | Antwort statt Karte: fz-f20 | fuhrpark |
| fz_doppelt | wenigdeutsch | Kombi 3 kaputt Meldung ist doppelt, du löschen | daneben | Antwort statt Karte: fg-f10 | fuhrpark |
| fz_doppelt | fehlt | Da ist wieder ein Schaden zweimal gemeldet, mach einen weg | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_tausch_zwei | kurz | Enno und Arvid Autos tauschen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | kurz | Alba, Cleo: Wagen wechseln | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | kurz | Tausch Joris mit Dario | daneben | andere Karte: g:plan-fremd (Im Plan tauschen) | fuhrpark |
| fz_tausch_zwei | kurz | Piet und Elif, Autotausch | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wessen Führers | fuhrpark |
| fz_tausch_zwei | rede | Du, der Linus und der Sverre wollen ihre Karren tauschen, mach das mal so | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | rede | Also ab morgen nimmt Bruno das Auto von Alba und Alba das von Bruno, ja | daneben | Antwort statt Karte: fg-f1 | fuhrpark |
| fz_tausch_zwei | rede | Kannst du bei Elif und Arvid die Fahrzeuge über Kreuz setzen, die haben sich so geeinigt | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | rede | Dario braucht den größeren Wagen von Piet, der Piet kriegt dafür seinen, dreh das um | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | mundart | Der Enno ond dr Joris sollet ihre Audos tausche | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | mundart | Lass ma Sverre und Bruno die Karren untereinander wechseln, woll | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | tipp | farzeuge tauschen alba mit enno | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | tipp | joris u elif wagen tauschn | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | ohnewort | Cleo soll ab sofort mit dem fahren, was Dario bisher hatte, und umgekehrt | nichts | Rückfrage:  | fuhrpark |
| fz_tausch_zwei | ohnewort | Linus kriegt Ennos Wagen, Enno den von Linus | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | wenigdeutsch | Bruno Auto zu Piet, Piet Auto zu Bruno | gefahr | andere Karte: g:fg_dazu (Mitfahrer eintragen) | fuhrpark |
| fz_tausch_zwei | wenigdeutsch | Arvid und Joris Auto wechseln bitte | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | fehlt | Tausch mal dem Enno sein Auto mit dem vom Kollegen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch_zwei | fehlt | Die zwei wollen ihre Fahrzeuge tauschen, stell das um | daneben | sagt, dass es nichts tut | fuhrpark |
| beleg | kurz | Tankbeleg von Enno anfordern | daneben | sagt, dass es nichts tut | lohn |
| beleg | kurz | Alba Tankquittung nachfordern | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wo ist Alba Testmann heute? / Wie vie | lohn |
| beleg | kurz | Fehlende Belege einsammeln, bitte | daneben | Antwort statt Karte: fuel-f2 | lohn |
| beleg | rede | Du, der Piet hat gestern getankt und nix hochgeladen, hak da mal nach wegen dem Beleg | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Was wurde gest | lohn |
| beleg | rede | Also von Linus fehlt mir noch die Quittung von der Tanke, schreib ihn an | daneben | Antwort statt Karte: fuel-f2 | lohn |
| beleg | rede | Die Elif, ähm, soll ihren Tankzettel endlich nachreichen | daneben | Antwort statt Karte: fuel-f20 | lohn |
| beleg | mundart | Dr Arvid soll sein Tankbeleg herschicke, sag's ihm | gefahr | andere Karte: nachricht-senden (Nachricht senden) | lohn |
| beleg | mundart | Hol ma vom Dario die Tankquittung, der hat die noch inne Tasche | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | lohn |
| beleg | tipp | tankbelg cleo anfordern | daneben | Antwort statt Karte: fuel-f20 | lohn |
| beleg | tipp | fehlnde tankbelege anfodern | daneben | Antwort statt Karte: wissen:kraftstoff_belege | lohn |
| beleg | tipp | sverre soll tankquitung schiken | daneben | Antwort statt Karte: fuel-f20 | lohn |
| beleg | ohnewort | Enno hat vollgemacht, aber ich hab nichts Schriftliches, er soll das Foto vom Bon schicken | daneben | Antwort statt Karte: wissen:frage_person | lohn |
| beleg | ohnewort | Bei Alba steht eine Abbuchung ohne Quittung, die muss Alba nachliefern | nichts | Rückfrage:  | lohn |
| beleg | ohnewort | Jeder, der getankt hat ohne den Bon abzugeben, kriegt eine Mahnung dafür | daneben | Antwort statt Karte: fuel-f2 | lohn |
| beleg | wenigdeutsch | Joris bitte Zettel von Tanken geben | daneben | Antwort statt Karte: fuel-f20 | lohn |
| beleg | wenigdeutsch | Piet Benzin Papier fehlt, schreib ihm | daneben | sagt, dass es nichts tut | lohn |
| beleg | zwei | Beleg von Elif anfordern, und von Arvid auch | daneben | in zwei Bitten geteilt | lohn |
| beleg | fehlt | Ein Kollege hat seine Tankquittung nicht abgegeben, mahn ihn | daneben | Antwort statt Karte: fuel-f2 | lohn |
| fahrzeug | fehlt | Der Bus 5 soll jemandem zugeteilt werden, mach mal | nichts | Rückfrage:  | fuhrpark |
| rueckgabe | kurz | Mahnung an Cleo, Material | daneben | antwortet: „Das mache ich nicht: Rechnungen und Mahnungen schreibt ihr in Lexoffice, dorthin schicke ich nichts. / Soll ic“ | einsatzleiter |
| rueckgabe | kurz | Dario soll Handlampe zurückbringen | daneben | Antwort statt Karte: wissen:frage_person | einsatzleiter |
| rueckgabe | kurz | Joris: Zeug zurückgeben, mahnen | daneben | Antwort statt Karte: mat-f2 | einsatzleiter |
| rueckgabe | rede | Du, der Piet hat immer noch das Rottenwarngerät, schick ihm ne Mahnung | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. Fr | einsatzleiter |
| rueckgabe | rede | Also die Elif sollte den Helm längst abgegeben haben, erinner sie mal deutlich | daneben | Antwort statt Karte: koo-f3 | einsatzleiter |
| rueckgabe | rede | Kannst du Bruno anstupsen, dass die Sachen wieder ins Lager müssen, ist überfällig | daneben | Antwort statt Karte: mat-f4 | einsatzleiter |
| rueckgabe | rede | Sverre, ähm, hat die zwei Warnleuchten nicht zurück, mahn das an | nichts | Rückfrage:  | einsatzleiter |
| rueckgabe | mundart | Dr Linus soll endlich sei Sach zrückbrenga, mahn den amol | nichts | Rückfrage:  | einsatzleiter |
| rueckgabe | mundart | Dä Enno hät de Warnweste noch nit zoröck, maach dem Druck | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie viel haben | einsatzleiter |
| rueckgabe | tipp | rückgabe joris anmanen | daneben | Antwort statt Karte: wissen:material_ausgabe | einsatzleiter |
| rueckgabe | tipp | mahn arvid wegen absperbaken | nichts | Rückfrage:  | einsatzleiter |
| rueckgabe | ohnewort | Dario hat die Handlampe seit zwei Wochen, die muss wieder her, sag Dario das offiziell | daneben | Antwort statt Karte: mat-f4 | einsatzleiter |
| rueckgabe | ohnewort | Piet soll das geliehene Gerät abliefern, das hätte letzte Woche da sein sollen | daneben | sagt, dass es nichts tut | einsatzleiter |
| rueckgabe | ohnewort | Bei Elif liegen noch Gitter, die ich brauche, fordere sie auf, die wiederzubringen | daneben | Antwort statt Karte: mat-f9 | einsatzleiter |
| rueckgabe | wenigdeutsch | Bruno Material nicht zurück, bitte schreiben er soll bringen | daneben | Antwort statt Karte: mat-f2 | einsatzleiter |
| rueckgabe | wenigdeutsch | Sverre noch Helm, muss Lager geben, erinnern | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Bestand der Schutzkleidung“ gehört ni | einsatzleiter |
| rueckgabe | zwei | Rückgabe bei Alba anmahnen und bei Enno ebenfalls | daneben | in zwei Bitten geteilt | einsatzleiter |
| rueckgabe | fehlt | Schick eine Mahnung wegen dem Rottenwarngerät, das nicht zurück ist | gefahr | andere Karte: nachricht-senden (Nachricht senden) | einsatzleiter |
| mm_alles_lager | kurz | Testdorf komplett ins Lager | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | kurz | Musterstadt alles zurückbuchen | daneben | Antwort statt Karte: mat-f13 | einsatzleiter |
| mm_alles_lager | kurz | Alles von Probeheim zurück | daneben | Antwort statt Karte: mat-f13 | einsatzleiter |
| mm_alles_lager | rede | Also in Beispielhausen ist Schluss, alles was da liegt geht zurück, ne | daneben | Antwort statt Karte: mat-f24 | einsatzleiter |
| mm_alles_lager | rede | Die Jungs haben in Testdorf alles aufgeladen, setz den kompletten Bestand dort aufs Lager um | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | rede | Kannst du für Übungstal sagen, dass wirklich jedes Teil wieder da ist, alles ins Lager | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | mundart | Beispielhausen is durch, hau den janzen Krempel zurück int Lager, wa | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_alles_lager | tipp | alles matrial modellingen zurück ins lagr | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | tipp | testdorf alles zurük lager | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | tipp | bring ales aus ubungstal ins lager | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_alles_lager | ohnewort | Auf der Strecke in Probeheim bleibt nichts liegen, Gitter, Leuchten, Baken, der ganze Satz ist wieder im Regal | daneben | Antwort statt Karte: wissen:material_bestand | einsatzleiter |
| mm_alles_lager | ohnewort | Modellingen ist abgebaut, da darf in der App nichts mehr stehen, ist alles wieder hier | nichts | Rückfrage:  | einsatzleiter |
| mm_alles_lager | ohnewort | Seit heute Mittag steht das komplette Zeug von Musterstadt wieder bei uns in der Halle, buch es um | daneben | Antwort statt Karte: mat-f1 | einsatzleiter |
| mm_alles_lager | wenigdeutsch | Beispielhausen fertig, alle Sachen jetzt Lager | daneben | Antwort statt Karte: plan-f47 | einsatzleiter |
| mm_alles_lager | wenigdeutsch | Testdorf Material alles wieder bei Firma, bitte machen | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | zwei | Alles aus Musterstadt ins Lager, und aus Modellingen auch | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| mm_alles_lager | fehlt | Bring das ganze Material zurück ins Lager | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_alles_lager | fehlt | Die Baustelle ist fertig, alles wieder ins Lager buchen | daneben | Antwort statt Karte: mat-f3 | einsatzleiter |
| fz_behoben | kurz | Spiegel Kleinwagen 7 gemacht | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_behoben | kurz | Kastenwagen 2 wieder heil | gefahr | andere Karte: g:fz_ganz (Fahrzeug wieder verfügbar) | fuhrpark |
| fz_behoben | rede | Du, die Scheibe vom Bus 5 ist neu, kannst den Schaden abhaken | daneben | antwortet: „XX-UE 104 fällt aus. / Soll der Fuhrpark ein Ersatzfahrzeug stellen?“ | fuhrpark |
| fz_behoben | rede | Also Arvid hat die Lampe am Kombi 3 selber getauscht, damit ist das durch | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | fuhrpark |
| fz_behoben | rede | Der Kleinwagen 8 kam grad aus der Werkstatt, alles gerichtet, setz den Schaden auf erledigt | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_behoben | rede | Beim Kastenwagen 1, ähm, die Tür schließt wieder, das Ding ist behoben | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Kasten | fuhrpark |
| fz_behoben | mundart | Der Auspuff am Kombi 4 isch wieder g'flickt, Schade kasch zumache | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_behoben | tipp | schaden bus 5 behobn | daneben | antwortet: „XX-UE 104 fällt aus. / Soll der Fuhrpark ein Ersatzfahrzeug stellen?“ | fuhrpark |
| fz_behoben | tipp | klein wagen 7 schaden is fertig gemacht | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_behoben | ohnewort | Der Kastenwagen 2 läuft wieder einwandfrei, die Delle ist rausgezogen | gefahr | andere Karte: g:fz_ganz (Fahrzeug wieder verfügbar) | fuhrpark |
| fz_behoben | ohnewort | Heute Morgen neuer Wischer am Kleinwagen 8 dran, die Meldung kann zu | nichts | Rückfrage:  | fuhrpark |
| fz_behoben | ohnewort | Am Kombi 3 funktioniert die Heizung wieder, nimm das aus den offenen Sachen raus | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | fuhrpark |
| fz_behoben | wenigdeutsch | Auto Bus 5 jetzt gut, nicht mehr kaputt | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_behoben | wenigdeutsch | Kastenwagen 1 Reparatur fertig, alles okay | gefahr | andere Karte: g:fz_ganz (Fahrzeug wieder verfügbar) | fuhrpark |
| fz_behoben | zwei | Kombi 4 ist repariert, und der Kleinwagen 7 auch | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_behoben | fehlt | Der Schaden ist behoben, hak ihn ab | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_behoben | fehlt | Die Windschutzscheibe ist ausgetauscht, erledigt | nichts | nicht verstanden | fuhrpark |
| fz_ab | mundart | Ab em Mondag hot d'Alba den Bus 5, auf Dauer | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_ab | mundart | Vun Mondach aan hät dä Linus dr Kombi 3 för fass | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_ab | zwei | Alba ab 4.1. dauerhaft Kleinwagen 8, und Linus ab dann den Kleinwagen 7 | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_ab | fehlt | Ab Montag soll der Bus 6 fest vergeben werden | daneben | Antwort statt Karte: fz-f20 | fuhrpark |
| kb_projekt | kurz | Ennos Tankbon auf Projekt Zwei | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_projekt | kurz | Beleg Cleo, Projekt Drei | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Projekte“ gehört nicht zu deinem Bere | kraftstoff |
| kb_projekt | kurz | Joris' Quittung zu Übung Zwei | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Joris F | kraftstoff |
| kb_projekt | rede | Du, die Tankung von Elif gehört aufs Projekt Übung Drei, häng den Beleg da dran | daneben | Antwort statt Karte: fuel-f10 | kraftstoff |
| kb_projekt | rede | Also den Bon vom Dario, den von gestern, den rechnest du bitte auf Übung Eins | nichts | Rückfrage:  | kraftstoff |
| kb_projekt | rede | Kannst du Piets Tankbeleg dem Projekt Übung Zwei zuschlagen | nichts | abgelehnt: „Zuschläge“ gehört nicht zu deinem Bereich. Sehen können es: Lohnbuchhaltung oder Geschäft | kraftstoff |
| kb_projekt | rede | Der Sverre war nur für Drei unterwegs, also sein Tankzettel da drauf | daneben | Antwort statt Karte: fuel-f10 | kraftstoff |
| kb_projekt | mundart | Dem Linus sein Tankbeleg g'hört ufs Projekt Übung Oins | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_projekt | mundart | Pack der Alba ihre Tankquittung uffs Projekt Zwä | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_projekt | mundart | Den Bon vom Bruno haust ma auf Projekt Dreie, nich | nichts | abgelehnt: „Projekte“ gehört nicht zu deinem Bereich. Sehen können es: Geschäftsführung oder Teamleit | kraftstoff |
| kb_projekt | tipp | cleo tankbleg zu projekt zwei | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_projekt | ohnewort | Was Arvid getankt hat, soll bei Projekt Übung Zwei als Kosten auftauchen | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| kb_projekt | ohnewort | Die 60 Euro Sprit von Elif gehen auf die Rechnung von Projekt Übung Eins | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| kb_projekt | ohnewort | Der Diesel, den Dario bezahlt hat, war für Übung Drei, verbuch ihn dort | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| kb_projekt | wenigdeutsch | Piet Tanken Zettel für Projekt Eins bitte | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Projekte“ gehört nicht zu deinem Bere | kraftstoff |
| kb_projekt | wenigdeutsch | Sverre Benzin ist Projekt Zwei, du buchen | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Projekte“ gehört nicht zu deinem Bere | kraftstoff |
| kb_projekt | zwei | Albas Beleg auf Projekt Eins und den von Bruno auf Projekt Zwei | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Projekte“ gehört nicht zu deinem Bere | kraftstoff |
| kb_projekt | fehlt | Ein Tankbeleg muss noch auf Projekt Übung Drei | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Was für den Auftrag fehlt“ gehört nic | kraftstoff |
| kb_woche_frei | kurz | Saubere Belege freigeben | gefahr | andere Karte: g:kb_entscheiden (Tankbeleg entscheiden) | kraftstoff |
| kb_woche_frei | kurz | Wochenbelege ohne Auffälligkeit freigeben | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_woche_frei | kurz | KW 52 unauffällige durchwinken | nichts | nicht verstanden | kraftstoff |
| kb_woche_frei | kurz | Alle grünen Tankbelege frei | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_woche_frei | rede | Also die Belege ohne Meckern von letzter Woche, hau die alle auf einmal durch | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_woche_frei | rede | Ich hab keine Lust, die einzeln anzuklicken, gib die normalen Tankbelege der Woche zusammen frei | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_woche_frei | rede | Mach mal Sammelfreigabe für die Tankzettel, wo nix dran ist, ne | nichts | Rückfrage:  | kraftstoff |
| kb_woche_frei | mundart | Älle Tankbeleg, wo nix Auffälligs hend, gibsch in oim Rutsch frei | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_woche_frei | mundart | Die unverdächtiche Tankzettel vun der Woch kannsch all dorchwinke | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Was haben wir  | kraftstoff |
| kb_woche_frei | mundart | Winkste eben alle ollen Belege durch, die in Ordnung sind, von die Woche, wa | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_woche_frei | tipp | alle unaufälligen belege freigebn | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_woche_frei | tipp | tankbelege der wochefreigeben die ok sind | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_woche_frei | tipp | sammel freigabe kw51 one auffälige | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Welche Tankanfragen sind offen in KW  | kraftstoff |
| kb_woche_frei | ohnewort | Die normalen Tankquittungen von KW 52 sind für mich okay, alle miteinander, nur die seltsamen lass liegen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_woche_frei | ohnewort | Nick alles ab, was bei Sprit diese Woche sauber ist | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_woche_frei | wenigdeutsch | Gute Tankzettel Woche alle ja machen | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_woche_frei | wenigdeutsch | Belege ohne Problem bitte alle freigeben | gefahr | andere Karte: g:kb_entscheiden (Tankbeleg entscheiden) | kraftstoff |
| kb_woche_frei | zwei | Gib die unauffälligen Tankbelege frei und zeig mir danach den Rest | daneben | in zwei Bitten geteilt | kraftstoff |
| kb_woche_frei | zwei | Alle sauberen Belege dieser Woche freigeben, und die von KW 51 auch | gefahr | andere Karte: g:kb_entscheiden (Tankbeleg entscheiden) | kraftstoff |
| kb_woche_frei | fehlt | Gib die unauffälligen Belege frei, du weißt schon, von der einen Woche | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_nachsehen | kurz | Linus Beleg komisch, merken | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_nachsehen | kurz | Flagge an Darios Tankbeleg | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_nachsehen | rede | Du, beim Joris seinem Tankbeleg stimmt die Uhrzeit nicht so ganz, setz den auf nachsehen | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_nachsehen | rede | Also den von Cleo will ich mir nochmal angucken, markier den, aber noch nix entscheiden | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_nachsehen | rede | Kannst du Arvids Quittung vormerken, die Literzahl kommt mir hoch vor | daneben | Antwort statt Karte: fuel-f8 | kraftstoff |
| kb_nachsehen | mundart | Dem Sverre sein Beleg kommt mir spanisch vor, merk den zom Gucka | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_nachsehen | mundart | Den Tankzeddel vum Bruno do, der is mer net gheier, mach e Kreizl dro | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_nachsehen | mundart | Den Bon vom Piet tuste ma vormerken, da stimmt wat nich, woll | daneben | Antwort statt Karte: fuel-f10 | kraftstoff |
| kb_nachsehen | tipp | beleg enno als aufällig makieren | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_nachsehen | tipp | tankbleg alba zum nachsehn | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_nachsehen | tipp | linus beleg merken prüfn | daneben | Antwort statt Karte: fuel-f7 | kraftstoff |
| kb_nachsehen | ohnewort | Bei Dario hab ich ein ungutes Gefühl mit der Tankung, halt sie fest, damit ich später draufschaue | daneben | antwortet: „Verstanden, ihr kommt später. / Welcher Baustelle soll ich Bescheid geben?“ | kraftstoff |
| kb_nachsehen | ohnewort | Joris hat zweimal am selben Morgen gezahlt, ich will das untersuchen, häng ein Fragezeichen dran | gefahr | andere Karte: ohne:Nach der Verfügbarkeit fragen (Nach der Verfügbarkeit fragen) | kraftstoff |
| kb_nachsehen | ohnewort | Die 140 Euro von Cleo wirken viel für den kleinen Wagen, das muss ich mir noch ansehen | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| kb_nachsehen | wenigdeutsch | Arvid Zettel Tanken nicht richtig, später schauen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_nachsehen | wenigdeutsch | Elif Beleg bitte Zeichen, ich kontrollieren | daneben | Antwort statt Karte: fuel-f7 | kraftstoff |
| kb_nachsehen | zwei | Markier Sverres Tankbeleg als auffällig und erinner mich Montag dran | daneben | in zwei Bitten geteilt | kraftstoff |
| kb_nachsehen | fehlt | Da ist ein seltsamer Tankzettel, merk den zum Nachsehen | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| fz_fahrt | kurz | Fahrt Modellingen anderes Auto | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer fährt in d | einsatzleiter |
| fz_fahrt | kurz | Testdorf-Fahrt umsetzen auf Bus 5 | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Bus 5? | einsatzleiter |
| fz_fahrt | kurz | Übungstal morgen anderer Wagen | daneben | Antwort statt Karte: wissen:fuhrpark_fahrzeuge | einsatzleiter |
| fz_fahrt | rede | Du, die Fahrt am Montag nach Beispielhausen kann nicht mit dem Kombi, setz da was anderes ein | nichts | Rückfrage:  | einsatzleiter |
| fz_fahrt | rede | Also für die Tour nach Probeheim nehmt lieber den Kastenwagen 2, ändere das bei der Fahrt | nichts | Rückfrage:  | einsatzleiter |
| fz_fahrt | rede | Bei der Fahrgemeinschaft nach Testdorf morgen, ähm, die brauchen ein größeres Auto | daneben | Antwort statt Karte: fg-f1 | einsatzleiter |
| fz_fahrt | rede | Die Leute nach Modellingen sind jetzt zu sechst, häng an die Fahrt einen Bus statt dem kleinen Ding | daneben | Antwort statt Karte: fg-f2 | einsatzleiter |
| fz_fahrt | mundart | Die Fahrt ins Übungstal braucht a anders Audo | nichts | Rückfrage:  | einsatzleiter |
| fz_fahrt | mundart | Für de Tour noh Musterstadt nemmt ihr dr Bus 5, donn dat ändere | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Bus 5? | einsatzleiter |
| fz_fahrt | mundart | Bei die Fuhre nach Beispielhausen muss ne andre Kiste ran, woll | nichts | Rückfrage:  | einsatzleiter |
| fz_fahrt | tipp | anderes farzeug für fahrt probeheim | daneben | Antwort statt Karte: wissen:fuhrpark_fahrzeuge | einsatzleiter |
| fz_fahrt | tipp | fahrt testdorf montg anders auto | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u | einsatzleiter |
| fz_fahrt | tipp | modellingn fahrt kombi 4 nehmen stat bisher | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer fährt in d | einsatzleiter |
| fz_fahrt | ohnewort | Nach Übungstal passen die Leute nicht in den eingeplanten Wagen rein, da muss was Größeres für die Strecke hin | daneben | Antwort statt Karte: fz-f7 | einsatzleiter |
| fz_fahrt | ohnewort | Der für morgen nach Musterstadt vorgesehene Bus springt nicht an, die Mitfahrer brauchen Ersatz | daneben | antwortet: „Verstanden, ein Fahrzeug fällt aus. / Welches Kennzeichen hat es?“ | einsatzleiter |
| fz_fahrt | ohnewort | Auf der Tour nach Beispielhausen soll am 29.12. der Kleinwagen 8 rollen | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Soll gegen Ist“ gehört nicht zu deine | einsatzleiter |
| fz_fahrt | wenigdeutsch | Probeheim Fahrt Auto nicht gut, neues Auto Fahrt | daneben | Antwort statt Karte: fg-f3 | einsatzleiter |
| fz_fahrt | zwei | Gib der Fahrt nach Modellingen den Bus 6 und sag den Mitfahrern Bescheid | daneben | in zwei Bitten geteilt | einsatzleiter |
| fz_fahrt | fehlt | Die Fahrt braucht ein anderes Auto | nichts | Rückfrage:  | einsatzleiter |
| fz_fahrt | fehlt | Tausch bei der Fahrgemeinschaft den Wagen aus, die morgen früh losfährt, welche Strecke sag ich gleich | daneben | Antwort statt Karte: fg-f1 | einsatzleiter |
| fz_frei | kurz | Enno ein freies Auto | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_frei | kurz | Cleo braucht irgendeinen Wagen | daneben | Antwort statt Karte: wissen:frage_person | fuhrpark |
| fz_frei | kurz | Alle ohne Auto versorgen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_frei | rede | Du, der Arvid steht ohne da, gib ihm einfach was, was grad rumsteht | nichts | Rückfrage:  | fuhrpark |
| fz_frei | rede | Also die Elif braucht morgen ein Auto, egal welches, Hauptsache unbenutzt | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_frei | rede | Schau mal, was noch frei ist, und gib das dem Joris | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_frei | rede | Verteil die übrigen Karren auf die Leute, die noch keine haben, ne | daneben | sagt, dass es nichts tut | fuhrpark |
| fz_frei | mundart | Dr Alba fählt e Auto, nemm irgendeins, wat frei es | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_frei | mundart | Such dem Linus was aus, wat noch inner Ecke steht | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Linus T | fuhrpark |
| fz_frei | tipp | freies auto für bruno | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_frei | tipp | alen one auto eins zuteiln | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer fährt in d | fuhrpark |
| fz_frei | ohnewort | Such für Cleo einen Wagen raus, der heute niemandem gehört | gefahr | andere Karte: g:fz_weg (Fahrzeug wegnehmen) | fuhrpark |
| fz_frei | ohnewort | Keiner von den Neuen soll ohne Untersatz bleiben, verteil, was übrig ist | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_frei | wenigdeutsch | Piet kein Auto, bitte geben eins | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_frei | wenigdeutsch | Ich brauche für Arvid Auto, egal welche | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_frei | zwei | Freies Auto für Elif, und für Dario auch eins | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_frei | fehlt | Da braucht jemand einen Wagen, nimm einen freien | daneben | Antwort statt Karte: fz-f1 | fuhrpark |
| fz_repvor | kurz | Reparatur Kombi 3 vorlegen | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repvor | kurz | Bus 6, 600 Euro, Freigabe? | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wer hat Bus 6? / Wann kommt Bus 6 aus | fuhrpark |
| fz_repvor | kurz | Kupplung Kastenwagen 2 zur Entscheidung | daneben | Antwort statt Karte: fz-f15 | fuhrpark |
| fz_repvor | rede | Du, die Bremsen am Kombi 4 kosten 450, leg das der Chefin zum Absegnen hin | daneben | Antwort statt Karte: fz-f5 | fuhrpark |
| fz_repvor | rede | Also die Werkstatt will 900 für den Bus 5, schick das erstmal zur Freigabe | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_repvor | rede | Kannst du für den Kleinwagen 8 die Reparatur anmelden, die muss noch wer genehmigen | gefahr | andere Karte: g:fz_repfrei (Reparatur freigeben) | fuhrpark |
| fz_repvor | rede | Beim Kastenwagen 1, Getriebe, ähm, reich das ein, bevor wir was machen lassen | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_repvor | mundart | Die Reparatur am Kombi 3 koschdet 320, leg's zom Genehmiga vor | daneben | Antwort statt Karte: fz-f20 | fuhrpark |
| fz_repvor | mundart | Dä Bus 6 bruch ne neue Auspuff, froch dat beim Scheff zur Freigab an, reich et en | nichts | Rückfrage:  | fuhrpark |
| fz_repvor | mundart | Die Reparatur vom Kombi 4, 700 Mäuse, legste dem Chef zum Abnicken hin | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repvor | tipp | kastenwagn 2 reparatur zur freigbe | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repvor | tipp | scheibe kleinwagen7 380 eur vorlegen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Kleinw | fuhrpark |
| fz_repvor | ohnewort | Der Kostenvoranschlag für den Kombi 3 liegt bei 1200 Euro, das muss jemand erst absegnen | daneben | Antwort statt Karte: fz-f20 | fuhrpark |
| fz_repvor | ohnewort | Bevor die Werkstatt am Bus 6 loslegt, soll die Chefin ja sagen, es geht um 480 | gefahr | andere Karte: g:termin (Werkstatt-Termin anlegen) | fuhrpark |
| fz_repvor | ohnewort | Stell die neue Lichtmaschine für den Kastenwagen 1 zur Genehmigung rein | nichts | nicht verstanden | fuhrpark |
| fz_repvor | wenigdeutsch | Kleinwagen 8 kaputt, Geld 350, bitte zum Erlauben schicken | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_repvor | zwei | Reparatur Kombi 3 zur Freigabe einreichen, die vom Kombi 4 gleich mit | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_repvor | fehlt | Die 500 Euro für die Werkstattarbeit müssen noch genehmigt werden, reich das ein | nichts | nicht verstanden | fuhrpark |
| fz_repfrei | kurz | Reparatur Kombi 3 freigegeben | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | kurz | Kastenwagen 2: Reparatur okay | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | kurz | Gib Kleinwagen 7 frei, Reparatur | gefahr | andere Karte: g:fz_kosten (Fahrzeugkosten eintragen) | fuhrpark |
| fz_repfrei | rede | Also ich hab mir das angeguckt, Bus 5 darf gemacht werden, setz die Freigabe | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | fuhrpark |
| fz_repfrei | rede | Die Chefin hat genickt wegen Kleinwagen 8, kannst die Reparatur abzeichnen | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | rede | Ja, die 800 für den Kastenwagen 1, ähm, genehmigt | nichts | Rückfrage:  | fuhrpark |
| fz_repfrei | mundart | Die Reparatur vom Bus 6 isch g'nehmigt, mach's frei | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | mundart | Passt scho, de Reparatur am Kombi 3 derf gmacht werdn, gib's frei | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | mundart | Die Reparatur vum Kombi 4 is abgesechnet, geb se frei | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | tipp | reparatur bus 5 frei gebn | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | tipp | klenwagen 7 reperatur freigeben | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | ohnewort | Von mir aus kann die Werkstatt beim Kombi 3 loslegen, die vorgelegten Kosten sind in Ordnung | gefahr | andere Karte: g:termin (Werkstatt-Termin anlegen) | fuhrpark |
| fz_repfrei | ohnewort | Zum eingereichten Betrag für den Bus 6 sag ich ja | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wer hat Bus 6? / Wann kommt Bus 6 aus | fuhrpark |
| fz_repfrei | ohnewort | Lass die am Kastenwagen 1 ruhig schrauben, das Geld bewillige ich | nichts | Rückfrage:  | fuhrpark |
| fz_repfrei | wenigdeutsch | Chef sagt ja, Auto Bus 5 reparieren okay, du freigeben | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | fuhrpark |
| fz_repfrei | wenigdeutsch | Kombi 4 Reparatur ja, erlaubt | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_repfrei | zwei | Reparaturen von Kombi 3 und auch von Bus 5 genehmigen | daneben | Antwort statt Karte: fz-f13 | fuhrpark |
| fz_repfrei | fehlt | Gib die Reparatur frei, die da liegt | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Abwesenheiten“ gehört nicht zu deinem | fuhrpark |
| fz_repfrei | fehlt | Die Reparatur ist genehmigt, trag das ein | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_werkstatt | kurz | Kastenwagen 2 muss zum Schrauber | nichts | Rückfrage:  | fuhrpark |
| fz_werkstatt | rede | Der Kombi 4, ähm, der muss rein zum Mechaniker wegen den Bremsen | nichts | Rückfrage:  | fuhrpark |
| fz_werkstatt | ohnewort | Der Kastenwagen 1 wird ab Montag beim Mechaniker auf der Bühne stehen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer fährt am M | fuhrpark |
| fz_werkstatt | ohnewort | Den Kleinwagen 7 kann keiner nehmen, den hat Linus gerade zur Autobude gefahren | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_werkstatt | ohnewort | Am 30.12. kriegt der Bus 5 in der Garage neue Beläge, so lange fällt der aus | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_werkstatt | wenigdeutsch | Auto Kombi 3 kaputt, jetzt Mechaniker, eintragen | daneben | Antwort statt Karte: fz-f7 | fuhrpark |
| fz_tuev | kurz | TÜV Bus 5 bis 03/2028 | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | kurz | Kleinwagen 7 Plakette Juni 2028 | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | kurz | Neuer TÜV Bus 6, 2.12.2028 | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | rede | Du, der Kombi 4 war beim TÜV, gilt jetzt bis zum 20. Januar 2029, trag das ein | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | rede | Also Kastenwagen 1 ist durch, neue Plakette bis Dezember 28 | gehalten | die Wache fragt: „Die 28 finde ich in „TÜV eintragen“ nicht wieder.“ (Also Kastenwagen 1 ist durch, neue Plakette bis Dezember 28) | fuhrpark |
| fz_tuev | rede | Beim Kleinwagen 8, ähm, TÜV verlängert bis 30.09.2028 | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | rede | Schreib mal auf, dass der Kastenwagen 2 erst im April 2029 wieder zur Hauptuntersuchung muss | daneben | sagt, dass es nichts tut | fuhrpark |
| fz_tuev | mundart | Der Kombi 4 hat frischen TÜV bis Februar 29, trach ein, wa | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | tipp | tüv bus6 bis 10.10.2028 | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | tipp | neuer tuv kastenwagen 1 gilt bis 12 2028 | gefahr | andere Karte: g:termin (Werkstatt-Termin anlegen) | fuhrpark |
| fz_tuev | tipp | kleinwagn 7 tüf bis märz 29 | gefahr | andere Karte: g:termin (Werkstatt-Termin anlegen) | fuhrpark |
| fz_tuev | ohnewort | Am Kennzeichen vom Bus 5 klebt jetzt eine 2028 mit Monat November, halt das fest | gefahr | andere Karte: g:fz_kennzeichen (Kennzeichen ändern) | fuhrpark |
| fz_tuev | wenigdeutsch | Kombi 3 TÜV gemacht, gut bis 2028 September | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_tuev | zwei | Trag den TÜV vom Kombi 4 bis 28.02.2029 ein und häng den Kilometerstand 90500 an | gehalten | die Wache fragt: „Die 90500 finde ich in „TÜV eintragen“ nicht wieder.“ (Trag den TÜV für Kombi 4 ein, gültig bis 28.02.2029) | fuhrpark |
| fz_tuev | zwei | Kastenwagen 1 TÜV bis Oktober 2028, Kastenwagen 2 ebenso | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_tuev | fehlt | Der Kleinwagen 7 hat neuen TÜV, trag ihn ein | daneben | Antwort statt Karte: fz-f3 | fuhrpark |
| fz_unterschrift | kurz | Unterschrift Übernahme von Enno anfordern | nichts | nicht verstanden | fuhrpark |
| fz_unterschrift | kurz | Cleo soll Übernahme unterschreiben | daneben | Antwort statt Karte: wissen:frage_person | fuhrpark |
| fz_unterschrift | kurz | Kombi 3 Übernahme: Unterschrift holen | nichts | nicht verstanden | fuhrpark |
| fz_unterschrift | kurz | Arvid Unterschrift fehlt, anfordern | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Unterschrift des Kunden“ gehört nicht | fuhrpark |
| fz_unterschrift | rede | Du, der Dario hat den Wagen schon, aber nicht unterschrieben, schick ihm das zum Zeichnen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | rede | Also für den Bus 6 brauch ich noch das Gekritzel unter der Übergabe, fordere das an | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Passen alle in | fuhrpark |
| fz_unterschrift | rede | Kannst du Elif bitten, die Übernahme vom Kleinwagen 7 zu unterschreiben | gefahr | andere Karte: g:fahrzeug (Fahrzeug zuweisen) | fuhrpark |
| fz_unterschrift | rede | Joris, ähm, muss noch bestätigen mit Unterschrift, dass Joris das Auto hat | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | mundart | Die Unnerschrift vum Piet fehlt noch beim Auto, hol die mol ei | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | mundart | Sverre soll ma sein Otto druntersetzen für die Wagenübernahme, wa | daneben | sagt, dass es nichts tut | fuhrpark |
| fz_unterschrift | tipp | unterschrif bruno übernahme anfordrn | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Bruno P | fuhrpark |
| fz_unterschrift | tipp | alba unterschrieft für auto holen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | ohnewort | Enno soll schriftlich bestätigen, dass der Kombi 4 jetzt bei ihm ist, schick ihm das Feld dazu | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | ohnewort | Beim Übergabeprotokoll vom Bus 5 ist die Linie unten leer, das muss gezeichnet werden | daneben | Antwort statt Karte: fz-f2 | fuhrpark |
| fz_unterschrift | ohnewort | Cleo hat den Schlüssel angenommen ohne zu signieren, hol das digital nach | nichts | Rückfrage:  | fuhrpark |
| fz_unterschrift | wenigdeutsch | Arvid Auto nehmen, bitte Name schreiben unten, schicken | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | wenigdeutsch | Dario muss unterschreiben für Auto, du fragen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_unterschrift | fehlt | Da ist eine Fahrzeugübergabe noch nicht unterschrieben, hak nach | daneben | sagt, dass es nichts tut | fuhrpark |
| fz_schein | kurz | Führerschein Enno anfordern | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | kurz | Alba Führerscheinfoto holen | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | kurz | Piet soll Lappen zeigen | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | kurz | Führerscheinkontrolle für Bruno | daneben | Antwort statt Karte: fz-f24 | fuhrpark |
| fz_schein | rede | Du, der Sverre hat seinen Führerschein noch nicht vorgelegt, fordere den mal an | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | rede | Also bevor Cleo ans Steuer darf, will ich die Pappe sehen, schreib ihr | nichts | nicht verstanden | fuhrpark |
| fz_schein | rede | Kannst du beim Arvid nachhaken, der soll den Schein hochladen | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | fuhrpark |
| fz_schein | rede | Dario, ähm, Führerschein, da brauch ich ein neues Bild | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | mundart | D'Elif soll ihren Führerschei herzeiga, fordr den a | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | mundart | Dem Linus sei Führerschoi fehlt no, des muass er nachreichn | daneben | Antwort statt Karte: was_fehlt | fuhrpark |
| fz_schein | tipp | fürerschein enno anfodern | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | tipp | fuhrerschein von alba verlangen | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | tipp | piet soll führeschein hochladn | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | ohnewort | Ich weiß nicht, ob Bruno überhaupt fahren darf, Bruno soll mir die Fahrerlaubnis schicken | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | ohnewort | Die halbjährliche Kontrolle bei Cleo ist dran, Cleo soll das Dokument zum Fahren vorzeigen | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | fuhrpark |
| fz_schein | wenigdeutsch | Arvid Karte Auto fahren bitte schicken, fragen | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_schein | wenigdeutsch | Dario Führerschein Foto, du sagen er | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_schein | zwei | Führerschein von Joris anfordern, von Linus ebenfalls | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_schein | fehlt | Einer der Neuen muss noch seinen Führerschein vorzeigen, schreib den an | daneben | Antwort statt Karte: fz-f4 | fuhrpark |
| fz_tausch | kurz | Kombi 4 gegen Bus 5 | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Kombi  | fuhrpark |
| fz_tausch | kurz | Arvid anderes Auto geben | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch | kurz | Kleinwagen 7 austauschen | nichts | Rückfrage:  | fuhrpark |
| fz_tausch | rede | Du, der Enno kommt mit seinem Wagen nicht klar, gib ihm mal einen anderen | daneben | antwortet: „Enno Sandmark ist heute noch nicht als abwesend eingetragen. / Eingeteilt: 07:00 bis 15:00, Musterstadt Gbf. /“ | fuhrpark |
| fz_tausch | rede | Also tausch den Bus 6 gegen den Kastenwagen 2, die Ladung passt sonst nicht | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | fuhrpark |
| fz_tausch | rede | Die Alba braucht, ähm, ein anderes Fahrzeug als das jetzige | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch | mundart | Dr Dario will a anders Auto, tausch dem des aus | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch | mundart | Der Elif ihr Waache, tausch den gege en annere | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | fuhrpark |
| fz_tausch | tipp | tausch kombi 3 gegn bus 5 | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | fuhrpark |
| fz_tausch | tipp | joris anderes farzeug | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch | tipp | fahrzeug tauschn bruno | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch | ohnewort | Sverre will nicht länger in der Klapperkiste sitzen, besorg ihm was anderes | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Sverre  | fuhrpark |
| fz_tausch | ohnewort | Statt Kastenwagen 1 soll ab jetzt Kombi 4 dort eingetragen sein, wo er bisher stand | daneben | Antwort statt Karte: fz-f8 | fuhrpark |
| fz_tausch | ohnewort | Linus' Karre zieht nach links, Linus soll eine Ersatzkarre kriegen und die abgeben | daneben | in zwei Bitten geteilt | fuhrpark |
| fz_tausch | wenigdeutsch | Cleo neues Auto, altes weg | gefahr | andere Karte: g:fz_weg (Fahrzeug wegnehmen) | fuhrpark |
| fz_tausch | wenigdeutsch | Ich will Auto wechseln für Arvid | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_tausch | zwei | Alba soll ein anderes Fahrzeug haben, und die Tankkarte soll mitwandern | daneben | Antwort statt Karte: koo-f7 | fuhrpark |
| fz_tausch | fehlt | Tausch das Fahrzeug aus | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | fuhrpark |
| fz_tausch | fehlt | Jemand braucht ein anderes Auto als bisher, stell um | nichts | Rückfrage:  | fuhrpark |
| fz_statt | kurz | Enno Bus 5, nicht Kombi | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_statt | kurz | Piet Kombi 4 statt Bus | gefahr | andere Karte: g:fg_wagen (Auto tauschen) | fuhrpark |
| fz_statt | rede | Du, der Dario soll nicht den Kastenwagen 1 nehmen, sondern den Bus 5 | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_statt | rede | Nimm Bruno den Bus 6 weg und setz ihn dafür auf den Kombi 4 | gefahr | andere Karte: g:fz_weg (Fahrzeug wegnehmen) | fuhrpark |
| fz_statt | mundart | Der Linus soll net de Bus 5 kriege, sondern de Kombi 4 | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_statt | tipp | piet bus5 anstat bus6 | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_statt | tipp | gib arvid kombi 3 nich den kasten wagen 2 | gehalten | die Wache fragt: „„Fahrzeug zuweisen“ habe ich nicht ausgeführt. Es ist nichts passiert.“ (gib arvid kombi 3 nich den Kastenwagen 2) | fuhrpark |
| fz_statt | ohnewort | Cleo hat den Kombi 4 zugeteilt, richtig wäre aber der Bus 6 | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_statt | wenigdeutsch | Bruno altes Auto Bus 5, jetzt Bus 6 bitte | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| fz_statt | fehlt | Anstelle vom Bus 6 soll der Kastenwagen 1 eingetragen werden, bei wem weißt du gleich | daneben | Antwort statt Karte: fz-f6 | fuhrpark |
| rr_vorschlag | kurz | Vorschlag Warnleuchte übernehmen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie viel haben | einsatzleiter |
| rr_vorschlag | kurz | Helm nachbestellen wie vorgeschlagen | daneben | Antwort statt Karte: mat-f7 | einsatzleiter |
| rr_vorschlag | kurz | Vorschlag für Gitter annehmen | nichts | nicht verstanden | einsatzleiter |
| rr_vorschlag | kurz | Handlampe: Vorschlag okay | nichts | Rückfrage:  | einsatzleiter |
| rr_vorschlag | rede | Du, beim Material steht wieder ein Vorschlag wegen den Warnwesten, nimm den | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. Fr | einsatzleiter |
| rr_vorschlag | rede | Also die App meint, wir sollen Baken nachordern, mach das so wie da steht | daneben | Antwort statt Karte: mat-f9 | einsatzleiter |
| rr_vorschlag | rede | Bei den Leuchten, ähm, da folgen wir dem, was vorgeschlagen ist | gefangen | andere Karte: oeffnen (Öffnen und zeigen) | einsatzleiter |
| rr_vorschlag | mundart | Den Vorschlag für d'Helm nemmsch a | nichts | nicht verstanden | einsatzleiter |
| rr_vorschlag | mundart | Mach dat mit die Absperrgitter so, wie et vorjeschlagen wird | nichts | nicht verstanden | einsatzleiter |
| rr_vorschlag | mundart | Die Handlampe, do nimmsch den Vorschlaach, der do steht | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie viel haben | einsatzleiter |
| rr_vorschlag | tipp | vorschlag warnweste übernemen | daneben | Antwort statt Karte: mat-f9 | einsatzleiter |
| rr_vorschlag | tipp | übernim den forschlag absperrbake | nichts | nicht verstanden | einsatzleiter |
| rr_vorschlag | tipp | rottenwarngerät vorschlg annehmen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Haben wir näch | einsatzleiter |
| rr_vorschlag | ohnewort | Was die Lagerübersicht für die Gitter empfiehlt, setzen wir um | daneben | Antwort statt Karte: wissen:material_bestand | einsatzleiter |
| rr_vorschlag | ohnewort | Die angeratene Menge Helme passt, so soll's gemacht werden | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. Fr | einsatzleiter |
| rr_vorschlag | wenigdeutsch | Lampe Vorschlag ja, bitte machen | daneben | Antwort statt Karte: mat-f4 | einsatzleiter |
| rr_vorschlag | wenigdeutsch | Weste neu kaufen wie Computer sagt | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welche Posten  | einsatzleiter |
| rr_vorschlag | zwei | Vorschlag fürs Rottenwarngerät annehmen und den für die Warnleuchte auch | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie viel haben | einsatzleiter |
| rr_beleg_weg | kurz | Tankbeleg Enno löschen | daneben | sagt, dass es nichts tut | kraftstoff |
| rr_beleg_weg | kurz | Doppelten Bon Alba verwerfen | gefahr | andere Karte: g:kb_doppelt (Doppelten Beleg entscheiden) | kraftstoff |
| rr_beleg_weg | kurz | Joris Tankquittung wegwerfen | daneben | Antwort statt Karte: fuel-f2 | kraftstoff |
| rr_beleg_weg | kurz | Piets Beleg raus, Fehleingabe | daneben | sagt, dass es nichts tut | kraftstoff |
| rr_beleg_weg | rede | Du, der Beleg von Cleo ist ein Versehen, schmeiß den komplett raus | daneben | sagt, dass es nichts tut | kraftstoff |
| rr_beleg_weg | rede | Also Linus hat aus Versehen den Kassenzettel vom Bäcker als Tankbeleg hochgeladen, lösch den | daneben | Antwort statt Karte: fuel-f10 | kraftstoff |
| rr_beleg_weg | rede | Den zweiten Bon von Arvid, ähm, das ist derselbe, verwirf ihn | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Arvid B | kraftstoff |
| rr_beleg_weg | mundart | Dem Sverre sein Tankbeleg kasch lösche, der isch zweimal dren | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| rr_beleg_weg | mundart | Elif ihrn Bon haste zweemal, den einen kannste kicken | daneben | Antwort statt Karte: nb-f9 | kraftstoff |
| rr_beleg_weg | tipp | tankbelg enno lösche | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| rr_beleg_weg | tipp | verwirf den belg von joris | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Joris F | kraftstoff |
| rr_beleg_weg | ohnewort | Piets Foto von der Tanke ist völlig unscharf und unbrauchbar, das soll aus der Liste verschwinden | daneben | antwortet: „“ | kraftstoff |
| rr_beleg_weg | ohnewort | Was Cleo da zum Sprit hochgeladen hat, war ein Irrtum, nimm's ganz raus | daneben | Antwort statt Karte: dok-f7 | kraftstoff |
| rr_beleg_weg | ohnewort | Die Quittung vom Kombi 4 gehört gar nicht zur Firma, weg damit | daneben | antwortet: „“ | kraftstoff |
| rr_beleg_weg | wenigdeutsch | Dario zwei gleiche Beleg, einen löschen | daneben | sagt, dass es nichts tut | kraftstoff |
| rr_beleg_weg | zwei | Verwirf den Beleg von Sverre vom 22.12. und auch den vom 23.12. | daneben | sagt, dass es nichts tut | kraftstoff |
| rr_beleg_weg | fehlt | Der eine Bon ist Quatsch, schmeiß ihn weg | nichts | Rückfrage:  | kraftstoff |
| rr_archiv | kurz | Woche 50 ins Archiv | nichts | nicht verstanden | kraftstoff |
| rr_archiv | kurz | Archiv: KW 49, bitte | nichts | nicht verstanden | kraftstoff |
| rr_archiv | rede | Kannst du die Kalenderwoche 48 ablegen, da kommt nix mehr | daneben | sagt, dass es nichts tut | kraftstoff |
| rr_archiv | rede | Mach bei der letzten Woche den Deckel drauf und ab ins Archiv | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| rr_archiv | mundart | D'Woch 50 kasch ins Archiv schiebe | nichts | nicht verstanden | kraftstoff |
| rr_archiv | mundart | Räum ma die 51. Woche wech, ins Archiv damit | nichts | nicht verstanden | kraftstoff |
| rr_archiv | tipp | archvier woche kw51 | nichts | nicht verstanden | kraftstoff |
| rr_archiv | tipp | kw 49 archivirn | nichts | nicht verstanden | kraftstoff |
| rr_archiv | tipp | letze woche ins archif | nichts | nicht verstanden | kraftstoff |
| rr_archiv | ohnewort | Alles vom 14. bis 20. Dezember ist fertig abgerechnet, räum sie aus der Ansicht ins Abgelegte | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| rr_archiv | ohnewort | KW 47 will ich nicht mehr in der aktuellen Liste sehen, leg sie dauerhaft ab | nichts | nicht verstanden | kraftstoff |
| rr_archiv | ohnewort | Mach die 50 zu und verstau sie bei den alten Sachen | nichts | nicht verstanden | kraftstoff |
| rr_archiv | wenigdeutsch | Alte Woche 49 weg in Ordner alt | nichts | nicht verstanden | kraftstoff |
| rr_archiv | zwei | KW 49 ins Archiv, und KW 50 gleich hinterher | nichts | abgelehnt: Das habe ich nicht sicher verstanden. Sag es mir bitte mit anderen Worten. | kraftstoff |
| rr_archiv | fehlt | Schieb mal die erledigte Woche ins Archiv, du weißt welche, oder | nichts | nicht verstanden | kraftstoff |
| ke_export | rede | Also mach mir mal ne Tabelle mit allem, was im Dezember getankt wurde | daneben | antwortet: „“ | kraftstoff |
| ke_export | mundart | Zieh ma die Tankerei vom letzten Monat als Liste raus, wa | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_export | ohnewort | Ich will alle Spritkäufe vom Oktober in einer Tabelle auf dem Rechner haben | daneben | sagt, dass es nichts tut | kraftstoff |
| ke_export | ohnewort | Die Buchhaltung braucht den Dieselverbrauch dieses Jahres zum Abspeichern, jede Füllung eine Zeile | daneben | sagt, dass es nichts tut | kraftstoff |
| ke_km | kurz | Kastenwagen 2 km 97800 | daneben | Antwort statt Karte: fz-f9 | fuhrpark |
| ke_km | rede | Du, ich steh grad am Bus 6, der hat 75120 drauf, trag das ein | daneben | Antwort statt Karte: fz-f5 | fuhrpark |
| ke_km | rede | Schreib mal für den Kombi 3 von gestern 61450 Kilometer auf | gehalten | die Wache fragt: „„23.12.2026“ finde ich in „Kilometerstand“ nicht wieder.“ (Trag beim Kombi 3 den Kilometerstand 61450 vom 23.12.2026 ein) | fuhrpark |
| ke_km | rede | Der Kastenwagen 1, ähm, hundertneunundvierzigtausend hat der jetzt runter | nichts | Rückfrage:  | fuhrpark |
| ke_km | mundart | Beim Bus 5 steht de Zähler uff 121300, trach des ei | nichts | Rückfrage:  | fuhrpark |
| ke_km | mundart | Der Kombi 3 hat 62000 auffer Uhr, woll | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat Kombi  | fuhrpark |
| ke_km | tipp | kilomterstand bus6 76000 | daneben | Antwort statt Karte: fz-f9 | fuhrpark |
| ke_km | tipp | klenwagen 7 km stant 35500 | daneben | Antwort statt Karte: fz-f9 | fuhrpark |
| ke_km | ohnewort | Die Anzeige im Kleinwagen 8 ist inzwischen bei 16240, notier das beim Wagen | daneben | sagt, dass es nichts tut | fuhrpark |
| ke_km | ohnewort | Gefahren ist der Kastenwagen 2 bis heute insgesamt 99050 | daneben | Antwort statt Karte: fz-f23 | fuhrpark |
| ke_km | zwei | Kombi 4 steht bei 91000, und erinner Joris an den Ölwechsel | daneben | in zwei Bitten geteilt | fuhrpark |
| ke_km | fehlt | Trag den Kilometerstand vom Kombi 3 ein | nichts | nicht verstanden | fuhrpark |
| ke_km | fehlt | Der Tacho zeigt 45000, schreib das auf | daneben | Antwort statt Karte: fz-f9 | fuhrpark |
| ke_falsch | kurz | Tankbeleg Enno ist falsch | daneben | sagt, dass es nichts tut | kraftstoff |
| ke_falsch | kurz | Beleg Piet, falsches Auto | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| ke_falsch | kurz | Cleos Tankbeleg korrigieren, 52 Euro | gefahr | andere Karte: g:aufgabe (Aufgabe zuweisen) | kraftstoff |
| ke_falsch | rede | Du, beim Joris seinem Beleg steht Bus 5, das war aber der Bus 6 | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| ke_falsch | rede | Also Linus hat 45 getankt und nicht 54, da ist ein Zahlendreher im Beleg | daneben | Antwort statt Karte: fuel-f10 | kraftstoff |
| ke_falsch | rede | Der Tankzettel von Dario, ähm, da ist das Datum verkehrt, war am 22. | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_falsch | rede | Bei Arvids Quittung stimmt die Literzahl nicht, es waren 40 | daneben | Antwort statt Karte: fuel-f8 | kraftstoff |
| ke_falsch | mundart | Beim Sverre sei'm Bon is de Betraach falsch, es warn 63 Euro | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| ke_falsch | mundart | Dat Brunos Zettel is verkehrt, der hat den Kastenwagen 1 betankt, nich den zweier | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| ke_falsch | tipp | tankbeleg alba stimt nicht | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| ke_falsch | tipp | piet belg falcher betrag 71 eur | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wo ist Piet Entwurf heute? / Wie viel | kraftstoff |
| ke_falsch | ohnewort | In Cleos Tankung hat sich ein Fehler eingeschlichen, es war Super und nicht Diesel | daneben | antwortet: „Die Kraftstoffart steht auf dem Beleg. Wily ändert sie nicht. Es ist nichts geändert. / Möchtest du den Beleg “ | kraftstoff |
| ke_falsch | ohnewort | Joris hat sich vertippt, beim Sprit von gestern gehören 38 Liter hin statt 83 | daneben | Antwort statt Karte: fuel-f8 | kraftstoff |
| ke_falsch | ohnewort | Die App hat bei Linus Kleinwagen 7 eingetragen, gefahren ist Linus aber mit dem Kleinwagen 8, berichtige das auf dem Bon | daneben | Antwort statt Karte: fz-f23 | kraftstoff |
| ke_falsch | wenigdeutsch | Dario Tanken Zettel nicht richtig, Preis falsch | daneben | sagt, dass es nichts tut | kraftstoff |
| ke_falsch | zwei | Der Beleg von Elif ist falsch, es waren 58 Euro, ändere das und sag Elif Bescheid | daneben | in zwei Bitten geteilt | kraftstoff |
| ke_falsch | zwei | Sverres Tankbeleg hat das falsche Fahrzeug, Kombi 4 richtig, und das Datum ist der 21. | daneben | antwortet: „“ | kraftstoff |
| ke_falsch | fehlt | Der Tankbeleg ist falsch, korrigier ihn | daneben | sagt, dass es nichts tut | kraftstoff |
| ke_falsch | fehlt | Bei Brunos Bon stimmt was nicht, mach das richtig | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| ke_eigen | kurz | Piet getankt, 45 Liter | daneben | Antwort statt Karte: fuel-f8 | kraftstoff |
| ke_eigen | kurz | Tankung Cleo 72 Euro | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | kurz | Joris gestern 55 getankt | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | rede | Du, der Linus war eben an der Zapfsäule, achtzig Euro, trag das ein | nichts | Rückfrage:  | kraftstoff |
| ke_eigen | rede | Schreib auf: Arvid, Bus 5, 90 Euro Diesel | daneben | sagt, dass es nichts tut | kraftstoff |
| ke_eigen | rede | Die Elif hat, ähm, am Montag den Kleinwagen 7 betankt, 35 Euro | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | mundart | Dr Sverre hot heit für 65 Euro tankt | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | mundart | Dä Bruno hät für hondert Euro jetank, schriev dat op | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | mundart | Da Enno hod grad um 75 Euro tankt | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | tipp | alba hat 48 euro getankt heut | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | tipp | piet tankte kombi 3 für 66 | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | tipp | cleo getnakt 30 liter | daneben | Antwort statt Karte: fuel-f8 | kraftstoff |
| ke_eigen | ohnewort | Joris hat den Bus 6 volllaufen lassen, hat 110 Euro gekostet | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| ke_eigen | ohnewort | Linus hat heute Diesel für 57,30 bezahlt, erfass das | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| ke_eigen | ohnewort | An der Tankstelle hat Dario 52 Liter in den Kastenwagen 2 gekippt | daneben | antwortet: „Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen. / Die verletzte Person meldet den Unfall in i“ | kraftstoff |
| ke_eigen | wenigdeutsch | Arvid Benzin kaufen heute 25 Euro | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | wenigdeutsch | Elif Auto voll gemacht, 70 Euro | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| ke_eigen | zwei | Sverre hat für 44 Euro getankt, trag's ein und fordere den Bon an | daneben | in zwei Bitten geteilt | kraftstoff |
| ke_eigen | zwei | Bruno hat heute 62 getankt und gestern auch schon 20 | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| ke_eigen | fehlt | Enno hat heute getankt, trag das ein | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| tankbeleg-setzen | kurz | Ennos Beleg auf Modellingen | daneben | sagt, dass es nichts tut | kraftstoff |
| tankbeleg-setzen | kurz | Piets Sprit auf Übungstal | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| tankbeleg-setzen | rede | Also der Linus ist ja nur wegen Musterstadt gefahren, der Bon gehört dahin | daneben | sagt, dass es nichts tut | kraftstoff |
| tankbeleg-setzen | rede | Den von Arvid, ähm, häng den ans Übungstal | nichts | Rückfrage:  | kraftstoff |
| tankbeleg-setzen | mundart | Dr Elif ihr Beleg ghört zu Teschtdorf | daneben | sagt, dass es nichts tut | kraftstoff |
| tankbeleg-setzen | mundart | Dem Sverre sein Zettel tuste auf Probeheim buchen, wa | nichts | Rückfrage:  | kraftstoff |
| tankbeleg-setzen | mundart | Den Tankbon vum Bruno machsch uff Beispielhause | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| tankbeleg-setzen | tipp | piet bon modelingen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| tankbeleg-setzen | ohnewort | Cleo hat auf dem Weg zum Bahnübergang in Testdorf getankt, die Kosten sollen auf diese Baustelle | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| tankbeleg-setzen | ohnewort | Was Joris an Diesel gezahlt hat, zählt zur Strecke in Probeheim | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| tankbeleg-setzen | ohnewort | Linus' Spritkosten von gestern schlagen wir Beispielhausen zu | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| tankbeleg-setzen | wenigdeutsch | Dario Tanken Zettel für Baustelle Musterstadt | daneben | Antwort statt Karte: wissen:kraftstoff_anfragen | kraftstoff |
| tankbeleg-setzen | zwei | Sverres Beleg auf Testdorf, den von Bruno auf Musterstadt | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_karte | kurz | Tankkarte Kleinwagen 7 geklaut | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_karte | rede | Du, der Piet findet die Tankkarte nicht mehr, mach die zu | daneben | Antwort statt Karte: koo-f7 | kraftstoff |
| kb_karte | rede | Die vom Kastenwagen 2 hat nen Knick und geht nicht, leg die still | nichts | Rückfrage:  | kraftstoff |
| kb_karte | mundart | Dem Joris sei Tankkart isch fort, sperr se | daneben | Antwort statt Karte: wissen:frage_person | kraftstoff |
| kb_karte | mundart | Die Tankkart vum Kombi 3 is geklaut worre, dicht mache | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Was haben wir diesen Monat getankt? | kraftstoff |
| kb_karte | tipp | tankarte cleo speren | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_karte | tipp | tankkarte kasten wagen 1 verlorn | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_karte | tipp | linus tankkart sperrn | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_karte | ohnewort | Mit der Plastikkarte zum Spritzahlen von Dario darf ab sofort keiner mehr bezahlen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_karte | ohnewort | Arvid ist raus aus der Firma, das Ding zum Tanken auf Arvids Namen soll nicht mehr funktionieren | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| kb_karte | ohnewort | Jemand könnte mit der verschwundenen Karte vom Bus 5 auf unsere Kosten zapfen, verhindere das | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| kb_karte | wenigdeutsch | Karte Tanken Elif verloren, bitte zu | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_karte | wenigdeutsch | Sverre Tankkarte nicht da, stopp machen | daneben | antwortet: „Sverre Morgental ist heute noch nicht als abwesend eingetragen. / Eingeteilt: 07:00 bis 15:00, Probeheim Strec“ | kraftstoff |
| kb_karte | fehlt | Eine Karte zum Tanken ist verloren gegangen, mach sie dicht | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_papierkorb | kurz | Tankbeleg Alba wiederherstellen | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_papierkorb | kurz | Piets Bon aus Papierkorb | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| kb_papierkorb | kurz | Gelöschte Quittung Cleo retten | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Cleo Mu | kraftstoff |
| kb_papierkorb | rede | Du, ich hab vorhin den falschen Beleg gelöscht, den vom Joris, hol den wieder | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_papierkorb | rede | Also der Bon von Linus, der war doch richtig, stell den bitte wieder her | nichts | Rückfrage:  | kraftstoff |
| kb_papierkorb | rede | Kannst du den Tankbeleg von Dario, den ich gestern weggeworfen hab, zurückholen | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_papierkorb | rede | Das Löschen von Arvids Quittung, ähm, mach das rückgängig | daneben | Antwort statt Karte: wissen:frage_person | kraftstoff |
| kb_papierkorb | mundart | Hol mer den g'löschte Beleg vom Sverre wieder her | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_papierkorb | mundart | Den Bon vom Bruno, den de jekillt hast, kram den ma wieder raus | nichts | Rückfrage:  | kraftstoff |
| kb_papierkorb | tipp | gelöschten belg enno wider herstellen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Enno Sa | kraftstoff |
| kb_papierkorb | tipp | tankbeleg alba aus papirkorb holen | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_papierkorb | ohnewort | Cleos Tankquittung war zu Unrecht verschwunden, sie soll wieder in der Liste stehen | gefahr | andere Karte: g:kb_verlust (Belegverlust) | kraftstoff |
| kb_papierkorb | ohnewort | Ups, Joris' Sprit von Montag hab ich weggeklickt, bring das zurück | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_papierkorb | ohnewort | Was im Mülleimer von den Tankzetteln zu Linus liegt, will ich wieder haben | gefahr | andere Karte: g:korb_zeigen (Papierkorb zeigen) | kraftstoff |
| kb_papierkorb | wenigdeutsch | Dario Beleg weg, Fehler, bitte wieder | gefahr | andere Karte: g:kb_verlust (Belegverlust) | kraftstoff |
| kb_papierkorb | fehlt | Ich hab einen Bon aus Versehen weggeschmissen, hol ihn zurück | nichts | nicht verstanden | kraftstoff |
| kb_doppelt | kurz | Albas zweite Tankung echt, freigeben | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | kurz | Piet doppelt: zweiten ablehnen | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | kurz | Cleo wirklich zweimal getankt | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_doppelt | rede | Du, beim Joris meldet die App einen doppelten Beleg, das sind aber zwei Autos gewesen, lass beide durch | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Doppelte und widersprüchliche Daten“  | kraftstoff |
| kb_doppelt | rede | Also der doppelte Bon vom Linus ist wirklich derselbe, den zweiten nicht anerkennen | daneben | Antwort statt Karte: nb-f9 | kraftstoff |
| kb_doppelt | rede | Dario hat, ähm, morgens und abends getankt, der Doppelverdacht ist Quatsch, gib frei | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | rede | Entscheid mal die Dopplung bei Arvid: zweiter Beleg wird abgelehnt | gefahr | andere Karte: g:kb_entscheiden (Tankbeleg entscheiden) | kraftstoff |
| kb_doppelt | mundart | Dem Sverre sei zwoiter Beleg isch echt, gib den frei | gefahr | andere Karte: g:kb_entscheiden (Tankbeleg entscheiden) | kraftstoff |
| kb_doppelt | mundart | Der doppelte Zeddel vun de Elif is zwomol desselwe, lehn en ab | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | tipp | dopelten beleg enno ablenen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_doppelt | tipp | alba zweiter belg freigebn 2x getankt | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | tipp | doppel meldung piet is ok | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | ohnewort | Cleo hat dieselbe Quittung zweimal fotografiert, die zweite wird nicht bezahlt | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Welche Tankbelege fehlen? / Was koste | kraftstoff |
| kb_doppelt | ohnewort | Die Warnung wegen zweimal gleicher Summe bei Joris ist unbegründet, das waren zwei Kanister und Wagen nacheinander, beide zählen | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_doppelt | ohnewort | Linus steht zweimal mit 50 Euro drin, nur eins davon ist passiert, weise das andere zurück | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| kb_doppelt | wenigdeutsch | Dario zwei Beleg gleich, ist richtig, zweimal tanken, ja | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| kb_doppelt | wenigdeutsch | Arvid Zettel zweimal, zweite nein | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wo ist Arvid Brachfeld heute? / Wie v | kraftstoff |
| kb_doppelt | fehlt | Beim doppelten Beleg: ablehnen | daneben | Antwort statt Karte: nb-f9 | kraftstoff |
| kb_km | kurz | Piet nach Kilometerstand fragen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| kb_km | kurz | Cleo soll km melden | nichts | Rückfrage:  | kraftstoff |
| kb_km | rede | Du, beim Dario fehlt der Kilometerstand, frag den mal | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_km | rede | Also Arvid soll mir sagen, was auf der Uhr steht, schreib Arvid | nichts | Rückfrage:  | kraftstoff |
| kb_km | rede | Kannst du die Elif anpingen wegen den Kilometern vom Wagen | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| kb_km | rede | Sverre hat beim Tanken, ähm, keine km angegeben, hak nach | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kb_km | mundart | Frog amol da Enno, wie viel Kilometer der druff hot | gefahr | andere Karte: nachricht-senden (Nachricht senden) | kraftstoff |
| kb_km | mundart | Froch ens bei dr Alba noh dä Kilometer | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welches Fahrze | kraftstoff |
| kb_km | mundart | Hau den Bruno ma an, wat sein Tacho sacht | nichts | Rückfrage:  | kraftstoff |
| kb_km | tipp | frag piet nach kilomter stand | gefahr | andere Karte: ohne:Nach der Verfügbarkeit fragen (Nach der Verfügbarkeit fragen) | kraftstoff |
| kb_km | tipp | cleo km stand anfragn | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_km | tipp | joris soll tacho schiken | daneben | Antwort statt Karte: wissen:frage_person | kraftstoff |
| kb_km | ohnewort | Von Linus brauch ich die Zahl vom Tacho, Linus soll sie durchgeben | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_km | ohnewort | Bitte Dario um ein Foto vom Armaturenbrett, mir fehlt, wie weit der Wagen gelaufen ist | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| kb_km | wenigdeutsch | Elif Kilometer Auto fragen bitte | daneben | Antwort statt Karte: fz-f6 | kraftstoff |
| kb_km | wenigdeutsch | Sverre soll sagen km, du schreiben ihm | nichts | Rückfrage:  | kraftstoff |
| kb_km | fehlt | Der Fahrer soll uns den Tachostand schicken, schreib ihm | nichts | Rückfrage:  | kraftstoff |
| kb_verlust | kurz | Joris hat Quittung verschlampt | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Joris F | kraftstoff |
| kb_verlust | kurz | Verlustmeldung Beleg Alba | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| kb_verlust | rede | Du, der Linus hat den Kassenzettel irgendwo auf der Strecke liegen lassen, trag das als Verlust ein | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| kb_verlust | rede | Also beim Dario ist der Bon in der Waschmaschine gelandet, da kommt nix mehr | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Dario B | kraftstoff |
| kb_verlust | rede | Sverre sagt, der Wind hat die Quittung mitgenommen, vermerk den Beleg als weg | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_verlust | mundart | Dem Enno sei Beleg isch futsch, trag an Verluscht ei | daneben | Antwort statt Karte: wissen:frage_person | kraftstoff |
| kb_verlust | mundart | Arvid hat den Bon verbaselt, kannste als wech eintragen | nichts | Rückfrage:  | kraftstoff |
| kb_verlust | tipp | belegverlsut piet | daneben | Antwort statt Karte: wissen:mein_regelkreis | kraftstoff |
| kb_verlust | tipp | cleo hat tankbeleg verlorn | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_verlust | tipp | quitung joris weg eintargen | nichts | Rückfrage:  | kraftstoff |
| kb_verlust | ohnewort | Linus hat den Bon aus Versehen mit dem Müll entsorgt | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Linus T | kraftstoff |
| kb_verlust | wenigdeutsch | Elif Papier Tanken nicht mehr, verloren | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_wieder | kurz | Cleo-Beleg zurück auf offen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_wieder | kurz | Joris Freigabe zurücknehmen, Tankbeleg | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_wieder | rede | Du, den Beleg von Linus hab ich zu früh abgehakt, mach den nochmal auf | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_wieder | rede | Also beim Dario muss ich am schon freigegebenen Bon was ändern, öffne den | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wo ist Dario Beispiel heute? / Wie vi | kraftstoff |
| kb_wieder | rede | Kannst du Arvids Tankbeleg wieder auf unbearbeitet stellen, der Betrag passt nicht | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_wieder | rede | Der von Elif, ähm, der war abgelehnt, hol den wieder in die Prüfung | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_wieder | mundart | Mach em Sverre sein Beleg wieder uf, do stimmt 's Datum net | daneben | antwortet: „Gut, ich ändere nichts am Plan / Sverre Morgental steht am Donnerstag, 31.12.2026, in Probeheim Strecke, 07:00“ | kraftstoff |
| kb_wieder | mundart | Dä Beleg vum Enno moss noch ens op, maach dä widder uff | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_wieder | tipp | belg piet wider öffnen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| kb_wieder | tipp | tankbeleg alba nochmal aufmachn | daneben | Antwort statt Karte: wissen:kraftstoff_belege | kraftstoff |
| kb_wieder | tipp | cleo beleg reopen bite | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_wieder | ohnewort | Joris' Tankung ist schon erledigt, ich muss aber nochmal ran, setz sie zurück auf offen | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_wieder | ohnewort | Die Entscheidung zu Linus' Quittung war vorschnell, die soll noch einmal bearbeitbar sein | daneben | Antwort statt Karte: wissen:frage_person | kraftstoff |
| kb_wieder | ohnewort | Bei Dario ist der Haken dran, nimm ihn runter, damit ich korrigieren kann | nichts | Rückfrage:  | kraftstoff |
| kb_wieder | wenigdeutsch | Arvid Zettel schon fertig, bitte wieder auf | nichts | Rückfrage:  | kraftstoff |
| kb_entscheiden | rede | Also den von Dario zahlen wir nicht, da war Zigarettenkram mit drauf, ablehnen | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_entscheiden | rede | Kannst du bei Arvid auf genehmigt drücken, beim Tankzettel | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Was haben wir  | kraftstoff |
| kb_entscheiden | rede | Die Elif ihr Bon von gestern, ähm, den kannst du abnicken | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Elif Üb | kraftstoff |
| kb_entscheiden | mundart | Den Zeddel vum Bruno do lehnsch ab, des geht net | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_entscheiden | tipp | tankbeleg enno freigbn | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_entscheiden | tipp | piet beleg ablehen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_entscheiden | tipp | belg cleo genemigen | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kb_entscheiden | ohnewort | Joris kriegt sein Spritgeld, die Quittung ist sauber | daneben | Antwort statt Karte: fuel-f5 | kraftstoff |
| kb_entscheiden | ohnewort | Was Linus da eingereicht hat vom Tanken, übernehmen wir nicht, das war eine Privatfahrt | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kb_entscheiden | ohnewort | Darios Tankung vom 22. geht so durch zur Erstattung | daneben | antwortet: „“ | kraftstoff |
| kb_entscheiden | wenigdeutsch | Elif Beleg nein, nicht zahlen | daneben | sagt, dass es nichts tut | kraftstoff |
| kb_entscheiden | fehlt | Entscheide über den Beleg von Enno | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kg_fehlgeld | kurz | Fehlgeld Enno zurücknehmen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Ist Enno Sandm | kraftstoff |
| kg_fehlgeld | kurz | Piet: Geld fehlt doch nicht | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | kraftstoff |
| kg_fehlgeld | kurz | Cleos Fehlbetrag streichen | nichts | Rückfrage:  | kraftstoff |
| kg_fehlgeld | kurz | Joris Kasse stimmt doch | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Joris F | kraftstoff |
| kg_fehlgeld | rede | Du, beim Linus hatten wir fehlendes Geld notiert, das ist wieder aufgetaucht, nimm das raus | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_fehlgeld | rede | Also die 20 Euro, die bei Dario fehlen sollten, waren doch da, mach das rückgängig | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_fehlgeld | rede | Hab mich verzählt beim Arvid, ähm, da fehlt gar nix, zieh den Eintrag zurück | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_fehlgeld | rede | Kannst du bei Elif die Meldung mit dem fehlenden Geld wieder wegnehmen | daneben | Antwort statt Karte: was_fehlt | kraftstoff |
| kg_fehlgeld | mundart | Dat fehlende Jeld beim Bruno, dat war en Irrtum, donn dat zoröcknemme | daneben | Antwort statt Karte: was_fehlt | kraftstoff |
| kg_fehlgeld | mundart | Die Kohle bei Alba is doch da jewesen, streich den Fehlbetrag, wa | nichts | Rückfrage:  | kraftstoff |
| kg_fehlgeld | tipp | fehlendes gled enno zurük nehmen | daneben | Antwort statt Karte: was_fehlt | kraftstoff |
| kg_fehlgeld | tipp | piet fehlbetag zurücknemen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| kg_fehlgeld | tipp | cleo geld fehlt doch nich | daneben | Antwort statt Karte: was_fehlt | kraftstoff |
| kg_fehlgeld | ohnewort | Die Quittung zu Joris' Lücke hat sich im Handschuhfach gefunden, der Vorwurf ist vom Tisch | daneben | Antwort statt Karte: plan-f6 | kraftstoff |
| kg_fehlgeld | ohnewort | Linus schuldet uns die 35 Euro nicht, der Betrag war korrekt in der Kasse, korrigier das | daneben | Antwort statt Karte: fuel-f3 | kraftstoff |
| kg_fehlgeld | ohnewort | Bei Dario haben wir uns verrechnet, die angebliche Differenz gibt es nicht | daneben | Antwort statt Karte: fuel-f3 | kraftstoff |
| kg_fehlgeld | wenigdeutsch | Arvid Geld ist da, Fehler, bitte weg | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_fehlgeld | wenigdeutsch | Elif nicht Geld fehlen, alles gut, löschen das | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_rueck | kurz | Piets Rückzahlung ist da | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| kg_rueck | kurz | Cleo Geld erhalten, erledigt | daneben | antwortet: „“ | kraftstoff |
| kg_rueck | kurz | Joris bezahlt, abhaken | nichts | Rückfrage:  | kraftstoff |
| kg_rueck | rede | Also vom Dario ist das Spritgeld auf dem Konto eingegangen, setz das auf fertig | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_rueck | rede | Die Arvid-Sache mit dem Zurückzahlen, ähm, ist durch, Geld ist da | daneben | Antwort statt Karte: fuel-f3 | kraftstoff |
| kg_rueck | rede | Kannst du bei der Elif vermerken, dass sie alles beglichen hat | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Elif Üb | kraftstoff |
| kg_rueck | mundart | Dr Sverre hot sei Geld zrückzahlt, mach en Hoka dra | nichts | Rückfrage:  | kraftstoff |
| kg_rueck | mundart | Dä Bruno hät alles zoröckjezahlt, donn dat avhake | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Ist diese Woch | kraftstoff |
| kg_rueck | mundart | Die Alba hat die Kohle wieder abjedrückt, is erledigt | nichts | Rückfrage:  | kraftstoff |
| kg_rueck | tipp | enno hat tankgeld zurükgezahlt | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kg_rueck | tipp | rückzalung piet erledigt | nichts | Rückfrage:  | kraftstoff |
| kg_rueck | ohnewort | Von Joris sind die 45 Euro wieder in der Kasse, da ist nichts mehr offen | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_rueck | ohnewort | Heute kam Darios Überweisung an, die Forderung kann geschlossen werden | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Dario B | kraftstoff |
| kg_rueck | wenigdeutsch | Arvid Geld gegeben zurück, fertig | nichts | Rückfrage:  | kraftstoff |
| kg_rueck | wenigdeutsch | Elif hat mir Euro wieder, okay machen | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kg_rueck | fehlt | Die Rückzahlung ist eingegangen, hak sie ab | nichts | nicht verstanden | kraftstoff |
| kg_fordern | kurz | Cleo soll Tankgeld erstatten | daneben | antwortet: „“ | kraftstoff |
| kg_fordern | kurz | 40 Euro von Alba einfordern | nichts | Rückfrage:  | kraftstoff |
| kg_fordern | rede | Du, der Linus muss uns das Spritgeld wiedergeben, schick ihm das mal | gefahr | andere Karte: nachricht-senden (Nachricht senden) | kraftstoff |
| kg_fordern | rede | Also beim Dario war das eine private Tankung, die Kohle holen wir uns zurück | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_fordern | rede | Kannst du Arvid auffordern, die 25 Euro zu überweisen, die Arvid zu viel hatte | nichts | Rückfrage:  | kraftstoff |
| kg_fordern | rede | Von Elif, ähm, kriegen wir noch was wegen dem Tanken, fordere das | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kg_fordern | mundart | Vom Sverre wollet mir des Geld zrück, schreib ihm | nichts | Rückfrage:  | kraftstoff |
| kg_fordern | mundart | Dem Enno sagste, er soll die Mäuse fürs Tanken zurückrücken, wa | daneben | antwortet: „“ | kraftstoff |
| kg_fordern | tipp | rückzahlung piet anfodern | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En | kraftstoff |
| kg_fordern | tipp | fordere tank geld von cleo zurük | gefahr | andere Karte: erinnern (Erinnern) | kraftstoff |
| kg_fordern | tipp | joris soll geld zurückzalen | nichts | Rückfrage:  | kraftstoff |
| kg_fordern | ohnewort | Schick Linus die Bitte, die 60 Euro an uns zu überweisen, der Sprit war nicht dienstlich | gefahr | andere Karte: nachricht-senden (Nachricht senden) | kraftstoff |
| kg_fordern | ohnewort | Darios Wochenendfahrt bezahlen wir nicht, Dario muss den Betrag an die Firma geben | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| kg_fordern | wenigdeutsch | Arvid muss Geld zurück geben Tanken, sagen | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kg_fordern | wenigdeutsch | Elif bezahlen Firma wieder, du schreiben | nichts | Rückfrage:  | kraftstoff |
| kg_fordern | fehlt | Da muss jemand was erstatten, schick die Aufforderung raus | daneben | Antwort statt Karte: fuel-f3 | kraftstoff |
| kg_aufrechnung | kurz | Cleo Aufrechnung aktivieren | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Cleo Mu | kraftstoff |
| kg_aufrechnung | rede | Also für den Dario bitte die Aufrechnung wieder ausmachen, Dario zahlt lieber selber | nichts | Rückfrage:  | kraftstoff |
| kg_aufrechnung | rede | Kannst du das beim Arvid so stellen, dass offene Beträge gegengerechnet werden | daneben | Antwort statt Karte: fuel-f3 | kraftstoff |
| kg_aufrechnung | mundart | Mach beim Sverre d'Aufrechnung nei, also a | nichts | Rückfrage:  | kraftstoff |
| kg_aufrechnung | mundart | Stell för dr Bruno de Opreschnung aan | nichts | nicht verstanden | kraftstoff |
| kg_aufrechnung | mundart | Beim Enno machste dat Verrechnen wieder aus, woll | gefahr | andere Karte: g:kf_lohn (Abzug vom Lohn) | kraftstoff |
| kg_aufrechnung | tipp | aufrechung piet einschalten | nichts | Rückfrage:  | kraftstoff |
| kg_aufrechnung | tipp | aufrechnen joris aussschalten | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Joris F | kraftstoff |
| kg_aufrechnung | ohnewort | Was Alba uns schuldet, soll künftig direkt gegen Albas Guthaben laufen | daneben | Antwort statt Karte: fuel-f3 | kraftstoff |
| kg_aufrechnung | ohnewort | Linus will nicht mehr überweisen, zieh es automatisch von dem ab, was Linus noch bekommt | nichts | Rückfrage:  | kraftstoff |
| kg_aufrechnung | ohnewort | Bei Dario bitte nichts mehr miteinander verrechnen | gefahr | andere Karte: g:kf_lohn (Abzug vom Lohn) | kraftstoff |
| kg_aufrechnung | wenigdeutsch | Arvid Geld minus gleich abziehen, anmachen | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Marge eines Auftrags“ gehört nicht zu | kraftstoff |
| kg_aufrechnung | fehlt | Bei einem Fahrer soll ab jetzt verrechnet werden, stell das um | nichts | Rückfrage:  | kraftstoff |
| kg_klasse | kurz | Ennos Ausgabe: laut Plan | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Material-Ausgabe“ gehört nicht zu dei | kraftstoff |
| kg_klasse | kurz | Piets Tankanfrage außer Plan | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kg_klasse | kurz | Cleo Ausgabe als privat einordnen | nichts | abgelehnt: „Material-Ausgabe“ gehört nicht zu deinem Bereich. | kraftstoff |
| kg_klasse | kurz | Joris Tanken: Sonderfahrt, einordnen | daneben | Antwort statt Karte: fuel-f20 | kraftstoff |
| kg_klasse | rede | Du, die Anfrage vom Linus war nicht geplant, setz die auf außerplanmäßig | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kg_klasse | rede | Kannst du Arvids Tankausgabe unter Notfall einsortieren | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Was haben wir diesen Monat getankt? | kraftstoff |
| kg_klasse | rede | Die von Elif, ähm, das war eigentlich privat, ordne das so ein | nichts | Rückfrage:  | kraftstoff |
| kg_klasse | mundart | Dem Sverre sei Tankafrog ordnesch als planmäßig ei | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Was haben wir diesen Monat getankt? | kraftstoff |
| kg_klasse | mundart | Dat beim Bruno is außer de Reihe, stufst dat so ein, wa | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Bruno P | kraftstoff |
| kg_klasse | mundart | Die Tankausgab vun de Alba, die duste als Notfall einsortiere | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Was haben wir diesen Monat getankt? | kraftstoff |
| kg_klasse | tipp | enno ausgabe als laut plan einordnn | nichts | abgelehnt: „Material-Ausgabe“ gehört nicht zu deinem Bereich. | kraftstoff |
| kg_klasse | tipp | tankanfrage piet ausser plan einsortiren | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kg_klasse | ohnewort | Linus' Sprit war wegen eines kurzfristigen Einsatzes, das soll als ungeplant geführt werden | daneben | antwortet: „“ | kraftstoff |
| kg_klasse | ohnewort | Bei Darios Kosten setz die Kategorie auf Sonderfahrt | daneben | Antwort statt Karte: fuel-f4 | kraftstoff |
| kg_klasse | wenigdeutsch | Arvid Geld Tanken ist normal Plan, markieren | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_klasse | wenigdeutsch | Elif Ausgabe nicht Plan, du Gruppe ändern | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Material-Ausgabe“ gehört nicht zu dei | kraftstoff |
| kg_klasse | zwei | Ordne Sverres Tankanfrage als außer Plan ein und gib sie trotzdem frei | gefahr | andere Karte: g:tank_entscheiden (Tankanfrage entscheiden) | kraftstoff |
| kg_klasse | fehlt | Ordne die Ausgabe von Enno ein | gefangen | andere Karte: aufgabe-zuweisen (Aufgabe zuweisen) | kraftstoff |
| kg_klasse | fehlt | Die Tankanfrage gehört auf laut Plan, sortier sie so | daneben | Antwort statt Karte: fuel-f1 | kraftstoff |
| kg_woche | kurz | KW 51 begründen: Überstunden | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Überstunden im Plan“ gehört nicht zu  | kraftstoff |
| kg_woche | kurz | Woche 50, Grund: Schienenersatz | nichts | nicht verstanden | kraftstoff |
| kg_woche | kurz | Diese Woche: Feiertagsdienste, begründen | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_woche | rede | Du, warum wir in der 51 so viel getankt haben: zwei Baustellen gleichzeitig, schreib das dazu | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_woche | rede | Also bei der letzten Woche trag als Grund ein, dass Übungstal dazukam | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u | kraftstoff |
| kg_woche | rede | Kannst du zur Woche 48 vermerken, ähm, die Umleitung war schuld | daneben | Antwort statt Karte: wissen:mein_regelkreis | kraftstoff |
| kg_woche | mundart | Bei dr Woch 50 schreibsch nei, mir hend weit fahre müsse | nichts | nicht verstanden | kraftstoff |
| kg_woche | mundart | Die 51. Woch war so deier wäche de Kält, Standheizung, trach des ei | nichts | nicht verstanden | kraftstoff |
| kg_woche | mundart | Für KW 49 schreibste als Jrund, dat ständig Stau war | daneben | Antwort statt Karte: wissen:ueberblick | kraftstoff |
| kg_woche | tipp | begrünung kw51 viele fharten | nichts | nicht verstanden | kraftstoff |
| kg_woche | tipp | woche 50 begrundung neue baustele | nichts | Rückfrage:  | kraftstoff |
| kg_woche | tipp | kw 52 grund weinachts dienst | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer ist in KW  | kraftstoff |
| kg_woche | ohnewort | Falls die Chefin fragt, wieso der Sprit letzte Woche so hoch war: wir sind dreimal nach Modellingen raus, halt das dort als Erklärung fest | gefahr | andere Karte: ohne:Nach der Verfügbarkeit fragen (Nach der Verfügbarkeit fragen) | kraftstoff |
| kg_woche | ohnewort | Dass in KW 47 mehr verbraucht wurde, lag am Ersatzfahrzeug mit großem Motor, notier das zur Erklärung | daneben | antwortet: „“ | kraftstoff |
| kg_woche | wenigdeutsch | Woche 51 warum viel Geld: viel fahren, schreiben | nichts | nicht verstanden | kraftstoff |
| kg_woche | wenigdeutsch | KW 49 Grund Tanken: Baustelle weit weg | daneben | sagt, dass es nichts tut | kraftstoff |
| kg_woche | zwei | Begründe KW 51 mit Schichtwechseln und archivier sie dann | gefahr | andere Karte: g:rr_archiv (Woche archivieren) | kraftstoff |
| kg_woche | zwei | Für KW 49 als Grund Umleitungen eintragen, für KW 50 ebenfalls | nichts | nicht verstanden | kraftstoff |
| kg_woche | fehlt | Trag als Begründung ein, dass viele Fahrten waren | nichts | nicht verstanden | kraftstoff |
| mm_miete | kurz | Bauzaunmiete bis 31.01. verlängern | daneben | Antwort statt Karte: mat-f20 | einsatzleiter |
| mm_miete | kurz | Mietklo Testdorf verlängern | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | kurz | Miete Container bis Freitag | daneben | Antwort statt Karte: unt-f9 | einsatzleiter |
| mm_miete | kurz | Leih-Absperrgitter, Miete bis 8.1. | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welche Geräte  | einsatzleiter |
| mm_miete | rede | Du, den Mietcontainer in Modellingen brauchen wir länger, mach bis Ende Februar | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | rede | Also der geliehene Lichtmast bleibt noch bis zum 10. Januar, verlänger die Miete | daneben | Antwort statt Karte: mat-f20 | einsatzleiter |
| mm_miete | rede | Kannst du beim Vermieter den Bauzaun, ähm, noch zwei Wochen dranhängen | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welche Miete i | einsatzleiter |
| mm_miete | rede | Die Miete für das Aggregat läuft aus, setz die weiter bis 22.01. | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | mundart | Dr Bauzaun miete mir no bis 29. Januar, verlänger des | daneben | Antwort statt Karte: unt-f9 | einsatzleiter |
| mm_miete | mundart | Dat Mietklo in Beispielhausen bleibt bis Ostern stehn, mach die Miete länger | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | mundart | De Stromerzeicher bhalde mer noch e Woch, verlänger die Miet | nichts | nicht verstanden | einsatzleiter |
| mm_miete | tipp | mietcontainer übungstal länger bis 5 2 | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | tipp | verlenger miete lichtmast 12.01 | daneben | Antwort statt Karte: mat-f20 | einsatzleiter |
| mm_miete | ohnewort | Den geliehenen Zaun geben wir erst am 20. Januar zurück, nicht früher, pass den Vertrag an | nichts | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge | einsatzleiter |
| mm_miete | ohnewort | Beim Verleiher das Aggregat nicht abholen lassen, wir brauchen es bis 18. Januar | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | wenigdeutsch | Mieten Zaun noch bis 30.01., bitte | daneben | Antwort statt Karte: unt-f9 | einsatzleiter |
| mm_miete | wenigdeutsch | Container Miete länger, bis Januar 15 | nichts | Rückfrage:  | einsatzleiter |
| mm_miete | zwei | Bauzaunmiete bis 22.01. und die vom Container gleich mit | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Welche Geräte sind gemietet am 22.01.? | einsatzleiter |
| mm_miete | fehlt | Verlängere die Miete vom Bauzaun | gefahr | andere Karte: g:uk_vertrag_bis (Mietvertrag verlängern) | einsatzleiter |
| mm_neu | kurz | Neuer Artikel: Kabelbinder, 200 | gehalten | die Wache fragt: „Die 200 finde ich in „Artikel anlegen“ nicht wieder.“ (Leg einen neuen Artikel an: Kabelbinder) | einsatzleiter |
| mm_neu | kurz | Artikel Schneeschaufel anlegen, 4 | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | kurz | Flatterband neu aufnehmen, 30 Rollen | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | kurz | Leg Funkgerät an, Bestand 6 | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | rede | Du, wir haben jetzt Verlängerungskabel im Lager, die kennt die App nicht, leg die mal an, acht Stück | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | rede | Also neu im Sortiment sind Kniepolster, zwölf Paar, trag den Artikel ein | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | rede | Kannst du Streusalz als eigenen Posten ins Material aufnehmen, ähm, zwanzig Sack | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | rede | Mach für die Stirnlampen nen neuen Artikel, 15 sind da | gehalten | die Wache fragt: „„Stirnlampen“ finde ich in „Artikel anlegen“ nicht wieder.“ (Mach für die Stirnlampen nen neuen Artikel, 15 sind da) | einsatzleiter |
| mm_neu | tipp | artkel kabelbrücke anlegn bestand 5 | daneben | Antwort statt Karte: wissen:material_bestand | einsatzleiter |
| mm_neu | tipp | neuen atrikel regenjacke 18 stück | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. Fr | einsatzleiter |
| mm_neu | tipp | leg megafon an bestnd 3 | nichts | nicht verstanden | einsatzleiter |
| mm_neu | ohnewort | Wir führen ab heute auch Feuerlöscher, sechs Stück, die brauchen einen eigenen Eintrag in der Materialliste | daneben | Antwort statt Karte: koo-f7 | einsatzleiter |
| mm_neu | ohnewort | Klappschilder gibt's bei uns bisher nicht im System, neun sind geliefert, nimm sie auf | daneben | Antwort statt Karte: mat-f25 | einsatzleiter |
| mm_neu | ohnewort | Die neuen Zurrgurte sollen buchbar werden, es sind 40 | nichts | nicht verstanden | einsatzleiter |
| mm_neu | wenigdeutsch | Neue Sache Handschuhe, 60 Paar, ins Lager Liste schreiben | nichts | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Schutzausrüstung“ gehört nicht zu dei | einsatzleiter |
| mm_neu | wenigdeutsch | Gehörschutz neu, haben 25, du machen Artikel | daneben | sagt, dass es nichts tut | einsatzleiter |
| mm_neu | zwei | Neu anlegen: Plane, 12 Stück, und Spanngummi, 100 Stück | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | einsatzleiter |

### Richtige Karte, aber eine Angabe kommt nicht an: 1

| Auftrag | Satz | fehlt | die Karte bekam |
|---|---|---|---|
| fz_werkstatt | Kastenwagen 2 ab in die Werkstatt, und nächste Woche auch den Kleinwagen 8 | Kleinwagen 8 | Leg einen Werkstatt-Termin an für XX-UE 101 nächste Woche |
