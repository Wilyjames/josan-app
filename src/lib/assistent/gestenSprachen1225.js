// ============================================================
//  DIE GESTEN DES TAGES IN FÜNF SPRACHEN (MA-3, 25.12.2026, Ordre von COORD). PUR : fr, en, tr, pl, ro → der deutsche Satz, den Wily schon als Karte kennt.
//  Gemessen mit 110 Sätzen (22 Gesten) : rund 45 falsch gelesen. « jutro nie mogę pracować » → « Gut. Dann melde ich nichts », « j'ai oublié mes heures » → das Stundenkonto,
//  « i need tomorrow off » → der Plan von morgen, « je veux échanger mon service » → die Schicht von heute.
//  Jede Geste ist EIN MUSTER je Sprache ; was der Satz sonst nennt (Tag, Zahl, Name, Text), geht mit in die Karte. Ist es eine Frage oder steht ein unbekannter Rest da, bleibt der Weg von gestern.
//  Nichts wird hier geschrieben : die Karte wartet auf das « Ja ».
// ============================================================
import { falten } from "./handelnSprachen.js";
const WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const TAGE = {
  fr: { gestern: "hier", uebermorgen: "apres[- ]demain", morgen: "demain", heute: "aujourd hui|ce matin|ce soir|cette nuit", t: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] },
  en: { gestern: "yesterday", uebermorgen: "(?:the )?day after tomorrow", morgen: "tomorrow", heute: "today|tonight|this morning", t: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] },
  tr: { gestern: "dun", uebermorgen: "obur gun|yarindan sonra", morgen: "yarin", heute: "bugun|bu sabah|bu aksam|bu gece", t: ["pazartesi", "sali", "carsamba", "persembe", "cuma", "cumartesi", "pazar"] },
  pl: { gestern: "wczoraj", uebermorgen: "pojutrze", morgen: "jutro", heute: "dzis|dzisiaj|dzis rano", t: ["poniedzial\\w*", "wtor\\w*", "srod\\w*", "czwart\\w*", "piat\\w*", "sobot\\w*", "niedziel\\w*"] },
  ro: { gestern: "ieri", uebermorgen: "poimaine", morgen: "maine", heute: "azi|astazi|diseara|in seara asta", t: ["luni", "marti", "miercuri", "joi", "vineri", "sambata", "duminica"] },
};
const G = (t) => new RegExp(`(?:^|[^a-z0-9])(?:${t})(?![a-z0-9])`, "u");
const LT = Object.fromEntries(Object.entries(TAGE).map(([k, x]) => [k, [...["uebermorgen", "gestern", "morgen", "heute"].map((n) => [G(x[n]), n === "uebermorgen" ? "übermorgen" : n]), ...x.t.map((t, i) => [G(t), `am ${WT[i]}`])]]));
const tagVon = (f, l) => { const x = LT[l].find(([re]) => re.test(f)); return x ? x[1] : ""; };

/** Eine neue Frage in einer der fünf Sprachen (« qui est libre demain »), keine Antwort auf die offene Frage. */
export const fremdeFrage = (roh) => { const f = flach(String(roh || "")); return f.split(" ").length > 2 && SPR.some((l) => FR[l].test(f)); };
/** Woran die Sprache zu sehen ist, wenn ein Muster in zweien passt : die Reihenfolge der Sprachen genügt hier, die Muster sind eigen. */
const SPR = ["fr", "en", "tr", "pl", "ro"];
const FRAGE = {
  fr: "^(?:est ce|qui|quand|combien|comment|pourquoi|quel\\w*|ou (?:est|sont|dois|je)|c est quand|a quelle)", en: "^(?:who|when|how|where|what|why|which|is|are|do|does|did|can i see|has|have)", tr: "(?:^| )(?:kim|ne|ne zaman|kacta|kac|nasil|nerede|neden|hangi|m[iu]|m[iu]y[iu]m)(?: |$)", pl: "^(?:kto|kiedy|jak|gdzie|ile|dlaczego|jaki\\w*|czy|o ktorej)", ro: "^(?:cine|cand|cum|unde|cat\\w*|de ce|care|la ce ora)",
};
const FR = Object.fromEntries(Object.entries(FRAGE).map(([k, t]) => [k, new RegExp(t, "u")]));
const KRANKW = /(?:^|\s)(?:malade|fievre|grippe|sick|ill|fever|flu|hasta\w*|ates\w*|grip|chor[ya]|rozchorowal\w*|goraczk\w*|gryp\w*|bolnav\w*|imbolnavit\w*|febra|raceal\w*|racit\w*)(?=\s|$)/u;
/** Es geht um einen anderen : « mon collègue est en retard » ist nicht « ich komme später ». */
const ANDERER = /(?:^|\s)(?:collegue\w*|colleague\w*|arkadas\w*|koleg\w*|coleg\w*|chef|boss|sefim|szef\w*|seful\w*|he|she|they|il|elle|ils|el|ea|on|ona|train|tren\w*|pociag\w*|bus|autobus\w*|autobuz\w*|otobus\w*)(?=\s|$)/u;
const anderer = (f, l) => ANDERER.test(l === "pl" ? f : f.replace(/\bona?\b/gu, " "));   // « on » : er (pl), « am » (en), « wir » (fr)
const M = (o) => Object.fromEntries(Object.entries(o).map(([k, t]) => [k, G(t)]));

