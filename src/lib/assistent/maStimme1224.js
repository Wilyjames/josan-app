// ============================================================
//  WILY VERSTEHT DEN MITARBEITER IN SEINER SPRACHE (MA-1, 24.12.2026, ordre de COORD : les phrases les plus dites, dans les langues de l'app, avec les accents).
//  Une phrase dictée en français, anglais, turc, polonais, roumain, ou en allemand cassé (« wann ich morgen anfangen »), devient la phrase
//  allemande que Wily sait déjà lire. Une seule règle par demande ; l'ordre des mots ne compte pas. PUR, rien n'est écrit ici.
//
//  RIEN N'EST DEVINÉ : chaque mot doit être connu dans UNE langue (une idée ou un mot de remplissage). Un seul mot inconnu, un « ne … pas »,
//  le nom d'un collègue : null, et la phrase suit le chemin d'hier. Un ordre ouvre seulement sa carte, qui attend le « Ja ».
// ============================================================
import { euroGesagt } from "../format.js";
import { falten } from "./handelnSprachen.js"; import { MEHR } from "./maStimmeWorte1224.js"; import { TAG } from "./maStimmeTag1224.js"; import { verstehen, bestes, meinst, NICHTS } from "./maVerstehen1224.js";

/** Idée → mots, écrits pliés (sans accent). « * » : la suite du mot est libre. Les groupes de mots passent avant les mots seuls. */
const LEX = Object.freeze({
  de: {
    WER: "wer|wer ist|wen|wem", MITWEM: "mit wem|wer mit mir|wer arbeiten mit mir|wer arbeitet mit mir|mit mir", FMIT: "wer fahren mit mir|wer fahrt mit mir", WO: "wo|wohin|wo hin", WANN: "wann|wie viel uhr|um wie viel uhr|welche uhr|uhrzeit", BIS: "bis wann|wie lange|wie lang", VIEL: "wie viel*|wieviel*", WELCH: "welche*|was fur|was fur ein*", WAS: "was",
    ARBEIT: "arbeit*|arbeite*|schaffen|schaff", ANFANG: "anfang*|fange|fang|beginn*|start*", ENDE: "feierabend|schluss|aufhoren", SCHICHT: "schicht*|dienst", NAECHST: "nachste*", FREI: "frei", FAHREN: "fahren|fahre|fahr|fahrt", LOS: "abfahrt|losfahren|abfahren|fahren wir los|wegfahren", AUTO: "auto|wagen|fahrzeug|bus",
    TREFF: "treffpunkt|treffen|treff", ADRESSE: "adresse|anschrift", BAU: "baustelle*", TEAM: "team|kollege*|mannschaft", CHEF: "chef|boss|teamleiter|vorarbeiter|polier", RUF: "anrufen|anruf|nummer|telefon*", SCHLAF: "schlafen|schlafe|schlaf|wohnen|wohne|unterkunft|hotel", STD: "stunde*", UEBER: "uberstund*",
    URLAUB: "urlaub*", OK: "genehmigt|ok|okay|bewilligt|da", LOHN: "lohnabrechnung*|lohnzettel*|gehaltszettel|abrechnung", GELD: "geld|lohn|gehalt", VOR: "vorschuss*", TANKG: "tankgeld|spritgeld|geld tanken|geld fur tanken|geld fur diesel", TANK: "tanken|diesel|benzin|sprit", LN: "leistungsnachweis*|ln|lns",
    FEHLT: "fehlt|fehlen|schicken|abgeben", OFFEN: "offen|machen|zu tun|tun", FS: "fuhrerschein", AB: "ablaufen|lauft ab|ablauf|gultig", KURS: "schulung*|unterweisung*|kurs", PSA: "schutzkleidung|arbeitskleidung|schutzausrustung|psa|warnweste|sicherheitsschuhe|helm", KRIEG: "bekommen|gekriegt|kriegen|bekomme|nicht bekommen|nix bekommen", VERTRAG: "vertrag|arbeitsvertrag", MAT: "material*|werkzeug*", KRANK: "krank",
    KOMM: "ich komme|komme", JA: "bestatigen|bestatige|bestatig", SPAET: "spater|zu spat|verspatung|verspatet", WILL: "brauche*|brauch|mochte*|will|wollen|bitte|gerne", FRAG: "buro frag*|frag* buro|frag* das buro|das buro frag*|buro anfragen", ABEND: "jeden abend|jede abend|abends immer", SAG: "du sag*|sag*|schreib*|bescheid",
    fuell: "ich|i|mir|mich|wir|uns|du|der|die|das|den|dem|ein|eine|einen|mein*|von|zu|zur|zum|in|im|am|an|auf|ist|sind|bin|hab|habe|haben|hat|muss|mussen|soll|kann|noch|jetzt|mal|denn|fur|nach|wegen|bis|vom|es|gibt|kommen|komme|komm|kommt|hin|gehen|gehe|geh|losgehen|zuruck|und|du|oder",
    zeit: { heute: "heute|heut|heute nacht|heute abend", morgen: "morgen|morgn|morge", uebermorgen: "ubermorgen", woche: "diese woche", nwoche: "nachste woche|kommende woche", monat: "diesen monat|diese monat|dieser monat|den monat|monat", vmonat: "letzten monat|letzte monat", tage: ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"] },
  },
  fr: {
    WER: "qui|c'est qui|qui est", MITWEM: "avec qui|avec moi", WO: "ou|c'est ou", WANN: "quand|c'est quand|a quelle heure|quelle heure|quel jour", BIS: "jusqu'a quelle heure|jusqu'a quand|combien de temps", VIEL: "combien|combien de|combien d'", WELCH: "quel|quelle|quels|quelles", WAS: "qu'est-ce que|quoi|que",
    ARBEIT: "fais|travaill*|bosse*|bosser|travail|boulot|taf", ANFANG: "commence*|debute*", ENDE: "finis|fini|finir|finit|termine*", SCHICHT: "service|poste|shift|equipe de demain", NAECHST: "prochain|prochaine", FREI: "libre|conge demain|repos|en conge|j'ai conge", FAHREN: "roule|rouler|voyage|vais|monte", LOS: "part|pars|partons|partir|depart|on y va", AUTO: "voiture|vehicule|camion|camionnette|fourgon|bagnole",
    TREFF: "point de rendez-vous|rendez-vous|rendez vous|point de rencontre|se retrouve|on se retrouve", ADRESSE: "adresse", BAU: "chantier*", TEAM: "equipe|collegues|collegue", CHEF: "chef|patron|responsable|chef d'equipe", RUF: "appeler|appelle|numero|telephone|telephoner", SCHLAF: "dors|dormir|dort|loge|hotel|logement", STD: "heures", UEBER: "heures supplementaires|heures supp|heures sup",
    URLAUB: "conge|conges|vacances", OK: "accepte|acceptee|acceptes|valide|validee|valides|approuve|approuvee|approuves|ok", REST: "reste", LOHN: "fiche de paie|bulletin de paie|bulletin de salaire|fiche de salaire", GELD: "paye|paie|salaire|argent|payer|payee", VOR: "acompte|avance|avance sur salaire", TANKG: "argent pour l'essence|argent pour le carburant|argent de l'essence|argent pour le gasoil|argent essence", TANK: "le plein|essence|carburant|gasoil|diesel", LN: "ln|rapport de travail|attestation de travail|feuille de travail",
    FEHLT: "manque|envoyer|rendre", OFFEN: "faire|encore faire|a faire", FS: "permis|permis de conduire", AB: "expire|valable|fin", KURS: "formation*", PSA: "vetements de protection|vetements de securite|vetements de travail|equipement de protection|chaussures de securite|casque|gilet", KRIEG: "recu|recus", VERTRAG: "contrat|contrat de travail", MAT: "materiel|outils", KRANK: "malade",
    KOMM: "je viens|j'arrive|je serai la|je suis la", JA: "confirme*", SPAET: "en retard|retard|plus tard", WILL: "besoin d'|besoin de|besoin|voudrais|veux|il me faut|aimerais|demande", FRAG: "demande au bureau|demander au bureau|demande le bureau|au bureau|le bureau", ABEND: "chaque soir|tous les soirs", SAG: "dis-moi|dis moi|dites-moi|ecris-moi|previens-moi",
    fuell: "est-ce que|est-ce qu'|qu'|je|j'|j'ai|ai|moi|me|m'|on|nous|il|le|la|les|l'|l|d'|d|de|du|des|un|une|mon|ma|mes|a|au|aux|en|dans|pour|sur|suis|est|sont|serai|arrive|vais|dois|peux|peut|encore|s'il te plait|s'il vous plait|et|jours|jour|ce|c'est|y|etre|avoir|que|qu'est-ce que|pris|mois-la",
    zeit: { heute: "aujourd'hui|ce soir|cette nuit", morgen: "demain", uebermorgen: "apres-demain|apres demain", woche: "cette semaine", nwoche: "la semaine prochaine|semaine prochaine", monat: "ce mois-ci|ce mois|ce mois ci", vmonat: "le mois dernier|mois dernier", tage: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] },
  },
  en: {
    WER: "who|who is|who's", MITWEM: "with who|with whom|who with|with me|who do i work with|who am i working with", FMIT: "who do i drive with|who am i riding with|who am i driving with|who do i ride with|who drives with me|who is driving with me|who do i go with", WO: "where", WANN: "when|what time|at what time", BIS: "how long|until when|till when|until what time", VIEL: "how many|how much", WELCH: "which|what kind of", WAS: "what",
    ARBEIT: "work|working|job", ANFANG: "start|begin|starting", ENDE: "finish|end|done", SCHICHT: "shift|shifts", NAECHST: "next", FREI: "off|day off|free|days off", FAHREN: "drive|driving|ride|riding|go", LOS: "leave|leaving|depart|departure|set off", AUTO: "car|vehicle|van|truck|bus",
    TREFF: "meeting point|meet|meeting place", ADRESSE: "address", BAU: "site|construction site|job site", TEAM: "team|crew|colleagues", CHEF: "boss|team leader|foreman|supervisor|manager", RUF: "call|phone|number", SCHLAF: "sleep|sleeping|stay|staying|hotel|accommodation", STD: "hours", UEBER: "overtime hours|overtime",
    URLAUB: "vacation|vacation days|holiday|holidays|holiday days|leave days|annual leave", OK: "approved|accepted|ok|okay|confirmed yet", REST: "left|remaining", LOHN: "payslip|pay slip|payslips|payroll slip|wage slip", GELD: "paid|payday|salary|wages|my money|pay", VOR: "advance|advance payment|salary advance", TANKG: "fuel money|gas money|petrol money|money for fuel|money for gas", TANK: "refuel|fuel|petrol|diesel|fill up", LN: "ln|work record|work records|service record|proof of work",
    FEHLT: "missing|send|submit|hand in", OFFEN: "open|to do|have to do|left to do", FS: "driving licence|driving license|driver's license|drivers license|license|licence", AB: "expire|expires|valid|expiry", KURS: "training|course|safety training|briefing", PSA: "safety clothes|safety clothing|protective clothing|protective clothes|work clothes|safety gear|safety shoes|safety vest|helmet", KRIEG: "receive|received", VERTRAG: "contract|work contract", MAT: "equipment|material|materials|tools", KRANK: "sick|ill",
    KOMM: "i am coming|i'm coming|i come|i will come|i'll come|i will be there|i'll be there|coming", JA: "confirm", SPAET: "late|running late|later", WILL: "need|want|would like|i'd like|please", FRAG: "ask the office|ask office", ABEND: "every evening|every night|each evening", SAG: "tell me|let me know|remind me|text me",
    fuell: "i|get|i'm|i am|i'll|im|me|my|we|is|are|am|do|does|did|be|will|have|has|had|a|an|the|to|for|on|at|in|of|still|there|yet|can|could|must|should|and|about|days|day|please|from|it|get|going|gonna|today's",
    zeit: { heute: "today|tonight", morgen: "tomorrow", uebermorgen: "day after tomorrow|the day after tomorrow", woche: "this week", nwoche: "next week", monat: "this month", vmonat: "last month", tage: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] },
  },
  tr: {
    WER: "kim|kimdir|kimi", MITWEM: "kiminle|kimle|kimlerle|benimle", WO: "nerede|nerde|nereye|nerdeyim|neredeyim|neresi", WANN: "ne zaman|kacta|saat kacta|saat kac", BIS: "kaca kadar|saat kaca kadar|ne kadar sure", VIEL: "kac|ne kadar", WELCH: "hangi", WAS: "ne|neler",
    ARBEIT: "calis*|is var|isim|isim var|mesaideyim|ise", ANFANG: "basl*", ENDE: "bitiyor|bitirece*|bitirir*|paydos|bitiririm", SCHICHT: "vardiya*", NAECHST: "bir sonraki|sonraki|gelecek", FREI: "bosum|izinliyim|bos gunum|tatilim", FAHREN: "gidiyor*|gidece*", LOS: "yola cik*|cikiyoruz|cikacagiz|hareket", AUTO: "araba*|arac*|minibus",
    TREFF: "bulusma nokta*|bulusma yer*|bulusuyoruz|bulusacagiz|bulusma", ADRESSE: "adres*", BAU: "santiye*", TEAM: "ekip*|ekipte|takim*", CHEF: "sefim|sef|patron*|ustabasi*|amirim", RUF: "arayabilir*|arayayim|aramali*|ariyorum|numara*|telefon*", SCHLAF: "kaliyorum|kalacagim|yatiyorum|uyuyorum|uyuyacagim|otel*|konaklama*", STD: "saat|saatim|saatlerim", UEBER: "fazla mesai*",
    URLAUB: "iznim|izin|izin gunum|tatil", OK: "onaylandi|onaylandi mi|onayli|kabul edildi|kabul edildi mi|tamam", REST: "kaldi", LOHN: "bordro*|maas bordro*", GELD: "maasim|maas|param|parami|ucretim|yatiyor|yatacak|geliyor", VOR: "avans*", TANKG: "benzin para*|yakit para*|mazot para*", TANK: "yakit|benzin|mazot|depo*", LN: "ln|hizmet belge*|is belge*|calisma belge*",
    FEHLT: "eksik|eksik mi|gonder*", OFFEN: "yapmam|yapmam gereken|yapacak*|yapmaliyim", FS: "ehliyet*", AB: "doluyor|bitiyor|gecerli|suresi", KURS: "egitim*|kurs*", PSA: "is kiyafet*|koruyucu kiyafet*|is elbise*|koruyucu ekipman*|baret*|yelek*|is ayakkabi*", KRIEG: "geldi|geldi mi|aldim|aldim mi", VERTRAG: "sozlesme*|is sozlesme*", MAT: "malzeme*|ekipman*|alet*", KRANK: "hastayim|hasta",
    KOMM: "geliyorum|gelecegim|gelirim|oradayim", JA: "onayla|onayliyorum|onaylarim", SPAET: "gec kalacagim|gec kaliyorum|gec gelecegim|gecikecegim", WILL: "istiyorum|ihtiyacim|lazim|gerek|gerekiyor|lutfen|almam|rica ediyorum", FRAG: "ofise sor*|buroya sor*|ofise * sor*|buroya * sor*", ABEND: "her aksam", SAG: "soyle|haber ver|yaz|bildir",
    fuell: "ben|benim|bana|bende|biz|bizim|bir|bu|mi|mu|muyum|miyim|var|varmi|yok mu|icin|ve|ile|arasi|kadar|e|a|den|dan|gun|gunum|da|de|gereken|ay|olan",
    zeit: { heute: "bugun|bu gece|bu aksam", morgen: "yarin", uebermorgen: "obur gun|yarindan sonra", woche: "bu hafta", nwoche: "gelecek hafta|haftaya|onumuzdeki hafta", monat: "bu ay", vmonat: "gecen ay", tage: ["pazartesi*", "sali*", "carsamba*", "persembe*", "cuma|cumaya|cuma gunu", "cumartesi*", "pazar|pazara|pazar gunu"] },
  },
  pl: {
    WER: "kto|kto jest|kim jest", MITWEM: "z kim|ze mna", WO: "gdzie|dokad", WANN: "kiedy|o ktorej|o ktorej godzinie|na ktora", BIS: "do ktorej|do kiedy|jak dlugo", VIEL: "ile", WELCH: "jaki|jakie|jaka|ktore|ktory|ktora", WAS: "co",
    ARBEIT: "pracuj*|praca|prace|w pracy|robie|robota", ANFANG: "zaczyna*", ENDE: "koncze|konczymy|koniec", SCHICHT: "zmiana|zmiane|zmiany|dyzur", NAECHST: "nastepna|nastepna|nastepne|nastepny|kolejna|nastepnа|najblizsza|najblizsze", FREI: "wolne|dzien wolny|dni wolne|wolny", FAHREN: "jade|jedzie|jedziemy", LOS: "wyjezdzamy|wyjazd|ruszamy|wyruszamy", AUTO: "samochod|auto|busa|bus|pojazd",
    TREFF: "miejsce spotkania|spotykamy|spotkanie|zbiorka", ADRESSE: "adres", BAU: "budowy|budowa|budowie", TEAM: "zespole|zespol|ekipa|ekipie", CHEF: "szef|szefem|kierownikiem|kierownik|brygadzista|brygadzista|majster", RUF: "zadzwonic|dzwonic|dzwonie|numer|telefon", SCHLAF: "spie|spac|nocuje|mieszkam|hotel|nocleg", STD: "godzin|godziny", UEBER: "nadgodzin|nadgodziny",
    URLAUB: "urlop|urlopu|dni urlopu", OK: "zatwierdzony|zatwierdzona|zatwierdzone|zatwierdzili|przyznany|przyznana|ok", REST: "zostalo|jeszcze zostalo", LOHN: "pasek wyplaty|lista plac|liste plac|pasek|odcinek wyplaty", GELD: "wyplata|wyplate|pensja|pensje|moje pieniadze|pieniadze", VOR: "zaliczka|zaliczke|zaliczki", TANKG: "pieniadze na paliwo|pieniedzy na paliwo|na paliwo|kasa na paliwo", TANK: "zatankowac|tankowac|paliwo|paliwa", LN: "ln|karta pracy|karty pracy|karte pracy|potwierdzenie pracy",
    FEHLT: "brakuje|brak|wyslac|oddac", OFFEN: "zrobic|do zrobienia|zrobienia", FS: "prawo jazdy", AB: "konczy|wygasa|wazne|traci waznosc", KURS: "szkolenie|szkolenia|kurs", PSA: "odziez ochronna|odziez robocza|ubranie robocze|kask|kamizelka|buty robocze", KRIEG: "dostalem|dostalam|otrzymalem|otrzymalam", VERTRAG: "umowa|umowe|umowy|umowa o prace", MAT: "sprzet|material|materialy|narzedzia", KRANK: "chory|chora",
    KOMM: "przyjde|przychodze|bede", JA: "potwierdz|potwierdzam|potwierdzic", SPAET: "spoznie|pozniej|spozniony|spoznie sie", WILL: "chce|prosze|potrzebuje|chcialbym|chcialabym|poprosze", FRAG: "zapytaj biuro|zapytaj w biurze|spytaj biuro|zapytac biuro", ABEND: "co wieczor|kazdego wieczoru|kazdy wieczor", SAG: "mow mi|powiedz mi|napisz mi|przypomnij mi",
    fuell: "czy|ja|mi|mnie|moj|moja|moje|moja|moim|mojа|my|mam|ma|jest|sa|sie|w|we|na|o|od|do|z|za|i|bede|musze|moge|mogl|jeszcze|dni|dzien|dostane|kogo|to|prosze|w tym|ten|swoj|swoja|pojade|dostac",
    zeit: { heute: "dzis|dzisiaj|dzis w nocy|dzis wieczorem", morgen: "jutro", uebermorgen: "pojutrze", woche: "w tym tygodniu", nwoche: "w przyszlym tygodniu|w nastepnym tygodniu|przyszly tydzien", monat: "w tym miesiacu|ten miesiac", vmonat: "w zeszlym miesiacu|w poprzednim miesiacu", tage: ["poniedzialek", "wtorek", "srode|sroda", "czwartek", "piatek", "sobote|sobota", "niedziele|niedziela"] },
  },
  ro: {
    WER: "cine|cine este|cine e", MITWEM: "cu cine|cu mine", WO: "unde", WANN: "cand|la ce ora|ce ora", BIS: "pana la ce ora|pana cand|cat timp", VIEL: "cate|cat|cati|cata", WELCH: "care|ce fel de", WAS: "ce",
    ARBEIT: "lucrez|lucra|lucru|muncesc|munca|munci|lucram", ANFANG: "incep|incepe|incepem", ENDE: "termin|terminam|terminat", SCHICHT: "tura|ture|schimb|schimbul|tura mea", NAECHST: "urmatoarea|urmatorul|viitoare", FREI: "liber|libera|zi libera|zile libere", FAHREN: "merg|mergem|calatoresc|circul|plec", LOS: "plecam|plecare|plecarea|pornim", AUTO: "masina|vehicul|duba|autoutilitara",
    TREFF: "punctul de intalnire|intalnim|loc de intalnire|locul de intalnire|intalnire", ADRESSE: "adresa", BAU: "santierului|santier|santierul", TEAM: "echipa|echipa mea|colegii|colegi", CHEF: "seful|sef|sefu|responsabilul|patronul", RUF: "sun|suna|numar|numarul|telefon", SCHLAF: "dorm|dormi|stau|cazat|cazare|hotel", STD: "ore|orele", UEBER: "ore suplimentare|ore extra",
    URLAUB: "concediu|concediul|zile de concediu", OK: "aprobat|aprobata|aprobati|aprobate|acceptat|ok", REST: "ramas", LOHN: "fluturasul|fluturas|fluturasul meu de salariu|fluturasul de salariu|fluturas de salariu", GELD: "salariul|salariu|banii|bani|plata|platit", VOR: "avans|avansul|un avans", TANKG: "banii de benzina|bani de benzina|banii de motorina|bani de motorina|bani de combustibil|banii de combustibil", TANK: "alimentez|alimenta|motorina|benzina|combustibil", LN: "ln|raport de lucru|raportul de lucru|fisa de lucru|dovada de lucru",
    FEHLT: "lipseste|lipsesc|trimit|predau", OFFEN: "fac|facut|de facut|sa fac", FS: "permisul|permis|permisul de conducere|carnetul", AB: "expira|valabil", KURS: "curs|cursul|instruirea|instruire|instructaj|instructajul", PSA: "echipamentul de protectie|echipament de protectie|echipamentul meu de protectie|haine de protectie|haine de lucru|casca|vesta|bocanci", KRIEG: "primit", VERTRAG: "contractul|contract|contractul de munca", MAT: "materiale|material|echipament|scule|unelte", KRANK: "bolnav|bolnava",
    KOMM: "voi veni|eu vin|vin la lucru|o sa vin|vin sigur", JA: "confirm|confirma", SPAET: "intarzii|intarziat|mai tarziu|intarziere", WILL: "vreau|as vrea|am nevoie|nevoie|as dori|te rog|va rog", FRAG: "intreaba biroul|intreaba la birou|intreaba birou", ABEND: "in fiecare seara|fiecare seara|seara de seara", SAG: "spune-mi|spune mi|zi-mi|anunta-ma|scrie-mi",
    fuell: "eu|mie|mi|imi|ma|mi-a|mi-au|mi-am|s-a|s-au|ne|noi|am|a|ai|au|este|e|sunt|voi|o|sa|pot|trebuie|la|de|din|pe|in|un|una|meu|mea|mei|mele|mai|inca|zile|zi|despre|si|cu|pentru|primesc|vin|vine|se|pana|cel|al|fi",
    zeit: { heute: "azi|astazi|in seara asta|diseara|la noapte", morgen: "maine", uebermorgen: "poimaine", woche: "saptamana asta|saptamana aceasta", nwoche: "saptamana viitoare", monat: "luna asta|luna aceasta", vmonat: "luna trecuta", tage: ["luni", "marti", "miercuri", "joi", "vineri", "sambata", "duminica"] },
  },
});
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"], ZEITWORT = { gestern: "gestern", heute: "heute", morgen: "morgen", uebermorgen: "übermorgen", woche: "diese Woche", nwoche: "nächste Woche", monat: "diesen Monat", vmonat: "letzten Monat" };

