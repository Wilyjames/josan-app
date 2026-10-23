// ============================================================
//  i18n des textes nés dans la LOGIQUE (et non dans le JSX).
//
//  scripts/complete-i18n.cjs ne lit que les fichiers .jsx : un mot écrit
//  dans un logic.js et affiché par `tt(variable)` lui échappe entièrement.
//  Il sortait donc en allemand dans les cinq langues.
//
//  Ce fichier porte ce vocabulaire-là. Il complète src/i18n.auto.js sans
//  jamais écraser une traduction existante.
//
//  Exécution :  node scripts/i18n-logik.cjs
// ============================================================
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const LANGS = ["fr", "en", "tr", "pl", "ro"];
const CIBLE = path.resolve(__dirname, "..", "src", "i18n.auto.js");

// de → [fr, en, tr, pl, ro]
const T = {
  // ============================================================
  //  16.10.2026 · BUGS-947 · §13 de L02 — LES SIGLES INVENTES RENDENT « LN ».
  //  « LN fehlt / LN vorhanden / LN-Quote » portaient JP, PoW, HB, DW, DP :
  //  des sigles qui n existent sur aucun autre ecran, contre ~100 a 121
  //  valeurs par langue qui ecrivent « LN » tel quel. Decision posee par la
  //  fenetre d integration sur le mandat de Wilfrid ; attribution : les cinq
  //  valeurs de « LN fehlt » sont de L09, les dix autres de L02. La 4e clef
  //  (« LN abgelehnt — Eskalation ») reste ouverte, non touchee.
  // ============================================================
  "LN fehlt": ["LN manquant", "LN missing", "LN eksik", "Brak LN", "LN lipsă"],
  "LN vorhanden": ["LN présent", "LN present", "LN mevcut", "LN obecny", "LN prezentă"],
  "LN-Quote": ["Taux de LN", "LN rate", "LN oranı", "Wskaźnik LN", "Rata LN"],
  // ---- 01.10.2026 · K2 et K3 du Datencenter : le catalogue des exigences, les
  //  propositions de rattachement. Codes du Verlauf (banc k1676) et phrases de
  //  la logique affichees par tt().
  "Neue Fassung des Anforderungskatalogs festgehalten": ["Nouvelle version du catalogue des exigences consignée", "New version of the requirements catalogue recorded", "Gereksinim kataloğunun yeni sürümü kaydedildi", "Odnotowano nową wersję katalogu wymagań", "Noua versiune a catalogului de cerințe a fost consemnată"],
  "Zuordnungsvorschläge erzeugt": ["Propositions de rattachement produites", "Assignment proposals generated", "Eşleştirme önerileri oluşturuldu", "Utworzono propozycje przypisania", "Propuneri de atribuire generate"],
  // K3 · la réponse qui cite ses sources, les indices des propositions, l'impact et les plans d'action.
  "Die Deckung wurde nicht gelesen.": ["La couverture n'a pas été lue.", "The coverage was not read.", "Kapsam okunmadı.", "Pokrycie nie zostało odczytane.", "Acoperirea nu a fost citită."],
  "Schichten ohne gedeckten Leistungsnachweis": ["vacations sans attestation de prestation couverte", "shifts without a covered service record", "kapsanmış hizmet belgesi olmayan vardiya", "zmian bez pokrytego potwierdzenia usługi", "ture fără dovadă de prestație acoperită"],
  "Schichten gedeckt, es fehlt kein Leistungsnachweis": ["vacations couvertes, aucune attestation de prestation ne manque", "shifts covered, no service record is missing", "vardiya kapsandı, eksik hizmet belgesi yok", "zmian pokrytych, nie brakuje żadnego potwierdzenia usługi", "ture acoperite, nu lipsește nicio dovadă de prestație"],
  "Nicht beantwortbar: eine Quelle wurde nicht gelesen": ["Sans réponse possible : une source n'a pas été lue", "Cannot be answered: a source was not read", "Yanıtlanamaz: bir kaynak okunmadı", "Brak odpowiedzi: jedno źródło nie zostało odczytane", "Fără răspuns posibil: o sursă nu a fost citită"],
  "Nicht beantwortbar: eine Leistung ist nicht bestätigt oder eine Angabe fehlt": ["Sans réponse possible : une prestation n'est pas confirmée ou une donnée manque", "Cannot be answered: a service is not confirmed or a detail is missing", "Yanıtlanamaz: bir hizmet onaylanmadı veya bir bilgi eksik", "Brak odpowiedzi: usługa nie jest potwierdzona lub brakuje danej", "Fără răspuns posibil: o prestație nu este confirmată sau lipsește o informație"],
  "Gleiche A-Nummer auf dem Dokument, im Einsatzzeitraum des Kastens": ["Même A-Nummer sur le document, dans la période d'intervention du caisson", "Same A-number on the document, within the box's deployment period", "Belgede aynı A numarası, kutunun görev döneminde", "Ten sam numer A na dokumencie, w okresie realizacji skrzynki", "Același număr A pe document, în perioada de intervenție a casetei"],
  "Die ablegende Person war an diesem Tag auf genau einem Kasten eingeplant": ["La personne qui a déposé était planifiée ce jour-là sur un seul caisson", "The person who filed it was planned on exactly one box that day", "Belgeyi yükleyen kişi o gün tam olarak bir kutuda planlanmıştı", "Osoba składająca była tego dnia zaplanowana dokładnie na jedną skrzynkę", "Persoana care a depus era planificată în acea zi pe exact o casetă"],
  "Der vollständige Name dieser Person steht im Text des Dokuments": ["Le nom complet de cette personne figure dans le texte du document", "The full name of this person appears in the document text", "Bu kişinin tam adı belgenin metninde geçiyor", "Pełne imię i nazwisko tej osoby występuje w tekście dokumentu", "Numele complet al acestei persoane apare în textul documentului"],
  "Ein bereits zugeordnetes Dokument mit gleichem Lieferanten, Betrag und Tag": ["Un document déjà rattaché avec le même fournisseur, le même montant et le même jour", "An already assigned document with the same supplier, amount and day", "Aynı tedarikçi, tutar ve günle zaten eşleştirilmiş bir belge", "Już przypisany dokument z tym samym dostawcą, kwotą i dniem", "Un document deja atribuit cu același furnizor, sumă și zi"],
  "Ein bereits zugeordnetes Dokument mit gleichem Dateinamen": ["Un document déjà rattaché avec le même nom de fichier", "An already assigned document with the same file name", "Aynı dosya adıyla zaten eşleştirilmiş bir belge", "Już przypisany dokument o tej samej nazwie pliku", "Un document deja atribuit cu același nume de fișier"],
  "Dieses Ziel wurde bei einem anderen Dokument schon einmal verworfen und von Hand ersetzt": ["Cette cible a déjà été écartée pour un autre document et remplacée à la main", "This target was already rejected for another document and replaced by hand", "Bu hedef başka bir belgede daha önce reddedilip elle değiştirildi", "Ten cel został już odrzucony przy innym dokumencie i zastąpiony ręcznie", "Această țintă a fost deja respinsă la un alt document și înlocuită manual"],
  "Schichten in den nächsten 30 Tagen hängen an diesem Nachweis": ["vacations des 30 prochains jours dépendent de cette preuve", "shifts in the next 30 days depend on this evidence", "önümüzdeki 30 gündeki vardiya bu kanıta bağlı", "zmian w ciągu najbliższych 30 dni zależy od tego dowodu", "ture din următoarele 30 de zile depind de această dovadă"],
  "geplante Schichten betroffen, die erste am": ["vacations prévues concernées, la première le", "planned shifts affected, the first on", "planlanan vardiya etkileniyor, ilki şu tarihte", "zaplanowanych zmian objętych, pierwsza w dniu", "ture planificate afectate, prima la"],
  "Keine geplante Schicht betroffen: eine Erneuerung ist vorzubereiten, keine Alarmmeldung": ["Aucune vacation prévue concernée : un renouvellement est à préparer, pas une alarme", "No planned shift affected: a renewal is to be prepared, not an alarm", "Planlanan vardiya etkilenmiyor: bir yenileme hazırlanmalı, alarm değil", "Żadna zaplanowana zmiana nie jest objęta: należy przygotować odnowienie, to nie alarm", "Nicio tură planificată afectată: trebuie pregătită o reînnoire, nu o alarmă"],
  "Vorgeschlagenen Zeiger bestätigen": ["Confirmer le pointeur proposé", "Confirm the proposed pointer", "Önerilen işaretçiyi onayla", "Potwierdź proponowany wskaźnik", "Confirmați indicatorul propus"],
  "Deckung neu berechnen": ["Recalculer la couverture", "Recalculate the coverage", "Kapsamı yeniden hesapla", "Przelicz pokrycie", "Recalculați acoperirea"],
  "Neues Dokument beim Träger anfordern": ["Demander un nouveau document au porteur", "Request a new document from the holder", "Sahibinden yeni belge iste", "Zażądaj nowego dokumentu od posiadacza", "Solicitați un document nou de la deținător"],
  "Zeiger mit Grund schließen": ["Clore le pointeur avec un motif", "Close the pointer with a reason", "İşaretçiyi gerekçeyle kapat", "Zamknij wskaźnik z podaniem powodu", "Închideți indicatorul cu motiv"],
  "Prüfung neu berechnen": ["Recalculer le contrôle", "Recalculate the check", "Kontrolü yeniden hesapla", "Przelicz kontrolę", "Recalculați verificarea"],
  "Der Zeiger ist noch offen und noch nicht bestätigt": ["Le pointeur est encore ouvert et pas encore confirmé", "The pointer is still open and not yet confirmed", "İşaretçi hâlâ açık ve henüz onaylanmadı", "Wskaźnik jest nadal otwarty i jeszcze niepotwierdzony", "Indicatorul este încă deschis și neconfirmat"],
  "Die Unterlage ist noch abgelaufen und es liegt kein neueres Exemplar vor": ["Le document est toujours échu et aucun exemplaire plus récent n'existe", "The document is still expired and no newer copy exists", "Belgenin süresi hâlâ dolmuş ve daha yeni bir nüsha yok", "Dokument jest nadal nieważny i brak nowszego egzemplarza", "Documentul este încă expirat și nu există un exemplar mai nou"],
  "Der Zeiger ist noch offen und sein Ziel ist noch unbekannt": ["Le pointeur est encore ouvert et sa cible toujours inconnue", "The pointer is still open and its target still unknown", "İşaretçi hâlâ açık ve hedefi hâlâ bilinmiyor", "Wskaźnik jest nadal otwarty, a jego cel nadal nieznany", "Indicatorul este încă deschis și ținta sa încă necunoscută"],
  // K3 · la veille des documents (règle dokument_auffaelligkeit), ses sept sortes et leurs résolutions proposées.
  "Auffälligkeit in den Dokumenten des Datencenters": ["Anomalie dans les documents du Datencenter", "Anomaly in the Datencenter documents", "Veri merkezi belgelerinde tutarsızlık", "Nieprawidłowość w dokumentach Datencenter", "Anomalie în documentele Datencenter"],
  "Die Dokumentenprüfung des Datencenters hat eine Dublette, einen Zeiger ohne Ziel, eine ersetzte Fassung in Gebrauch, einen Rücklauf zur falschen Fassung, einen offenen Rücklauf oder ein Dokument ohne Zuordnung gefunden.": ["Le contrôle des documents du Datencenter a trouvé un doublon, un pointeur sans cible, une version remplacée encore utilisée, un retour rattaché à la mauvaise version, un retour en attente ou un document sans rattachement.", "The Datencenter document check found a duplicate, a pointer without target, a replaced version still in use, a return attached to the wrong version, a pending return or a document without assignment.", "Veri merkezinin belge kontrolü bir mükerrer kayıt, hedefsiz bir işaretçi, hâlâ kullanılan değiştirilmiş bir sürüm, yanlış sürüme bağlı bir dönüş, bekleyen bir dönüş veya eşleştirilmemiş bir belge buldu.", "Kontrola dokumentów Datencenter wykryła duplikat, wskaźnik bez celu, zastąpioną wersję nadal w użyciu, zwrot przypisany do złej wersji, oczekujący zwrot lub dokument bez przypisania.", "Verificarea documentelor din Datencenter a găsit un duplicat, un indicator fără țintă, o versiune înlocuită încă folosită, un retur atașat versiunii greșite, un retur în așteptare sau un document fără atribuire."],
  "Geschlossen, wenn die Neuberechnung die Auffälligkeit nicht mehr findet und die Quelle geantwortet hat.": ["Clos lorsque le nouveau calcul ne trouve plus l'anomalie et que la source a répondu.", "Closed when the recalculation no longer finds the anomaly and the source has answered.", "Yeniden hesaplama tutarsızlığı artık bulmadığında ve kaynak yanıt verdiğinde kapanır.", "Zamknięte, gdy ponowne obliczenie nie znajduje już nieprawidłowości, a źródło odpowiedziało.", "Închis când recalcularea nu mai găsește anomalia și sursa a răspuns."],
  "Zwei Dokumente haben dieselben Bytes": ["Deux documents ont les mêmes octets", "Two documents have the same bytes", "İki belge aynı baytlara sahip", "Dwa dokumenty mają te same bajty", "Două documente au aceiași octeți"],
  "Eines der beiden in den Papierkorb legen und die Zeiger auf das verbleibende setzen": ["Mettre l'un des deux à la corbeille et pointer vers celui qui reste", "Move one of the two to the bin and point to the remaining one", "İkisinden birini çöp kutusuna taşıyın ve işaretçileri kalana yönlendirin", "Przenieś jeden z nich do kosza i ustaw wskaźniki na pozostały", "Mutați unul dintre cele două la coș și setați indicatorii pe cel rămas"],
  "Zwei Dokumente sehen wie dasselbe aus": ["Deux documents semblent être le même", "Two documents look like the same one", "İki belge aynı görünüyor", "Dwa dokumenty wyglądają na ten sam", "Două documente par a fi același"],
  "Beide ansehen und entscheiden, ob es dasselbe Dokument ist": ["Regarder les deux et décider s'il s'agit du même document", "Look at both and decide whether it is the same document", "İkisine de bakın ve aynı belge olup olmadığına karar verin", "Obejrzyj oba i zdecyduj, czy to ten sam dokument", "Priviți-le pe amândouă și decideți dacă este același document"],
  "Dokument ohne Zuordnung": ["Document sans rattachement", "Document without assignment", "Eşleştirilmemiş belge", "Dokument bez przypisania", "Document fără atribuire"],
  "Einen Zeiger setzen oder einen Vorschlag bestätigen": ["Poser un pointeur ou confirmer une proposition", "Set a pointer or confirm a proposal", "Bir işaretçi koyun veya bir öneriyi onaylayın", "Ustaw wskaźnik lub potwierdź propozycję", "Setați un indicator sau confirmați o propunere"],
  "Zeiger auf ein Objekt, das es nicht mehr gibt": ["Pointeur vers un objet qui n'existe plus", "Pointer to an object that no longer exists", "Artık var olmayan bir nesneye işaretçi", "Wskaźnik na obiekt, który już nie istnieje", "Indicator către un obiect care nu mai există"],
  "Den Zeiger mit Grund schließen oder auf das richtige Objekt setzen": ["Clore le pointeur avec un motif ou le placer sur le bon objet", "Close the pointer with a reason or set it on the right object", "İşaretçiyi gerekçeyle kapatın veya doğru nesneye yönlendirin", "Zamknij wskaźnik z podaniem powodu lub ustaw go na właściwy obiekt", "Închideți indicatorul cu motiv sau setați-l pe obiectul corect"],
  "Eine ersetzte Fassung ist noch als aktuell zugeordnet": ["Une version remplacée est encore rattachée comme actuelle", "A replaced version is still assigned as current", "Değiştirilmiş bir sürüm hâlâ güncel olarak eşleştirilmiş", "Zastąpiona wersja jest nadal przypisana jako aktualna", "O versiune înlocuită este încă atribuită ca actuală"],
  "Den Zeiger auf die geltende Fassung setzen oder die alte Fassung ausdrücklich festhalten": ["Pointer vers la version en vigueur ou consigner expressément l'ancienne version", "Point to the valid version or explicitly record the old version", "İşaretçiyi geçerli sürüme yönlendirin veya eski sürümü açıkça kaydedin", "Ustaw wskaźnik na obowiązującą wersję lub wyraźnie utrwal starą wersję", "Setați indicatorul pe versiunea în vigoare sau consemnați explicit versiunea veche"],
  "Rücklauf zu einer anderen Fassung als der des Dokuments": ["Retour rattaché à une autre version que celle du document", "Return belonging to another version than the document's", "Belgenin sürümünden farklı bir sürüme ait dönüş", "Zwrot dotyczący innej wersji niż wersja dokumentu", "Retur aparținând altei versiuni decât cea a documentului"],
  "Den Rücklauf der richtigen Fassung zuordnen oder neu anfordern": ["Rattacher le retour à la bonne version ou le redemander", "Assign the return to the right version or request it again", "Dönüşü doğru sürüme eşleştirin veya yeniden isteyin", "Przypisz zwrot do właściwej wersji lub zażądaj go ponownie", "Atribuiți returul versiunii corecte sau solicitați-l din nou"],
  "Versandtes Dokument ohne Rücklauf": ["Document envoyé sans retour", "Sent document without return", "Dönüşü olmayan gönderilmiş belge", "Wysłany dokument bez zwrotu", "Document trimis fără retur"],
  "Den Rücklauf beim Träger anfordern": ["Demander le retour au porteur", "Request the return from the holder", "Dönüşü sahibinden isteyin", "Zażądaj zwrotu od posiadacza", "Solicitați returul de la deținător"],
  // K2 · le panneau du Nachweis-Paket au Datencenter et les phrases de la couverture.
  "Nachweis-Paket": ["Dossier de preuves", "Evidence package", "Kanıt paketi", "Pakiet dowodów", "Pachet de dovezi"],
  "Kasten": ["Caisson", "Box", "Kutu", "Skrzynka", "Casetă"],
  "Zuerst einen Kasten wählen.": ["Choisissez d'abord un caisson.", "Choose a box first.", "Önce bir kutu seçin.", "Najpierw wybierz skrzynkę.", "Alegeți mai întâi o casetă."],
  "Zuerst den Zeitraum wählen.": ["Choisissez d'abord la période.", "Choose the period first.", "Önce dönemi seçin.", "Najpierw wybierz okres.", "Alegeți mai întâi perioada."],
  "Der Zeitraum endet vor seinem Beginn.": ["La période se termine avant de commencer.", "The period ends before it begins.", "Dönem başlamadan bitiyor.", "Okres kończy się przed swoim początkiem.", "Perioada se termină înainte de a începe."],
  "Die Nachweise des Kastens im Zeitraum mit Prüfsummen, Deckung und Mängelverzeichnis zusammenstellen": ["Rassembler les preuves du caisson sur la période, avec empreintes, couverture et liste des lacunes", "Assemble the box's evidence for the period, with checksums, coverage and list of gaps", "Kutunun dönemdeki kanıtlarını sağlama toplamları, kapsam ve eksiklik listesiyle derle", "Zestaw dowody skrzynki z okresu wraz z sumami kontrolnymi, pokryciem i wykazem braków", "Adună dovezile casetei din perioadă, cu sume de control, acoperire și lista lipsurilor"],
  "Das Nachweis-Paket konnte nicht vorbereitet werden.": ["Le dossier de preuves n'a pas pu être préparé.", "The evidence package could not be prepared.", "Kanıt paketi hazırlanamadı.", "Nie udało się przygotować pakietu dowodów.", "Pachetul de dovezi nu a putut fi pregătit."],
  "Schichten gedeckt": ["vacations couvertes", "shifts covered", "vardiya kapsandı", "zmian pokrytych", "ture acoperite"],
  "Ein erfolgreicher Export ist kein vollständiges Dossier: vollständig ist ein Paket erst, wenn es keine Lücke mehr meldet.": ["Un export réussi n'est pas un dossier complet : un paquet n'est complet que lorsqu'il ne signale plus aucune lacune.", "A successful export is not a complete dossier: a package is complete only when it reports no gap at all.", "Başarılı bir dışa aktarma eksiksiz bir dosya değildir: paket ancak hiçbir eksik bildirmediğinde eksiksizdir.", "Udany eksport to nie kompletne dossier: pakiet jest kompletny dopiero wtedy, gdy nie zgłasza żadnej luki.", "Un export reușit nu este un dosar complet: un pachet este complet abia când nu mai semnalează nicio lipsă."],
  "Ausnahme genehmigt: der Nachweis fehlt trotzdem": ["Exception accordée : la preuve manque quand même", "Exception granted: the evidence is still missing", "İstisna onaylandı: kanıt yine de eksik", "Wyjątek zatwierdzony: dowodu nadal brakuje", "Excepție aprobată: dovada lipsește totuși"],
  "Zwei Nachweise beanspruchen dieselbe Leistung": ["Deux preuves revendiquent la même prestation", "Two pieces of evidence claim the same service", "İki kanıt aynı hizmeti talep ediyor", "Dwa dowody dotyczą tej samej usługi", "Două dovezi revendică aceeași prestație"],
  "Vom LN-Management abgelehnt": ["Refusé par le LN-Management", "Rejected by LN management", "LN yönetimi tarafından reddedildi", "Odrzucone przez zarządzanie LN", "Respins de managementul LN"],
  "Nachweis vorhanden, die Prüfung durch das LN-Management steht aus": ["Preuve présente, le contrôle par le LN-Management est en attente", "Evidence present, the check by LN management is pending", "Kanıt mevcut, LN yönetiminin kontrolü bekliyor", "Dowód jest, kontrola przez zarządzanie LN oczekuje", "Dovadă prezentă, verificarea de către managementul LN este în așteptare"],
  "Rücklauf mit Unterschrift erwartet": ["Retour signé attendu", "Signed return expected", "İmzalı dönüş bekleniyor", "Oczekiwany zwrot z podpisem", "Se așteaptă returul semnat"],
  "Nachweis in Vorbereitung: noch nicht versandt": ["Preuve en préparation : pas encore envoyée", "Evidence in preparation: not yet sent", "Kanıt hazırlanıyor: henüz gönderilmedi", "Dowód w przygotowaniu: jeszcze nie wysłany", "Dovadă în pregătire: încă netrimisă"],
  "Leistung nicht bestätigt: ob ein Nachweis geschuldet ist, ist nicht bekannt": ["Prestation non confirmée : on ne sait pas si une preuve est due", "Service not confirmed: it is not known whether evidence is owed", "Hizmet onaylanmadı: kanıt gerekip gerekmediği bilinmiyor", "Usługa niepotwierdzona: nie wiadomo, czy dowód jest wymagany", "Prestație neconfirmată: nu se știe dacă este datorată o dovadă"],
  "Unbekannter Stand des Postfachs": ["État inconnu de la boîte de réception", "Unknown status of the inbox", "Gelen kutusunun durumu bilinmiyor", "Nieznany stan skrzynki odbiorczej", "Stare necunoscută a căsuței de intrare"],
  "Keine Leseberechtigung für diese Nachweise: nicht bewertet": ["Pas de droit de lecture sur ces preuves : non évalué", "No read permission for this evidence: not assessed", "Bu kanıtlar için okuma yetkisi yok: değerlendirilmedi", "Brak uprawnień do odczytu tych dowodów: nie oceniono", "Fără drept de citire pentru aceste dovezi: neevaluat"],
  "Plan nicht gelesen": ["Plan non lu", "Plan not read", "Plan okunmadı", "Plan nie został odczytany", "Plan necitit"],
  "Nachweise nicht gelesen": ["Preuves non lues", "Evidence not read", "Kanıtlar okunmadı", "Dowody nie zostały odczytane", "Dovezi necitite"],
  "Zeitpunkt unlesbar": ["Instant illisible", "Point in time unreadable", "Zaman noktası okunamıyor", "Moment nieczytelny", "Moment ilizibil"],
  "Eingangsdatum unbekannt: ob der Nachweis damals vorlag, ist nicht bekannt": ["Date de réception inconnue : on ne sait pas si la preuve existait alors", "Date of receipt unknown: it is not known whether the evidence existed then", "Alınış tarihi bilinmiyor: kanıtın o zaman mevcut olup olmadığı bilinmiyor", "Data wpływu nieznana: nie wiadomo, czy dowód wtedy istniał", "Data primirii necunoscută: nu se știe dacă dovada exista atunci"],
  "Der Nachweis ging erst später ein: er lag zum Stichtag nicht vor": ["La preuve est arrivée plus tard : elle n'existait pas à la date de référence", "The evidence arrived later: it did not exist at the reference date", "Kanıt daha sonra geldi: referans tarihinde mevcut değildi", "Dowód wpłynął później: nie istniał w dniu odniesienia", "Dovada a sosit mai târziu: nu exista la data de referință"],
  "Keine erwartete Leistung im Zeitraum: nichts zu beurteilen.": ["Aucune prestation attendue sur la période : rien à juger.", "No expected service in the period: nothing to assess.", "Dönemde beklenen hizmet yok: değerlendirilecek bir şey yok.", "Brak oczekiwanej usługi w okresie: nie ma czego oceniać.", "Nicio prestație așteptată în perioadă: nimic de evaluat."],
  "Dokumente nicht gelesen": ["Documents non lus", "Documents not read", "Belgeler okunmadı", "Dokumenty nie zostały odczytane", "Documente necitite"],
  "Von der zuständigen Stelle als ungültig abgelehnt": ["Refusé comme invalide par l'autorité compétente", "Rejected as invalid by the responsible authority", "Yetkili birim tarafından geçersiz olarak reddedildi", "Odrzucone jako nieważne przez właściwą jednostkę", "Respins ca nevalid de autoritatea competentă"],
  "Nachweis gültig, aber niemand nennt, wer ihn angenommen hat": ["Preuve valable, mais personne ne dit qui l'a acceptée", "Evidence valid, but nobody states who accepted it", "Kanıt geçerli, ancak kimin kabul ettiğini kimse belirtmiyor", "Dowód ważny, ale nikt nie podaje, kto go przyjął", "Dovadă valabilă, dar nimeni nu spune cine a acceptat-o"],
  "Nachweis gültig, die Prüfung durch die zuständige Stelle steht aus": ["Preuve valable, le contrôle par l'autorité compétente est en attente", "Evidence valid, the check by the responsible authority is pending", "Kanıt geçerli, yetkili birimin kontrolü bekliyor", "Dowód ważny, kontrola przez właściwą jednostkę oczekuje", "Dovadă valabilă, verificarea de către autoritatea competentă este în așteptare"],
  // ---- 01.10.2026 · les deux gestes du Leistungsnachweis-Postfach (Wortlaut 266).
  //  Ils sont emis par la porte du Postfach et rendus au Verlauf : sans ces cinq
  //  langues ils sortaient en allemand chez un lecteur roumain, ce qui EST le
  //  defaut K-1676. La semaine se clot DOCUMENTAIREMENT (les pieces sont rangees),
  //  ce n est pas une cloture comptable, et les traductions le disent.
  "Kalenderwoche dokumentarisch geschlossen": ["Semaine civile clôturée au plan documentaire", "Calendar week closed for documents", "Takvim haftası belge olarak kapatıldı", "Tygodzień kalendarzowy zamknięty dokumentacyjnie", "Săptămâna calendaristică închisă documentar"],
  "Kalenderwoche wieder geöffnet": ["Semaine civile réouverte", "Calendar week reopened", "Takvim haftası yeniden açıldı", "Tygodzień kalendarzowy ponownie otwarty", "Săptămâna calendaristică redeschisă"],
  // ---- n°101 : la position d'une Zuordnung dans le temps ----
  "bevorstehend": ["à venir", "upcoming", "yaklaşan", "nadchodzące", "viitoare"],
  // ---- lib/befehle.metier.js — les actes métier et leurs conséquences ----
  "Einsatztabelle ändern": ["Modifier le tableau des interventions", "Change the assignment table", "Görev tablosunu değiştir", "Zmień tabelę wdrożeń", "Modifică tabelul misiunilor"],
  "Geänderte Schichten müssen neu bestätigt werden (Datum, Uhrzeit, Ort, Funktion)": ["Les vacations modifiées doivent être reconfirmées (date, heure, lieu, fonction)", "Changed shifts must be confirmed again (date, time, place, function)", "Değiştirilen vardiyalar yeniden onaylanmalıdır (tarih, saat, yer, görev)", "Zmienione zmiany muszą zostać ponownie potwierdzone (data, godzina, miejsce, funkcja)", "Turele modificate trebuie confirmate din nou (dată, oră, loc, funcție)"],
  "Durchführung feststellen": ["Constater la réalisation", "Record what actually happened", "Gerçekleşmeyi tespit et", "Stwierdź wykonanie", "Constată efectuarea"],
  "Fahrgemeinschaft bestätigen": ["Confirmer le covoiturage", "Confirm the carpool", "Araç paylaşımını onayla", "Potwierdź wspólny przejazd", "Confirmă transportul comun"],
  "Weniger Einzelfahrten — die Tank-Anfragen des Tages ändern sich": ["Moins de trajets individuels — les demandes de carburant du jour changent", "Fewer single trips — the day's fuel requests change", "Daha az tekil yolculuk — günün yakıt talepleri değişir", "Mniej pojedynczych przejazdów — dzienne wnioski o paliwo się zmieniają", "Mai puține curse individuale — cererile de carburant ale zilei se schimbă"],
  "Kraftstoff-Anfrage einreichen": ["Déposer une demande de carburant", "Submit a fuel request", "Yakıt talebi gönder", "Złóż wniosek o paliwo", "Depune cererea de carburant"],
  "Die Anfrage wartet auf den Kraftstoff-Manager": ["La demande attend le gestionnaire carburant", "The request is waiting for the fuel manager", "Talep yakıt yöneticisini bekliyor", "Wniosek czeka na menedżera paliwa", "Cererea așteaptă managerul de carburant"],
  "Material ausgeben": ["Sortir du matériel", "Issue material", "Malzeme çıkışı yap", "Wydaj materiał", "Eliberează material"],
  "Der Bestand des Artikels ändert sich": ["Le stock de l'article change", "The item's stock changes", "Ürünün stoğu değişir", "Stan artykułu się zmienia", "Stocul articolului se modifică"],
  "Der Mitarbeiter muss den Empfang bestätigen": ["Le collaborateur doit accuser réception", "The employee must acknowledge receipt", "Çalışan teslim aldığını onaylamalıdır", "Pracownik musi potwierdzić odbiór", "Angajatul trebuie să confirme primirea"],
  "Unterkunft zuordnen": ["Affecter un hébergement", "Assign accommodation", "Konaklama ata", "Przypisz zakwaterowanie", "Atribuie cazarea"],
  "Die Übernachtungskosten laufen ab dem Startdatum": ["Les frais de nuitée courent à partir de la date de début", "Overnight costs run from the start date", "Konaklama maliyetleri başlangıç tarihinden itibaren işler", "Koszty noclegu naliczają się od daty rozpoczęcia", "Costurile de cazare curg de la data de început"],
  "Ein Platz weniger in dieser Unterkunft": ["Une place de moins dans cet hébergement", "One place fewer in this accommodation", "Bu konaklamada bir yer eksik", "O jedno miejsce mniej w tym zakwaterowaniu", "Un loc mai puțin în această cazare"],
  "Nachtrag durch den Kreislauf bewegen": ["Faire avancer l'avenant dans le circuit", "Move the supplement through its cycle", "Ek talebi döngüde ilerlet", "Przesuń aneks w obiegu", "Mută suplimentul prin circuit"],
  "Kosten einer Baustelle zuordnen": ["Affecter un coût à un chantier", "Assign a cost to a site", "Bir maliyeti şantiyeye ata", "Przypisz koszt do budowy", "Atribuie un cost unui șantier"],
  "Entscheidung im Zyklus bewegen": ["Faire avancer la décision dans le cycle", "Move the decision through its cycle", "Kararı döngüde ilerlet", "Przesuń decyzję w cyklu", "Mută decizia în ciclu"],
  "Fahrgemeinschafts-Vorschlag ablehnen": ["Refuser la proposition de covoiturage", "Reject the carpool proposal", "Araç paylaşımı önerisini reddet", "Odrzuć propozycję wspólnego przejazdu", "Respinge propunerea de transport comun"],

  // ---- lib/impakt.js ----
  "Unterkunft: Kapazität prüfen": ["Hébergement : vérifier la capacité", "Accommodation: check capacity", "Konaklama: kapasiteyi kontrol et", "Zakwaterowanie: sprawdź pojemność", "Cazare: verifică capacitatea"],
  "Kraftstoff-Anfrage neu berechnen": ["Recalculer la demande de carburant", "Recalculate the fuel request", "Yakıt talebini yeniden hesapla", "Przelicz wniosek o paliwo", "Recalculează cererea de carburant"],
  "Leistungsnachweis: Team hat sich geändert": ["Attestation de prestation : l'équipe a changé", "Performance record: the team has changed", "Hizmet belgesi: ekip değişti", "Potwierdzenie usługi: zespół się zmienił", "Dovada prestației: echipa s-a schimbat"],

  // ---- lib/lohn.js — l'effet d'une vacation supprimée sur la paie ----
  "Ausfall · unbezahlt": ["Annulation · non payée", "Cancellation · unpaid", "İptal · ödenmez", "Odwołanie · niepłatne", "Anulare · neplătită"],
  "Ausfall · bezahlt": ["Annulation · payée", "Cancellation · paid", "İptal · ödenir", "Odwołanie · płatne", "Anulare · plătită"],
  "Ausfall · Entscheidung offen": ["Annulation · décision en attente", "Cancellation · decision pending", "İptal · karar bekliyor", "Odwołanie · decyzja otwarta", "Anulare · decizie deschisă"],

  // ---- lib/roles.js — les domaines d'écriture ----
  "Bestätigungen (stellvertretend)": ["Confirmations (par délégation)", "Confirmations (on behalf of)", "Onaylar (vekaleten)", "Potwierdzenia (w zastępstwie)", "Confirmări (prin delegare)"],
  "Durchführung": ["Réalisation", "Execution", "Gerçekleştirme", "Wykonanie", "Efectuare"],
  "Nachträge einreichen": ["Déposer des avenants", "Submit supplements", "Ek talep gönder", "Składanie aneksów", "Depune suplimente"],
  "Nachträge entscheiden": ["Décider des avenants", "Decide on supplements", "Ek taleplere karar ver", "Decydowanie o aneksach", "Decide asupra suplimentelor"],
  "Monatsabschluss": ["Clôture mensuelle", "Month-end close", "Ay kapanışı", "Zamknięcie miesiąca", "Închiderea lunii"],
  "Fahrgemeinschaften": ["Covoiturages", "Carpools", "Araç paylaşımları", "Wspólne przejazdy", "Transporturi comune"],
  "Kosten-Zuordnung": ["Affectation des coûts", "Cost allocation", "Maliyet ataması", "Przypisanie kosztów", "Alocarea costurilor"],
  "Entscheidungen umsetzen": ["Mettre en œuvre les décisions", "Carry out decisions", "Kararları uygula", "Wdrażanie decyzji", "Pune deciziile în aplicare"],

  // ---- lib/vertrag.js — les types de contrat ----
  "Geringfügig 36 h (SAKRA)": ["Temps réduit 36 h (SAKRA)", "Marginal employment 36 h (SAKRA)", "Kısmi istihdam 36 s (SAKRA)", "Zatrudnienie marginalne 36 h (SAKRA)", "Angajare minimă 36 h (SAKRA)"],
  "Geringfügig 40 h": ["Temps réduit 40 h", "Marginal employment 40 h", "Kısmi istihdam 40 s", "Zatrudnienie marginalne 40 h", "Angajare minimă 40 h"],
  "Teilzeit 80 h": ["Temps partiel 80 h", "Part-time 80 h", "Yarı zamanlı 80 s", "Niepełny etat 80 h", "Timp parțial 80 h"],
  "Teilzeit 80 h · ohne Zuschläge": ["Temps partiel 80 h · sans majorations", "Part-time 80 h · without supplements", "Yarı zamanlı 80 s · zamsız", "Niepełny etat 80 h · bez dodatków", "Timp parțial 80 h · fără sporuri"],
  "Teilzeit 100 h": ["Temps partiel 100 h", "Part-time 100 h", "Yarı zamanlı 100 s", "Niepełny etat 100 h", "Timp parțial 100 h"],
  "Teilzeit 100 h · ohne Zuschläge": ["Temps partiel 100 h · sans majorations", "Part-time 100 h · without supplements", "Yarı zamanlı 100 s · zamsız", "Niepełny etat 100 h · bez dodatków", "Timp parțial 100 h · fără sporuri"],
  "Werkstudent 80 h": ["Étudiant salarié 80 h", "Working student 80 h", "Çalışan öğrenci 80 s", "Student pracujący 80 h", "Student angajat 80 h"],
  "Vollzeit 168 h": ["Temps plein 168 h", "Full-time 168 h", "Tam zamanlı 168 s", "Pełny etat 168 h", "Normă întreagă 168 h"],

  // ---- modules/abschluss/logic.js — les cinq points du contrôle de fin de mois ----
  "Alle Stunden bestätigt": ["Toutes les heures confirmées", "All hours confirmed", "Tüm saatler onaylandı", "Wszystkie godziny potwierdzone", "Toate orele confirmate"],
  "Nicht bestätigte Stunden werden bezahlt, ohne dass jemand sie bestätigt hat.": ["Des heures non confirmées seront payées sans que personne ne les ait confirmées.", "Unconfirmed hours will be paid although nobody confirmed them.", "Onaylanmamış saatler, kimse onaylamadan ödenecek.", "Niepotwierdzone godziny zostaną wypłacone, choć nikt ich nie potwierdził.", "Orele neconfirmate vor fi plătite fără ca cineva să le fi confirmat."],
  "Ist-Zeiten entschieden": ["Heures réelles tranchées", "Actual times decided", "Gerçek süreler karara bağlandı", "Czasy rzeczywiste rozstrzygnięte", "Timpii reali decisi"],
  "Abweichungen ohne Entscheidung verfälschen den Lohn.": ["Des écarts non tranchés faussent la paie.", "Undecided deviations distort the payroll.", "Karara bağlanmamış sapmalar bordroyu bozar.", "Nierozstrzygnięte odchylenia zniekształcają płace.", "Abaterile nedecise falsifică salariul."],
  "Tankbelege eingereicht": ["Reçus de carburant déposés", "Fuel receipts submitted", "Yakıt fişleri gönderildi", "Paragony paliwowe złożone", "Bonurile de carburant depuse"],
  "Ohne Beleg bleibt vorgestrecktes Geld unbelegt.": ["Sans reçu, l'argent avancé reste sans justificatif.", "Without a receipt, money advanced stays undocumented.", "Fiş olmadan, ödenen avans belgesiz kalır.", "Bez paragonu wyłożone pieniądze pozostają bez dowodu.", "Fără bon, banii avansați rămân nejustificați."],
  "Leistungsnachweise vollständig": ["Attestations de prestation complètes", "Performance records complete", "Hizmet belgeleri eksiksiz", "Potwierdzenia usług kompletne", "Dovezile prestației complete"],
  "Ohne LN kann die Baustelle nicht abgerechnet werden.": ["Sans LN, le chantier ne peut pas être facturé.", "Without an LN the site cannot be invoiced.", "LN olmadan şantiye faturalandırılamaz.", "Bez LN budowy nie można rozliczyć.", "Fără LN, șantierul nu poate fi facturat."],
  "Kosten-Vorschläge entschieden": ["Propositions de coûts tranchées", "Cost proposals decided", "Maliyet önerileri karara bağlandı", "Propozycje kosztów rozstrzygnięte", "Propunerile de cost decise"],
  "Unentschiedene Zuordnungen verfälschen die Rentabilität.": ["Des affectations non tranchées faussent la rentabilité.", "Undecided allocations distort profitability.", "Karara bağlanmamış atamalar kârlılığı bozar.", "Nierozstrzygnięte przypisania zniekształcają rentowność.", "Alocările nedecise falsifică rentabilitatea."],

  // ---- modules/anschlaege + bestaetigung ----
  "Disposition (alle Profile)": ["Disposition (tous les profils)", "Dispatch (all profiles)", "Sevkiyat (tüm profiller)", "Dyspozycja (wszystkie profile)", "Dispecerat (toate profilurile)"],
  "Abwesenheit kollidiert mit Zuweisung": ["L'absence entre en conflit avec l'affectation", "Absence conflicts with the assignment", "Devamsızlık atama ile çakışıyor", "Nieobecność koliduje z przydziałem", "Absența intră în conflict cu repartizarea"],
  "Schicht bestätigen / ablehnen / unsicher": ["Confirmer / refuser / incertain pour la vacation", "Confirm / decline / unsure for the shift", "Vardiyayı onayla / reddet / emin değilim", "Potwierdź / odrzuć / niepewne dla zmiany", "Confirmă / respinge / nesigur pentru tură"],
  "Antwort des Mitarbeiters erfassen (WhatsApp, Telefon, manuell)": ["Saisir la réponse du collaborateur (WhatsApp, téléphone, manuel)", "Record the employee's reply (WhatsApp, phone, manual)", "Çalışanın yanıtını kaydet (WhatsApp, telefon, manuel)", "Zarejestruj odpowiedź pracownika (WhatsApp, telefon, ręcznie)", "Înregistrează răspunsul angajatului (WhatsApp, telefon, manual)"],
  "Rückmeldung validieren — sie zählt dann wie eine App-Bestätigung": ["Valider la réponse — elle compte alors comme une confirmation dans l'app", "Validate the reply — it then counts like an in-app confirmation", "Geri bildirimi doğrula — bundan sonra uygulama onayı gibi sayılır", "Zatwierdź odpowiedź — liczy się wtedy jak potwierdzenie w aplikacji", "Validează răspunsul — contează apoi ca o confirmare în aplicație"],
  "Schicht liegt in der Vergangenheit — nur der Einsatzleiter kann noch nachtragen": ["La vacation est passée — seul le chef d'intervention peut encore la compléter", "The shift is in the past — only the site manager can still add to it", "Vardiya geçmişte — yalnızca operasyon şefi hâlâ ekleme yapabilir", "Zmiana jest w przeszłości — tylko kierownik może jeszcze uzupełnić", "Tura este în trecut — doar șeful de intervenție mai poate completa"],
  "Einsatzleiter alarmieren": ["Alerter le chef d'intervention", "Alert the site manager", "Operasyon şefini uyar", "Powiadom kierownika", "Alertează șeful de intervenție"],
  "Ersatz vorschlagen": ["Proposer un remplaçant", "Propose a replacement", "Yerine birini öner", "Zaproponuj zastępstwo", "Propune un înlocuitor"],

  // ---- modules/datencenter/logic.js — les familles de documents ----
  "Kraftstoff-Anfragen": ["Demandes de carburant", "Fuel requests", "Yakıt talepleri", "Wnioski o paliwo", "Cereri de carburant"],
  "Fahrzeug-Dokumente": ["Documents véhicule", "Vehicle documents", "Araç belgeleri", "Dokumenty pojazdu", "Documente vehicul"],
  "Übergabe-Protokolle": ["Procès-verbaux de remise", "Handover records", "Teslim tutanakları", "Protokoły przekazania", "Procese-verbale de predare"],
  "Mitarbeiter-Dokumente": ["Documents collaborateur", "Employee documents", "Çalışan belgeleri", "Dokumenty pracownika", "Documente angajat"],
  "Krank- & Urlaubsnachweise": ["Justificatifs de maladie et de congés", "Sickness and holiday certificates", "Hastalık ve izin belgeleri", "Zaświadczenia o chorobie i urlopie", "Adeverințe de boală și concediu"],
  "Baustellen-Fotos": ["Photos de chantier", "Site photos", "Şantiye fotoğrafları", "Zdjęcia z budowy", "Fotografii de șantier"],

  // ---- modules/durchfuehrung — le constat après coup ----
  "Status „Erfolgreich“, aber niemand als anwesend erfasst": ["Statut « Réussi », mais personne n'est enregistré comme présent", "Status “Successful”, but nobody recorded as present", "Durum „Başarılı“, ancak kimse mevcut olarak kaydedilmedi", "Status „Udane”, ale nikogo nie zapisano jako obecnego", "Status „Reușit”, dar nimeni nu e înregistrat ca prezent"],
  "Noch nicht bestätigt": ["Pas encore constaté", "Not yet recorded", "Henüz onaylanmadı", "Jeszcze nie potwierdzono", "Încă neconfirmat"],
  "Nicht erschienen (ohne Abmeldung)": ["Non présenté (sans se désinscrire)", "Did not show up (no notice)", "Gelmedi (haber vermeden)", "Nie stawił się (bez zgłoszenia)", "Nu s-a prezentat (fără anunț)"],
  "Krank gemeldet": ["Déclaré malade", "Reported sick", "Hasta bildirdi", "Zgłosił chorobę", "Anunțat bolnav"],
  "Zu spät — Einsatz nicht angetreten": ["Trop tard — intervention non prise", "Too late — did not start the assignment", "Çok geç — göreve başlamadı", "Za późno — nie podjął zadania", "Prea târziu — nu a început misiunea"],
  "Durch andere Person ersetzt": ["Remplacé par une autre personne", "Replaced by someone else", "Başka bir kişiyle değiştirildi", "Zastąpiony inną osobą", "Înlocuit de altă persoană"],
  "Einsatz kurzfristig storniert": ["Intervention annulée au dernier moment", "Assignment cancelled at short notice", "Görev son anda iptal edildi", "Zadanie odwołane w ostatniej chwili", "Misiune anulată în ultimul moment"],

  // ---- modules/fuhrpark/logic.js ----
  "Werkstatt": ["Atelier", "Workshop", "Servis", "Warsztat", "Atelier"],
  "Führerschein fehlt": ["Permis manquant", "Driving licence missing", "Ehliyet eksik", "Brak prawa jazdy", "Permis lipsă"],
  "Führerschein abgelaufen": ["Permis expiré", "Driving licence expired", "Ehliyet süresi doldu", "Prawo jazdy wygasło", "Permis expirat"],
  "Kosten geschätzt": ["Coût estimé", "Cost estimated", "Maliyet tahmini", "Koszt szacowany", "Cost estimat"],
  "Rechnung bei der Leitung": ["Facture chez la direction", "Invoice with management", "Fatura yönetimde", "Faktura u kierownictwa", "Factura la conducere"],

  // ---- modules/koordination/logic.js — le cockpit ----
  "System-Vorschlag": ["Proposition du système", "System proposal", "Sistem önerisi", "Propozycja systemu", "Propunerea sistemului"],
  "Zugewiesen": ["Assigné", "Assigned", "Atandı", "Przypisane", "Atribuit"],
  "Selbst erstellt": ["Créé soi-même", "Created by yourself", "Kendi oluşturdu", "Utworzone samodzielnie", "Creat de tine"],
  "Wichtig": ["Important", "Important", "Önemli", "Ważne", "Important"],
  "Info": ["Info", "Info", "Bilgi", "Info", "Info"],
  "Stellungnahmen": ["Prises de position", "Statements", "Görüşler", "Stanowiska", "Puncte de vedere"],
  "Belege fehlen": ["Reçus manquants", "Receipts missing", "Fişler eksik", "Brak paragonów", "Bonuri lipsă"],
  "Fahrzeuge": ["Véhicules", "Vehicles", "Araçlar", "Pojazdy", "Vehicule"],
  "TÜV fällig": ["Contrôle technique à échéance", "Technical inspection due", "Muayene zamanı", "Przegląd techniczny wymagany", "Inspecție tehnică scadentă"],
  "Doku läuft ab": ["Document arrivant à expiration", "Document expiring", "Belge süresi doluyor", "Dokument wygasa", "Document care expiră"],
  "Baustellen gesamt": ["Chantiers au total", "Sites in total", "Toplam şantiye", "Budowy łącznie", "Șantiere în total"],
  "Rückgabe-Radar": ["Radar des retours", "Return radar", "İade radarı", "Radar zwrotów", "Radar returnări"],
  "Nachbestellen": ["Réapprovisionner", "Reorder", "Yeniden sipariş ver", "Zamów ponownie", "Recomandă"],
  "Baustellen +": ["Chantiers +", "Sites +", "Şantiye +", "Budowy +", "Șantiere +"],
  "Baustellen −": ["Chantiers −", "Sites −", "Şantiye −", "Budowy −", "Șantiere −"],

  // ---- modules/kraftstoff/logic.js — les relances de reçu et les vacations perdues ----
  "Beleg erhalten": ["Justificatif reçu", "Receipt received", "Fiş alındı", "Paragon otrzymany", "Bon primit"],
  "Tankbeleg fehlt noch": ["Le reçu de carburant manque encore", "Fuel receipt still missing", "Yakıt fişi hâlâ eksik", "Wciąż brakuje paragonu za paliwo", "Bonul de carburant lipsește încă"],
  "Bitte lade den Beleg deiner letzten Tankfüllung hoch.": ["Merci de téléverser le reçu de ton dernier plein.", "Please upload the receipt for your last refuelling.", "Lütfen son yakıt alımının fişini yükle.", "Prześlij paragon za ostatnie tankowanie.", "Te rugăm să încarci bonul de la ultima alimentare."],
  "Tankbeleg seit einer Woche offen": ["Reçu de carburant en attente depuis une semaine", "Fuel receipt outstanding for a week", "Yakıt fişi bir haftadır bekliyor", "Paragon za paliwo zaległy od tygodnia", "Bonul de carburant restant de o săptămână"],
  "Ohne Beleg kann die Tankfüllung nicht abgerechnet werden.": ["Sans reçu, le plein ne peut pas être décompté.", "Without a receipt the refuelling cannot be settled.", "Fiş olmadan yakıt alımı mahsup edilemez.", "Bez paragonu tankowania nie można rozliczyć.", "Fără bon, alimentarea nu poate fi decontată."],
  "Tankbeleg seit zwei Wochen offen": ["Reçu de carburant en attente depuis deux semaines", "Fuel receipt outstanding for two weeks", "Yakıt fişi iki haftadır bekliyor", "Paragon za paliwo zaległy od dwóch tygodni", "Bonul de carburant restant de două săptămâni"],
  "Bitte umgehend hochladen oder mit dem Kraftstoff-Manager klären.": ["Merci de le téléverser sans délai ou d'en parler au gestionnaire carburant.", "Please upload it at once or settle it with the fuel manager.", "Lütfen hemen yükle veya yakıt yöneticisiyle netleştir.", "Prześlij go niezwłocznie lub wyjaśnij z menedżerem paliwa.", "Încarcă-l imediat sau clarifică cu managerul de carburant."],
  "Schicht storniert": ["Vacation annulée", "Shift cancelled", "Vardiya iptal edildi", "Zmiana odwołana", "Tură anulată"],
  "Ausfallschicht": ["Vacation non assurée", "Failed shift", "Gerçekleşmeyen vardiya", "Zmiana nieodbyta", "Tură neefectuată"],
  "Schicht nicht durchgeführt": ["Vacation non réalisée", "Shift not carried out", "Vardiya gerçekleştirilmedi", "Zmiana niewykonana", "Tură nerealizată"],

  // ---- modules/ln + lohn ----
  "Angefordert": ["Demandé", "Requested", "Talep edildi", "Zażądano", "Solicitat"],
  "Akzeptiert": ["Accepté", "Accepted", "Kabul edildi", "Zaakceptowano", "Acceptat"],
  "Klärung erforderlich": ["Clarification nécessaire", "Clarification required", "Açıklama gerekli", "Wymagane wyjaśnienie", "Clarificare necesară"],
  "Stundenzettel – Zusammenstellung": ["Feuille d'heures – récapitulatif", "Timesheet – summary", "Puantaj – özet", "Karta godzin – zestawienie", "Fișă de pontaj – centralizator"],
  "Ges. Lohn": ["Salaire total", "Total pay", "Toplam ücret", "Wynagrodzenie łącznie", "Salariu total"],
  "Feiertag": ["Jour férié", "Public holiday", "Resmî tatil", "Święto", "Sărbătoare legală"],
  "AZK Aufbau (-)": ["Constitution CET (-)", "Time account build-up (-)", "Zaman hesabı biriktirme (-)", "Budowa konta czasu (-)", "Acumulare cont de timp (-)"],
  "AZK Auf": ["CET +", "Time acct +", "Zaman hs. +", "Konto czasu +", "Cont timp +"],
  "AZK Ab": ["CET −", "Time acct −", "Zaman hs. −", "Konto czasu −", "Cont timp −"],
  "Zuschlag": ["Majoration", "Supplement", "Zam", "Dodatek", "Spor"],

  // ---- modules/material + notation ----
  "Foto und Angaben zur Prüfung eingereicht": ["Photo et informations transmises pour vérification", "Photo and details submitted for checking", "Fotoğraf ve bilgiler kontrole gönderildi", "Zdjęcie i dane przesłane do sprawdzenia", "Fotografia și datele trimise spre verificare"],
  "LN verspätet": ["LN en retard", "LN late", "LN gecikti", "LN opóźnione", "LN întârziat"],
  "Dokument spät": ["Document en retard", "Document late", "Belge geç", "Dokument spóźniony", "Document întârziat"],
  "Bestätigt (fristgerecht)": ["Confirmé (dans les délais)", "Confirmed (on time)", "Onaylandı (süresinde)", "Potwierdzone (w terminie)", "Confirmat (în termen)"],
  "Verschulden festgestellt (Stellungnahme)": ["Faute retenue (prise de position)", "Fault established (statement)", "Kusur tespit edildi (görüş)", "Stwierdzono winę (stanowisko)", "Vinovăție stabilită (punct de vedere)"],

  // ---- modules/notifications/logic.js — ce que la cloche propose de faire ----
  "Neu bestätigen": ["Reconfirmer", "Confirm again", "Yeniden onayla", "Potwierdź ponownie", "Confirmă din nou"],
  "Zur Kenntnis": ["Pour information", "For information", "Bilgi için", "Do wiadomości", "Spre informare"],
  "Erinnerung senden": ["Envoyer un rappel", "Send a reminder", "Hatırlatma gönder", "Wyślij przypomnienie", "Trimite o reamintire"],
  "Mitarbeiter erinnern": ["Relancer le collaborateur", "Remind the employee", "Çalışanı hatırlat", "Przypomnij pracownikowi", "Reamintește angajatului"],
  "Zur Kenntnis genommen": ["Pris connaissance", "Acknowledged", "Bilgi alındı", "Przyjęto do wiadomości", "Luat la cunoștință"],
  "Baustellen-Hinweis": ["Information chantier", "Site notice", "Şantiye bildirimi", "Informacja o budowie", "Anunț de șantier"],

  // ---- modules/projekte/logic.js — les écarts au prévu ----
  "Stunden über Soll": ["Heures au-dessus du prévu", "Hours above target", "Hedefin üzerinde saat", "Godziny powyżej planu", "Ore peste plan"],
  "Funktion außerhalb des Solls": ["Fonction hors du prévu", "Function outside the target", "Hedef dışı görev", "Funkcja poza planem", "Funcție în afara planului"],
  "Material über Soll": ["Matériel au-dessus du prévu", "Material above target", "Hedefin üzerinde malzeme", "Materiał powyżej planu", "Material peste plan"],
  "Einsatz außerhalb des Zeitraums": ["Intervention hors de la période", "Assignment outside the period", "Dönem dışı görev", "Zadanie poza okresem", "Misiune în afara perioadei"],
  "Ausfallschicht (bezahlt)": ["Vacation non assurée (payée)", "Failed shift (paid)", "Gerçekleşmeyen vardiya (ödenir)", "Zmiana nieodbyta (płatna)", "Tură neefectuată (plătită)"],
  "Budget-Schwelle erreicht": ["Seuil de budget atteint", "Budget threshold reached", "Bütçe eşiğine ulaşıldı", "Osiągnięto próg budżetu", "Prag de buget atins"],
  "Frei erfasst": ["Saisi librement", "Freely entered", "Serbest girildi", "Wprowadzone ręcznie", "Introdus liber"],

  // ---- modules/statistik/logic.js — les règles de répartition des coûts ----
  "Vorschlag offen": ["Proposition en attente", "Proposal open", "Öneri açık", "Propozycja otwarta", "Propunere deschisă"],
  "Pauschal auf alle Baustellen (nach Einsatztagen)": ["Forfaitaire sur tous les chantiers (au prorata des jours d'intervention)", "Flat across all sites (by assignment days)", "Tüm şantiyelere götürü (görev günlerine göre)", "Ryczałtowo na wszystkie budowy (wg dni pracy)", "Forfetar pe toate șantierele (după zilele de misiune)"],
  "Pauschal auf alle Baustellen (nach Umsatz)": ["Forfaitaire sur tous les chantiers (au prorata du chiffre d'affaires)", "Flat across all sites (by revenue)", "Tüm şantiyelere götürü (ciroya göre)", "Ryczałtowo na wszystkie budowy (wg obrotu)", "Forfetar pe toate șantierele (după cifra de afaceri)"],
  "Pauschal auf alle Baustellen (nach Schichten)": ["Forfaitaire sur tous les chantiers (au prorata des vacations)", "Flat across all sites (by shifts)", "Tüm şantiyelere götürü (vardiyalara göre)", "Ryczałtowo na wszystkie budowy (wg zmian)", "Forfetar pe toate șantierele (după ture)"],
  "Pauschal auf alle Baustellen (gleichmäßig)": ["Forfaitaire sur tous les chantiers (à parts égales)", "Flat across all sites (evenly)", "Tüm şantiyelere götürü (eşit olarak)", "Ryczałtowo na wszystkie budowy (równo)", "Forfetar pe toate șantierele (în mod egal)"],
  "Direkt auf EINE Baustelle (A-Nr. oder Name)": ["Directement sur UN chantier (n° A ou nom)", "Directly to ONE site (A-no. or name)", "Doğrudan TEK şantiyeye (A-No. veya ad)", "Bezpośrednio na JEDNĄ budowę (nr A lub nazwa)", "Direct pe UN singur șantier (nr. A sau nume)"],
  "Auf mehrere Baustellen verteilen (%)": ["Répartir sur plusieurs chantiers (%)", "Split across several sites (%)", "Birden çok şantiyeye dağıt (%)", "Rozdziel na kilka budów (%)", "Repartizează pe mai multe șantiere (%)"],
  "Nicht umlegen (Gemeinkosten, keine Baustelle)": ["Ne pas répartir (frais généraux, aucun chantier)", "Do not allocate (overhead, no site)", "Dağıtma (genel gider, şantiye yok)", "Nie rozdzielaj (koszty ogólne, brak budowy)", "Nu repartiza (cheltuieli generale, fără șantier)"],
  "Gemeinkosten — nicht auf Baustellen umgelegt": ["Frais généraux — non répartis sur les chantiers", "Overhead — not allocated to sites", "Genel giderler — şantiyelere dağıtılmadı", "Koszty ogólne — nierozdzielone na budowy", "Cheltuieli generale — nerepartizate pe șantiere"],
  "Sonstige Kosten": ["Autres coûts", "Other costs", "Diğer maliyetler", "Pozostałe koszty", "Alte costuri"],

  // ---- modules/todo/logic.js — ce que le radar met tout seul sur la liste ----
  "System-Radar: Baustelle dieser Woche ohne Leistungsnachweis.": ["Radar système : chantier de cette semaine sans attestation de prestation.", "System radar: site this week without a performance record.", "Sistem radarı: bu haftaki şantiyede hizmet belgesi yok.", "Radar systemu: budowa w tym tygodniu bez potwierdzenia usługi.", "Radar sistem: șantier din această săptămână fără dovada prestației."],
  "Genehmigte Kraftstoff-Anfrage ohne hochgeladenen Beleg — nachfassen.": ["Demande de carburant approuvée sans reçu téléversé — relancer.", "Approved fuel request with no uploaded receipt — follow up.", "Onaylı yakıt talebi için fiş yüklenmemiş — takip et.", "Zatwierdzony wniosek o paliwo bez przesłanego paragonu — dopilnuj.", "Cerere de carburant aprobată fără bon încărcat — insistă."],
  "System-Radar: Baustelle dieser Woche ohne zugeordnete Rechnung.": ["Radar système : chantier de cette semaine sans facture affectée.", "System radar: site this week with no invoice assigned.", "Sistem radarı: bu haftaki şantiyeye fatura atanmamış.", "Radar systemu: budowa w tym tygodniu bez przypisanej faktury.", "Radar sistem: șantier din această săptămână fără factură atribuită."],
  "Eine eingereichte Kraftstoff-Anfrage wartet auf Bearbeitung.": ["Une demande de carburant déposée attend d'être traitée.", "A submitted fuel request is waiting to be processed.", "Gönderilmiş bir yakıt talebi işlem bekliyor.", "Złożony wniosek o paliwo czeka na rozpatrzenie.", "O cerere de carburant depusă așteaptă procesarea."],
  "Mitarbeiter haben ihre Schicht noch nicht bestätigt.": ["Des collaborateurs n'ont pas encore confirmé leur vacation.", "Employees have not yet confirmed their shift.", "Çalışanlar vardiyalarını henüz onaylamadı.", "Pracownicy jeszcze nie potwierdzili swojej zmiany.", "Angajați nu și-au confirmat încă tura."],

  // ---- lib/baustelleCascade.js ----
  "Verwaiste Baustellendaten manuell bereinigt": ["Données de chantier orphelines nettoyées manuellement", "Orphaned site data cleaned up manually", "Sahipsiz şantiye verileri elle temizlendi", "Osierocone dane budowy wyczyszczone ręcznie", "Date orfane de șantier curățate manual"],

  // ---- lib/dokument/nachweisPaket.js — K1, 01.10.2026 : le périmètre lu, les
  //      points examinés et les refus de la correction d'un paquet (R16).
  "Nur die Dokumente der AKTE selbst: die Kästen dieses Zeitraums wurden nicht mitgegeben, an einen Kasten gehängte Nachweise fehlen daher.": ["Seuls les documents de l'AKTE elle-même : les Kästen de cette période n'ont pas été transmis, les justificatifs accrochés à un Kasten manquent donc.", "Only the documents of the AKTE itself: the Kästen of this period were not supplied, so evidence attached to a Kasten is missing.", "Yalnızca AKTE'nin kendi belgeleri: bu dönemin Kasten'leri verilmedi, bu nedenle bir Kasten'e bağlı kanıtlar eksiktir.", "Tylko dokumenty samej AKTE: Kästen z tego okresu nie zostały przekazane, więc brakuje dowodów przypisanych do Kastenu.", "Doar documentele AKTE în sine: Kästen din această perioadă nu au fost transmise, deci dovezile atașate unui Kasten lipsesc."],
  "Die Prüfpunkte wurden nicht erhoben: das Paket sagt nichts über Deckung, nur über Dokumente.": ["Les points de contrôle n'ont pas été relevés : le paquet ne dit rien de la couverture, seulement des documents.", "The check points were not collected: the package says nothing about coverage, only about documents.", "Kontrol noktaları toplanmadı: paket kapsam hakkında değil, yalnızca belgeler hakkında bilgi verir.", "Punkty kontrolne nie zostały zebrane: paczka nie mówi nic o pokryciu, tylko o dokumentach.", "Punctele de control nu au fost culese: pachetul nu spune nimic despre acoperire, doar despre documente."],
  "Prüfpunkt offen.": ["Point de contrôle ouvert.", "Check point open.", "Kontrol noktası açık.", "Punkt kontrolny otwarty.", "Punct de control deschis."],
  // ---- lib/dokument/deckung.js — K2, 01.10.2026 : les huit résultats de la
  //      couverture et ce que chacun nomme. Un résultat qui ne se lit pas dans
  //      la langue de celui qui le lit ne vaut pas mieux qu'un silence.
  "Die anwendbare Regel ist durch angenommene Nachweise gedeckt.": ["La règle applicable est couverte par des preuves acceptées.", "The applicable rule is covered by accepted evidence.", "Geçerli kural kabul edilmiş kanıtlarla karşılanıyor.", "Obowiązująca reguła jest pokryta przyjętymi dowodami.", "Regula aplicabilă este acoperită de dovezi acceptate."],
  "Nur zum Teil gedeckt: was fehlt, ist benannt.": ["Couverte en partie seulement : ce qui manque est nommé.", "Only partly covered: what is missing is named.", "Yalnızca kısmen karşılandı: eksik olan adlandırıldı.", "Pokryte tylko częściowo: brakujące jest nazwane.", "Acoperită doar parțial: ce lipsește este numit."],
  "Die Anforderung ist bekannt, und in den gelesenen Quellen liegt kein zulässiger Nachweis.": ["L'exigence est connue, et aucune preuve admissible ne se trouve dans les sources lues.", "The requirement is known, and no admissible evidence is in the sources read.", "Gereksinim biliniyor ve okunan kaynaklarda kabul edilebilir bir kanıt yok.", "Wymóg jest znany, a w przeczytanych źródłach nie ma dopuszczalnego dowodu.", "Cerința este cunoscută, iar în sursele citite nu există nicio dovadă admisibilă."],
  "Die Gültigkeit deckt den verlangten Zeitraum nicht.": ["La validité ne couvre pas la période demandée.", "The validity does not cover the requested period.", "Geçerlilik istenen dönemi kapsamıyor.", "Ważność nie pokrywa żądanego okresu.", "Valabilitatea nu acoperă perioada cerută."],
  "Ein Nachweis liegt vor, seine Prüfung fehlt.": ["Une preuve existe, sa vérification manque.", "Evidence exists, its verification is missing.", "Bir kanıt var, doğrulaması eksik.", "Dowód istnieje, brakuje jego weryfikacji.", "O dovadă există, verificarea ei lipsește."],
  "Der Nachweis wurde für diesen Zweck abgelehnt, mit Grund.": ["La preuve a été refusée pour cet usage, avec son motif.", "The evidence was refused for this purpose, with its reason.", "Kanıt bu amaç için gerekçesiyle reddedildi.", "Dowód został odrzucony dla tego celu, z uzasadnieniem.", "Dovada a fost respinsă pentru acest scop, cu motivul ei."],
  "Unvereinbare Quellen oder Fassungen: hier wird nichts geschlossen.": ["Sources ou versions inconciliables : rien n'est conclu ici.", "Incompatible sources or versions: nothing is concluded here.", "Bağdaşmayan kaynaklar veya sürümler: burada bir sonuca varılmaz.", "Niezgodne źródła lub wersje: nic tu nie jest wnioskowane.", "Surse sau versiuni incompatibile: aici nu se concluzionează nimic."],
  "Nicht bewertet: eine Quelle, eine Regel oder eine Angabe fehlt.": ["Non évalué : une source, une règle ou une donnée manque.", "Not assessed: a source, a rule or a value is missing.", "Değerlendirilmedi: bir kaynak, bir kural veya bir veri eksik.", "Nieocenione: brakuje źródła, reguły lub danej.", "Neevaluat: lipsește o sursă, o regulă sau o informație."],
  "Anforderung unlesbar": ["Exigence illisible", "Requirement unreadable", "Gereksinim okunamıyor", "Wymóg nieczytelny", "Cerință ilizibilă"],
  "Nicht bekannt, ob alle Quellen gelesen wurden": ["On ne sait pas si toutes les sources ont été lues", "Unknown whether all sources were read", "Tüm kaynakların okunup okunmadığı bilinmiyor", "Nie wiadomo, czy przeczytano wszystkie źródła", "Nu se știe dacă toate sursele au fost citite"],
  "Quelle nicht lesbar": ["Source illisible", "Source unreadable", "Kaynak okunamıyor", "Źródło nieczytelne", "Sursă ilizibilă"],
  "Kein Stichtag: ohne Tag wird nichts beurteilt": ["Aucun jour de référence : sans jour, rien n'est jugé", "No reference day: without a day, nothing is judged", "Referans gün yok: gün olmadan hiçbir şey değerlendirilmez", "Brak dnia odniesienia: bez dnia nic nie jest oceniane", "Nicio zi de referință: fără zi, nimic nu este judecat"],
  "Diese Anforderung gilt für diese Funktionen nicht.": ["Cette exigence ne vise pas ces fonctions.", "This requirement does not apply to these functions.", "Bu gereksinim bu görevler için geçerli değildir.", "Ten wymóg nie dotyczy tych funkcji.", "Această cerință nu se aplică acestor funcții."],
  "Diese Anforderung galt an diesem Tag nicht.": ["Cette exigence n'était pas en vigueur ce jour-là.", "This requirement was not in force on that day.", "Bu gereksinim o gün yürürlükte değildi.", "Ten wymóg nie obowiązywał w tym dniu.", "Această cerință nu era în vigoare în acea zi."],
  "Kein zulässiger Nachweis in den gelesenen Quellen": ["Aucune preuve admissible dans les sources lues", "No admissible evidence in the sources read", "Okunan kaynaklarda kabul edilebilir kanıt yok", "Brak dopuszczalnego dowodu w przeczytanych źródłach", "Nicio dovadă admisibilă în sursele citite"],
  "Dasselbe Dokument trägt unvereinbare Stände": ["Le même document porte des états inconciliables", "The same document carries incompatible statuses", "Aynı belge bağdaşmayan durumlar taşıyor", "Ten sam dokument ma niezgodne stany", "Același document poartă stări incompatibile"],
  "Gültigkeit deckt den Stichtag nicht": ["La validité ne couvre pas le jour de référence", "The validity does not cover the reference day", "Geçerlilik referans günü kapsamıyor", "Ważność nie pokrywa dnia odniesienia", "Valabilitatea nu acoperă ziua de referință"],
  "Nachweis vorhanden, Gültigkeit oder Prüfung fehlt": ["Preuve présente, validité ou vérification manquante", "Evidence present, validity or verification missing", "Kanıt var, geçerlilik veya doğrulama eksik", "Dowód obecny, brak ważności lub weryfikacji", "Dovadă prezentă, valabilitate sau verificare lipsă"],
  "Anforderung nicht gedeckt.": ["Exigence non couverte.", "Requirement not covered.", "Gereksinim karşılanmadı.", "Wymóg niepokryty.", "Cerință neacoperită."],
  "Anforderung nicht bewertet: eine Quelle, eine Regel oder eine Angabe fehlt.": ["Exigence non évaluée : une source, une règle ou une donnée manque.", "Requirement not assessed: a source, a rule or a value is missing.", "Gereksinim değerlendirilmedi: bir kaynak, bir kural veya bir veri eksik.", "Wymóg nieoceniony: brakuje źródła, reguły lub danej.", "Cerință neevaluată: lipsește o sursă, o regulă sau o informație."],
  "Prüfpunkt nicht bewertet: eine Quelle fehlt oder war nicht lesbar.": ["Point de contrôle non évalué : une source manque ou était illisible.", "Check point not assessed: a source is missing or was unreadable.", "Kontrol noktası değerlendirilmedi: bir kaynak eksik ya da okunamıyordu.", "Punkt kontrolny nieoceniony: brakuje źródła lub było nieczytelne.", "Punct de control neevaluat: o sursă lipsește sau nu a putut fi citită."],
  "Ein Paket ohne Prüfsumme kann nicht ersetzt werden.": ["Un paquet sans empreinte ne peut pas être remplacé.", "A package without a checksum cannot be replaced.", "Sağlama toplamı olmayan bir paket değiştirilemez.", "Paczki bez sumy kontrolnej nie można zastąpić.", "Un pachet fără sumă de control nu poate fi înlocuit."],
  "Das neue Paket nennt seinen Vorgänger nicht: ohne diesen Verweis gibt es keine Kette.": ["Le nouveau paquet ne nomme pas son prédécesseur : sans ce renvoi, il n'y a pas de chaîne.", "The new package does not name its predecessor: without that reference there is no chain.", "Yeni paket öncekini adlandırmıyor: bu atıf olmadan zincir oluşmaz.", "Nowa paczka nie wskazuje swojego poprzednika: bez tego odniesienia nie ma łańcucha.", "Pachetul nou nu își numește predecesorul: fără această referință nu există lanț."],
  "Dieses Paket ist schon ersetzt worden.": ["Ce paquet a déjà été remplacé.", "This package has already been replaced.", "Bu paket zaten değiştirildi.", "Ta paczka została już zastąpiona.", "Acest pachet a fost deja înlocuit."],

  // ---- lib/dokument/register.js — K1, 01.10.2026 : les refus du registre.
  //      Un refus exige son motif, et son motif se lit dans les six langues.
  "Ohne Dokument-Wurzel geht nichts ins Register.": ["Sans racine de document, rien n'entre au registre.", "Without a document root, nothing enters the register.", "Belge kökü olmadan sicile hiçbir şey girmez.", "Bez korzenia dokumentu nic nie wchodzi do rejestru.", "Fără rădăcina documentului, nimic nu intră în registru."],
  "Ein Zeiger braucht ein Ziel: Art und Kennung.": ["Un Zeiger a besoin d'une cible : sa nature et son identifiant.", "A Zeiger needs a target: its kind and its identifier.", "Bir Zeiger hedefe ihtiyaç duyar: türü ve kimliği.", "Zeiger potrzebuje celu: jego rodzaju i identyfikatora.", "Un Zeiger are nevoie de o țintă: tipul și identificatorul ei."],
  "Diese Zielart kennt das Register nicht.": ["Le registre ne connaît pas cette nature de cible.", "The register does not know this kind of target.", "Sicil bu hedef türünü tanımıyor.", "Rejestr nie zna tego rodzaju celu.", "Registrul nu cunoaște acest tip de țintă."],
  "Diesen Sinn eines Zeigers kennt das Register nicht.": ["Le registre ne connaît pas ce sens de Zeiger.", "The register does not know this meaning of a Zeiger.", "Sicil bir Zeiger'in bu anlamını tanımıyor.", "Rejestr nie zna tego znaczenia Zeigera.", "Registrul nu cunoaște acest sens al unui Zeiger."],
  "Diese Dateirolle kennt das Register nicht.": ["Le registre ne connaît pas ce rôle de fichier.", "The register does not know this file role.", "Sicil bu dosya rolünü tanımıyor.", "Rejestr nie zna tej roli pliku.", "Registrul nu cunoaște acest rol de fișier."],
  "Dieser Zeiger ist geschlossen: er wird nicht noch einmal geschlossen.": ["Ce Zeiger est clos : il ne se clôt pas une seconde fois.", "This Zeiger is closed: it is not closed a second time.", "Bu Zeiger kapatılmış: ikinci kez kapatılmaz.", "Ten Zeiger jest zamknięty: nie zamyka się go po raz drugi.", "Acest Zeiger este închis: nu se închide a doua oară."],
  "Das Schließen eines Zeigers braucht seinen Grund.": ["Clore un Zeiger exige son motif.", "Closing a Zeiger requires its reason.", "Bir Zeiger'i kapatmak gerekçesini gerektirir.", "Zamknięcie Zeigera wymaga uzasadnienia.", "Închiderea unui Zeiger necesită motivul ei."],
  "Diese Version trägt das Dokument nicht.": ["Le document ne porte pas cette version.", "The document does not carry this version.", "Belge bu sürümü taşımıyor.", "Dokument nie nosi tej wersji.", "Documentul nu poartă această versiune."],
  "Dieses Dokument ist schon im Register: der Lauf legt es nicht zweimal an.": ["Ce document est déjà au registre : le passage ne l'inscrit pas deux fois.", "This document is already in the register: the run does not create it twice.", "Bu belge sicilde mevcut: çalışma onu iki kez oluşturmaz.", "Ten dokument jest już w rejestrze: przebieg nie zakłada go dwa razy.", "Acest document este deja în registru: rularea nu îl creează de două ori."],

  // ---- modules/verlauf/aktionen.js — K1, 01.10.2026 : les six gestes du
  //      registre des documents (banc k1676 : un code d'action est un libellé).
  "Dokument ins Register aufgenommen": ["Document inscrit au registre", "Document taken into the register", "Belge sicile alındı", "Dokument wpisany do rejestru", "Document înscris în registru"],
  "Registereintrag des Dokuments ergänzt": ["Fiche du document complétée au registre", "Document's register entry completed", "Belgenin sicil kaydı tamamlandı", "Wpis dokumentu w rejestrze uzupełniony", "Fișa documentului completată în registru"],
  "Zeiger auf das Dokument gesetzt": ["Zeiger posé sur le document", "Zeiger set on the document", "Belgeye Zeiger kondu", "Zeiger ustawiony na dokumencie", "Zeiger pus pe document"],
  "Zeiger auf das Dokument ergänzt": ["Zeiger du document complété", "Document's Zeiger completed", "Belgenin Zeiger'i tamamlandı", "Zeiger dokumentu uzupełniony", "Zeiger-ul documentului completat"],
  "Vorgeschlagener Zeiger bestätigt": ["Zeiger proposé confirmé", "Proposed Zeiger confirmed", "Önerilen Zeiger onaylandı", "Proponowany Zeiger potwierdzony", "Zeiger propus confirmat"],
  "Zeiger auf das Dokument geschlossen": ["Zeiger du document clos", "Document's Zeiger closed", "Belgenin Zeiger'i kapatıldı", "Zeiger dokumentu zamknięty", "Zeiger-ul documentului închis"],
  "Zurückgenommener Zeiger wieder geöffnet": ["Zeiger retiré de nouveau ouvert", "Withdrawn Zeiger reopened", "Geri alınan Zeiger yeniden açıldı", "Wycofany Zeiger ponownie otwarty", "Zeiger retras redeschis"],
  // ---- modules/datencenter/registerSaat.js — K1 : ce que le semis laisse à
  //      vérifier, avec son motif.
  "Die Quelle dieser Datei ist verschwunden (Archiv eines gelöschten Kastens): sie wird über ihre Position NICHT wieder verbunden.": ["La source de ce fichier a disparu (archive d'une boîte supprimée) : il n'est PAS relié de nouveau par sa position.", "This file's source has disappeared (archive of a deleted box): it is NOT reconnected through its position.", "Bu dosyanın kaynağı kayboldu (silinmiş bir kutunun arşivi): konumu üzerinden yeniden bağlanmaz.", "Źródło tego pliku zniknęło (archiwum usuniętej skrzynki): NIE jest ponownie łączony przez swoją pozycję.", "Sursa acestui fișier a dispărut (arhiva unei casete șterse): NU este reconectat prin poziția sa."],
  "Kein Zuordnungspunkt: niemand weist dieses Dokument einem Objekt zu.": ["Aucun point de rattachement : personne n'affecte ce document à un objet.", "No attachment point: nobody assigns this document to an object.", "Bağlantı noktası yok: bu belgeyi hiç kimse bir nesneye atamıyor.", "Brak punktu przypisania: nikt nie przypisuje tego dokumentu do obiektu.", "Niciun punct de atribuire: nimeni nu atribuie acest document unui obiect."],
  "Kein bekannter Leistungszeitraum: er wird nicht aus dem Ablagetag abgeleitet.": ["Aucune période de prestation connue : elle n'est pas déduite du jour de dépôt.", "No known service period: it is not derived from the filing day.", "Bilinen hizmet dönemi yok: dosyalama gününden türetilmez.", "Brak znanego okresu świadczenia: nie jest wyprowadzany z dnia złożenia.", "Nicio perioadă de prestație cunoscută: nu este dedusă din ziua depunerii."],
  "Dokumentregister-Saat gelaufen": ["Semis du registre des documents effectué", "Document register seeding run completed", "Belge sicili ekimi çalıştı", "Przebieg zasiewu rejestru dokumentów", "Semănarea registrului de documente a rulat"],
  "Registereintrag des Dokuments zurückgenommen": ["Fiche du document retirée du registre", "Document's register entry withdrawn", "Belgenin sicil kaydı geri alındı", "Wpis dokumentu w rejestrze wycofany", "Fișa documentului retrasă din registru"],
  "Auf dieses Dokument zeigt mindestens ein Zeiger: ein benutzter Registereintrag wird nicht zurückgenommen.": ["Au moins un Zeiger pointe sur ce document : une fiche employée ne se retire pas du registre.", "At least one Zeiger points at this document: a register entry in use is not withdrawn.", "Bu belgeye en az bir Zeiger işaret ediyor: kullanılan bir sicil kaydı geri alınmaz.", "Na ten dokument wskazuje co najmniej jeden Zeiger: używany wpis rejestru nie jest wycofywany.", "Cel puțin un Zeiger indică acest document: o fișă folosită nu se retrage din registru."],
  "Vorgeschlagener Zeiger wartet auf Bestätigung": ["Zeiger proposé en attente de confirmation", "Proposed Zeiger awaiting confirmation", "Önerilen Zeiger onay bekliyor", "Proponowany Zeiger czeka na potwierdzenie", "Zeiger propus așteaptă confirmarea"],
  "Zuordnung eines Dokuments wurde zurückgenommen": ["L'affectation d'un document a été retirée", "A document's assignment was withdrawn", "Bir belgenin ataması geri alındı", "Przypisanie dokumentu zostało wycofane", "Atribuirea unui document a fost retrasă"],
  "Zurückgenommene Zuordnung wurde wieder geöffnet": ["L'affectation retirée a été de nouveau ouverte", "The withdrawn assignment was reopened", "Geri alınan atama yeniden açıldı", "Wycofane przypisanie zostało ponownie otwarte", "Atribuirea retrasă a fost redeschisă"],
};

module.exports = { T, LANGS };

// ------------------------------------------------------------
//  Fusion dans src/i18n.auto.js — on n'écrase jamais l'existant.
// ------------------------------------------------------------
if (require.main === module) {
  (async () => {
    const auto = (await import(pathToFileURL(CIBLE).href)).default;
    let src = fs.readFileSync(CIBLE, "utf8");
    let total = 0;

    LANGS.forEach((lang, i) => {
      const neu = Object.entries(T)
        .filter(([de]) => !(auto[lang] || {})[de])
        .map(([de, w]) => `    ${JSON.stringify(de)}: ${JSON.stringify(w[i])},`);
      if (!neu.length) return;
      total += neu.length;
      // insertion en tête du bloc de langue
      const marke = `\n  ${JSON.stringify(lang)}: {\n`;
      const pos = src.indexOf(marke);
      if (pos < 0) throw new Error(`bloc ${lang} introuvable`);
      const nach = pos + marke.length;
      src = src.slice(0, nach) + neu.join("\n") + "\n" + src.slice(nach);
    });

    fs.writeFileSync(CIBLE, src);
    console.log(`${Object.keys(T).length} textes de logique · ${total} traductions ajoutées`);
  })();
}
