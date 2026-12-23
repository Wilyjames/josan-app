// LE CORPUS, suite (S1-FRAGEN) : même forme que korpus-buero.js.
const L = ["de", "fr", "en", "tr", "pl", "ro"];
const z = (s) => Object.fromEntries(s.trim().split("\n").map((l, i) => [L[i], l.split(" / ").map((x) => x.trim())]));
export const KORPUS_REST = {
  "unt-f1": z(`Wer braucht nächste Woche ein Bett? / Für wen fehlt noch ein Bett, wer braucht eins
Qui a besoin d'un lit la semaine prochaine ? / besoin de lits pour Gleis Beispiel
Who needs a bed next week? / beds needed for Gleis Beispiel
Gelecek hafta kimin yatağa ihtiyacı var? / kime yatak gerek
Kto potrzebuje łóżka w przyszłym tygodniu? / kto potrzebuje noclegu
Cine are nevoie de un pat săptămâna viitoare? / pentru cine e nevoie de pat`),
  "unt-f2": z(`Welche Häuser sind frei? / Wo sind noch Betten frei
Quelles maisons sont libres ? / quels logements sont disponibles
Which houses are free? / which accommodation is available
Hangi evler boş? / boş yatak var mı
Które domy są wolne? / które mieszkania są dostępne
Ce case sunt libere? / ce locuințe sunt disponibile`),
  "unt-f3": z(`Wo wohnt Max Muster? / wo wohnt Muster gerade
Où loge Max Muster ? / où habite Max Muster en ce moment
Where does Max Muster live? / where is Max Muster staying
Max Muster nerede kalıyor? / Max Muster şu anda nerede oturuyor
Gdzie mieszka Max Muster? / gdzie obecnie mieszka Max
Unde locuiește Max Muster? / unde stă cazat Max Muster acum`),
  "unt-f4": z(`Was kostet Gleis Beispiel mit Unterkunft gegen Fahrt? / Unterkunft oder Fahrt, was ist günstiger, Kosten
Que coûte Gleis Beispiel avec logement contre trajet ? / logement ou trajet, quel coût
What does Gleis Beispiel cost with accommodation versus travel? / accommodation or commute cost
Gleis Beispiel konaklama ile yol masrafı karşılaştırması / konaklama mı yolculuk mu maliyet
Ile kosztuje Gleis Beispiel z zakwaterowaniem a ile dojazd? / zakwaterowanie czy dojazd koszt
Cât costă Gleis Beispiel cu cazare față de deplasare? / cazare sau navetă costuri`),
  "unt-f5": z(`Welche Entscheidungen hat die Prüfung vorbereitet? / vorbereitete Entscheidungen zur Unterkunft
Quelles décisions le contrôle a-t-il préparées ? / décisions préparées
Which decisions did the check prepare? / prepared decisions
Kontrol hangi kararları hazırladı? / hazırlanan kararlar
Jakie decyzje przygotowała kontrola? / przygotowane decyzje
Ce decizii a pregătit verificarea? / decizii pregătite`),
  "unt-f6": z(`Was war beim letzten Aufenthalt zu beachten? / Worauf war beim Aufenthalt in Gleis Beispiel zu achten
À quoi fallait-il faire attention au dernier séjour ? / dernier séjour à Gleis Beispiel
What was to note about the last stay? / notes from the last stay
Son konaklamada neye dikkat edilmeliydi? / son konaklama notları
Na co trzeba było uważać przy ostatnim pobycie? / uwagi z ostatniego pobytu
La ce trebuia atenție la ultima ședere? / ultima ședere la Gleis Beispiel`),
  "fg-f1": z(`Wer fährt morgen von wo? / Von wo fährt Max Muster morgen, wer fährt mit
Qui part demain et d'où, qui conduit ? / qui conduit demain
Who drives from where tomorrow? / who is driving tomorrow
Yarın kim nereden gidiyor, kim kullanıyor? / yarın kim sürüyor, nereden
Kto jutro skąd jedzie? / kto jutro prowadzi
Cine merge mâine de unde? / cine conduce mâine`),
  "fg-f2": z(`Wer hat keinen Platz? / Wer hat morgen noch keinen Platz im Auto
Qui n'a pas de place ? / qui est sans place en voiture demain
Who has no seat? / who has no place in the car tomorrow
Kimin yeri yok? / yarın arabada yeri olmayan kim
Kto nie ma miejsca? / kto jutro nie ma miejsca w samochodzie
Cine nu are loc? / cine nu are loc în mașină mâine`),
  "fg-f3": z(`Welche Fahrt ist nach der Planänderung zu prüfen? / Fahrten prüfen nach Änderung
Quel trajet est à vérifier après le changement de plan ? / trajets à revoir après modification
Which trip needs checking after the plan change? / trips to check after changes
Plan değişikliğinden sonra hangi sefer kontrol edilmeli? / değişiklik sonrası seferler
Który przejazd trzeba sprawdzić po zmianie planu? / przejazdy do sprawdzenia po zmianie
Ce cursă trebuie verificată după modificarea planului? / transporturi de verificat după modificare`),
  "fg-f4": z(`Wie viele Kilometer spart die Woche? / eingesparte km diese Woche
Combien de kilomètres la semaine économise-t-elle ? / km économisés cette semaine
How many kilometres does the week save? / km saved this week
Bu hafta kaç kilometre tasarruf ediliyor? / tasarruf edilen km
Ile kilometrów oszczędza ten tydzień? / zaoszczędzone km
Câți kilometri economisește săptămâna? / km economisiți săptămâna aceasta`),
  "wi-f1": z(`Wie ist die Marge von A-9001? / Marge Gleis Beispiel
Quelle est la marge de A-9001 ? / marge de Gleis Beispiel
What is the margin of A-9001? / profit margin of Gleis Beispiel
A-9001'in kâr marjı ne? / Gleis Beispiel kârlılık
Jaka jest marża A-9001? / rentowność Gleis Beispiel
Care este marja pentru A-9001? / profitabilitatea Gleis Beispiel`),
  "wi-f2": z(`Warum ist die Marge von A-9001 so schlecht? / Woher kommt die Marge
Pourquoi la marge de A-9001 est-elle si mauvaise ? / d'où vient la mauvaise marge
Why is the margin of A-9001 so bad? / why such a low margin
A-9001'in marjı neden kötü? / düşük marj nereden geliyor
Dlaczego marża A-9001 jest taka słaba? / skąd niska marża
De ce este marja A-9001 atât de slabă? / de unde vine marja scăzută`),
  "wi-f3": z(`Vergleiche November mit Oktober beim Kraftstoff. / Vergleich der Kosten November und Oktober
Compare novembre et octobre pour le carburant / compare les coûts des deux derniers mois
Compare November with October for fuel / compare costs of November and October
Kasım ile ekimi yakıtta karşılaştır / kasım ve ekim maliyetlerini karşılaştır
Porównaj listopad z październikiem przy paliwie / porównaj koszty listopada i października
Compară noiembrie cu octombrie la combustibil / compară costurile din noiembrie și octombrie`),
  "wi-f4": z(`Welche Kosten sind nicht zugeordnet? / Kosten ohne Zuordnung zu einer Baustelle
Quels coûts ne sont pas rattachés ? / coûts non affectés
Which costs are not assigned? / unassigned costs
Hangi maliyetler atanmamış? / atanmamış maliyetler
Które koszty są nieprzypisane? / koszty bez przypisania, nieprzypisane do budowy
Ce costuri nu sunt atribuite? / costuri nealocate, care nu sunt alocate`),
  "wi-f5": z(`Welche Kosten sind auffällig? / ungewöhnliche Kosten im November
Quels coûts sont inhabituels ? / coûts anormaux, anomalies de coût
Which costs are unusual? / cost anomalies
Hangi maliyetler dikkat çekici? / olağandışı maliyetler
Które koszty są nietypowe? / anomalie w kosztach
Ce costuri sunt neobișnuite? / anomalii la costuri`),
  "wi-f6": z(`Wie viele Stunden pro Kunde? / Wie viele Stunden hat Muster AG bekommen
Combien d'heures par client ? / combien d'heures a reçues Muster AG
How many hours per customer? / how many hours did Muster AG receive
Müşteri başına kaç saat? / Muster AG kaç saat aldı
Ile godzin na klienta? / ile godzin otrzymał klient Muster AG
Câte ore pe client? / câte ore a primit Muster AG`),
  "wi-f7": z(`Was hat Josan diese Woche verhindert? / Was wurde durch Josan vermieden
Qu'est-ce que Josan a évité cette semaine ? / qu'a empêché Josan
What did Josan prevent this week? / what has Josan avoided
Josan bu hafta neyi önledi? / Josan neyi engelledi
Czemu Josan zapobiegł w tym tygodniu? / czego dzięki Josan uniknięto
Ce a prevenit Josan săptămâna aceasta? / ce a evitat Josan`),
  "pro-f1": z(`Können wir A-9001 annehmen? / Kann ich den Auftrag A-9001 annehmen
Pouvons-nous accepter A-9001 ? / peut-on accepter la commande A-9001
Can we accept A-9001? / can we take on order A-9001
A-9001'i kabul edebilir miyiz? / bu siparişi kabul edebilir miyiz
Czy możemy przyjąć A-9001? / czy można przyjąć zlecenie, moze przyjac
Putem accepta A-9001? / putem accepta comanda A-9001`),
  "pro-f2": z(`Was fehlt uns für A-9001? / Was fehlt uns dafür
Que nous manque-t-il pour A-9001 ? / qu'est-ce qui nous manque pour cette commande
What are we missing for A-9001? / what is missing for this order
A-9001 için bize ne eksik? / bu sipariş için eksik olan ne
Czego nam brakuje do A-9001? / czego brakuje do tego zlecenia
Ce ne lipsește pentru A-9001? / ce lipsește pentru această comandă`),
  "pro-f3": z(`Soll gegen Ist von Gleis Beispiel? / Plan gegen Ist auf Gleis Beispiel
Prévu contre réel à Gleis Beispiel, heures réelles / plan contre heures réelles
Target versus actual at Gleis Beispiel? / planned vs actual hours
Gleis Beispiel'de plana karşı gerçekleşen? / hedef gerçekleşen karşı
Plan przeciw rzeczywistym w Gleis Beispiel, plan wobec rzeczywistych? / planowane wobec rzeczywistych godzin
Planificat față de ore reale la Gleis Beispiel? / plan față de reale`),
  "pro-f4": z(`Welche Nachträge sind fällig? / offene Nachträge
Quels avenants sont échus ? / avenants ouverts
Which change orders are due? / open change orders
Hangi ek sözleşmelerin vadesi geldi? / açık ek sözleşmeler
Które aneksy mają termin? / otwarte aneksy
Ce acte adiționale sunt scadente? / acte adiționale deschise`),
  "pro-f5": z(`Welche Ketten laufen auf Gleis Beispiel? / laufende Ketten
Quelles chaînes sont en cours sur Gleis Beispiel ? / chaînes en cours
Which chains are running at Gleis Beispiel? / running chains
Gleis Beispiel'de hangi zincirler sürüyor? / devam eden zincirler
Jakie łańcuchy trwają na Gleis Beispiel? / trwające łańcuchy
Ce lanțuri rulează la Gleis Beispiel? / lanțuri în curs`),
  "qm-f1": z(`Welche Abweichungen sind offen? / offene Mängel
Quels écarts sont ouverts ? / non-conformités ouvertes
Which deviations are open? / open non-conformities
Hangi sapmalar açık? / açık uygunsuzluklar
Które odchylenia są otwarte? / otwarte niezgodności
Ce abateri sunt deschise? / neconformități deschise`),
  "qm-f2": z(`Welche Maßnahmen sind überfällig? / überfällige Maßnahmen
Quelles mesures sont en retard ? / actions en retard
Which measures are overdue? / overdue corrective actions
Hangi önlemler gecikmiş? / geciken tedbirler, geciken önlemler
Które działania są przeterminowane? / działania po terminie
Ce măsuri sunt restante? / măsuri întârziate`),
  "qm-f3": z(`Welche Abweichungen gibt es auf Gleis Beispiel? / Abweichungen auf der Baustelle Gleis Beispiel
Quels écarts y a-t-il à Gleis Beispiel ? / écarts du chantier Gleis Beispiel
Which deviations are there at Gleis Beispiel? / deviations on site Gleis Beispiel
Gleis Beispiel'de hangi sapmalar var? / Gleis Beispiel şantiyesindeki sapmalar
Jakie odchylenia są na Gleis Beispiel? / odchylenia na budowie Gleis Beispiel
Ce abateri există la Gleis Beispiel? / abateri pe șantierul Gleis Beispiel`),
  "qm-f4": z(`Wessen Wirksamkeit ist zu prüfen? / Welche Wirksamkeitsprüfung steht aus
De quelle mesure faut-il vérifier l'efficacité ? / efficacité à vérifier
Whose effectiveness is to be checked? / effectiveness checks due
Kimin etkinliği kontrol edilmeli? / etkinlik kontrolü bekleyen
Czyją skuteczność trzeba sprawdzić? / skuteczność do sprawdzenia
A cui eficacitate trebuie verificată? / eficacitatea de verificat`),
  "qm-f5": z(`Was würde ein Prüfer morgen in Gleis Beispiel finden? / Was findet ein Auditor bei uns
Que trouverait un auditeur demain à Gleis Beispiel ? / que trouverait un inspecteur chez nous
What would an auditor find at Gleis Beispiel tomorrow? / what would an inspector find
Bir denetçi yarın Gleis Beispiel'de ne bulur? / denetçi bizde ne bulur
Co znalazłby jutro audytor na Gleis Beispiel? / co znajdzie u nas kontroler
Ce ar găsi mâine un auditor la Gleis Beispiel? / ce ar găsi un inspector la noi`),
  "qm-f6": z(`Was wiederholt sich? / Was wiederholt sich auf Gleis Beispiel
Qu'est-ce qui se répète ? / qu'est-ce qui se répète sur Gleis Beispiel
What keeps repeating? / what repeats at Gleis Beispiel
Ne tekrarlanıyor? / Gleis Beispiel'de tekrar eden ne
Co się powtarza? / co się powtarza na Gleis Beispiel
Ce se repetă? / ce se repetă la Gleis Beispiel`),
  "qm-f7": z(`Wie steht die DB-Erklärung? / DB-Erklärung R1 bis R17
Où en est la déclaration DB ? / déclaration DB R1 à R17
What is the status of the DB declaration? / DB declaration R1 to R17
DB beyanı ne durumda? / DB beyanı R1 R17
Jaki jest stan deklaracji DB? / deklaracja DB R1 do R17
Care este stadiul declarației DB? / declarația DB R1 la R17`),
  "koo-f1": z(`Was ist heute meins? / Was liegt heute bei mir
Qu'est-ce qui est à moi aujourd'hui ? / quoi aujourd'hui pour moi
What is mine today? / what is there for me today
Bugün benim olan ne? / bugün bana düşen ne
Co jest dziś moje? / co dziś dla mnie, na mnie
Ce este al meu azi? / ce am azi, care sunt ale mele`),
  "koo-f2": z(`Was wartet auf die Verwaltung? / Was wartet auf andere
Qu'est-ce qui attend l'administration ? / qu'est-ce qui attend un autre département
What is waiting for the administration department? / what is waiting for others, for another department
Yönetimi ne bekliyor? / başka bir birimi bekleyen ne
Co czeka na administrację? / co czeka na inny dział
Ce așteaptă administrația? / ce așteaptă alt departament`),
  "koo-f3": z(`Was ist überfällig? / überfällige Aufgaben
Qu'est-ce qui est en retard ? / tâches en retard
What is overdue? / overdue tasks
Ne gecikmiş? / geciken görevler
Co jest przeterminowane? / zaległe zadania
Ce este restant? / sarcini întârziate`),
  "koo-f4": z(`Welche Entscheidung wartet auf die Geschäftsführung? / Welche Entscheidungen warten noch
Quelle décision attend la direction ? / quelles décisions attendent
Which decision is waiting for management? / decisions waiting
Hangi karar yönetimi bekliyor? / bekleyen, onay bekliyor olan kararlar
Która decyzja czeka na zarząd? / jakie decyzje czekają na zarząd, co czeka na decyzję
Ce decizie așteaptă conducerea? / ce decizii așteaptă`),
  "koo-f5": z(`Wer hat zu viele Aufgaben? / Wer ist mit Aufgaben überlastet
Qui a trop de tâches ? / qui est surchargé de tâches
Who has too many tasks? / who is overloaded with tasks
Kimin çok fazla görevi var? / kim görevlerle fazla yüklü
Kto ma za dużo zadań? / kto jest przeciążony zadaniami
Cine are prea multe sarcini? / cine este supraîncărcat cu sarcini`),
  "koo-f6": z(`Wie stehen die Wochenziele? / Ziele dieser Woche
Où en sont les objectifs de la semaine ? / objectifs de la semaine
How are the weekly goals doing? / goals this week
Haftalık hedefler ne durumda? / bu haftanın hedefleri
Jak wyglądają cele tygodnia? / cele na ten tydzień
Cum stau obiectivele săptămânii? / obiectivele săptămânii`),
  "kom-f1": z(`Was ist seit gestern im Chat Gleis Beispiel passiert? / Was war gestern im Chat
Que s'est-il passé dans le chat Gleis Beispiel depuis hier ? / discussion Gleis Beispiel depuis hier
What happened in the chat Gleis Beispiel since yesterday? / what was in the chat yesterday
Dünden beri Gleis Beispiel sohbetinde ne oldu? / dün sohbette ne vardı
Co się wydarzyło na czacie Gleis Beispiel od wczoraj? / co było wczoraj na czacie
Ce s-a întâmplat în chatul, în chat Gleis Beispiel de ieri? / ce a fost ieri în chat`),
  "kom-f2": z(`Welche Frage ist seit zwei Stunden unbeantwortet? / Fragen ohne Antwort
Quelle question est sans réponse depuis deux heures ? / questions sans réponse
Which question has been unanswered for two hours? / unanswered questions
İki saattir hangi soru cevapsız? / cevapsız sorular, cevapsız kalan soru
Które pytanie jest od dwóch godzin bez odpowiedzi? / pytania bez odpowiedzi
Ce întrebare este fără răspuns de două ore? / întrebări fără răspuns`),
  "kom-f3": z(`Wer hat die Planänderung noch nicht gelesen? / Wer hat es nicht gelesen
Qui n'a pas lu le changement de plan ? / qui ne l'a pas encore lu
Who has not read the plan change yet? / who has not read it
Plan değişikliğini kim okumadı? / henüz okumayan kim değişikliği
Kto nie przeczytał zmiany planu? / kto jeszcze nie przeczytał
Cine nu a citit modificarea planului? / cine nu a citit încă`),
  "dok-f1": z(`Welche Dokumente fehlen für Gleis Beispiel? / fehlende Unterlagen Gleis Beispiel
Quels documents manquent pour Gleis Beispiel ? / documents manquants
Which documents are missing for Gleis Beispiel? / missing documents
Gleis Beispiel için hangi belgeler eksik? / eksik belgeler
Jakich dokumentów brakuje dla Gleis Beispiel? / brakujące dokumenty
Ce documente lipsesc pentru Gleis Beispiel? / documente lipsă`),
  "dok-f2": z(`Wo ist der Mietvertrag der Unterkunft? / Wo finde ich das Dokument Rahmenvertrag
Où est le contrat de location du logement ? / où se trouve le document
Where is the lease of the accommodation? / where do I find the document
Konaklamanın kira sözleşmesi nerede? / belge nerede bulunuyor
Gdzie jest umowa najmu? / gdzie znajduje się dokument
Unde este contractul de închiriere? / unde găsesc documentul`),
  "dok-f3": z(`Was wurde gestern geändert und von wem? / Wer hat gestern etwas geändert
Qu'est-ce qui a été modifié hier et par qui ? / qui a modifié quoi hier
What was changed yesterday and by whom? / who changed something yesterday
Dün ne değiştirildi ve kim tarafından? / dün kim neyi değiştirdi
Co wczoraj zmieniono i kto? / kto wczoraj coś zmienił
Ce s-a modificat ieri și de cine? / cine a modificat ceva ieri`),
  "dok-f4": z(`Was beweist dieses Dokument? / Was belegt das Dokument Rahmenvertrag
Que prouve ce document ? / ce que prouve le document
What does this document prove? / what does the scan prove
Bu belge neyi kanıtlıyor? / belge neyi kanıtlar
Co dowodzi ten dokument? / czego dowodzi dokument
Ce dovedește acest document? / ce dovedește documentul`),
  "dok-f5": z(`Welche Dokumentation hat die Verwaltung? / Dokumentation der Abteilung September
Quelle documentation a l'administration ? / documentation du département
Which documentation does the administration have? / documentation of the department
Yönetimin hangi dokümantasyonu var? / birimin dokümantasyonu
Jaką dokumentację ma administracja? / dokumentacja działu
Ce documentație are administrația? / documentația departamentului`),
  "sys-f1": z(`Wie geht es dem System? / Systemstatus, wie ist der Status vom System
Comment va le système ? / statut du système
How is the system? / system status
Sistem nasıl? / sistem durumu
Jak się ma system? / status systemu
Cum merge sistemul? / starea sistemului, status sistem`),
  "sys-f2": z(`Was hat sich seit gestern geändert? / Was ist seit gestern anders, was wurde geändert
Qu'est-ce qui a changé depuis hier ? / changements depuis hier
What has changed since yesterday? / changes since yesterday
Dünden beri ne değişti? / dünden beri değişiklikler
Co się zmieniło od wczoraj? / zmiany od wczoraj
Ce s-a schimbat de ieri? / modificări de ieri`),
  "sys-f3": z(`Welche Rechte hat die Verwaltung? / Welche Rechte hat die Rolle Teamleiter
Quels droits a l'administration ? / quels droits a le rôle Teamleiter
Which rights does the administration department have? / rights of the role Teamleiter
Yönetimin hangi yetkileri var? / Teamleiter rolünün yetkileri
Jakie uprawnienia ma administracja? / prawa roli Teamleiter
Ce drepturi are administrația? / drepturile rolului Teamleiter`),
  "sys-f4": z(`Wer war heute angemeldet? / Wer ist gerade eingeloggt
Qui s'est connecté aujourd'hui ? / qui est connecté
Who was logged in today? / who signed in today
Bugün kim giriş yaptı? / kim oturum açtı
Kto był dziś zalogowany? / kto jest zalogowany
Cine s-a conectat azi? / cine este conectat`),
  "sys-f5": z(`Welche Daten sind doppelt oder widersprüchlich? / doppelte Personen in den Daten
Quelles données sont en double ou contradictoires ? / données en double
Which data are duplicate or contradictory? / duplicates in the data
Hangi veriler çift veya çelişkili? / çift veriler
Które dane są podwójne lub sprzeczne? / podwójne dane
Ce date sunt duplicate sau contradictorii? / date duble, date duplicate`),
  "ma-f1": z(`Was ist heute meine Schicht? / Wann arbeite ich, meine nächste Schicht
Quelle est ma vacation aujourd'hui ? / ma prochaine vacation
What is my shift today? / my next shift
Bugün benim vardiyam ne? / benim sıradaki vardiyam
Jaka jest dziś moja zmiana? / moja następna zmiana
Care este tura mea azi? / tura mea următoare`),
  "ma-f2": z(`Wo ist der Treffpunkt? / Treffpunkt morgen
Où est le point de rencontre ? / où est le rendez-vous demain
Where is the meeting point? / meeting point tomorrow
Buluşma noktası nerede? / yarın buluşma nerede
Gdzie jest miejsce zbiórki? / gdzie jutro spotkanie, punkt zborny
Unde este punctul de întâlnire? / punct de întâlnire mâine`),
  "ma-f3": z(`Was fehlt mir noch für morgen? / Was fehlt mir für meine Schicht
Que me manque-t-il pour demain, à moi ? / qu'est-ce qui manque pour ma vacation
What am I missing for tomorrow? / what is missing for my shift
Yarın için benim neyim eksik? / vardiyam için bana ne eksik
Czego mi brakuje na jutro? / czego brakuje do mojej zmiany, co mi brakuje
Ce îmi lipsește pentru mâine? / ce lipsește pentru tura mea`),
  "ma-f4": z(`Was muss ich unterschreiben? / Welche Unterschrift fehlt noch von mir
Que dois-je signer ? / quelle signature manque de ma part
What do I have to sign? / which signature is missing from me
Neyi imzalamam gerekiyor? / hangi imzam eksik
Co muszę podpisać? / jaki podpis jest potrzebny
Ce trebuie să semnez? / ce semnătură lipsește`),
  "ma-f5": z(`Wie viele Stunden habe ich diesen Monat? / meine Stunden im November
Combien d'heures ai-je ce mois, mes heures ? / mes heures en novembre
How many hours do I have this month? / my hours in November
Bu ay kaç saatim var, benim saatim? / kasımda kaç saat çalıştım ben
Ile godzin mam w tym miesiącu? / moje godziny w listopadzie
Câte ore am luna aceasta? / orele mele în noiembrie`),
  "ma-f6": z(`Wie viel Urlaub habe ich noch? / mein Resturlaub
Combien de congés me reste-t-il, à moi, mes congés ? / mes congés restants
How much holiday do I have left? / my remaining leave
Ne kadar iznim kaldı benim? / benim kalan iznim
Ile mam jeszcze urlopu? / mój pozostały urlop, ile mam urlopu
Cât concediu mai am? / concediul meu rămas`),
  "ma-f7": z(`Wo wohne ich in Gleis Beispiel? / Wo ist mein Bett, wo wohne ich
Où est-ce que je loge à Gleis Beispiel ? / où est-ce que je dors
Where do I stay at Gleis Beispiel? / where am I staying
Gleis Beispiel'de ben nerede kalıyorum? / ben nerede kalıyorum
Gdzie mieszkam w Gleis Beispiel, moje mieszkanie? / gdzie ja mieszkam, moje łóżko gdzie mieszkam
Unde locuiesc eu la Gleis Beispiel, unde sunt cazat eu, cazarea mea? / unde locuiesc eu, locul meu`),
  "ma-f8": z(`Wer fährt mit mir? / Wer fährt morgen mit mir
Qui roule avec moi ? / qui vient avec moi demain
Who is riding with me? / who drives with me tomorrow
Benimle kim geliyor? / yarın benimle kim gidiyor
Kto jedzie ze mną? / kto jutro jedzie ze mną
Cine merge cu mine? / cine merge cu mine mâine`),
  "ma-f9": z(`Was ist eine BÜ-Sicherung? / Was bedeutet SAKRA
Qu'est-ce qu'une sécurisation BÜ ? / que signifie SAKRA
What does BÜ mean? / what does SAKRA mean
BÜ ne demek? / SAKRA ne demek
Co to jest BÜ? / co oznacza SAKRA
Ce înseamnă BÜ? / ce înseamnă SAKRA`),
  "ma-f10": z(`Wie melde ich meine Ist-Zeiten? / Wie kann ich Urlaub beantragen
Comment faire pour déclarer mes heures ? / comment je demande un congé
How do I report my hours? / how can I request leave
Saatlerimi nasıl bildiririm? / izin talebini nasıl yaparım
Jak zgłosić moje godziny? / jak mogę złożyć wniosek o urlop
Cum fac să raportez orele? / cum pot cere concediu`),
  "ma-f12": z(`Welche Belege fehlen von mir? / Fehlt noch ein Tankbeleg
Quels tickets manquent de ma part ? / mon ticket de carburant
Which receipts are missing from me? / my fuel receipts
Hangi fişlerim eksik? / yakıt fişim eksik
Jakich paragonów brakuje ode mnie? / mój paragon za paliwo
Ce bonuri lipsesc de la mine? / bonul meu de combustibil`),
  "ma-f13": z(`Ist meine Lohnabrechnung da? / Lohnabrechnung November
Ma fiche de paie est arrivée ? / mon bulletin de novembre
Is my payslip there? / my payslip for November
Maaş bordrom geldi mi? / kasım maaş bordrosu
Czy jest mój pasek wypłaty? / czy jest moje rozliczenie
A venit fluturașul de salariu? / salariul meu, fluturașul`),
  "ma-f14": z(`Läuft ein Nachweis von mir ab? / Wann läuft mein Führerschein ab
Quand expirent mes attestations ? / mon permis de conduire expire quand
Does my certificate expire? / when does my driving licence expire
Belgem ne zaman bitiyor? / ehliyetim ne zaman bitiyor
Kiedy wygasa moje zaświadczenie? / kiedy wygasa moje prawo jazdy
Când expiră adeverința mea? / când expiră permisul meu`),
  "ma-f15": z(`Ich möchte mich krank melden / Ich bin krank
Je veux me déclarer malade / je suis malade
I am sick / I want to call in sick
Hastayım / hasta olduğumu bildirmek istiyorum
Jestem chory / chcę zgłosić, że jestem chory
Sunt bolnav / vreau să anunț că sunt bolnav`),
};