const STD = M({
  fr: "oubli\\w* (?:\\w+ ){0,4}heures|heures (?:\\w+ ){0,3}(?:oubli\\w*|pas (?:mises?|notees?|rentrees?|entrees?|saisies?))|pas (?:encore )?(?:mis|note|rempli|rentre|entre|saisi) (?:\\w+ ){0,2}heures", en: "for(?:got|gotten|get) (?:\\w+ ){0,4}(?:hours|time ?sheet)|(?:hours|time ?sheet) (?:\\w+ ){0,3}forgot\\w*|(?:didn t|did not|haven t|have not) (?:enter\\w*|put|log\\w*|writ\\w*|fill\\w*|add\\w*) (?:\\w+ ){0,3}(?:hours|time ?sheet)",
  tr: "saat\\w* (?:\\w+ ){0,2}(?:unut\\w*|girmed\\w*|yazmad\\w*)", pl: "zapomni\\w* (?:\\w+ ){0,4}godzin\\w*|godzin\\w* (?:\\w+ ){0,2}zapomni\\w*|nie (?:wpisa\\w*|zapisa\\w*|podal\\w*) (?:\\w+ ){0,2}godzin\\w*", ro: "uitat (?:\\w+ ){0,5}ore(?:le)?|nu (?:mi )?am (?:trecut|scris|pus|notat) (?:\\w+ ){0,2}ore(?:le)?",
});
const STDN = M({
  fr: "(?:mets?|mettez|note\\w*|inscris|ajoute\\w*|marque\\w*|enregistre\\w*|travaille|bosse|fait) (?:\\w+ ){0,2}(\\d{1,2}(?:[.,]5)?) ?h(?:eures?)?", en: "(?:put|enter|log|write|add|book|worked|did) (?:\\w+ ){0,2}(\\d{1,2}(?:[.,]5)?) ?h(?:ours?|rs?)?", tr: "(\\d{1,2}(?:[.,]5)?) saat (?:yaz|gir|ekle|kaydet|calistim)", pl: "(?:wpisz|zapisz|dodaj|pracowal[ea]m|przepracowal[ea]m) (?:\\w+ ){0,2}(\\d{1,2}(?:[.,]5)?) godzin\\w*", ro: "(?:trece|pune|scrie|noteaza|adauga|lucrat|muncit) (?:\\w+ ){0,2}(\\d{1,2}(?:[.,]5)?) (?:de )?ore",
});
const FREI = M({
  fr: "(?:besoin|veux|voudrais|faut|aimerais|demande) (?:\\w+ ){0,5}(?:jour (?:libre|de conge|de repos|off)|conges?|repos|libre)", en: "(?:need|want|would like|d like|take|have) (?:\\w+ ){0,3}(?:off|free|day off|vacation|leave|holiday)", tr: "izin\\w* (?:\\w+ ){0,1}(?:istiyorum|lazim|gerek\\w*|almak\\w*)|izne (?:cikmak|ihtiyac)\\w*|izine ihtiyac\\w*", pl: "(?:potrzebuje|chce|chcial\\w*bym|prosze) (?:\\w+ ){0,3}(?:wolne\\w*|wolny|urlop\\w*)", ro: "(?:nevoie|vreau|as vrea|trebuie|doresc) (?:\\w+ ){0,4}(?:liber\\w*|concediu)",
});
const BELEG = M({
  fr: "(?:tickets?|recus?|factures?|justificatifs?) (?:de |du |d |pour |de l )?(?:l )?(?:essence|carburant|gasoil|diesel|plein|station)", en: "(?:fuel|petrol|gas|diesel) receipts?|receipts? (?:for|from) (?:the )?(?:fuel|petrol|gas|diesel|gas station)", tr: "(?:benzin|yakit|mazot|akaryakit) (?:fis|makbuz|fatura)\\w*", pl: "(?:paragon\\w*|rachun\\w*|faktur\\w*) (?:za |z |ze )?(?:paliw\\w*|tankowani\\w*|benzyn\\w*|stacji)", ro: "(?:bon\\w*|chitant\\w*|factur\\w*) (?:de |pentru |de la )?(?:benzin\\w*|motorin\\w*|combustibil\\w*|carburant\\w*)",
});
const BELEG_NEIN = /\b(?:bien recu\w*|recu mon|doszed\w*|doszla|dotarl\w*|ajuns|primit|received|get my|got my|ulas\w*|geldi|perdu\w*|accepte\w*|arrive\w*|valide\w*|lost|approved|arrived|where|kayb\w*|onay\w*|zgubi\w*|zatwierdz\w*|nie mam|pierdut\w*|aprobat\w*|pas de|no receipt|yok|nu am|sans|without|bez|fara)\b/u;
const MONAT = ["janvier|january|ocak\\w*|styczni\\w*|ianuarie", "fevrier|february|subat\\w*|lut\\w+|februarie", "mars|march|mart\\w*|marc\\w+|martie", "avril|april|nisan\\w*|kwietni\\w*|aprilie", "mai|may|mayis\\w*|maj\\w*", "juin|june|haziran\\w*|czerwc\\w*|iunie", "juillet|july|temmuz\\w*|lipc\\w*|iulie", "aout|august\\w*|agustos\\w*|sierpni\\w*", "septembre|september|eylul\\w*|wrzesni\\w*|septembrie", "octobre|october|ekim\\w*|pazdziernik\\w*|octombrie", "novembre|november|kasim\\w*|listopad\\w*|noiembrie", "decembre|december|aralik\\w*|grudni\\w*|decembrie"].map(G);
const TAUSCH = M({
  fr: "(?:echange\\w*|changer?|permuter?|troquer?) (?:\\w+ ){0,3}(?:service|poste|shift|equipe|tour|horaire)", en: "(?:swap|switch|trade|exchange|change) (?:\\w+ ){0,3}shifts?", tr: "vardiya\\w* (?:\\w+ ){0,3}(?:degis\\w*|takas\\w*)", pl: "(?:zamieni\\w*|wymieni\\w*|zamian\\w*) (?:\\w+ ){0,3}(?:zmian\\w*|dyzur\\w*)", ro: "schimb\\w* (?:\\w+ ){0,3}(?:tur[ae]\\w*|schimbul)",
});
const NICHT_DA = M({
  fr: "(?:peux|pourrai|pourrais) (?:pas|plus) (?:\\w+ ){0,2}(?:travailler|venir|bosser|etre la)|je (?:ne )?(?:viens|viendrai|travaille|bosse) pas|pas (?:possible )?(?:de )?venir (?:travailler|demain|aujourd hui)", en: "(?:can ?t|cannot|can not|won ?t|will not|not able to|unable to) (?:be able to )?(?:come|work|make it|be there)|i(?: am| m) not (?:coming|working)", tr: "(?:calisam|gelem|gelmi|calismi|gelmey|calismay)\\w*(?:m|yiz|miz)", pl: "nie (?:moge|dam rady|bede mogl\\w*) (?:\\w+ ){0,2}(?:pracowac|przyjsc|przyjechac|byc)|nie (?:przyjde|przyjade|bede)", ro: "nu (?:mai )?(?:pot|voi|o sa pot|reusesc) (?:\\w+ )?(?:veni|lucra|lucrez|munci|vin|ajunge)|nu (?:vin|lucrez)",
});
const SPAET = M({
  fr: "en retard|(?:arrive\\w*|viens|serai|suis) (?:\\w+ ){0,4}(?:plus tard|retard)|j aurai (?:\\w+ ){0,3}retard", en: "(?:late|later|delayed)", tr: "gec (?:kal|gel)(?!m[ae]|m[iu]y)\\w*|gecik(?!m[ae]|m[iu]y)\\w*", pl: "spozni\\w*|(?:bede|przyjde) pozniej", ro: "intarzi\\w*|(?:vin|ajung|voi ajunge) (?:\\w+ ){0,4}(?:mai )?tarziu",
});
const DAUER = M({ fr: "(\\d{1,3}) ?(min\\w*|h|heures?)", en: "(\\d{1,3}) ?(min\\w*|h|hours?)", tr: "(\\d{1,3}) ?(dakika|dk|saat)", pl: "(\\d{1,3}) ?(min\\w*|godzin\\w*|h)", ro: "(\\d{1,3}) ?(?:de )?(min\\w*|ore|ora|h)" });
const KRANK = M({ fr: "je (?:suis|serai|me sens) (?:\\w+ ){0,2}malade", en: "i(?: am| m| feel| will be) (?:\\w+ ){0,2}(?:sick|ill)", tr: "hastayim|hastalandim|hasta oldum", pl: "(?:jestem|bede) (?:\\w+ ){0,2}chor[ya]|rozchorowal[ea]m", ro: "(?:sunt|voi fi) (?:\\w+ ){0,2}bolnav\\w?|m am imbolnavit" });
const PANNE = M({
  fr: "(?:voiture|camion|camionnette|bus|fourgon|vehicule|bagnole) (?:\\w+ ){0,3}(?:panne|cassee?|demarre (?:pas|plus)|marche (?:pas|plus)|roule plus)", en: "(?:car|van|truck|bus|vehicle) (?:\\w+ ){0,2}(?:broke(?:n)?(?: down)?|won ?t start|(?:doesn ?t|does not|not) (?:start\\w*|work\\w*|run\\w*)|dead)", tr: "(?:araba|arac|minibus|otobus|kamyon)\\w* (?:\\w+ ){0,1}(?:boz\\w*|calismiyo\\w*|arizal\\w*|yolda kaldi)", pl: "(?:samochod|auto|bus|busik|pojazd) (?:\\w+ ){0,1}(?:zepsu\\w*|popsu\\w*|nie (?:odpala|zapala|rusza|jedzie|dziala))", ro: "(?:masina|duba|autobuzul|camionul) (?:\\w+ ){0,2}(?:stricat\\w*|defect\\w*|nu (?:porneste|merge))",
});
const PSA_WORT = [["gants?|gloves?|eldiven\\w*|rekawic\\w*|manusi\\w*", "Handschuhe"], ["chaussures|safety shoes|work shoes|boots|is ayakkabi\\w*|ayakkabi\\w*|buty|butow|bocanci\\w*|pantofi\\w*", "Sicherheitsschuhe"], ["gilet|safety vest|vest|yelek\\w*|kamizelk\\w*|vesta", "Warnweste", 1], ["casque|helmet|baret\\w*|kask\\w*|casca", "Helm", 2], ["veste|jacket|mont\\w*|kurtk\\w*|geaca|jacheta", "Jacke", 1], ["pantalons?|trousers|pants|pantolon\\w*|spodni\\w*|pantaloni\\w*", "Hose", 1]].map(([t, w, g]) => [G(t), g === 1 ? `neue ${w}` : g === 2 ? `neuen ${w}` : `neue ${w}`]);
const BRAUCHT = M({ fr: "besoin|faut|voudrais|veux|manque\\w*", en: "need\\w*|want|would like|missing", tr: "lazim|ihtiyac\\w*|istiyor\\w*|gerek\\w*|eksik", pl: "potrzeb\\w*|chce|brakuje|prosze", ro: "nevoie|vreau|trebuie|lipses\\w*|imi trebuie" });
const VERLOREN = M({ fr: "perdu\\w*", en: "lost", tr: "kaybet\\w*|kaybold\\w*", pl: "zgubi\\w*|przepadl\\w*", ro: "pierdut\\w*" });
const DINGE = [["cartes? (?:de )?(?:carburant|essence|gasoil|station)|(?:fuel|petrol|gas) cards?|(?:yakit|benzin) kart\\w*|kart\\w* paliwow\\w*|card\\w* de (?:combustibil|benzina|motorina)", "meine Tankkarte"], ["cles? de (?:la )?(?:voiture|camion)|car keys?|araba anahtar\\w*|klucz\\w* (?:do |od )(?:auta|samochodu|busa)|cheile de la masina", "den Autoschlüssel"], ["cles?|keys?|anahtar\\w*|klucz\\w*|chei\\w*", "meine Schlüssel"], ["telephone|portable|phone|telefon\\w*|komork\\w*", "mein Handy"], ["casque|helmet|baret\\w*|kask\\w*|casca", "meinen Helm"], ["badge|ausweis|id card|kimlik\\w*|kart\\w*|identyfikator\\w*|legitimati\\w*|ecuson\\w*", "meinen Ausweis"]].map(([t, w]) => [G(t), w]);
const FERTIG = M({ fr: "(?:j ai|on a) (?:fini|termine) (?:pour )?(?:aujourd hui|la journee|le travail)?|fin de journee", en: "(?:i am|i m|we are) (?:done|finished)(?: for today)?|finished work", tr: "bugun(?:luk)? (?:bitti\\w*|bu kadar)|isim bitti|paydos", pl: "skonczyl[ea]m(?: prace)?(?: na dzis\\w*)?|koniec na dzis\\w*", ro: "am terminat(?: (?:pe|pentru) (?:azi|astazi))?|gata pe azi" });
const RAUM = M({ fr: "chambre|hotel|logement|appartement|dortoir|pension", en: "room|hotel|flat|apartment|accommodation|hostel", tr: "oda\\w*|otel\\w*|ev\\w*|pansiyon\\w*|konaklama\\w*", pl: "pokoj\\w*|hotel\\w*|mieszkani\\w*|kwater\\w*|pensjonat\\w*", ro: "camer\\w*|hotel\\w*|apartament\\w*|cazare\\w*|pensiun\\w*" });
const RAUM_DING = [["chauffage|heating|heater|radiator|kalorifer\\w*|isitma\\w*|soba|ogrzewani\\w*|kaloryfer\\w*|grzejnik\\w*|caldur\\w*|incalzire\\w*", "Heizung"], ["eau chaude|hot water|warm water|sicak su|ciepl\\w* wod\\w*|apa calda", "warmes Wasser"], ["douche|shower|dus|prysznic\\w*", "Dusche"], ["toilettes?|wc|toilet|tuvalet\\w*|toalet\\w*", "Toilette"], ["lumiere|light|isik\\w*|lamba\\w*|swiatl\\w*|lumin\\w*", "Licht"], ["porte|door|kapi\\w*|drzwi|usa", "Tür"], ["fenetre|window|pencere\\w*|okno|fereastra", "Fenster"], ["wifi|wi fi|internet\\w*", "Internet"], ["lit|bed|yatak\\w*|lozk\\w*|patul", "Bett"], ["eau|water|su|wod[ay]|apa", "Wasser"], ["courant|electricite|power|electricity|elektrik\\w*|prad\\w*|curent\\w*", "Strom"]].map(([t, w]) => [G(t), w]);
const HIN = M({ fr: "panne|cassee?s?|marche pas|fonctionne pas|pas de?|plus de?|coupee?|bouchee?s?|ferme pas|fuit", en: "broken|not work\\w*|doesn ?t (?:work|close|open)|does not work|no|out of order|blocked|leak\\w*", tr: "boz\\w*|calismiyo\\w*|yok|kir\\w*|kesik|kesildi|tikal\\w*|akiyo\\w*|kapanmiyo\\w*", pl: "nie (?:dziala|ma|zamyka)\\w*|zepsut\\w*|zepsul\\w*|popsut\\w*|zatkan\\w*|brak\\w*|cieknie", ro: "nu (?:merge|functioneaza|e|este|avem|se inchide)|stricat\\w*|defect\\w*|infundat\\w*|curge|fara" });