const flach = (s) => falten(String(s == null ? "" : s)).replace(/[’`´]/g, "'").replace(/€/g, " euro ").replace(/(\d{1,2})\s?h\s?(\d{2})\b/g, "$1:$2").replace(/(\d{1,2})\s?h\b/g, "$1").replace(/(\d)'\p{L}+/gu, "$1").replace(/:(?!\d\d)/g, " ").replace(/[?!…„“”";()]/g, " ").replace(/,/g, " ").replace(/(\D)\.(?=\s|$)/g, "$1 ").replace(/\s+/g, " ").trim();
/** Par langue : tous les groupes de mots, les plus longs d'abord ; chaque entrée porte son idée ("" : remplissage) ou son temps. */
const TAFEL = {};
function tafel(l) {
  if (TAFEL[l]) return TAFEL[l]; const L = LEX[l], aus = [], dazu = (woerter, was) => { for (const w of woerter.split("|")) { const f = flach(w.replace(/\*/g, "§")).replace(/§/g, "*"); if (f) aus.push({ t: f.split(" "), was, stern: f.includes("*") }); } };
  for (const [k, w] of Object.entries(L)) { if (k === "fuell") dazu(w, ""); else if (k === "zeit") { for (const [z, x] of Object.entries(w)) { if (z === "tage") x.forEach((y, i) => dazu(y, `@${TAGE[i]}`)); else dazu(x, `@${ZEITWORT[z]}`); } } else dazu(w, k); }
  for (const Q of [MEHR, TAG]) for (const [k, w] of Object.entries(Q[l] || {})) if (w) dazu(w, k === "fuell" ? "" : k.startsWith("zeit_") ? `@${ZEITWORT[k.slice(5)]}` : k);
  aus.sort((a, b) => b.t.length - a.t.length || (a.was ? 0 : 1) - (b.was ? 0 : 1) || (a.stern ? 1 : 0) - (b.stern ? 1 : 0)); TAFEL[l] = aus; return aus;
}
const DATUM = /^\d{1,2}\.\d{1,2}(?:\.(?:\d{2,4})?)?$/u;
/** « 7 », « 15:30 », « 15.30 » (kein Datum : keinen Monat 30) : eine Zahl, die nur die Regeln lesen, die eine erwarten. */
const UHR = /^\d{1,3}(?:[:.]\d{2})?$/u, istDatum = (w) => { const m = DATUM.exec(w) && /^(\d+)\.(\d+)/u.exec(w); return !!m && Number(m[2]) >= 1 && Number(m[2]) <= 12 && Number(m[1]) >= 1 && Number(m[1]) <= 31; };
const passt = (muster, wort) => { if (muster === "*") return true; if (!muster.endsWith("*")) return muster === wort; const m = muster.slice(0, -1); return wort.startsWith(m); };
/** L'élision et le trait d'union : « j'ai », « l'adresse », « spune-mi » se lisent entiers d'abord, puis coupés. */
const teile = (s) => s.split(" ").flatMap((w) => (/^(?:l|d|j|m|qu|s|n|t)'(?=.)/.test(w) && !/^(?:d'ici)$/.test(w) ? [w.slice(0, w.indexOf("'") + 1), w.slice(w.indexOf("'") + 1)] : [w])).filter(Boolean);

/** Les idées d'une phrase dans une langue, ou null dès qu'un mot n'est pas connu. `zeitZuerst` : le jour est sorti d'abord (« kto mnie DZISIAJ zabiera »). */
export function ideen(roh, l, zeitZuerst = false) {
  let w = teile(flach(roh)); const T = tafel(l), da = new Set(), zeit = [], daten = [], zahlen = []; if (!w.length || w.length > 22) return null;
  if (zeitZuerst) { const Z = T.filter((e) => e.was.startsWith("@")), rest = []; for (let i = 0; i < w.length;) { const z = Z.find((e) => e.t.length <= w.length - i && e.t.every((m, j) => passt(m, w[i + j]))); if (z) { if (!zeit.includes(z.was.slice(1))) zeit.push(z.was.slice(1)); i += z.t.length; } else { rest.push(w[i]); i += 1; } } if (!zeit.length || !rest.length) return null; w = rest; }
  for (let i = 0; i < w.length;) {
    if (istDatum(w[i])) { daten.push(w[i]); i += 1; continue; } if (UHR.test(w[i])) { zahlen.push(w[i].replace(".", ":")); i += 1; continue; }
    const x = T.find((e) => { const t = e.gross || (e.gross = teile(e.t.join(" "))); return i + t.length <= w.length && t.every((m, j) => passt(m, w[i + j])); }); if (!x) return null;
    if (x.was.startsWith("@")) { if (!zeit.includes(x.was.slice(1))) zeit.push(x.was.slice(1)); } else if (x.was) { da.add(x.was); if (x.gross.includes("*")) { const mitte = w.slice(i, i + x.gross.length)[x.gross.indexOf("*")]; const y = T.find((e) => e.t.length === 1 && passt(e.t[0], mitte)); if (!y) return null; if (y.was.startsWith("@")) { if (!zeit.includes(y.was.slice(1))) zeit.push(y.was.slice(1)); } else if (y.was) da.add(y.was); } }
    i += x.gross.length;
  }
  return { da, zeit, daten, zahlen };
}

const am = (z) => (TAGE.includes(z) ? `am ${z}` : z), mitZ = (z) => (z ? ` ${am(z)}` : "");
const THEMA = { VERTRAG: "meinem Vertrag", LOHN: "meiner Lohnabrechnung", URLAUB: "meinem Urlaub", STD: "meinen Stunden", UEBER: "meinen Überstunden", GELD: "meinem Lohn", VOR: "meinem Vorschuss", PSA: "meiner Schutzkleidung", KURS: "meiner nächsten Schulung", SCHICHT: "meiner Schicht", SCHLAF: "meiner Unterkunft", AUTO: "meinem Auto", FS: "meinem Führerschein" };
/** [idées nécessaires (« A/B » : l'une d'elles), idées permises en plus, la phrase allemande]. Une idée en trop : la règle ne vaut pas. L'ordre compte. */
const HEUTE = (z) => !z || z === "heute", TAGNAH = (z) => HEUTE(z) || z === "morgen";
const REGELN = [
  ["DANKE", "OK", (z) => (TAGNAH(z) ? "Danke" : null)],
  ["GEARB/ARBEIT", "BIS ARBEIT", (z, d, da, n) => ((HEUTE(z) || z === "gestern") && n.length === 2 && (da.has("GEARB") || z === "heute") ? `Ich habe ${z || "heute"} von ${n[0]} bis ${n[1]} gearbeitet` : null), 2],
  ["VOR", "WILL KRIEG", (z, d, da, n) => (!z && n.length === 1 && da.has("WILL") ? `Ich brauche einen Vorschuss von ${euroGesagt(n[0])}` : null), 1],
  ["ORT", "BAU KOMM OK", (z) => (HEUTE(z) ? "Ich bin vor Ort" : null)], ["UNTERWEGS", "KOMM BAU ARBEIT FAHREN JA OK", (z) => (HEUTE(z) ? "Ich bin unterwegs" : null)],
  ["FERTIG", "ENDE ARBEIT SCHICHT BAU FAHREN", (z) => (HEUTE(z) ? "Ich mache Feierabend" : null)],
  ["PAUSE", "WANN BIS VIEL OFFEN", (z, d, da) => (TAGNAH(z) && da.size > 1 ? "Wann habe ich Pause?" : null)], ["WC", "WO BAU ZEIG FEHLT", (z) => (HEUTE(z) ? "Wo ist die Toilette?" : null)],
  ["KAPUTT AUTO", "FAHREN", (z) => (HEUTE(z) ? "Das Auto ist kaputt" : null)], ["MAT FEHLT", "BAU WILL", (z) => (HEUTE(z) ? "Hier fehlt Material" : null)],
  ["BELEG", "KRIEG OK FEHLT ORT TANK DA", (z) => (z ? null : "Ist mein Tankbeleg angekommen?")],
  ["NIMM", "WAS WELCH WILL PSA MAT ARBEIT SCHICHT BAU", (z, d, da) => (/Woche|Monat/.test(z) || !(da.has("WAS") || da.has("WELCH") || da.has("NIMM")) ? null : `Welche PSA brauche ich${mitZ(z)}?`)],
  ["ABEND ARBEIT/WO/SCHICHT/BAU", "SAG ZEIG WO WANN ARBEIT SCHICHT BAU FOLGE WELCH FAHREN", (z) => (!z || z === "morgen" ? "Sag mir jeden Abend, wo ich morgen arbeite" : null)],
  ["FRAG", `WILL WAS OK ${Object.keys(THEMA).join(" ")}`, (z, d, da) => { const t = Object.keys(THEMA).filter((k) => da.has(k)); return !z && t.length === 1 ? `Frag das Büro nach ${THEMA[t[0]]}` : null; }],
  ["KRANK", "NKOMM", (z) => (HEUTE(z) ? "Ich bin krank" : z === "morgen" ? "Ich bin morgen krank" : null)],
  ["NKOMM", "", (z) => (!z ? "Ich komme nicht" : ["heute", "morgen"].includes(z) ? `Ich komme ${z} nicht` : null)],   // die Antwort fragt nach krank und nennt die Einsatzleitung ; nichts wird gesendet
  ["SPAET", "STAU KOMM FAHREN", (z) => (!z || z === "heute" ? "Ich komme später" : null)],
  ["ZUSAGE SCHICHT", "JA OK KOMM", (z) => `Bestätige meine Schicht${mitZ(z)}`],
  ["JA SCHICHT", "WILL OK KOMM", (z) => `Bestätige meine Schicht${mitZ(z)}`], ["SCHICHT KOMM", "OK JA WILL", (z) => `Bestätige meine Schicht${mitZ(z)}`], ["KOMM JA", "OK", (z) => `Bestätige meine Schicht${mitZ(z)}`],
  ["URLAUB OK", "KRIEG CHEF", (z) => (z ? null : "Ist mein Urlaub genehmigt?")],
  ["URLAUB VIEL/REST", "VIEL REST WAS", (z) => (z ? null : "Wie viel Urlaub habe ich noch?")],
  ["FREI WILL", "", (z, d) => (!z && d.length === 2 ? `Ich möchte Urlaub vom ${d[0]} bis ${d[1]}` : null)],
  ["URLAUB", "WILL ZEIG", (z, d, da) => (z ? null : d.length === 2 ? `Ich möchte Urlaub vom ${d[0]} bis ${d[1]}` : !d.length && da.has("WILL") ? "Ich möchte Urlaub beantragen" : null)],
  ["VOR OK", "CHEF", (z) => (z ? null : "Ist mein Vorschuss genehmigt?")],
  ["VOR", "WILL KRIEG", (z, d, da) => (z || !da.has("WILL") ? null : "Ich brauche einen Vorschuss")],
  ["TANKG OK", "GELD WILL CHEF", (z) => (z ? null : "Ist mein Tankgeld genehmigt?")], ["TANK OK", "GELD WILL CHEF", (z) => (z ? null : "Ist mein Tankgeld genehmigt?")],
  ["TANKG/TANK", "WILL GELD OFFEN TANK AUTO", (z, d, da) => ((z && z !== "heute") || (!da.has("WILL") && !da.has("TANK")) ? null : "Ich muss tanken")],
  ["VERTRAG", "WO ZEIG WILL", (z) => (z ? null : "Wo ist mein Vertrag?")],
  ["PSA WELCH/WAS", "WILL SCHICHT ARBEIT KURS WELCH WAS", (z) => (/Woche|Monat/.test(z) ? null : `Welche PSA brauche ich${mitZ(z)}?`)],
  ["PSA", "KRIEG WO OK", (z) => (z ? null : "Habe ich meine Schutzkleidung bekommen?")],
  ["KURS", "WANN NAECHST WELCH FAHREN", (z) => (z ? null : "Wann ist meine nächste Schulung?")],
  ["FS", "WANN AB BIS ENDE VIEL", (z) => (z ? null : "Wann läuft mein Führerschein ab?")],
  ["LN", "FEHLT OFFEN WO", (z) => (z ? null : "Fehlt noch ein Leistungsnachweis von mir?")],
  ["LOHN", "WO GELD ZEIG", (z) => (z ? null : "Wo ist meine Lohnabrechnung?")],
  ["GELD WANN", "KRIEG WILL", (z) => (z ? null : "Wann kriege ich mein Geld?")],
  ["UEBER", "VIEL STD WAS", (z) => (z ? null : "Wie viele Überstunden habe ich?")],
  ["STD", "VIEL ARBEIT", (z) => (!z || /Woche|Monat/.test(z) ? `Wie viele Stunden habe ich${z ? ` ${z}` : " diesen Monat"}?` : null)],
  ["SCHLAF", "WO WELCH", (z) => `Wo schlafe ich${mitZ(z || "heute")}?`],
  ["RUF", "WER WELCH WO WILL PROBLEM CHEF ZEIG BAU OK", (z) => (z ? null : "Wen kann ich anrufen?")],
  ["CHEF WER", "BAU", (z) => (!z ? "Wer ist mein Teamleiter?" : TAGNAH(z) ? `Wer ist ${z} mein Teamleiter?` : null)], ["CHEF", "WER", (z, d, da) => (z || !da.has("WER") ? null : "Wer ist mein Teamleiter?")],
  ["ADRESSE", "BAU WELCH WAS WO ZEIG SAG WILL", (z) => `Wie ist${mitZ(z)} die Adresse der Baustelle?`],
  ["TREFF", "WO WELCH WAS", (z) => `Wo ist${mitZ(z)} der Treffpunkt?`],
  ["FMIT", "AUTO", (z) => `Mit wem fahre ich${mitZ(z || "morgen")}?`], ["HOLT", "AUTO", (z) => `Mit wem fahre ich${mitZ(z || "morgen")}?`],
  ["MITWEM FAHREN/LOS", "WER AUTO", (z) => `Mit wem fahre ich${mitZ(z || "morgen")}?`],
  ["MITWEM", "TEAM ARBEIT WER BAU", (z) => `Wer ist${mitZ(z || "heute")} mit mir im Team?`], ["WER/WELCH TEAM", "ARBEIT", (z) => `Wer ist${mitZ(z || "heute")} mit mir im Team?`],
  ["LOS", "WANN FAHREN", (z) => `Wann fahren wir${mitZ(z || "morgen")} los?`], ["WANN FAHREN", "", (z) => `Wann fahren wir${mitZ(z || "morgen")} los?`],
  ["WAUTO", "AUTO WILL FAHREN KRIEG", (z) => `Welches Auto habe ich${mitZ(z)}?`],
  ["AUTO", "WELCH WAS KRIEG WILL FAHREN", (z, d, da) => (da.has("WELCH") || da.has("WAS") ? `Welches Auto habe ich${mitZ(z)}?` : null)],
  ["MAT", "WELCH WAS VIEL KRIEG", (z) => (z ? null : "Welches Material habe ich?")],
  ["FREI VIEL REST", "", (z) => (z ? null : "Wie viel Urlaub habe ich noch?")],
  ["FREIWANN", "NAECHST FREI", (z) => (z ? null : "Wann habe ich wieder frei?")], ["ISWIE", "", (z) => (/Woche/.test(z) ? `Was arbeite ich ${z}?` : null)],
  ["FREI", "WANN NAECHST WELCH", (z, d, da) => (z ? `Habe ich${mitZ(z)} frei?` : da.has("WANN") || da.has("NAECHST") || da.has("WELCH") ? "Wann habe ich wieder frei?" : null)],
  ["PLAN", "WAS WELCH ZEIG SAG ARBEIT WIE", (z) => (/Monat/.test(z) ? null : /Woche/.test(z) ? `Was arbeite ich ${z}?` : z ? `Wo arbeite ich${mitZ(z)}?` : null)],
  ["SCHICHT NAECHST", "WANN WO", (z) => (z ? null : "Wann ist meine nächste Schicht?")], ["ARBEIT NAECHST WANN", "", (z) => (z ? null : "Wann ist meine nächste Schicht?")],
  ["BIS ARBEIT", "ENDE", (z) => `Wie lange muss ich${mitZ(z || "heute")} arbeiten?`], ["ENDE WANN/BIS", "ARBEIT", (z) => `Wie lange muss ich${mitZ(z || "heute")} arbeiten?`],
  ["ANFANG", "WANN ARBEIT", (z) => (/Woche|Monat/.test(z) ? null : `Wann fange ich${mitZ(z || "morgen")} an?`)], ["WANN ARBEIT", "", (z) => (/Woche|Monat/.test(z) ? null : `Wann fange ich${mitZ(z || "morgen")} an?`)],
  ["WO ARBEIT/FAHREN", "WAS ARBEIT BAU", (z) => (/Woche/.test(z) ? `Was arbeite ich ${z}?` : `Wo arbeite ich${mitZ(z || "heute")}?`)], ["WO", "BAU", (z) => (z && !/Monat/.test(z) ? `Wo arbeite ich${mitZ(z)}?` : null)],
  ["BAU WELCH", "ARBEIT", (z) => (z && !/Monat|Woche/.test(z) ? `Wo arbeite ich${mitZ(z)}?` : null)],
  ["WANN", "", (z) => (z && !/Woche|Monat/.test(z) ? `Wann fange ich${mitZ(z)} an?` : null)],
  ["OFFEN", "WAS WILL REST", (z) => (!z || z === "heute" ? "Was ist für mich offen?" : `Was arbeite ich${mitZ(z)}?`)],
  ["ARBEIT", "WAS WELCH SCHICHT", (z) => (!z || /Monat/.test(z) ? null : /Woche/.test(z) ? `Was arbeite ich ${z}?` : `Muss ich${mitZ(z)} arbeiten?`)],
].map(([noetig, dazu, satz, zahl = 0]) => ({ zahl, noetig: noetig.split(" ").map((x) => x.split("/")), darf: new Set([...noetig.split(/[ /]/), ...dazu.split(" ")]), satz }));

/** La phrase allemande de ces idées, ou null. */
function satzAus({ da: alle, zeit, daten, zahlen = [] }) {
  if (zeit.length > 1) return null; const z = zeit[0] || "", da = alle.has("DANKE") && alle.size > 1 && ![...alle].every((x) => x === "DANKE" || x === "OK") ? new Set([...alle].filter((x) => x !== "DANKE")) : alle; if (z === "gestern" && !da.has("GEARB")) return null;
  for (const r of REGELN) if (r.zahl === zahlen.length && r.noetig.every((g) => g.some((x) => da.has(x))) && [...da].every((x) => r.darf.has(x)) && (!daten.length || ((da.has("URLAUB") || da.has("FREI")) && daten.length === 2))) return r.satz(z, daten, da, zahlen);
  return null;
}
/** Zweiter Versuch : der Tag steht mitten in einer festen Wendung. */
const spaet = (roh, l) => { const x = ideen(roh, l, true); return x && satzAus(x); };
/** « evet », « tak », « oui », « no » : seulement comme réponse entière, quand Wily vient de demander ; la phrase allemande ou null. */
const JN = { Ja: "oui|ouais|d'accord|oui merci|oui s'il te plait|yes|yeah|yep|yes please|sure|evet|olur|tamam|evet lutfen|tak|dobrze|tak prosze|da|da te rog|bine|sigur", Nein: "non|non merci|no|nope|no thanks|hayir|yok|hayir tesekkurler|nie|nie dziekuje|nu|nu multumesc" };
export function jaNein(roh) { const t = flach(roh); return Object.keys(JN).find((k) => JN[k].split("|").includes(t)) || null; }
/** Allemand cassé : le mot de question suivi du sujet, « ich » suivi d'un infinitif sans verbe devant, ou une phrase sans verbe. L'allemand correct n'est pas touché. */
const MODAL = /\b(?:muss|mussen|soll|kann|darf|mochte|will|werde|wurde|hab|habe|bin|ist|sind|hat|wird)\b/u;
export function brichtDeutsch(roh) {
  const t = flach(roh); return /^(?:wann|wo|wen|mit wem|bis wann|wie lange|was|was fur \S+|welche\S* \S+|wie viele?\S*(?: \S+)?|wieviel\S*(?: \S+)?) (?:ich|wir|mein\S*)\b/u.test(t) || /\bwer (?:arbeiten|fahren)\b|\bdu \S+en\b|\bvon baustelle\b|\bzu mein\b|^buro frag/u.test(t) || / und was noch$/u.test(t) || /\b(?:arbeiten|mitnehmen|anziehen|kommen|fahren|schlafen|machen|anfangen) (?:heute|morgen)$|\bholt mich ab (?:heute|morgen)$|^(?:ich|wir) (?:jetzt )?fertig\b|^mein \S+ (?:\S+ )?(?:noch )?fehlen$/u.test(t) || (/ bitte$/u.test(t) && !MODAL.test(t) && !/^(?:sag|frag|meld|bestatig|zeig|schick|gib)/u.test(t)) || (/\b(?:ich|wir|i) (?:\S+ ){0,3}?(?:arbeiten|arbeit|kommen|fahren|schlafen|bestatigen|brauchen|wollen|haben|anrufen|machen|anfangen|gehen|schicken)\b/u.test(t) && !MODAL.test(t.split(/\b(?:ich|wir|i)\b/u)[0]) && !/\b(?:ich|wir) (?:muss|mussen|soll|kann|darf|mochte|will|werde|hab|habe|bin|sind)\b/u.test(t) && !/^wir\b/u.test(t));
}
/** Ein Satz, den die App schon versteht, bleibt ihr Satz, wenn er Deutsch ist. */
const ideenVielDeutsch = (roh) => { const b = bestes(roh); return !b || b.l === "de"; };
const FREMD = ["fr", "en", "tr", "pl", "ro"];
/** MA-3 (24.12) : les annonces de la journée, la phrase ENTIÈRE seulement (un mot de plus : l'autre chemin). La carte et son « Ja » suivent. */
const GANZ = new Map(Object.entries({
  "Ich bin vor Ort": "je suis sur place|je suis arrive|je suis arrivee|je suis sur le chantier|je suis au chantier|i am on site|i'm on site|i have arrived|i've arrived|i arrived|i am here|i'm here|geldim|buradayim|santiyedeyim|is yerindeyim|jestem na miejscu|jestem na budowie|dojechalem|dojechalam|przyjechalem|am ajuns|sunt la santier|sunt pe santier|sunt aici|ich da|bin da",
  "Ich mache Feierabend": "j'ai fini|j'ai termine|j'ai fini ma journee|j'ai fini le travail|fin de journee|i'm done|i am done|i finished|i have finished|i'm finished|finished for today|done for today|isim bitti|paydos|mesaim bitti|skonczylem|skonczylam|koniec pracy|fajrant|am terminat|am terminat lucrul|am terminat munca|gata pe azi|ich schluss|ich fertig fur heute",
  "Das Auto ist kaputt": "ich habe einen schaden am auto|ich habe einen schaden am bus|schaden am auto|das auto hat einen schaden|der bus hat einen schaden|der wagen hat einen schaden|ich will einen schaden am auto melden|ich mochte einen schaden am auto melden",
  "Mein Team ist da": "mon equipe est la|l'equipe est la|tout le monde est la|my team is here|the team is here|everyone is here|everybody is here|ekibim burada|ekip burada|herkes burada|moj zespol jest|zespol jest na miejscu|wszyscy sa|wszyscy sa na miejscu|echipa mea este aici|echipa este aici|toti sunt aici|team da|alle da",
}).flatMap(([satz, l]) => l.split("|").map((x) => [x, satz])));
const JETZT = /(?:^(?:ok|okay|bonjour|hello|hi|merhaba|czesc|salut|buna)\s+)|(?:\s+(?:maintenant|now|simdi|teraz|juz|acum|deja|already|jetzt))$/gu;
/** Une phrase du Mitarbeiter → la phrase allemande que Wily connaît, ou null. `kennt` : l'app comprend déjà la phrase telle quelle (l'allemand seulement). */
/** Was jemand MELDET, geht vor der Frage, die dieselben Worte trägt : « heute Bauch schlecht, bleibe im Bett » fragt nicht nach dem Hotel. */
const MELDUNG = /^(?:Ich bin krank|Es gab einen Unfall|Es ist nichts|Das (?:Gerät|Auto) ist|Ich komme .*später|Ich habe .*gearbeitet|Trag |Ich brauche einen Vorschuss von|Uns fehlt|Arbeiten wir bei Regen|Wie viel Nachtzuschlag)/u;
export { meinst };
const BIS_WANN = /\b(?:bis|till?|until|do|pana|jusqu\S*|kadar)\b/iu;
/** Z0 24.12 (Prüfung, Durchgang 2) : « bin noch krank bis 30.12. » wurde « Ich bin krank », also nur heute. Ein gesagtes Ende geht immer mit. */
//  26.12. (FONCTIONS-2) : « Das Wetter ist heute richtig schlecht » wurde eine Krankmeldung ; « schlecht » ist hier nicht die Person.
const NICHT_ICH = /^(?!.*\b(?:krank|fieber|kotz\w*|mir|ich|bauch|magen)\b).*\b(?:wetter|empfang|internet|netz|verbindung|essen|strasse|laune|kaffee)\b.*\bschlecht/u;
export function maStimme(roh, wie = {}) { let s = eineStimme(roh, wie); if (/^Ich bin (?:morgen )?krank$/u.test(s || "") && NICHT_ICH.test(flach(roh))) s = null; if (!/^Ich bin (?:morgen )?krank$/u.test(s || "") || !BIS_WANN.test(flach(roh))) return s; const v = verstehen(roh); return /^Ich bin krank (?:bis|von)\b/u.test(v || "") ? v : s; }
/** L'app dit « je connais », mais la phrase est cassée ou parle de deux choses (arbeiten oder frei, plus stunden) : ma lecture passe, sinon rien ne change. */
function trotzdem(roh) {
  const n = flach(roh); if (/^was muss ich (?:heute |jetzt )?noch (?:machen|tun|erledigen)\b/u.test(n)) return "Was ist für mich offen?"; const s0 = verstehen(roh); if (/Krankenschein\b/u.test(s0 || "") && s0 !== roh) return s0;
  const b = bestes(roh); if (!b || b.l !== "de") return null; const zwei = b.da.has("FREI") && b.da.has("ARBEIT"), ueber = b.da.has("UEBER") && (!/uberstunde/u.test(n) || /konto/u.test(n));
  const team = b.da.has("MITWEM") && /\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/u.test(n), tage = /\b(?:heute und morgen|morgen und ubermorgen)\b/u.test(flach(roh)) && (b.da.has("FREI") || b.da.has("ARBEIT")), v = verstehen(roh), urlaub = /^Ich möchte Urlaub vom /u.test(v || "") && !/\bvom\b/u.test(flach(roh)); if (!brichtDeutsch(roh) && !zwei && !ueber && !team && !tage && !urlaub) return null; return v && v !== NICHTS && (urlaub || !MELDUNG.test(v)) && flach(v) !== flach(roh) ? v : null;
}
function eineStimme(roh, { kennt = () => false, befehl = kennt } = {}) {
  const ganz = GANZ.get(flach(roh).replace(JETZT, "").trim()); if (ganz && !/\?\s*$/u.test(String(roh))) return ganz;
  const de = ideen(roh, "de"); if (de) { const s = brichtDeutsch(roh) || de.da.has("ABEND") || de.da.has("ZUSAGE") || (de.da.has("ENDE") && de.da.has("WANN") && !/^wann (?:hab|habe|mach|mache) ich\b/u.test(flach(roh))) || ["NIMM", "ADRESSE", "ORT", "UNTERWEGS"].some((k) => de.da.has(k)) || (de.da.has("KRANK") && de.da.has("NKOMM")) || (de.da.has("SCHICHT") && de.da.has("KOMM") && de.da.has("OK")) || (de.da.has("JA") && /^(?:ich|mach)\b/u.test(flach(roh))) || !kennt(roh) ? satzAus(de) || spaet(roh, "de") : null; if (!s && kennt(roh)) return befehl(roh) ? null : trotzdem(roh); if (s) return flach(s) !== flach(roh) ? s : null; }
  for (const l of FREMD) { const x = ideen(roh, l), s = (x && satzAus(x)) || spaet(roh, l); if (s) return s; } const v = verstehen(roh); return !(kennt(roh) && ideenVielDeutsch(roh)) || brichtDeutsch(roh) || (v && !befehl(roh) && MELDUNG.test(v)) || (v === NICHTS && ["UNFALL", "SPAET"].some((k) => bestes(roh).da.has(k))) ? v : befehl(roh) ? null : trotzdem(roh);
}
