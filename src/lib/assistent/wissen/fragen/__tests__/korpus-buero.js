// LE CORPUS (S1-FRAGEN, 23.12.2026) : deux tournures de plus par question et par langue ; la première est la phrase du catalogue
// (scripts/smart/katalog-sprachen-*.json). Noms inventés seulement. Ordre des langues : de | fr | en | tr | pl | ro ; « / » sépare les tournures.
const L = ["de", "fr", "en", "tr", "pl", "ro"];
const z = (s) => Object.fromEntries(s.trim().split("\n").map((l, i) => [L[i], l.split(" / ").map((x) => x.trim())]));
export const KORPUS = {
  "plan-f1": z(`Wer arbeitet am 17.12.? / wer hat morgen Dienst
Qui travaille le 17 décembre ? / qui travaille demain à Bahnhof Muster
Who is working on 17 December? / who works tomorrow
17 Aralık'ta kim çalışıyor? / yarın kim çalışıyor
Kto pracuje 17 grudnia? / kto pracuje jutro
Cine lucrează pe 17 decembrie? / cine lucrează mâine`),
  "plan-f2": z(`Wer ist frei? / Wer ist am Donnerstag noch verfügbar
Qui est libre ? / qui est disponible jeudi
Who is free? / who is available on Thursday
Kim boş? / perşembe günü kim müsait
Kto jest wolny? / kto jest dostępny w czwartek
Cine e liber? / cine este disponibil joi`),
  "plan-f3": z(`Wer kann die SA in Gleis Beispiel machen? / wer könnte morgen die Funktion SIPO übernehmen
Qui peut prendre la fonction SA à Gleis Beispiel ? / qui pourrait tenir la fonction demain
Who can take over the SA role at Gleis Beispiel? / who could take on the function tomorrow
Gleis Beispiel'de SA görevini kim yapabilir? / yarın bu görevi kim alabilir
Kto może przejąć funkcję SA w Gleis Beispiel? / kto może jutro przejąć funkcję
Cine poate prelua funcția SA la Gleis Beispiel? / cine poate prelua mâine funcția`),
  "plan-f4": z(`Wer hat nicht bestätigt? / Wer hat für morgen noch nicht zugesagt
Qui n'a pas confirmé ? / qui n'a pas encore confirmé pour demain
Who has not confirmed? / who has not confirmed for tomorrow yet
Kim onaylamadı? / yarın için henüz kim onaylamadı
Kto nie potwierdził? / kto jeszcze nie potwierdził zmiany na jutro
Cine nu a confirmat? / cine nu a confirmat încă pentru mâine`),
  "plan-f5": z(`Wer hat diese Woche zu wenig Ruhe? / Bei wem ist die Ruhezeit zu kurz
Qui a trop peu de repos cette semaine ? / chez qui le repos est-il trop court
Who has too little rest this week? / whose rest period is too short
Bu hafta kimin dinlenmesi çok az? / kimin dinlenme süresi yetersiz
Kto ma w tym tygodniu za mało odpoczynku? / czyj odpoczynek jest za krótki
Cine are prea puțină odihnă săptămâna aceasta? / cine are repaus insuficient`),
  "plan-f6": z(`Welche Posten sind offen in KW 51? / Welche Posten sind nächste Woche unbesetzt
Quels postes sont ouverts semaine 51 ? / quels postes sont non pourvus la semaine prochaine
Which positions are open in week 51? / which slots are unfilled next week
51. haftada hangi pozisyonlar açık? / gelecek hafta hangi kadrolar açık
Które stanowiska są otwarte w tygodniu 51? / które stanowiska są nieobsadzone w przyszłym tygodniu
Ce posturi sunt deschise în săptămâna 51? / ce posturi sunt neocupate săptămâna viitoare`),
  "plan-f7": z(`Bei welchen Schichten ist etwas unvollständig? / unvollständige Schichten KW 51
Quelles vacations sont incomplètes cette semaine ? / montre les services incomplets
Which shifts are incomplete this week? / show incomplete shifts
Bu hafta hangi vardiyalar eksik? / eksik vardiyalar hangileri
Które zmiany są niekompletne w tym tygodniu? / pokaż niekompletne zmiany
Ce ture sunt incomplete săptămâna aceasta? / arată turele incomplete`),
  "plan-f8": z(`Wer ist nächste Woche abwesend? / Wer fehlt am Freitag
Qui est absent la semaine prochaine ? / qui est absent vendredi
Who is absent next week? / who is absent on Friday
Gelecek hafta kim yok olacak? / cuma günü kim izinli
Kto jest nieobecny w przyszłym tygodniu? / kto jest nieobecny w piątek
Cine lipsește săptămâna viitoare? / cine este absent vineri`),
  "plan-f9": z(`Wie viele Nächte hat Ben Beispiel diesen Monat? / Wie viele Nachtschichten hatte Beispiel im November
Combien de nuits a Ben Beispiel ce mois ? / combien de nuits en novembre pour Beispiel
How many nights does Ben Beispiel have this month? / how many night shifts did Beispiel have in November
Ben Beispiel'in bu ay kaç gecesi var? / kasımda kaç gece çalıştı Beispiel
Ile nocy ma Ben Beispiel w tym miesiącu? / ile nocnych zmian miał Beispiel w listopadzie
Câte nopți are Ben Beispiel luna aceasta? / câte ture de noapte a avut Beispiel în noiembrie`),
  "plan-f10": z(`Was wurde seit gestern am Wochenplan geändert? / Änderungen im Plan seit gestern
Qu'est-ce qui a changé dans le plan depuis hier ? / modifications du planning depuis hier
What has changed in the plan since yesterday? / changes to the schedule since yesterday
Dünden beri planda ne değişti? / planda dünden beri değişiklikler
Co się zmieniło w planie od wczoraj? / zmiany w grafiku od wczoraj
Ce s-a schimbat în plan de ieri? / modificări în planificare de ieri`),
  "pers-f1": z(`Welche Nachweise laufen in 7 Tagen ab? / Wessen Schein ist abgelaufen
Quelles attestations expirent dans 30 jours ? / quel certificat arrive à échéance
Which certificates expire in 30 days? / which qualifications are expiring soon
Hangi belgelerin süresi 30 gün içinde doluyor? / hangi sertifikaların süresi bitiyor
Które zaświadczenia wygasają w ciągu 30 dni? / które uprawnienia tracą ważność
Ce certificate expiră în 30 de zile? / ce adeverințe expiră curând`),
  "pers-f2": z(`Wer ist nicht planbar und warum? / Wer ist gerade nicht einsetzbar
Qui n'est pas planifiable et pourquoi ? / qui n'est pas planifiable en ce moment
Who is not plannable and why? / who cannot be scheduled and why not
Kim planlanamaz ve neden? / şu anda kim planlanabilir değil
Kto nie jest do zaplanowania i dlaczego? / kogo nie można zaplanować
Cine nu este planificabil și de ce? / cine nu poate fi planificat`),
  "pers-f3": z(`Was fehlt Max Muster, um planbar zu sein? / Was fehlt Muster noch, damit er planbar ist
Que manque-t-il à Max Muster pour être planifiable ? / qu'est-ce qui manque à Muster pour être planifiable
What is missing for Max Muster to be plannable? / what is Max missing to be plannable
Max Muster'in planlanabilmesi için ne eksik? / Max'ın planlanabilir olması için eksikler neler
Czego brakuje Maxowi Muster, żeby można było go zaplanować do zaplanowania? / czego brakuje Max Muster do zaplanowania
Ce îi lipsește lui Max Muster ca să fie planificabil? / ce lipsește pentru Max ca să poată fi planificat`),
  "pers-f4": z(`Welche Unterweisungen fehlen für Gleis Beispiel? / Wem fehlt noch die Unterweisung
Quelles instructions manquent pour Gleis Beispiel ? / à qui manque l'instruction de sécurité
Which briefings are missing for Gleis Beispiel? / who is missing safety training
Gleis Beispiel için hangi talimatlar eksik? / kimin talimatı eksik
Jakich instruktaży brakuje dla Gleis Beispiel? / komu brakuje instruktażu
Ce instruiri lipsesc pentru Gleis Beispiel? / cui îi lipsește instruirea`),
  "pers-f5": z(`Wer hat noch Resturlaub? / Wie viel Resturlaub hat Max Muster, wer hat am meisten
À qui reste-t-il des congés ? / qui a encore des congés restants
Who has holiday left? / who has remaining leave
Kimin izni kaldı? / kimin kalan izni var
Kto ma jeszcze urlop? / komu pozostało urlopu
Cine mai are concediu rămas? / cui i-a rămas concediu`),
  "pers-f6": z(`Welche Anträge warten noch, sind also offen? / offene Anträge
Quelles demandes sont ouvertes ? / demandes en attente
Which requests are open? / pending requests
Hangi talepler açık? / bekleyen talepler
Które wnioski są otwarte? / wnioski oczekujące
Ce cereri sunt deschise? / cereri în așteptare`),
  "pers-f7": z(`Was kostet uns die PSA dieses Jahr? / Kosten für PSA 2026
Combien coûtent les EPI cette année ? / coût des équipements de protection
What does PPE cost us this year? / cost of protective equipment
KKD bu yıl bize ne kadara mal oldu, maliyet ne? / koruyucu ekipman maliyeti
Ile kosztuje nas odzież ochronna w tym roku? / koszty odzieży ochronnej
Cât ne costă echipamentul de protecție anul acesta? / costuri echipament de protecție`),
  "pers-f8": z(`Welche Schulung endet wann? / Wann endet die Schulung von Max Muster
Quelle formation finit quand ? / quand se termine la formation de Max Muster
Which training ends when? / when does the course of Max Muster end
Hangi eğitim ne zaman bitiyor? / Max Muster'in eğitimi ne zaman bitiyor
Które szkolenie kiedy się kończy? / kiedy kończy się szkolenie
Ce curs se termină și când? / când se termină cursul`),
  "ln-f1": z(`Welche LN fehlen für KW 51? / fehlende Leistungsnachweise letzte Woche
Quels LN manquent pour la semaine 51 ? / justificatifs manquants de la semaine dernière
Which LN are missing for week 51? / missing performance records last week
51. hafta için hangi LN eksik? / geçen haftanın eksik hizmet belgeleri
Których LN brakuje za tydzień 51? / brak LN za zeszły tydzień
Ce LN lipsesc pentru săptămâna 51? / dovezi de prestație lipsă săptămâna trecută`),
  "ln-f2": z(`Welche LN sind abgelehnt und warum? / Warum wurde der LN Gleis Beispiel abgelehnt
Quels LN sont refusés et pourquoi ? / pourquoi le LN Gleis Beispiel est-il refusé
Which LN were rejected and why? / why was the LN Gleis Beispiel rejected
Hangi LN reddedildi ve neden? / Gleis Beispiel LN neden reddedildi
Które LN zostały odrzucone i dlaczego? / dlaczego odrzucono LN Gleis Beispiel
Ce LN au fost respinse și de ce? / de ce a fost respins LN Gleis Beispiel`),
  "ln-f3": z(`Welche Scans sind nicht zugeordnet? / Scans ohne Zuordnung
Quels scans ne sont pas rattachés ? / scans non affectés
Which scans are not assigned? / unassigned scans
Hangi taramalar atanmamış, hangi scan? / atanmamış taranan belgeler
Które skany są nieprzypisane? / skany bez przypisania, nieprzypisane
Ce scanuri nu sunt atribuite? / scanări nealocate, neatribuite, care nu sunt repartizate`),
  "ln-f4": z(`Wo steht der LN Gleis Beispiel? / Wie ist der Stand beim Leistungsnachweis Gleis Beispiel
Où en est le LN de Gleis Beispiel ? / où est le justificatif de Gleis Beispiel
Where is the LN for Gleis Beispiel? / status of the LN Gleis Beispiel
Gleis Beispiel LN nerede? / Gleis Beispiel LN durumu
Gdzie jest LN Gleis Beispiel? / na jakim etapie jest LN Gleis Beispiel
Unde este LN pentru Gleis Beispiel? / în ce stadiu este LN Gleis Beispiel`),
  "ln-f5": z(`Was fehlt dem Entwurf von Gleis Beispiel? / Was fehlt noch im LN-Entwurf
Que manque-t-il au brouillon de Gleis Beispiel ? / qu'est-ce qui manque dans le brouillon du LN
What is missing in the draft for Gleis Beispiel? / what does the LN draft lack
Gleis Beispiel taslağında ne eksik? / LN taslağında eksik olan ne
Czego brakuje w szkicu Gleis Beispiel? / czego brakuje w wersji roboczej LN
Ce lipsește din ciorna Gleis Beispiel? / ce lipsește în ciorna LN`),
  "ln-f6": z(`Welcher Kunde lehnt am häufigsten ab, welche Kunden lehnen ab? / Kunden mit den meisten abgelehnten LN
Quels clients refusent le plus souvent ? / client avec le plus de refus
Which customers reject most often? / clients that reject the most
Hangi müşteriler en çok reddediyor? / en sık reddeden müşteri
Którzy klienci najczęściej odrzucają? / klient z największą liczbą odrzuceń
Ce clienți resping cel mai des? / clientul care respinge cel mai des`),
  "lohn-f1": z(`Prüfe den November. / Prüf den Monat, was ist auffällig
Vérifie le mois de novembre / contrôle le mois et dis ce qui est inhabituel
Check November and tell me what is unusual / review the month
Kasım ayını kontrol et / ayı incele, dikkat çeken ne var
Sprawdź miesiąc listopad / sprawdź, co jest nietypowe
Verifică luna noiembrie / verifică luna, ce e neobișnuit`),
  "lohn-f2": z(`Was blockiert den Abschluss? / Was hindert den Monatsabschluss November
Qu'est-ce qui bloque la clôture ? / qu'est-ce qui bloque la clôture de novembre
What is blocking the closing? / what blocks the month-end closing
Kapanışı ne engelliyor? / kasım kapanışını engelleyen ne
Co blokuje zamknięcie? / co blokuje zamknięcie listopada
Ce blochează închiderea? / ce blochează închiderea lunii noiembrie`),
  "lohn-f3": z(`Was blockiert Max Muster? / Was blockiert die Abrechnung von Muster
Qu'est-ce qui bloque Max Muster ? / qu'est-ce qui bloque la paie de Max Muster
What is blocking Max Muster? / what blocks the payroll of Max Muster
Max Muster'i ne engelliyor? / Max Muster'in bordrosunu ne engelliyor
Co blokuje Maxa Muster? / co blokuje wypłatę Max Muster
Ce îl blochează pe Max Muster? / ce blochează salariul lui Max Muster`),
  "lohn-f4": z(`Welche Ist-Zeiten fehlen? / Von wem fehlen die Istzeiten im Dezember
Quelles heures réelles manquent ? / heures réelles manquantes en décembre
Which actual hours are missing? / whose actual times are missing
Hangi gerçekleşen saatler eksik? / gerçek saatleri eksik olan kim
Których rzeczywistych godzin brakuje? / brak godzin rzeczywistych w grudniu
Ce ore reale lipsesc? / orele reale care lipsesc în decembrie`),
  "lohn-f5": z(`Erkläre mir die Zuschläge von Max Muster. / Wie kommen die Zuschläge zustande
Explique-moi les majorations de Max Muster / d'où viennent les majorations
Explain the bonuses of Max Muster / why these surcharges and bonuses
Max Muster'in zamlarını açıkla / ek ödemeler nereden geliyor
Wyjaśnij mi dodatki Maxa Muster / skąd te dodatki
Explică-mi sporurile lui Max Muster / de unde vin sporurile`),
  "lohn-f6": z(`Wer hat Ist unter Plan ohne Grund? / Bei wem liegt die Ist-Zeit unter dem Plan
Qui a des heures réelles sous le plan ? / heures réelles en dessous du plan sans raison
Who has actual below plan without a reason? / actual hours under plan
Kimin gerçekleşen saati planın altında? / gerçekleşen plan altında olanlar
Kto ma rzeczywiste poniżej planu bez powodu? / godziny rzeczywiste poniżej planu
Cine are ore reale sub plan fără motiv? / ore reale sub plan`),
  "lohn-f7": z(`Welche Belege fehlen für den Lohn? / Welcher Beleg fehlt noch für die Abrechnung
Quels reçus manquent pour la paie ? / reçus manquants pour le bulletin de paie
Which receipts are missing for payroll? / missing receipts for the payslip
Bordro için hangi fişler eksik? / maaş için eksik makbuzlar
Jakich paragonów brakuje do wypłaty? / brakujące rachunki do rozliczenia
Ce bonuri lipsesc pentru salariu? / chitanțe lipsă pentru salarizare`),
  "lohn-f8": z(`Wie viele Überstunden hat das Team Gleis Beispiel? / Überstunden im Dezember
Combien d'heures supplémentaires a l'équipe Gleis Beispiel ? / heures supplémentaires en décembre
How much overtime does the team Gleis Beispiel have? / overtime in December
Gleis Beispiel ekibinin ne kadar fazla mesaisi var? / aralık fazla mesai
Ile nadgodzin ma zespół Gleis Beispiel? / nadgodziny w grudniu
Câte ore suplimentare are echipa Gleis Beispiel? / ore suplimentare în decembrie`),
  "lohn-f9": z(`Was unterscheidet die Büro-Abrechnung? / Unterschied zwischen Büro und Baustelle beim Lohn
Quelle différence avec la paie du bureau ? / en quoi la paie du bureau est-elle différente
What is different about the office payroll? / difference between office and site pay
Büro bordrosunun farkı ne? / ofis ile şantiye bordrosu arasındaki fark
Czym różni się rozliczenie biurowe? / różnica między biurem a budową
Prin ce diferă salarizarea de birou? / diferența dintre birou și șantier`),
  "mat-f1": z(`Was geht heute raus? / Welches Material wird heute ausgegeben
Qu'est-ce qui sort aujourd'hui ? / quel matériel sort aujourd'hui
What goes out today? / which material is going out today
Bugün ne çıkıyor? / bugün hangi malzeme çıkacak
Co dziś wychodzi? / jaki materiał dziś wychodzi
Ce iese azi? / ce material iese astăzi`),
  "mat-f2": z(`Was ist überfällig zurück? / Welche Rückgabe ist verspätet
Quel retour est en retard ? / retours de matériel en retard
What is overdue for return? / overdue returns
Hangi iade gecikmiş? / geciken iadeler
Który zwrot jest przeterminowany? / zaległe zwroty
Ce returnări sunt restante? / ce trebuia returnat și este restant`),
  "mat-f3": z(`Welches Material fehlt für Gleis Beispiel am Donnerstag? / Fehlt Material für eine Schicht morgen
Quel matériel manque pour Gleis Beispiel jeudi ? / matériel manquant pour la vacation de demain
Which material is missing for Gleis Beispiel on Thursday? / missing equipment for tomorrow's shift
Gleis Beispiel için perşembe hangi malzeme eksik? / yarınki vardiya için eksik malzeme
Jakiego materiału brakuje dla Gleis Beispiel w czwartek? / brak sprzętu na jutrzejszą zmianę
Ce material lipsește pentru Gleis Beispiel joi? / material lipsă pentru tura de mâine`),
  "mat-f4": z(`Wer hat die Warnbake? / Wer hat das Gerät GSM-R 7
Qui a la Warnbake ? / qui a l'appareil GSM-R 7
Who has the Warnbake? / who has the device GSM-R 7
Warnbake kimde? / GSM-R 7 cihazı kimde
Kto ma Warnbake? / kto ma urządzenie GSM-R 7
Cine are Warnbake? / cine are aparatul GSM-R 7`),
  "mat-f5": z(`Was wurde „nicht erhalten“ gemeldet? / Wer hat sein Material nicht bekommen
Qu'est-ce qui est signalé non reçu ? / quel matériel n'est pas reçu
What was reported as not received? / which material was not received
Ne teslim alınmadı olarak bildirildi? / hangi malzeme teslim alınmadı
Co zgłoszono jako nieotrzymane? / jakiego materiału nie otrzymano
Ce a fost raportat ca neprimit? / ce material nu a fost primit`),
  "mat-f6": z(`Was brauchte der letzte vergleichbare Auftrag? / Material beim letzten ähnlichen Auftrag
De quoi avait besoin la dernière commande comparable ? / matériel du dernier marché similaire
What did the last comparable order need? / material for the last similar job
Son benzer siparişte ne gerekti? / son benzer işte malzeme
Czego potrzebowało ostatnie podobne zlecenie? / materiał w ostatnim podobnym zleceniu
De ce a avut nevoie ultima comandă similară? / material la ultima lucrare asemănătoare`),
  "fz-f1": z(`Welche Fahrzeuge sind Montag frei? / Welches Auto ist morgen verfügbar
Quels véhicules sont libres lundi ? / quelle voiture est disponible demain
Which vehicles are free on Monday? / which car is available tomorrow
Pazartesi hangi araçlar boş? / yarın hangi araba müsait
Które pojazdy są wolne w poniedziałek? / jaki samochód jest dostępny jutro
Ce vehicule sunt libere luni? / ce mașină este disponibilă mâine`),
  "fz-f2": z(`Welche Protokolle fehlen? / Bei welchem Fahrzeug fehlt das Übergabeprotokoll
Quels procès-verbaux manquent ? / quel protocole de remise manque
Which handover protocols are missing? / missing handover reports for vehicles
Hangi tutanaklar eksik? / hangi araçta teslim tutanağı eksik
Których protokołów brakuje? / brak protokołu przekazania
Ce procese-verbale lipsesc? / la ce vehicul lipsește procesul-verbal, ce protocol lipsește`),
  "fz-f3": z(`Welcher TÜV läuft ab? / TÜV-Termine der nächsten 60 Tage
Quel contrôle technique expire ? / contrôles techniques à échéance
Which MOT expires? / which vehicle inspection expires soon
Hangi aracın muayenesi bitiyor? / muayene süresi dolan araçlar
Który przegląd wygasa? / przeglądy techniczne pojazdów
Ce ITP expiră? / ce vehicul are ITP expirat`),
  "fz-f4": z(`Wessen Führerschein läuft ab? / Welche Fahrerlaubnis ist abgelaufen
De qui le permis de conduire expire-t-il ? / quel permis expire bientôt
Whose driving licence expires? / which driver licence is expiring
Kimin ehliyetinin süresi doluyor? / süresi bitecek ehliyet hangisi
Czyje prawo jazdy wygasa? / komu kończy się prawo jazdy
Cui îi expiră permisul de conducere? / al cui permis expiră`),
  "fz-f5": z(`Was kostet der Sprinter pro Monat? / Kosten je Fahrzeug
Combien coûte le Sprinter par mois ? / coût des véhicules par mois
What does the Sprinter cost per month? / cost per vehicle
Sprinter ayda ne kadar, maliyeti ne? / araç başına maliyet
Ile kosztuje Sprinter miesięcznie? / koszty pojazdu na miesiąc
Cât costă Sprinter pe lună? / costurile pe vehicul`),
  "fz-f6": z(`Wer fährt diese Woche welches Auto? / Wer fährt den Sprinter
Qui conduit quelle voiture cette semaine ? / qui conduit le Sprinter
Who drives which car this week? / who is driving the Sprinter
Bu hafta kim hangi arabayı kullanıyor? / Sprinter'ı kim kullanıyor
Kto jeździ jakim samochodem w tym tygodniu? / kto prowadzi Sprinter
Cine conduce ce mașină săptămâna aceasta? / cine conduce Sprinter`),
  "fz-f7": z(`Welche Vorfälle sind noch offen? / offene Ereignisse im Fuhrpark
Quels événements sont ouverts ? / incidents ouverts sur les véhicules
Which events are open? / open vehicle incidents
Hangi olaylar açık? / açık araç olayları
Które zdarzenia są otwarte? / otwarte zdarzenia
Ce evenimente sunt deschise? / evenimente deschise la vehicule`),
  "fuel-f1": z(`Welche Tankanfragen sind offen? / offene Anfragen für Kraftstoff
Quelles demandes de carburant sont ouvertes ? / demandes de carburant en attente
Which fuel requests are open? / pending fuel requests
Hangi yakıt talepleri açık? / bekleyen yakıt talepleri
Które wnioski o paliwo są otwarte? / oczekujące wnioski o tankowanie
Ce cereri de combustibil sunt deschise? / cereri de carburant în așteptare`),
  "fuel-f2": z(`Welche Belege fehlen? / Wem fehlt noch ein Tankbeleg
Quels reçus manquent ? / reçus de carburant manquants
Which receipts are missing? / missing fuel receipts
Hangi fişler eksik? / eksik yakıt fişleri
Jakich paragonów brakuje? / brakujące paragony za paliwo
Ce bonuri lipsesc? / bonuri de combustibil lipsă`),
  "fuel-f3": z(`Wer schuldet was? / Wer schuldet uns noch einen Beleg
Qui doit quoi ? / qui doit encore un reçu
Who owes what? / who owes a receipt
Kim ne borçlu? / kimin fiş borcu var
Kto jest co winien? / kto jest winien paragon
Cine datorează ce? / cine datorează un bon`),
  "fuel-f4": z(`Wie viel Kraftstoff hat Gleis Beispiel diesen Monat gekostet? / Kosten Sprit Gleis Beispiel November
Combien a coûté le carburant de Gleis Beispiel ce mois ? / coût du carburant en novembre
How much did fuel cost for Gleis Beispiel this month? / fuel cost in November
Gleis Beispiel'in yakıtı bu ay ne kadara mal oldu? / kasım yakıt maliyeti
Ile kosztowało paliwo dla Gleis Beispiel w tym miesiącu? / koszty paliwa w listopadzie
Cât a costat combustibilul pentru Gleis Beispiel luna aceasta? / costuri carburant în noiembrie`),
  "fuel-f5": z(`Was ist beim Tanken auffällig? / auffällige Tankbelege
Qu'est-ce qui est anormal côté carburant ? / anomalies de carburant
What is unusual about fuel? / fuel anomalies
Yakıtta olağandışı ne var? / yakıt anomalileri
Co jest nietypowe przy paliwie? / anomalie paliwa
Ce este neobișnuit la combustibil? / anomalii la carburant`),
  "mat-f7": z(`Welche Artikel liegen unter dem Mindestbestand? / Was müssen wir nachbestellen
Quels articles sont sous le stock minimum ? / articles sous le seuil minimum
Which items are below minimum stock? / items under the minimum stock
Hangi ürünler asgari stok altında? / asgari stoğun altındaki malzeme
Które artykuły są poniżej minimalnego stanu? / materiał poniżej stanu minimalnego
Ce articole sunt sub stocul minim? / material sub stocul minim`),
};