const TEXTE = [[M({ fr: "bouchons?|embouteillages?|trafic", en: "traffic(?: jam)?", tr: "trafik\\w*", pl: "korku|korkach|korek", ro: "trafic\\w*|ambuteiaj\\w*|blocati? in trafic" }), "Ich bin im Stau"], [KRANK, "krank"], [SPAET, "spaet"], [PANNE, "Das Auto ist kaputt"], [NICHT_DA, "nicht"], [M({ fr: "(?:suis|sommes) arrives?|sur place", en: "arrived|on site|(?:i am|i m) here", tr: "geldim|geldik|vardim", pl: "jestem na (?:miejscu|budowie)|dojechal\\w*", ro: "am ajuns" }), "Ich bin angekommen"]];
const WEM = { fr: ["(?:mon |notre |le |au )?(?:chef d equipe|chef|responsable|patron)", "(?:la |le |au )?(?:dispo\\w*|bureau|planning)", "(?:mon equipe|l equipe|(?:mes |aux )?collegues)"], en: ["(?:my |the |our )?(?:team ?leader|foreman|boss|supervisor|chief)", "(?:the )?(?:dispatch\\w*|dispo\\w*|office|planning)", "(?:my |the )?(?:team|crew|colleagues)"], pl: ["(?:mojego |mojemu |moj\\w* )?(?:brygadzist\\w*|szef\\w*|kierownik\\w*|majst\\w*)", "(?:dyspozyt\\w*|biur\\w*|planist\\w*)", "(?:moje\\w* )?(?:ekip\\w*|zespo\\w*|koleg\\w*)"], ro: ["(?:sefului de echipa|sefului|maistrului|sefului meu)", "(?:dispecer\\w*|dispozi\\w*|birou\\w*)", "(?:echipei(?: mele)?|colegilor(?: mei)?)"], tr: ["(?:ekip sefime|sefime|ustabasina|ustama|patrona)", "(?:disposition\\w*|ofise|buroya|planlamaya)", "(?:ekibime|ekibe|arkadaslara|takima)"] };
const VERB = { fr: "(?:ecris|ecrivez|dis|dites|envoie|envoyez|previens|informe|signale)(?: un message)?(?: a)?", en: "(?:tell|write|text|message|inform|let|send)(?: a message)?(?: to)?", pl: "(?:napisz|powiedz|przekaz|wyslij|poinformuj)(?: wiadomosc)?(?: do)?", ro: "(?:scrie|spune|trimite|anunta|zi)(?: i| un mesaj)?(?: lui| la)?" };
const DASS = "(?: know)?(?: que| qu| that| ze| zeby| ca| sa| de)?";
const BRIEF = [...["fr", "en", "pl", "ro"].flatMap((l) => WEM[l].map((w, i) => [l, i, new RegExp(`^${VERB[l]} ${w}${DASS} (.{4,})$`, "u")])), ...WEM.tr.map((w, i) => ["tr", i, new RegExp(`^${w} (.{4,}) (?:yaz|soyle|bildir|haber ver)\\w*$`, "u")])];
const AN_WEN = ["meinem Teamleiter", "der Disposition", "meinem Team"];

