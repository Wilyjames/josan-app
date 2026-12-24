// MA-1 (24.12.2026) — zwei Sätze-Listen, blind geschrieben (ohne die Wortlisten zu kennen) : ganze Bitten in sechs Sprachen, und « none » : was NICHT verstanden werden darf.
// Gemessen, bevor jemand sie angesehen hat : Liste 1 mit 246 von 444, nach den Worten daraus Liste 2 mit 200 von 222 (ohne maStimme1224.js 89) ; « none » 102 von 102.
export const BLIND = `
work_tomorrow | de | ich morgen arbeiten oder nix
work_tomorrow | de | muss i am freitag schaffen
work_tomorrow | fr | est-ce que je bosse demain
work_tomorrow | fr | je travaille jeudi ou pas
work_tomorrow | en | am i on tomorrow
work_tomorrow | en | do i have to work this friday
work_tomorrow | tr | yarın iş var mı bana
work_tomorrow | tr | cuma günü çalışıyor muyum
work_tomorrow | pl | czy ja jutro robię
work_tomorrow | pl | mam w piątek robotę
work_tomorrow | ro | lucrez mâine sau nu
work_tomorrow | ro | vineri am de muncă
where_tomorrow | de | morgen wo ich muss hin
where_tomorrow | de | welche baustelle bin ich morgen
where_tomorrow | fr | c'est où le chantier demain pour moi
where_tomorrow | fr | demain on m'envoie où
where_tomorrow | en | where am i working tomorrow
where_tomorrow | en | which site am i on tomorrow
where_tomorrow | tr | yarın hangi şantiyedeyim
where_tomorrow | tr | yarin nereye gidiyorum ise
where_tomorrow | pl | gdzie jutro robię
where_tomorrow | pl | na jaką budowę mam jutro jechać
where_tomorrow | ro | unde lucrez mâine
where_tomorrow | ro | pe ce santier sunt maine
start | de | wieviel uhr anfangen morgen
start | de | wann geht los morgen früh arbeit
start | fr | je commence à quelle heure demain
start | fr | demain matin j'embauche à quelle heure
start | en | what time do i start tomorrow
start | en | when's my shift kick off tomorrow
start | tr | yarın kaçta başlıyorum
start | tr | sabah iş saat kaçta başlıyor yarın
start | pl | na którą mam jutro do pracy
start | pl | o której jutro zaczynam
start | ro | la ce oră încep mâine
start | ro | de la cât lucrez mâine dimineață
nextweek | de | nächste woche was für arbeit ich habe
nextweek | de | wo bin i nägschte woch eingeteilt
nextweek | fr | je fais quoi la semaine prochaine au boulot
nextweek | fr | montre mon planning de la semaine prochaine
nextweek | en | what have i got on next week
nextweek | en | am i working next week
nextweek | tr | haftaya iş durumum ne
nextweek | tr | önümüzdeki hafta çalışıyor muyum
nextweek | pl | jak robię w przyszłym tygodniu
nextweek | pl | co mam w grafiku na następny tydzień
nextweek | ro | ce program am săptămâna viitoare
nextweek | ro | saptamana care vine lucrez
nextshift | de | wann ich habe nächste schicht
nextshift | de | nächste mal arbeiten wann
nextshift | fr | c'est quand mon prochain poste
nextshift | fr | je reprends quand le boulot
nextshift | en | when am i next on shift
nextshift | en | when's my next shift
nextshift | tr | bir sonraki vardiyam ne zaman
nextshift | tr | en yakın ne zaman işe geliyorum
nextshift | pl | kiedy mam następną zmianę
nextshift | pl | kiedy znowu idę do roboty
nextshift | ro | când e tura mea următoare
nextshift | ro | cand intru iar in tura
off | de | wann hab ich mal wieder frei
off | de | nächste freie tag wann kommt
off | fr | c'est quand mon prochain jour de repos
off | fr | quand est-ce que je suis off
off | en | when's my next day off
off | en | when do i get a day off again
off | tr | ne zaman boşum
off | tr | bir dahaki izin günüm hangi gün
off | pl | kiedy mam wolne
off | pl | który dzień mam teraz wolny
off | ro | când am liber
off | ro | care e urmatoarea mea zi libera
ride | de | mit wem ich fahre morgen
ride | de | wer nimmt mich mit morgen früh
ride | fr | je monte avec qui demain
ride | fr | qui m'emmène au chantier demain
ride | en | who am i riding with tomorrow
ride | en | who's picking me up tomorrow
ride | tr | yarın kiminle gidiyorum arabayla
ride | tr | yarın beni kim alacak
ride | pl | z kim jutro jadę
ride | pl | kto mnie jutro zabiera
ride | ro | cu cine merg mâine cu mașina
ride | ro | cine mă ia mâine dimineață
car | de | welche auto ich nehmen
car | de | was für bus hab ich kennzeichen
car | fr | j'ai quel camion
car | fr | c'est laquelle ma voiture de service
car | en | which van have i got
car | en | what vehicle am i down for
car | tr | hangi araba bende
car | tr | bana hangi aracı verdiler
car | pl | jakie mam auto
car | pl | którego busa mam wziąć
car | ro | ce mașină am
car | ro | ce duba mi-au dat
leave | de | wann fahren wir los morgen
leave | de | wieviel uhr abfahrt morgen
leave | fr | on part à quelle heure demain
leave | fr | le départ c'est quelle heure demain matin
leave | en | what time are we heading off tomorrow
leave | en | when do we set off in the morning
leave | tr | yarın kaçta yola çıkıyoruz
leave | tr | sabah saat kaçta hareket ediyoruz
leave | pl | o której jutro wyjeżdżamy
leave | pl | o ktorej wyjazd jutro
leave | ro | la ce oră plecăm mâine
leave | ro | cand pornim maine la drum
meeting | de | wo treffen wir uns
meeting | de | treffpunkt wo ist
meeting | fr | on se retrouve où
meeting | fr | c'est où le point de rendez-vous
meeting | en | where are we meeting up
meeting | en | where's the meeting point
meeting | tr | nerede buluşuyoruz
meeting | tr | buluşma yeri neresi
meeting | pl | gdzie się spotykamy
meeting | pl | gdzie jest zbiórka
meeting | ro | unde ne întâlnim
meeting | ro | care e locul de intalnire
address | de | straße von baustelle bitte
address | de | gib mir adresse baustelle für navi
address | fr | donne l'adresse du chantier
address | fr | c'est quoi l'adresse pour le gps
address | en | what's the site address
address | en | send me the address for the job site
address | tr | şantiyenin adresi ne
address | tr | adresi ver navigasyona yazacağım
address | pl | podaj adres budowy
address | pl | jaki adres mam wpisać w nawigację
address | ro | care e adresa șantierului
address | ro | dă-mi adresa să o pun în gps
team | de | wer ist morgen mit mir auf arbeit
team | de | welche kollege kommt morgen mit
team | fr | je suis avec qui demain dans l'équipe
team | fr | y a qui avec moi demain sur le chantier
team | en | who's on my crew tomorrow
team | en | who am i working with tomorrow
team | tr | yarın kimlerle çalışıyorum
team | tr | yarın ekipte kim var
team | pl | z kim jutro robię
team | pl | kto jest jutro w mojej ekipie
team | ro | cu cine lucrez mâine
team | ro | cine mai e in echipa cu mine maine
boss_call | de | wer is mein chef hier
boss_call | de | wen kann ich anrufen wenn problem
boss_call | fr | c'est qui mon chef
boss_call | fr | j'appelle qui si y a un souci
boss_call | en | who's my foreman
boss_call | en | who do i ring if there's a problem
boss_call | tr | benim şefim kim
boss_call | tr | sorun olursa kimi arayayım
boss_call | pl | kto jest moim szefem
boss_call | pl | do kogo mam dzwonić jak coś
boss_call | ro | cine e șeful meu
boss_call | ro | pe cine sun daca am o problema
sleep | de | wo ich schlafen diese woche
sleep | de | welche hotel ich bin
sleep | fr | je dors où
sleep | fr | c'est quel hôtel pour moi
sleep | en | where am i staying
sleep | en | which hotel have you put me in
sleep | tr | nerede kalıyorum
sleep | tr | hangi otelde yatacağım
sleep | pl | gdzie śpię
sleep | pl | jaki mam nocleg
sleep | ro | unde dorm
sleep | ro | la ce hotel sunt cazat
hours | de | wieviel stunden hab ich diese monat
hours | de | meine stunden zusammen monat bitte
hours | fr | j'ai fait combien d'heures ce mois-ci
hours | fr | mes heures du mois ça donne combien
hours | en | how many hours have i done this month
hours | en | what are my hours looking like this month
hours | tr | bu ay kaç saat çalıştım
hours | tr | bu ayki saatlerim ne kadar oldu
hours | pl | ile mam godzin w tym miesiącu
hours | pl | ile godzin wyrobiłem w tym miesiacu
hours | ro | câte ore am luna asta
hours | ro | cate ore am facut in luna asta
overtime | de | wieviel überstunden ich habe
overtime | de | was steht bei mir auf überstundenkonto
overtime | fr | j'ai combien d'heures sup
overtime | fr | mes heures supplémentaires ça fait combien
overtime | en | how much overtime have i got
overtime | en | what's my overtime at now
overtime | tr | kaç saat mesaim birikti
overtime | tr | fazla mesaim ne kadar
overtime | pl | ile mam nadgodzin
overtime | pl | ile mi się uzbierało nadgodzin
overtime | ro | câte ore suplimentare am
overtime | ro | cat am strans la ore peste program
vac_left | de | wieviel urlaub noch da
vac_left | de | wieviel tage urlaub hab i no übrig
vac_left | fr | il me reste combien de congés
vac_left | fr | j'ai encore combien de jours de vacances
vac_left | en | how much holiday have i got left
vac_left | en | how many days off can i still take this year
vac_left | tr | kaç gün iznim kaldı
vac_left | tr | daha ne kadar izin hakkım var
vac_left | pl | ile mi zostało urlopu
vac_left | pl | ile dni urlopu jeszcze mam
vac_left | ro | câte zile de concediu mai am
vac_left | ro | cat concediu mi-a ramas
vac_ok | de | urlaub ist genehmigt oder nicht
vac_ok | de | hat chef ja gesagt zu mein urlaub
vac_ok | fr | mes congés sont acceptés ou pas
vac_ok | fr | ils ont validé mes vacances
vac_ok | en | did my holiday get approved
vac_ok | en | has my leave gone through yet
vac_ok | tr | iznim onaylandı mı
vac_ok | tr | izin işim ne oldu kabul ettiler mi
vac_ok | pl | czy mój urlop jest zatwierdzony
vac_ok | pl | dostałem zgodę na urlop
vac_ok | ro | mi s-a aprobat concediul
vac_ok | ro | concediul meu e aprobat sau nu
payslip | de | wo ich finde lohnzettel
payslip | de | lohnabrechnung von letzte monat wo ist
payslip | fr | elle est où ma fiche de paie
payslip | fr | je trouve pas mon bulletin de salaire
payslip | en | where's my payslip
payslip | en | i can't find my payslip for last month
payslip | tr | maaş bordrom nerede
payslip | tr | bordromu nereden görüyorum
payslip | pl | gdzie jest mój pasek z wypłaty
payslip | pl | gdzie znajdę rozliczenie wypłaty
payslip | ro | unde e fluturașul meu de salariu
payslip | ro | nu gasesc fluturasul de salariu
payday | de | wann kommt geld
payday | de | wann ist lohn auf konto
payday | fr | la paie tombe quand
payday | fr | je touche mon salaire quel jour
payday | en | when do we get paid
payday | en | when's my money coming in
payday | tr | maaş ne zaman yatıyor
payday | tr | paramı ne zaman alacağım
payday | pl | kiedy będzie wypłata
payday | pl | kiedy przyjdą mi pieniądze
payday | ro | când intră salariul
payday | ro | cand imi iau banii
advance_ok | de | vorschuss ist ok von büro
advance_ok | de | krieg ich jetzt mein vorschuss oder nicht
advance_ok | fr | mon acompte est validé
advance_ok | fr | ils ont dit oui pour mon avance
advance_ok | en | did they approve my advance
advance_ok | en | any word on that advance i asked for
advance_ok | tr | avansım onaylandı mı
advance_ok | tr | istediğim avans çıktı mı
advance_ok | pl | czy zaliczka przeszła
advance_ok | pl | zatwierdzili mi tę zaliczkę
advance_ok | ro | mi-au aprobat avansul
advance_ok | ro | avansul cerut de mine e acceptat
fuel_ok | de | tankgeld ist genehmigt
fuel_ok | de | hat büro mein tankgeld schon ok gemacht
fuel_ok | fr | mon argent pour l'essence c'est validé
fuel_ok | fr | ils ont accepté ma demande de carburant
fuel_ok | en | is my fuel money approved
fuel_ok | en | did my petrol request go through
fuel_ok | tr | yakıt param onaylandı mı
fuel_ok | tr | benzin parası talebim kabul edildi mi
fuel_ok | pl | czy kasa na paliwo jest zatwierdzona
fuel_ok | pl | przeszedł mój wniosek o paliwo
fuel_ok | ro | mi s-au aprobat banii de motorină
fuel_ok | ro | cererea mea de combustibil e aprobata
todo | de | was muss ich noch machen in app
todo | de | gibt noch was offen bei mir
todo | fr | il me reste quoi à faire dans l'appli
todo | fr | y a des trucs en attente pour moi
todo | en | what do i still need to do in the app
todo | en | is there anything open for me
todo | tr | uygulamada yapmam gereken ne kaldı
todo | tr | bekleyen bir şeyim var mı
todo | pl | co mam jeszcze do zrobienia w aplikacji
todo | pl | czy coś mi tu wisi do załatwienia
todo | ro | ce mai am de făcut în aplicație
todo | ro | am ceva nerezolvat aici
licence | de | führerschein von mir wie lange gültig
licence | de | wann läuft mein führerschein ab
licence | fr | mon permis il expire quand
licence | fr | mon permis est valable jusqu'à quand
licence | en | when does my driving licence run out
licence | en | how long is my licence still good for
licence | tr | ehliyetim ne zaman bitiyor
licence | tr | ehliyetin süresi ne zamana kadar
licence | pl | do kiedy mam ważne prawo jazdy
licence | pl | kiedy kończy mi się prawko
licence | ro | când îmi expiră permisul
licence | ro | pana cand e valabil carnetul meu de sofer
training | de | wann muss ich zu schulung
training | de | wann ist mein kurs
training | fr | c'est quand ma formation
training | fr | je dois aller en formation quel jour
training | en | when's my training
training | en | what day is that course i'm booked on
training | tr | eğitimim ne zaman
training | tr | kursa hangi gün gidiyorum
training | pl | kiedy mam szkolenie
training | pl | którego jest to moje szkolenie
training | ro | când am cursul
training | ro | in ce zi e instruirea mea
ppe | de | meine schutzkleidung ist da
ppe | de | hab ich schon bekommen helm und schuhe
ppe | fr | mes epi sont arrivés
ppe | fr | est-ce qu'on m'a donné mes chaussures de sécurité
ppe | en | has my safety gear come in
ppe | en | have i been given my hi vis and boots
ppe | tr | iş kıyafetlerim geldi mi
ppe | tr | baret ve ayakkabı bana verildi mi
ppe | pl | czy są już moje ciuchy robocze
ppe | pl | dostałem już buty i kask
ppe | ro | mi-a venit echipamentul de protecție
ppe | ro | am primit bocancii si casca
contract | de | wo ist mein vertrag
contract | de | arbeitsvertrag zeigen bitte
contract | fr | il est où mon contrat
contract | fr | je veux voir mon contrat de travail
contract | en | where can i find my contract
contract | en | show me my work contract
contract | tr | sözleşmem nerede
contract | tr | iş sözleşmemi göster
contract | pl | gdzie mam swoją umowę
contract | pl | pokaż mi moją umowę o pracę
contract | ro | unde e contractul meu
contract | ro | vreau să văd contractul de muncă
until | de | bis wieviel uhr morgen arbeit
until | de | wann ist feierabend morgen
until | fr | je finis à quelle heure demain
until | fr | demain on bosse jusqu'à quelle heure
until | en | what time do i finish tomorrow
until | en | how late am i working tomorrow
until | tr | yarın kaça kadar çalışıyorum
until | tr | yarın paydos kaçta
until | pl | do której jutro robię
until | pl | o której jutro kończę
until | ro | până la ce oră lucrez mâine
until | ro | la cat termin maine
material | de | welche maschine ich hab
material | de | was für werkzeug ist auf mich geschrieben
material | fr | j'ai quoi comme matériel
material | fr | c'est quoi les outils à mon nom
material | en | what kit have i got
material | en | which tools are signed out to me
material | tr | bende hangi aletler var
material | tr | üzerime kayıtlı malzeme ne
material | pl | jaki mam sprzęt
material | pl | jakie narzędzia są na mnie zapisane
material | ro | ce scule am
material | ro | ce echipamente sunt pe numele meu
sick | de | bin krank chef
sick | de | ich krank heute nix kommen
sick | fr | je suis malade
sick | fr | j'ai de la fièvre je peux pas venir
sick | en | i'm sick today
sick | en | feeling rough mate can't come in i'm ill
sick | tr | hastayım bugün
sick | tr | hasta oldum işe gelemiyorum
sick | pl | jestem chory
sick | pl | rozchorowałem się nie przyjdę
sick | ro | sunt bolnav
sick | ro | m-am imbolnavit nu pot sa vin
vac_ask | de | ich brauche urlaub
vac_ask | de | will urlaub machen bitte
vac_ask | fr | je voudrais poser des congés
vac_ask | fr | j'ai besoin de vacances
vac_ask | en | i want to book some holiday
vac_ask | en | can i put in for some time off
vac_ask | tr | izin almak istiyorum
vac_ask | tr | bana izin lazım
vac_ask | pl | chcę wziąć urlop
vac_ask | pl | potrzebuję trochę urlopu
vac_ask | ro | vreau concediu
vac_ask | ro | as vrea sa imi iau niste zile de concediu
confirm | de | schicht ist ok ich komme
confirm | de | mach bestätigen meine schicht
confirm | fr | je confirme mon poste
confirm | fr | c'est bon pour mon service tu peux valider
confirm | en | confirm my shift
confirm | en | yeah shift's fine put me down as confirmed
confirm | tr | vardiyamı onayla
confirm | tr | vardiya tamam geliyorum onaylıyorum
confirm | pl | potwierdź moją zmianę
confirm | pl | zmiana pasuje potwierdzam
confirm | ro | confirmă-mi tura
confirm | ro | e ok tura confirm ca vin
late | de | ich komme bisschen später stau
late | de | bin spät dran heute
late | fr | je vais être en retard
late | fr | j'arrive plus tard je suis coincé dans les bouchons
late | en | i'm running late
late | en | gonna be about twenty minutes late
late | tr | geç kalacağım
late | tr | trafikteyim biraz gecikeceğim
late | pl | spóźnię się
late | pl | będę później stoję w korku
late | ro | o să întârzii
late | ro | ajung mai tarziu sunt blocat in trafic
advance | de | ich brauche vorschuss
advance | de | kann ich bisschen geld vorher haben
advance | fr | il me faut un acompte
advance | fr | je peux avoir une avance sur salaire
advance | en | i need an advance
advance | en | can i get some of my wages early
advance | tr | avans lazım bana
advance | tr | maaştan önce biraz para alabilir miyim
advance | pl | potrzebuję zaliczki
advance | pl | da się dostać trochę kasy przed wypłatą
advance | ro | am nevoie de un avans
advance | ro | pot sa iau niste bani inainte de salariu
fuel | de | muss tanken brauch geld
fuel | de | tank ist leer ich brauche tankgeld
fuel | fr | faut que je fasse le plein
fuel | fr | j'ai besoin d'argent pour le gasoil
fuel | en | i need to fill up the van
fuel | en | need some money for diesel
fuel | tr | mazot almam lazım
fuel | tr | depo boş yakıt parası lazım
fuel | pl | muszę zatankować
fuel | pl | potrzebuję kasy na paliwo
fuel | ro | trebuie să alimentez
fuel | ro | am nevoie de bani de motorina
ask_office | de | frag mal büro wegen mein vertrag
ask_office | de | büro fragen was ist mit lohnzettel
ask_office | fr | demande au bureau pour mon contrat
ask_office | fr | tu peux voir avec le bureau pour mes congés
ask_office | en | ask the office about my contract
ask_office | en | can you check with the office about my payslip
ask_office | tr | ofise sor sözleşmem ne oldu
ask_office | tr | büroya iznimi sorar mısın
ask_office | pl | zapytaj w biurze o moją umowę
ask_office | pl | spytaj biuro co z moim urlopem
ask_office | ro | întreabă la birou de contractul meu
ask_office | ro | intreaba biroul ce e cu fluturasul meu
evening | de | jeden abend sagen wo ich morgen arbeite
evening | de | kannst du immer abends schreiben welche baustelle morgen
evening | fr | dis-moi tous les soirs où je bosse le lendemain
evening | fr | chaque soir envoie-moi le chantier du lendemain
evening | en | tell me every evening where i'm working the next day
evening | en | message me each night with tomorrow's site
evening | tr | her akşam yarın nerede çalışacağımı söyle
evening | tr | akşamları bana ertesi günün şantiyesini yaz
evening | pl | co wieczór mów mi gdzie jutro robię
evening | pl | przypominaj mi każdego wieczora na jaką budowę jadę rano
evening | ro | spune-mi în fiecare seară unde lucrez mâine
evening | ro | in fiecare seara trimite-mi santierul de a doua zi
none | de | ich bin nicht krank
none | de | marek ist krank heute
none | de | wo arbeitet ali morgen
none | de | gestern ich war zu spät
none | de | ich will mein auto verkaufen
none | fr | je suis pas malade
none | fr | ion est en vacances jusqu'à lundi
none | fr | hier je suis arrivé en retard
none | fr | ne confirme pas mon poste
none | fr | comment on fait cuire du riz
none | en | i'm not sick anymore
none | en | where does ali work tomorrow
none | en | i was late yesterday
none | en | don't confirm my shift
none | en | how do i sell my car
none | tr | hasta değilim
none | tr | marek bugün hasta
none | tr | dün işe geç kaldım
none | tr | vardiyamı onaylama
none | tr | arabamı satmak istiyorum
none | pl | nie jestem chory
none | pl | gdzie jutro robi ali
none | pl | wczoraj się spóźniłem
none | pl | nie potwierdzaj zmiany
none | pl | jak ugotować bigos
none | ro | nu sunt bolnav
none | ro | ion are concediu săptămâna asta
none | ro | ieri am întârziat la muncă
none | ro | mâine nu lucrez
none | ro | vreau să-mi vând mașina
work_tomorrow | de | ich morgen arbeiten oder nicht
work_tomorrow | fr | est-ce que je bosse demain
work_tomorrow | en | am i working tomorrow
work_tomorrow | tr | yarın çalışıyor muyum
work_tomorrow | pl | czy ja jutro pracuję
work_tomorrow | ro | mâine lucrez sau nu
where_tomorrow | de | wo ich muss morgen arbeiten
where_tomorrow | fr | je suis sur quel chantier demain
where_tomorrow | en | where am i working tomorrow
where_tomorrow | tr | yarin nerede calisiyorum
where_tomorrow | pl | gdzie jutro robię
where_tomorrow | ro | unde lucrez mâine
start | de | wann ich morgen anfangen
start | fr | je commence à quelle heure demain
start | en | what time do i start tomorrow
start | tr | yarın kaçta başlıyorum
start | pl | na którą mam jutro
start | ro | la ce ora incep maine
nextweek | de | was ich arbeite nächste woche
nextweek | fr | c'est quoi mon planning la semaine prochaine
nextweek | en | what have i got on next week
nextweek | tr | haftaya iş nasıl
nextweek | pl | jaki mam plan na przyszły tydzień
nextweek | ro | ce program am săptămâna viitoare
nextshift | de | wann ist meine nächste schicht
nextshift | fr | c'est quand ma prochaine vacation
nextshift | en | when's my next shift
nextshift | tr | bir sonraki vardiyam ne zaman
nextshift | pl | kiedy mam nastepna zmiane
nextshift | ro | când am tura următoare
off | de | wann habe ich wieder frei
off | fr | c'est quand mon prochain jour de repos
off | en | when's my next day off
off | tr | bir daha ne zaman boşum
off | pl | kiedy mam wolne
off | ro | când am liber
ride | de | mit wem ich fahre morgen
ride | fr | je monte avec qui demain
ride | en | who am i riding with tomorrow
ride | tr | yarın kiminle gidiyorum
ride | pl | z kim jutro jadę
ride | ro | cu cine merg maine cu masina
car | de | welche auto ich habe
car | fr | j'ai quelle voiture
car | en | which van have i got
car | tr | bana hangi araba verildi
car | pl | którym autem jadę
car | ro | ce mașină am
leave | de | wann wir fahren los morgen
leave | fr | on part à quelle heure demain
leave | en | what time are we leaving tomorrow
leave | tr | yarin kacta yola cikiyoruz
leave | pl | o której jutro wyjeżdżamy
leave | ro | la cât plecăm mâine
meeting | de | wo ist treffpunkt
meeting | fr | on se retrouve où
meeting | en | where are we meeting
meeting | tr | nerede buluşuyoruz
meeting | pl | gdzie się spotykamy
meeting | ro | unde ne intalnim
address | de | wie ist adresse von baustelle
address | fr | c'est quoi l'adresse du chantier
address | en | what's the site address
address | tr | şantiyenin adresi ne
address | pl | podaj mi adres budowy
address | ro | care e adresa șantierului
team | de | wer arbeitet morgen mit mir
team | fr | je suis avec qui demain dans l'equipe
team | en | who's on with me tomorrow
team | tr | yarın benimle kim çalışıyor
team | pl | kto jutro ze mną robi
team | ro | cu cine lucrez mâine
boss_call | de | wen kann ich anrufen wer ist mein chef
boss_call | fr | c'est qui mon chef
boss_call | en | who do i call if there's a problem
boss_call | tr | benim şefim kim
boss_call | pl | do kogo mam dzwonić
boss_call | ro | pe cine pot sa sun
sleep | de | wo ich schlafen heute
sleep | fr | je dors où
sleep | en | where am i staying tonight
sleep | tr | nerede kalıyorum
sleep | pl | gdzie mam nocleg
sleep | ro | unde dorm
hours | de | wie viel stunden ich habe diese monat
hours | fr | j'ai fait combien d'heures ce mois-ci
hours | en | how many hours have i done this month
hours | tr | bu ay kac saat calistim
hours | pl | ile mam godzin w tym miesiącu
hours | ro | câte ore am luna asta
overtime | de | wie viel überstunden habe ich
overtime | fr | j'ai combien d'heures sup
overtime | en | how much overtime have i got
overtime | tr | kaç saat mesaim var
overtime | pl | ile mam nadgodzin
overtime | ro | cate ore suplimentare am
vac_left | de | wie viel urlaub ich habe noch
vac_left | fr | il me reste combien de jours de congé
vac_left | en | how much holiday have i got left
vac_left | tr | kaç gün iznim kaldı
vac_left | pl | ile mi zostało urlopu
vac_left | ro | câte zile de concediu mai am
vac_ok | de | meine urlaub ist genehmigt oder nicht
vac_ok | fr | mes congés sont validés ou pas
vac_ok | en | has my holiday been approved
vac_ok | tr | iznim onaylandi mi
vac_ok | pl | czy mój urlop jest zatwierdzony
vac_ok | ro | mi s-a aprobat concediul
payslip | de | wo ist meine lohnabrechnung
payslip | fr | elle est où ma fiche de paie
payslip | en | where can i find my payslip
payslip | tr | maaş bordrom nerede
payslip | pl | gdzie jest moj pasek z wyplaty
payslip | ro | unde e fluturașul meu de salariu
payday | de | wann kommt mein geld
payday | fr | on est payés quand
payday | en | when do i get paid
payday | tr | maaş ne zaman yatıyor
payday | pl | kiedy będzie wypłata
payday | ro | când intră salariul
advance_ok | de | vorschuss ist genehmigt oder nicht
advance_ok | fr | mon acompte il est accepte
advance_ok | en | did my advance go through
advance_ok | tr | avansım onaylandı mı
advance_ok | pl | czy dostałem zgodę na zaliczkę
advance_ok | ro | mi s-a aprobat avansul
fuel_ok | de | mein tankgeld ist schon genehmigt
fuel_ok | fr | mon remboursement d'essence est validé
fuel_ok | en | has my fuel money been approved
fuel_ok | tr | benzin param onaylandı mı
fuel_ok | pl | czy zatwierdzili mi pieniadze za paliwo
fuel_ok | ro | mi-au aprobat banii de motorină
todo | de | was ich muss noch machen in app
todo | fr | qu'est-ce qu'il me reste à faire
todo | en | is there anything i still need to do
todo | tr | yapmam gereken bir şey kaldı mı
todo | pl | co mam jeszcze do zrobienia
todo | ro | ce mai am de facut
licence | de | wie lange ist mein führerschein gültig
licence | fr | mon permis il expire quand
licence | en | when does my driving licence run out
licence | tr | ehliyetimin suresi ne zaman bitiyor
licence | pl | do kiedy mam ważne prawo jazdy
licence | ro | când îmi expiră permisul
training | de | wann ich habe schulung
training | fr | c'est quand ma formation
training | en | when's my training
training | tr | eğitimim ne zaman
training | pl | kiedy mam szkolenie
training | ro | când am cursul
ppe | de | habe ich schon schutzkleidung bekommen
ppe | fr | j'ai deja recu mes epi
ppe | en | have i been given my ppe yet
ppe | tr | iş kıyafetlerim verildi mi
ppe | pl | czy dostałem już ubranie robocze
ppe | ro | am primit echipamentul de protecție
contract | de | wo ist mein vertrag
contract | fr | je trouve où mon contrat
contract | en | where's my contract
contract | tr | sözleşmem nerede
contract | pl | gdzie jest moja umowa
contract | ro | unde gasesc contractul meu
until | de | bis wann ich arbeite morgen
until | fr | je finis à quelle heure demain
until | en | what time do i finish tomorrow
until | tr | yarin kaca kadar calisiyorum
until | pl | do której jutro robię
until | ro | până la ce oră lucrez mâine
material | de | welche geräte ich habe
material | fr | j'ai quoi comme matériel
material | en | what gear have i got signed out
material | tr | üzerimde hangi malzemeler var
material | pl | jaki mam sprzęt na siebie
material | ro | ce scule am pe numele meu
sick | de | ich bin krank kann nicht kommen
sick | fr | je suis malade
sick | en | i'm off sick today
sick | tr | hastayım bugün gelemem
sick | pl | jestem chory
sick | ro | sunt bolnav nu pot sa vin
vac_ask | de | ich möchte urlaub nehmen
vac_ask | fr | je voudrais poser des congés
vac_ask | en | i want to book some holiday
vac_ask | tr | izin almak istiyorum
vac_ask | pl | chcę wziąć urlop
vac_ask | ro | vreau să-mi iau concediu
confirm | de | ich bestätige meine schicht
confirm | fr | je confirme ma vacation
confirm | en | confirm my shift
confirm | tr | vardiyami onayla
confirm | pl | potwierdzam zmianę
confirm | ro | confirm tura
late | de | ich komme spater heute stau
late | fr | je vais être en retard
late | en | i'm running late
late | tr | geç kalacağım
late | pl | spóźnię się
late | ro | o să întârzii
advance | de | ich brauche vorschuss
advance | fr | j'aurais besoin d'un acompte
advance | en | can i get an advance
advance | tr | avans lazım
advance | pl | potrzebuję zaliczkę
advance | ro | am nevoie de un avans
fuel | de | ich muss tanken
fuel | fr | faut que je fasse le plein
fuel | en | i need to fill up the van
fuel | tr | benzin almam lazım
fuel | pl | musze zatankowac
fuel | ro | trebuie să alimentez
ask_office | de | frag mal büro wegen meine vertrag
ask_office | fr | demande au bureau pour mes congés
ask_office | en | can you ask the office about my payslip
ask_office | tr | ofise sorar mısın iznim ne oldu
ask_office | pl | zapytaj biuro o moją umowę
ask_office | ro | intreaba la birou de fluturasul meu
evening | de | jeden abend du mir sagen wo ich morgen arbeite
evening | fr | dis-moi tous les soirs où je bosse le lendemain
evening | en | let me know every evening where i'm working the next day
evening | tr | her akşam bana yarın nerede çalışacağımı söyle
evening | pl | codziennie wieczorem mów mi gdzie jutro pracuję
evening | ro | spune-mi în fiecare seară unde lucrez a doua zi
none | de | ich bin nicht krank
none | de | brauche kein vorschuss mehr
none | de | nicht bestätigen die schicht bitte
none | de | ich komme heute nicht zu spät
none | de | marek ist krank
none | de | wann fängt ali morgen an
none | de | meine frau hat urlaub nächste woche
none | de | gestern ich war krank
none | de | letzte woche ich habe in fulda gearbeitet
none | de | wo kann ich schuhe kaufen
none | de | ich will meine auto verkaufen
none | de | kannst du mein schicht mit ben tauschen
none | fr | je suis pas malade
none | fr | j'ai plus besoin d'acompte
none | fr | ne confirme pas ma vacation
none | fr | je serai pas en retard
none | fr | marek est malade
none | fr | ali il commence à quelle heure demain
none | fr | mon frere cherche du travail
none | fr | hier j'étais malade
none | fr | la semaine dernière j'ai bossé à fulda
none | fr | où est-ce que je peux acheter des chaussures de sécurité
none | fr | annule mes congés
none | fr | la route est fermee jusqu'a quand
none | en | i'm not sick anymore
none | en | i don't need an advance
none | en | don't confirm that shift
none | en | i won't be late don't worry
none | en | i don't want any holiday this year
none | en | what time does ali start tomorrow
none | en | my wife's ill
none | en | i was off sick yesterday
none | en | is the boss sick
none | en | where can i buy work boots
none | en | how long is the road closed for
none | en | swap my shift with ben
none | tr | hasta değilim
none | tr | avans istemiyorum
none | tr | vardiyayı onaylama
none | tr | geç kalmayacağım
none | tr | marek hasta
none | tr | ali yarın kaçta başlıyor
none | tr | karim hastanede
none | tr | dün hastaydım
none | tr | geçen hafta fulda'da çalıştım
none | tr | iş ayakkabısı nereden alabilirim
none | tr | iznimi iptal et
none | tr | arabami satmak istiyorum
none | pl | nie jestem chory
none | pl | nie potrzebuję już zaliczki
none | pl | nie potwierdzaj tej zmiany
none | pl | nie spóźnię się
none | pl | nie chcę urlopu
none | pl | o której ali jutro zaczyna
none | pl | moja zona jest chora
none | pl | wczoraj byłem chory
none | pl | w zeszłym tygodniu robiłem w fuldzie
none | pl | gdzie kupie buty robocze
none | pl | czy szef jest chory
none | pl | zamień mi zmianę z benem
none | ro | nu sunt bolnav
none | ro | nu mai am nevoie de avans
none | ro | nu confirma tura
none | ro | nu întârzii ajung la timp
none | ro | marek e bolnav
none | ro | la ce oră începe ali mâine
none | ro | fratele meu lucreaza maine
none | ro | ieri am fost bolnav
none | ro | săptămâna trecută am lucrat la fulda
none | ro | de unde pot să-mi cumpăr bocanci
none | ro | anulează-mi concediul
none | ro | cat timp e inchis drumul
`.trim().split("\n").map((x) => x.split(" | "));