/** Der Teamleiter über seine Leute : wer fehlt, wer krank ist, wem er schreibt. */
const FEHLT = M({ fr: "(?:manque|manquent) (?:\\w+ ){0,2}?(un|une|deux|trois|\\d{1,2}) (?:hommes?|personnes?|ouvriers?|gars|collegues?)", en: "(one|two|three|a|\\d{1,2}) (?:man|men|people|person|workers?|guys?) (?:short|missing|down|too few)", tr: "(bir|iki|uc|\\d{1,2}) (?:adam\\w*|kisi\\w*|isci\\w*) eksik", pl: "brak\\w* (?:mi |nam )?(?:\\w+ )?(jednego|jednej|dwoch|trzech|\\d{1,2}) (?:czlowieka|ludzi|pracownik\\w*|osob\\w*)", ro: "lipses\\w* (?:\\w+ )?(un|o|doi|doua|trei|\\d{1,2}) (?:om|oameni|muncitori?|persoan\\w*|colegi?)" });
const ZAHL = { deux: 2, two: 2, iki: 2, dwoch: 2, doi: 2, doua: 2, trois: 3, three: 3, uc: 3, trzech: 3, trei: 3 };
const NAME_KRANK = M({ fr: "malade", en: "sick|ill", tr: "hasta\\w*", pl: "chor[ya]|rozchorowal\\w*", ro: "bolnav\\w*" }), NAME_WEG = M({ fr: "pas (?:venu|la|arrive|present)|absente?", en: "(?:did not|didn t|not) (?:come|came|here|there|show\\w*|arrive\\w*)|missing|absent", tr: "gelmedi\\w*|yok", pl: "nie (?:przyszedl|przyszla|przyjechal\\w*|ma|ma go)|nieobecn\\w*", ro: "nu (?:a venit|e aici|este aici|a ajuns)|absent\\w*" });
const SCHREIB = { fr: `${VERB.fr} (?=NAME)`, en: `${VERB.en} (?=NAME)`, pl: `${VERB.pl} (?=NAME)`, ro: `${VERB.ro} (?=NAME)` };
const nameIn = (f, namen) => { for (const n of namen) { const k = flach(n); if (k.length > 3 && f.includes(k)) return [n, k]; } for (const n of namen) for (const w of String(n).split(/\s+/)) { const k = flach(w); if (k.length > 2 && ` ${f} `.includes(` ${k} `) && namen.filter((x) => ` ${flach(x)} `.includes(` ${k} `)).length === 1) return [n, k]; } return null; };
/** « sei morgen um 6 da » : die häufigste Nachricht, ganz verstanden ; steht mehr im Satz, geht der Text, wie er gesagt wurde. */
const SEI_DA = { fr: "il|elle|doit|dois|etre|soit|vienne|venir|la|present\\w*|sur place|heures?|h", en: "to|be|come|there|here|should|has|must|he|she|o clock|am", tr: "orada|burada|olsun|gelsin|olacak|saat|da|de|ta|te", pl: "zeby|byl[a]?|przysz\\w+|bedzie|ma|byc|przyjsc|tam|na miejscu|godzin\\w*", ro: "sa|fie|vina|acolo|aici|trebuie|ora|prezent\\w*" }, UM = { fr: "a (\\d{1,2})(?: ?h(?:eures?)?)?(?:[: ]([0-5]\\d))?", en: "at (\\d{1,2})(?::([0-5]\\d))?", tr: "(?:saat )?(\\d{1,2})(?::([0-5]\\d))? ?(?:de|da|te|ta)", pl: "o (\\d{1,2})(?::([0-5]\\d))?", ro: "la (?:ora )?(\\d{1,2})(?::([0-5]\\d))?" };
function seiDa(t, l) { const u = G(UM[l]).exec(t), tag = tagVon(t, l); if (!u || Number(u[1]) > 23) return null; const T0 = TAGE[l], rest = [T0.uebermorgen, T0.gestern, T0.morgen, T0.heute, ...T0.t, SEI_DA[l]].reduce((x, r) => x.replace(new RegExp(`(^| )(?:${r})(?= |$)`, "gu"), " "), ` ${t.replace(u[0].trim(), " ")} `.replace(/ /gu, "  ")); return rest.trim() ? null : `Sei ${tag ? `${tag} ` : ""}um ${u[1]}${u[2] ? `:${u[2]}` : ""} Uhr da`; }
function vomTeam(s, f, l, tag, namen) {
  const m = FEHLT[l].exec(f); if (m) { const n = ZAHL[m[1]] || Number(m[1]) || 1; return n > 1 ? `Mir fehlen ${tag || "heute"} ${n} Leute` : `Mir fehlt ${tag || "heute"} ein Mann`; }
  const N = nameIn(f, namen); if (!N) return null; const [name, k] = N;
  const br = l === "tr" ? new RegExp(`^${k}(?: ?(?:e|a|ye|ya))? (?:yaz|soyle|haber ver) (.{4,})$`, "u").exec(f) || new RegExp(`^${k}(?: ?(?:e|a|ye|ya))? (.{4,}) (?:yaz|soyle|haber ver)$`, "u").exec(f) : new RegExp(`^${SCHREIB[l].replace("NAME", k)}${k}${DASS} (.{4,})$`, "u").exec(f);
  if (br) { const da = seiDa(br[1], l); if (da) return `Schick ${name} eine Nachricht: ${da}`; const w = br[1].split(" ").length, W = s.replace(/['`´-](?=\p{L}|\d)/gu, "$& ").split(/\s+/), rest = l === "tr" && /(?:yaz|soyle|ver)$/u.test(f) ? W.slice(-w - (/ver$/u.test(f) ? 2 : 1), /ver$/u.test(f) ? -2 : -1) : W.slice(-w); return `Schick ${name} eine Nachricht: ${rest.join(" ").replace(/(['`´-]) /gu, "$1").replace(/^\p{Ll}/u, (c) => c.toUpperCase())}`; }
  if (NAME_KRANK[l].test(f)) return `${name} ist ${tag ? `${tag} ` : ""}krank`; if (SPAET[l].test(f)) return spaet(f, l).replace("Ich komme", `${name} kommt`); if (NAME_WEG[l].test(f)) return `${name} ist nicht gekommen`;
  return null;
}

const flach = (s) => falten(s).replace(/['`´-]/gu, " ").replace(/[.!,;]+(?=\s|$)/gu, " ").replace(/\s+/gu, " ").trim();
const spaet = (f, l) => { const d = DAUER[l].exec(f); return `Ich komme ${d ? `${d[1]} ${/^(?:min|dak|dk)/u.test(d[2]) ? "Minuten" : d[1] === "1" ? "Stunde" : "Stunden"} ` : ""}später`; };
/** Ein Name hinter « avec / with / z / cu », vor « ile / ' le » : groß geschrieben, sonst lieber die Karte fragen lassen. */
const mitWem = (roh) => { const m = /(?:^|\s)(?:avec|with|z|ze|cu)\s+(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)/u.exec(roh) || /(?:^|\s)(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)\s+ile(?=\s)/u.exec(roh); return m ? m[1] : ""; };

/**
 *  @param buero true : Profil im Büro (Teamleiter…) ; dort nur, was es dort als Karte gibt.
 *  @returns null · { satz, sprache } · { frage: "stunden", sprache } (für welchen Tag ?)
 */
export function gesteAufDeutsch(roh, { buero = false, namen = [] } = {}) {
  const s = String(roh == null ? "" : roh).trim(); if (s.length < 5 || s.length > 240 || /\?\s*$/u.test(s) || /:\s/u.test(s)) return null; const f = flach(s); if (/(?:^|\s)(?:ich|nicht|und|der|die|das|mein\w*|bitte)(?=\s|$)/u.test(f)) return null;
  for (const l of SPR) {
    if (FR[l].test(f)) continue; const p = (x) => x[l].test(f), tag = tagVon(f, l), ab = (satz) => ({ satz, sprache: l });
    if (buero) { const t = vomTeam(s, f, l, tag, namen); if (t) return ab(t); if (nameIn(f, namen)) continue; }
    if (!buero) for (const [bl, i, re] of BRIEF) { if (bl !== l) continue; const m = re.exec(f); if (!m) continue; const t = TEXTE.find(([k]) => k[l].test(m[1])), w = t && (t[1] === "spaet" ? spaet(m[1], l) : t[1] === "krank" ? `Ich bin ${tagVon(m[1], l) ? `${tagVon(m[1], l)} ` : ""}krank` : t[1] === "nicht" ? `Ich kann ${tagVon(m[1], l) || "heute"} nicht kommen` : t[1]); const n = m[1].split(" ").length, rest = s.split(/\s+/).slice(l === "tr" ? 0 : -n).join(" "); if (!w && l === "tr") return null; return ab(`Schreib ${AN_WEN[i]}: ${w || rest}`); }
    if (!buero && p(STDN) && tag) return ab(`Trag ${tag} ${STDN[l].exec(f)[1]} Stunden ein`);
    if (!buero && p(STD)) return tag && !/^(?:morgen|übermorgen)$/u.test(tag) ? ab(`Melde meine Ist-Zeiten ${tag.startsWith("am ") ? tag : `für ${tag}`}`) : { frage: "stunden", sprache: l };
    if (p(KRANK) && (buero || tag) && !anderer(f, l)) return ab(`Ich bin ${tag ? `${tag} ` : ""}krank`);
    if (p(VERLOREN)) { const d = DINGE.find(([re]) => re.test(f)); if (d && !buero) return ab(`Ich habe ${d[1]} verloren`); }
    if (!buero && p(BELEG) && !BELEG_NEIN.test(f)) return ab("Lade meinen Tankbeleg hoch");
    if (!buero && p(TAUSCH)) { const n = mitWem(s); return ab(`Ich möchte meine Schicht${tag ? ` ${tag}` : ""}${n ? ` mit ${n}` : ""} tauschen`); }
    if (buero && p(FREI)) { const z = f.match(/\d{1,2}/gu) || [], mo = MONAT.findIndex((re) => re.test(f)); if (z.length === 2 && mo >= 0 && z.every((x) => Number(x) > 0 && Number(x) < 32) && Number(z[0]) <= Number(z[1])) return ab(`Ich möchte Urlaub vom ${z[0]}.${mo + 1}. bis ${z[1]}.${mo + 1}.`); }
    if (p(FREI) && tag && !anderer(f, l) && !/\d/u.test(f)) return ab(`Ich möchte Urlaub ${tag}`);
    if (p(NICHT_DA) && !anderer(f, l) && !KRANKW.test(f) && !/\d/u.test(f)) return ab(`Ich kann ${tag || "heute"} nicht arbeiten`);
    if (p(SPAET) && !/(?:^|\s)(?:not|pas|nie|nu|don t)\s+(?:\w+\s+)?(?:late|en retard|spozni\w*|intarzi\w*)/u.test(f) && !anderer(f, l)) return ab(spaet(f, l));
    { const d = RAUM_DING.find(([re]) => re.test(f)); if (!buero && d && p(HIN) && !p(PANNE) && (p(RAUM) || /^(?:Heizung|Dusche|Toilette|warmes Wasser)$/u.test(d[1]))) return ab(`In der Unterkunft gibt es ein Problem: ${/Wasser|Internet|Strom|Licht/u.test(d[1]) ? `kein ${d[1]}`.replace("kein Licht", "das Licht geht nicht") : `${d[1]} kaputt`}`); }
    if (p(PANNE)) return ab("Das Auto ist kaputt");
    { const d = PSA_WORT.find(([re]) => re.test(f)); if (d && p(BRAUCHT) && !p(VERLOREN) && f.split(" ").length <= 12) return ab(`${buero ? "Wir brauchen" : "Ich brauche"} ${d[1]}`); }
    if (!buero && p(FERTIG) && !/(?:^|\s)(?:nie|n|nu|not|pas|inca|encore|still|yet|jeszcze|henuz|daha|bitmedi)(?=\s|$)/u.test(f)) return ab("Ich mache Feierabend");
  }
  return null;
}
