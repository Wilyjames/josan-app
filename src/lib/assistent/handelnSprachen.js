// ============================================================
//  JOSAN HANDELN 9 (S2-HANDELN, 23.12.2026) — LES ORDRES DITS EN FR, EN, TR, PL, RO : la même phrase, remise en allemand. PUR.
//
//  Josan répond en allemand (décision du Chef) et comprend six langues. Un ordre étranger devient ICI la phrase allemande que les lecteurs
//  connaissent déjà (handelnBuero, wacheSatz, Planungsassistent) : une seule règle par geste, pas six. La carte montre ensuite, comme
//  toujours, qui reçoit quoi. Le texte libre (après « : ») n'est jamais traduit ni touché.
//
//  Un mot qui n'est compris ni comme temps, ni comme personne, ni comme chantier n'est PAS avalé : il sort dans `unklar`. Sinon
//  « demande les heures à Cema » (nom fléchi, inconnu) écrirait à tout le monde.
// ============================================================
import { merk } from "./lauf1226.js";
import { mitGrenze } from "../wortGrenze.js";
const EIGEN = Object.freeze({ "ß": "s", "ł": "l", "Ł": "l", "ı": "i", "İ": "i", "ø": "o", "đ": "d", "’": "'", "ʼ": "'" });
/** Même longueur que l'entrée : une place trouvée dans le texte plié est la même dans le texte dit. */
export const falten = (s) => [...s].map((c) => { const x = EIGEN[c] || c.normalize("NFD")[0].toLowerCase(); return x.length === c.length ? x : c; }).join("");
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const TAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

/** Par langue. tage : lundi → dimanche ; bis : devant un délai ; bisNach : derrière lui (turc). Tout est écrit plié (sans accent). */
const S = Object.freeze({
  fr: {
    tage: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], heute: "aujourd'hui", morgen: "demain", ueber: "apres-demain", jeder: "chaque|tous les",
    von: "du|de|depuis le|a partir de", bis: "au|jusqu'au|jusqu'a|d'ici(?: a| au| le)?|avant(?: le)?|pour(?: le)?|a", am: "le|ce", kw: "(?:la )?semaine|sem\\.?", naechste: "(?:la )?semaine prochaine", diese: "cette semaine", uhr: "a (\\d{1,2})(?: ?(?:h|heures?|:) ?([0-5]\\d)?)?|(\\d{1,2}) ?(?:h|:) ?([0-5]\\d)?",
    in: "dans (\\d{1,3}|un|une|deux|trois) (minutes?|heures?|jours?|semaines?)", vorher: "(\\d{1,3}|deux|trois) (jours?|semaines?) (?:avant|a l'avance)", zahl: { un: 1, une: 1, deux: 2, trois: 3 },
    fuell: "a|au|aux|la|le|les|l|d|de|du|des|et|pour|toutes?|tous|manquante?s?|absente?s?|ouverte?s?|en|retard|personnes?|employes?|chantier|qui|sont|encore|une?|merci|sur|dans|est|soit|son|sa|ses|leurs?|y|quand|lui",
    hoeflich: "(?:s'il (?:te|vous) plait,? )?(?:peux-tu |pouvez-vous )?",
    fordern: "(?:demandez?|reclamez?|relancez?|exigez?|rappelez?|rappelle)", geben: "(?:donnez?|attribuez?|confiez?|affectez?|assignez?)", schieben: "(?:reportez?|decalez?|repoussez?|deplacez?)", fragen: "(?:demandez?|posez? la question)", sagen: "(?:informez?|prevenez|previens|avertis(?:sez)?|dis|dites)",
    ist: "heures (?:reelles|travaillees|effectives)|feuilles? d'heures|pointages?", beleg: "(?:recus?|tickets?|justificatifs?) (?:de |d')?(?:carburant|essence|plein|gasoil)", ln: "(?:preuves?|attestations?|justificatifs?) de (?:prestations?|travail)|lns?", rueck: "(?:retours?|restitutions?)(?: de materiel)?",
    aufgabe: "taches?", fahrzeug: "(?:vehicule|voiture|camionnette|fourgon)", besatzung: "(?:equipage|passagers|covoiturage)",
    kopier: "(?:copiez?|recopiez?|dupliquez?)", woche: "semaine", fuellen: "(?:remplis(?:sez)?|pourvois|completez?)", posten: "postes?(?: (?:libres?|ouverts?|vacants?))?", ersatz: "(?:cherchez?|trouvez?)(?: un)? remplacante?",
    erinnere: "(?:rappelle-moi|rappelez-moi|fais-moi penser)", vorText: "(?:de |d'|que |a |au |qu'|le |la )", sag: "(?:dis-moi|dites-moi|previens-moi|prevenez-moi|avertis-moi|informe-moi) (?:quand|des que|si|lorsque) ",
    da: "arrivee?|recue?|la|disponible", bestaetigt: "confirmee?|repondu", nicht: "pas (?:encore )?(?:confirme\\w*|repondu)|sans confirmation", tuev: "controle technique|tuv", unter: "(?:sous|en dessous d[eu]) (?:le |la |du )?(?:stock )?(?:minimum|minimal)|minimum|en rupture", ablauf: "expire(?:nt)?|perimee?s?|arrive a echeance", nachweis: "certificats?|attestations?|justificatifs?|documents?",
    eintragen: "(?:enregistrez?|saisis(?:sez)?|notez?|ajoutez?|creez?|inscris|inscrivez|declarez?|signalez?|planifiez?)", ablehnen: "(?:refusez?|declinez?|rejetez?)", vorbereiten: "(?:preparez?|traitez?)", weil: "(?:car|parce que|motif|raison)", dok: "documents?", protokoll: "proces-verba(?:l|ux)(?: de remise)?|protocoles?(?: de remise)?", werkstatt: "(?:rendez-vous (?:a l'atelier|au garage|de revision)|atelier|garage|revision|entretien)", abw: "ecarts?|non-conformites?|anomalies?", tank: "(?:demandes?|decision).*(?:carburant|essence|plein)", urlaub: "conges?|vacances", krank: "arrets? maladie|maladie|arret de travail", nichtErhalten: "(?:materiel|equipement).*(?:non recu|pas recu)",
  },
  en: {
    tage: ["mondays?", "tuesdays?", "wednesdays?", "thursdays?", "fridays?", "saturdays?", "sundays?"], heute: "today", morgen: "tomorrow", ueber: "(?:the )?day after tomorrow", jeder: "every|each",
    von: "from", bis: "to|until|till|by|before|through", am: "on|this", kw: "(?:calendar )?week|cw", naechste: "next week", diese: "this week", uhr: "at (\\d{1,2})(?::([0-5]\\d))? ?(am|pm|o'clock)?|(\\d{1,2})(?::([0-5]\\d))? ?(am|pm|o'clock)|(\\d{1,2}):([0-5]\\d)",
    in: "in (\\d{1,3}|an?|one|two|three) (minutes?|hours?|days?|weeks?)", vorher: "(\\d{1,3}|two|three) (days?|weeks?) (?:before|in advance|ahead)(?:hand)?", zahl: { a: 1, an: 1, one: 1, two: 2, three: 3 },
    fuell: "to|the|a|an|for|from|of|all|missing|open|outstanding|overdue|at|please|people|employees?|workers?|site|with|and|on|in|who|are|is|still|has|have|his|her|their|everyone|everybody|been|gets?|goes|falls|runs|when|about|again|they|he|she|s",
    hoeflich: "(?:please,? )?(?:can you |could you )?",
    fordern: "(?:request|ask for|chase(?: up)?|demand|remind|ask)", geben: "(?:give|assign|allocate)", schieben: "(?:move|postpone|push|reschedule)", fragen: "ask", sagen: "(?:inform|tell|notify|let)",
    ist: "(?:actual (?:times?|hours?|working hours?)|working (?:times?|hours?)|time ?sheets?)", beleg: "(?:fuel|petrol|gas) receipts?", ln: "proofs? of (?:performance|work|service)|(?:performance|service) records?|lns?", rueck: "returns?(?: of (?:material|equipment))?|return (?:the )?(?:material|equipment)",
    aufgabe: "tasks?", fahrzeug: "(?:vehicle|car|van|bus)", besatzung: "(?:crew|passengers|carpool)",
    kopier: "(?:copy|duplicate)", woche: "week", fuellen: "fill", posten: "(?:open |vacant |free )?(?:positions?|posts?|slots?|gaps?)", ersatz: "(?:find|look for|search for|get)(?: a)? (?:replacement|substitute)",
    erinnere: "remind me", vorText: "(?:to |about |that |of )", sag: "(?:tell me|let me know|notify me|inform me|alert me) (?:when|if|as soon as|once) ",
    da: "arrives?|arrived|in|there|received|here", bestaetigt: "confirms?|confirmed|replied|answered", nicht: "(?:not|haven't|hasn't) (?:yet )?(?:confirm\\w*|replied|answered)|unconfirmed", tuev: "tuv|mot|(?:vehicle |technical )?inspection", unter: "(?:below|under) (?:the )?(?:minimum(?: stock)?)|low(?: on stock)?|minimum", ablauf: "expires?|expiring|expired|runs? out", nachweis: "certificates?|qualifications?|proofs?|documents?",
    eintragen: "(?:record|enter|log|add|create|report|register|book|schedule)", ablehnen: "(?:decline|refuse|reject)", vorbereiten: "(?:prepare|handle|process)", weil: "(?:because|reason|as)", dok: "documents?", protokoll: "(?:handover )?(?:protocols?|handover reports?)", werkstatt: "(?:workshop|garage|service|maintenance)(?: appointment)?", abw: "deviations?|non-?conformit(?:y|ies)|defects?", tank: "(?:fuel|petrol).*requests?|requests?.*(?:fuel|petrol)", urlaub: "(?:holidays?|vacations?|leave)(?: request)?", krank: "sick(?:ness)?(?: ?(?:note|leave|report))?", nichtErhalten: "(?:material|equipment).*not received|(?:missing|undelivered) (?:material|equipment)",
  },
  tr: {
    tage: ["pazartesi", "sali", "carsamba", "persembe", "cuma(?!rt)", "cumartesi", "pazar(?!t)"], heute: "bugun", morgen: "yarin", ueber: "obur gun|yarindan sonra", jeder: "her", hinten: true,
    von: "(?!)", bis: "(?!)", am: "bu", nachVon: "'?(?:den|dan|nden|ndan)", nachBis: "'?(?:y[ea]|n[ae]|[ea])? ?(?:kadar|dek)", nachAm: "'?(?:y[ea]|n[ae])?(?: gunu)?", kw: "(\\d{1,2})\\.? hafta\\w*|hafta (\\d{1,2})", naechste: "(?:gelecek|onumuzdeki|haftaya) ?(?:hafta\\w*)?", diese: "bu hafta\\w*", uhr: "saat (\\d{1,2})(?:[:.]([0-5]\\d))?(?:'?(?:de|da|te|ta))?|(\\d{1,2}):([0-5]\\d)(?:'?(?:de|da|te|ta))?",
    in: "(\\d{1,3}|bir|iki|uc) (dakika|saat|gun|hafta) sonra", vorher: "(\\d{1,3}|iki|uc) (gun|hafta) once(?:den)?", zahl: { bir: 1, iki: 2, uc: 3 },
    fuell: "eksik|acik|geciken|gecikmis|tum|butun|icin|ve|lutfen|olan|kisi\\w*|calisan\\w*|santiye\\w*|bir|bana|tan|ten|dan|den|nin|nin|nun|nun|un|in|ya|ye|yi|yu|ait|ile|hala|zaman|the|olarak|altina|dusunce|duserse|stogu|stok|suresi|suresi|belgesi",
    hoeflich: "(?:lutfen )?", fordern: "(?:iste\\w*|talep et\\w*|hatirlat\\w*)", geben: "(?:ver\\w{0,3}|ata\\w{0,3}|tahsis et)", schieben: "(?:ertele\\w*|kaydir\\w*|tasi)", fragen: "sor\\w{0,3}", sagen: "(?:haber ver\\w*|bildir\\w*|bilgilendir\\w*|soyle\\w*)",
    ist: "(?:gercek(?:lesen)?|calisma|mesai) saat\\w*", beleg: "(?:yakit|benzin|mazot) (?:fis|makbuz)\\w*", ln: "hizmet belge\\w*|is belge\\w*|lns?\\b\\w*", rueck: "(?:malzeme )?iade\\w*",
    aufgabe: "gorev\\w*", fahrzeug: "(?:arac\\w*|araba\\w*|minibus\\w*)", besatzung: "(?:yolcu\\w*|ekib\\w*|arac ekib\\w*)",
    kopier: "kopyala\\w*", woche: "hafta\\w*", fuellen: "doldur\\w*", posten: "(?:bos |acik )?(?:pozisyon|posta|yer|kadro)\\w*", ersatz: "yerine (?:birini |yedek )?(?:bul|ara)\\w*|yedek (?:bul|ara)\\w*",
    ich: "bana|beni", erinnere: "hatirlat\\w*", vorText: "(?!)", sag: "(?:bana )?(?:haber ver\\w*|bildir\\w*|soyle\\w*)",
    da: "gelince|geldiginde|gelirse|ulasinca", bestaetigt: "onayla\\w*|teyit\\w*|cevapla\\w*", nicht: "onaylamayan\\w*|onay vermeyen\\w*|teyit etmeyen\\w*", tuev: "tuv\\w*|(?:arac )?muayene\\w*", unter: "minimum\\w*|asgari\\w*|azal\\w*", ablauf: "(?:suresi )?(?:dol\\w+|bit\\w+)", nachweis: "sertifika\\w*|belge\\w*|ehliyet\\w*",
    eintragen: "(?:kaydet\\w*|ekle\\w*|gir|olustur\\w*|planla\\w*|bildir\\w*)", ablehnen: "(?:reddet\\w*)", vorbereiten: "(?:hazirla\\w*|isle\\w*)", weil: "(?:cunku|neden|sebep)", dok: "belge\\w*|evrak\\w*", protokoll: "(?:teslim )?(?:tutanak|tutanag|protokol)\\w*", werkstatt: "(?:servis|tamir\\w*|bakim)(?: randevu\\w*)?", abw: "sapma\\w*|uygunsuzlu\\w*", tank: "yakit (?:talep|talebi|istek|istegi)\\w*", urlaub: "izin\\w*|izni\\w*", krank: "hastalik\\w*(?: raporu\\w*)?|rapor\\w*", nichtErhalten: "(?:teslim )?alinmayan malzeme\\w*",
  },
  pl: {
    tage: ["poniedzial\\w+", "wtor(?:ek|ku|ku|ki)", "srod[aey]", "czwart(?:ek|ku|ki)", "piat(?:ek|ku|ki)", "sobot[aey]", "niedziel[aei]"], heute: "dzis(?:iaj)?", morgen: "jutro", ueber: "pojutrze", jeder: "kazd\\w+|co",
    von: "od", bis: "do|przed|na", am: "we?|na", kw: "tydzien|tygodni\\w*|kw", naechste: "(?:w )?(?:przyszly|nastepny|przyszlym|nastepnym) ty(?:dzien|godniu)", diese: "(?:w )?(?:ten tydzien|tym tygodniu)", uhr: "o (?:godz(?:inie|\\.)? )?(\\d{1,2})(?:[:.]([0-5]\\d))?|(\\d{1,2}):([0-5]\\d)",
    in: "za (\\d{1,3}|jeden|jedna|dwa|dwie|trzy) (minut[ye]?|godzin[ye]?|dni|dzien|tygodni[e]?|tydzien)", vorher: "(?:na )?(\\d{1,3}|dwa|trzy) (dni|tygodni[e]?) (?:przed(?:tem)?|wczesniej)", zahl: { jeden: 1, jedna: 1, dwa: 2, dwie: 2, trzy: 3 },
    fuell: "od|do|dla|o|na|w|we|z|ze|i|wszyst\\w+|brakujac\\w+|zalegl\\w+|otwart\\w+|prosze|osob\\w*|pracownik\\w*|budow\\w*|ktor\\w+|sa|jest|jeszcze|mi|sie|jej|jego|ich|bed\\w+|za|spad\\w+|gdy|swoj\\w*",
    hoeflich: "(?:prosze,? )?", fordern: "(?:popros(?: o)?|zazadaj|ponagl(?:ij|aj)|upomnij sie o|przypomnij(?: o)?|zadaj)", geben: "(?:daj|przydziel|zlec|przypisz|przekaz)", schieben: "(?:przesun|przeloz|odloz)", fragen: "(?:zapytaj|spytaj)", sagen: "(?:poinformuj|powiadom|zawiadom)",
    ist: "(?:rzeczywist\\w+ )?(?:godzin\\w*|czas\\w*) (?:pracy|rzeczywist\\w+)|rzeczywist\\w+ (?:godzin\\w*|czas\\w*)", beleg: "(?:paragon\\w*|rachun\\w*) (?:za )?(?:paliw\\w+|tankowani\\w+)", ln: "(?:potwierdze\\w+|poswiadcze\\w+) (?:wykonania|uslug\\w*|pracy)(?: uslug\\w*)?|lns?", rueck: "zwrot\\w*(?: (?:materialu|sprzetu))?",
    aufgabe: "zadani\\w*", fahrzeug: "(?:pojazd\\w*|samochod\\w*|auto|busa?)", besatzung: "(?:zalog\\w*|pasazer\\w*|wspolpasazer\\w*)",
    kopier: "(?:skopiuj|kopiuj|zduplikuj|powiel)", woche: "ty(?:dzien|godni\\w*)", fuellen: "(?:wypelnij|obsadz|uzupelnij)", posten: "(?:wolne |otwarte |nieobsadzone )?(?:stanowisk\\w*|miejsc\\w*|posterunk\\w*)", ersatz: "(?:znajdz|szukaj|poszukaj) (?:zastepstw\\w*|zastepc\\w*)",
    erinnere: "przypomnij mi", vorText: "(?:o |ze |zeby |aby )", sag: "(?:powiedz mi|daj (?:mi )?znac|powiadom mnie|poinformuj mnie),? (?:gdy|kiedy|jak|jesli) ",
    da: "przyjdzie|dotrze|wplynie|dotarl\\w*|bedzie", bestaetigt: "potwierdzi\\w*|odpowie", nicht: "nie (?:potwierdzi\\w*|odpowiedzi\\w*)", tuev: "tuv|przeglad\\w*(?: techniczn\\w+)?|badani\\w+ techniczn\\w+", unter: "(?:ponizej )?minimum|ponizej minimaln\\w+(?: stanu)?|minimaln\\w+ stan\\w*", ablauf: "wygas\\w+|straci waznosc|konczy sie|skonczy sie", nachweis: "certyfikat\\w*|zaswiadczeni\\w*|uprawnieni\\w*|dokument\\w*",
    eintragen: "(?:wpisz|zapisz|dodaj|zarejestruj|zglos|utworz|zaplanuj|umow)", ablehnen: "(?:odrzuc|odmow)", vorbereiten: "(?:przygotuj|rozpatrz|obsluz)", weil: "(?:bo|poniewaz|powod)", dok: "dokument\\w*", protokoll: "protok\\w*(?: przekazania| zdawczo-odbiorcz\\w*)?", werkstatt: "(?:warsztat\\w*|serwis\\w*|przeglad\\w*)", abw: "odchyleni\\w*|niezgodnos\\w*|usterk\\w*", tank: "(?:wnios\\w*|prosb\\w*|decyzj\\w*).*(?:paliw\\w*|tankowan\\w*)", urlaub: "urlop\\w*", krank: "zwolnieni\\w*(?: lekarski\\w*)?|chorob\\w*|l4", nichtErhalten: "nieotrzyman\\w* (?:materia\\w*|sprze\\w*)",
  },
  ro: {
    tage: ["luni", "marti", "miercuri", "joi", "vineri", "sambata", "duminica"], heute: "azi|astazi", morgen: "maine", ueber: "poimaine", jeder: "fiecare",
    von: "de|din|de la", bis: "pana(?: pe| la| in)?|inainte de|pe", am: "pe|in", kw: "saptaman[ai]i?", naechste: "saptamana viitoare", diese: "saptamana (?:aceasta|asta)", uhr: "la (?:ora )?(\\d{1,2})(?:[:.]([0-5]\\d))?|(\\d{1,2}):([0-5]\\d)",
    in: "(?:peste|in) (\\d{1,3}|un|o|doua|doi|trei) (?:de )?(minute?|ore|ora|zile|zi|saptamani|saptamana)", vorher: "(?:cu )?(\\d{1,3}|doua|trei) (?:de )?(zile|saptamani) (?:inainte|in avans)", zahl: { un: 1, o: 1, doua: 2, doi: 2, trei: 3 },
    fuell: "de|la|lui|pentru|cu|toate|toti|toata|lipsa|lipsesc|care|restante?|deschise?|deschis|va|rog|si|a|al|ale|ai|persoan\\w*|angajat\\w*|santier\\w*|din|pe|in|o|un|sunt|este|e|inca|sa|se|i|catre|scad|scade|cand|ei|lor|fost",
    hoeflich: "(?:te rog,? |va rog,? )?(?:sa )?", fordern: "(?:cere(?:ti)?|solicita(?:ti)?|aminteste(?:-i|-le)?|reclama)", geben: "(?:da(?:-i|-le|ti)?|atribuie|repartizeaza|aloca)", schieben: "(?:amana|muta|reprogrameaza)", fragen: "intreaba", sagen: "(?:informeaza|anunta|instiinteaza)",
    ist: "ore\\w* (?:reale|lucrate|efective|de lucru)|pontaj\\w*", beleg: "(?:bon\\w*|chitant\\w*) (?:de |pentru )?(?:combustibil|carburant|benzina|motorina)", ln: "(?:dovad\\w*|dovez\\w*|adeverint\\w*) de (?:prestati\\w*|lucru|executie)|lns?", rueck: "(?:returnar\\w*|retur\\w*|restituir\\w*)(?: de material\\w*)?",
    aufgabe: "sarcin\\w*", fahrzeug: "(?:vehicul\\w*|masin[ai]\\w*|autovehicul\\w*|duba)", besatzung: "(?:echipaj\\w*|pasager\\w*)",
    kopier: "(?:copiaza|duplica)", woche: "saptaman\\w*", fuellen: "(?:ocupa|completeaza|umple)", posten: "post(?:uri|urile)\\w*(?: (?:libere|deschise|vacante))?", ersatz: "(?:gaseste|cauta)(?: un)? inlocuitor\\w*",
    erinnere: "(?:aminteste-mi|adu-mi aminte)", vorText: "(?:de |ca |sa |despre )", sag: "(?:spune-mi|zi-mi|anunta-ma|da-mi de stire|informeaza-ma),? (?:cand|daca|imediat ce) ",
    da: "soseste|vine|ajunge|sosit\\w*|venit\\w*", bestaetigt: "confirma\\w*|raspuns\\w*|raspunde", nicht: "nu (?:au|a) (?:confirmat|raspuns)|neconfirmat\\w*", tuev: "tuv|itp\\w*|inspecti\\w*(?: tehnic\\w+)?", unter: "(?:sub )?(?:stocul |stoc )?minim\\w*", ablauf: "expira\\w*", nachweis: "certificat\\w*|adeverint\\w*|atestat\\w*|document\\w*",
    eintragen: "(?:inregistreaza|adauga|noteaza|introdu|raporteaza|creeaza|programeaza)", ablehnen: "(?:refuza|respinge)", vorbereiten: "(?:pregateste|proceseaza|trateaza)", weil: "(?:pentru ca|deoarece|motiv\\w*)", dok: "document\\w*", protokoll: "proces\\w*[- ]verbal\\w*|protocol\\w*", werkstatt: "(?:service\\w*|atelier\\w*|revizi\\w*)", abw: "abater\\w*|neconformit\\w*|defect\\w*", tank: "(?:cerer\\w*|deciz\\w*).*(?:combustibil|carburant|alimentare)\\w*", urlaub: "concedi\\w*", krank: "(?:concedi\\w* )?medical\\w*|boala", nichtErhalten: "material\\w*.*neprimit\\w*",
  },
});

/** Les neuf derniers gestes (handelnBueroDritte.js) : verbe et objet, par langue. */
const D = Object.freeze({
  fr: { team: "(?:toute )?l'equipe|tout le monde|tous", adr: "(?:l'|une |son |leur )?adresse", schick: "(?:envoyez?|envoie|transmets|transmettez|donnez?)", ja: "(?:confirmez?|validez?)", fahrt: "(?:trajet|covoiturage|voyage)", setzen: "(?:fixez?|definis(?:sez)?|mets|mettez)", ziel: "objectif (?:de (?:la )?semaine|hebdomadaire)", mass: "(?:mesure|action)s?(?: correctives?)?", schulung: "formations?", weisen: "(?:attribuez?|assignez?|affectez?|ajoutez?|inscris|inscrivez)", unterw: "instructions?(?: obligatoires?)?|consignes(?: obligatoires)?", ausgabe: "(?:sortie|remise)(?: de materiel)?", bedarf: "besoins?", schreiben: "(?:creez?|redigez?|ecris|ecrivez|etablis(?:sez)?|envoyez?|fais|faites)", bericht: "rapport (?:de (?:la )?semaine|hebdomadaire)", laden: "invitez?", app: "app(?:li(?:cation)?)?|josan" },
  en: { team: "(?:the )?(?:whole |entire )?(?:team|crew)|everyone|everybody|all", adr: "(?:the |their )?address", schick: "(?:send|give|text)", ja: "(?:confirm|approve)", fahrt: "(?:trip|ride|carpool|drive)", setzen: "(?:set|define)", ziel: "(?:weekly goal|weekly target|goal (?:for|of) the week)", mass: "(?:corrective )?(?:measures?|actions?)", schulung: "(?:training|course)s?", weisen: "(?:assign|give|add)", unterw: "(?:mandatory |safety )?(?:instructions?|briefings?)", ausgabe: "(?:material )?(?:issue|handout)", bedarf: "(?:demand|need|requirement)s?", schreiben: "(?:create|write|send|make|prepare)", bericht: "weekly report", laden: "invite", app: "app|josan" },
  tr: { team: "(?:tum )?ekib\\w*|ekip\\w*|herkes\\w*", adr: "adres\\w*", schick: "(?:gonder\\w*|ilet\\w*|bildir\\w*)", ja: "onayla", fahrt: "(?:yolculug\\w*|sefer\\w*|arac paylasim\\w*)", setzen: "(?:belirle\\w*|koy\\w{0,3})", ziel: "hafta(?:lik|nin) hedef\\w*", mass: "onlem\\w*|tedbir\\w*", schulung: "egitim\\w*|kurs\\w*", weisen: "(?:ata\\w{0,3}|ver\\w{0,3}|ekle\\w*)", unterw: "zorunlu (?:talimat|bilgilendirme|egitim)\\w*", ausgabe: "malzeme (?:cikis|teslim|dagitim)\\w*", bedarf: "ihtiyac\\w*", schreiben: "(?:olustur\\w*|yaz\\w{0,3}|hazirla\\w*|gonder\\w*)", bericht: "haftalik rapor\\w*", laden: "davet et\\w*", app: "uygulama\\w*|app\\w*|josan\\w*" },
  pl: { team: "(?:cal\\w* )?(?:zespol\\w*|ekip\\w*)|wszystki\\w*", adr: "adres\\w*", schick: "(?:wyslij|przeslij|przekaz|podaj)", ja: "(?:potwierdz|zatwierdz)", fahrt: "(?:przejazd\\w*|wspolny przejazd|jazd\\w*)", setzen: "(?:ustaw|ustal|wyznacz)", ziel: "cel\\w* (?:tygodni\\w*|na tydzien)", mass: "(?:srodk\\w*|dzialani\\w*)(?: naprawcz\\w*| koryguj\\w*)?", schulung: "szkoleni\\w*|kurs\\w*", weisen: "(?:przydziel|przypisz|dodaj)", unterw: "(?:obowiazkow\\w* )?instruktaz\\w*|obowiazkow\\w* szkoleni\\w*", ausgabe: "wydani\\w*(?: materia\\w*)?", bedarf: "zapotrzebowani\\w*", schreiben: "(?:utworz|napisz|sporzadz|wyslij|przygotuj)", bericht: "raport\\w* tygodniow\\w*|tygodniow\\w* raport\\w*", laden: "zapros", app: "aplikacj\\w*|app|josan" },
  ro: { team: "(?:toat\\w* |intreag\\w* )?echip\\w*|tutur\\w*|toata lumea", adr: "adres\\w*", schick: "(?:trimite|transmite|da)", ja: "(?:confirma|aproba)", fahrt: "(?:cursa|cursei|drumul|calatori\\w*)", setzen: "(?:seteaza|stabileste|fixeaza)", ziel: "(?:obiectiv\\w*|tint\\w*) (?:saptaman\\w*|de saptamana)", mass: "masur\\w*(?: corectiv\\w*)?", schulung: "(?:curs(?!a|ei)\\w*|instruir\\w*|formar\\w*)", weisen: "(?:atribuie|repartizeaza|adauga|da(?:-i)?)", unterw: "instructaj\\w*(?: obligator\\w*)?|instruiri\\w* obligator\\w*", ausgabe: "(?:eliberar\\w*|predar\\w*|iesir\\w*)(?: de material\\w*| materialel\\w*)?", bedarf: "necesar\\w*|nevo\\w*", schreiben: "(?:creeaza|scrie|fa|intocmeste|trimite|pregateste)", bericht: "raport\\w* saptamanal\\w*", laden: "invita", app: "aplicati\\w*|app|josan" },
});

/** Les services, dans les cinq langues ; le mot allemand que `abteilungIm` lit. */
const ABTEILUNG = Object.freeze([
  ["Lohnbuchhaltung", "paie|service (?:de la )?paie|comptabilite salaires|payroll(?: department)?|wages department|bordro\\w*|maas birim\\w*|(?:dzial\\w* )?plac\\w*|kadr\\w* i plac\\w*|salarizar\\w*"], ["Verwaltung", "administration|admin department|yonetim\\w*|idar\\w+|administracj\\w+|administrati\\w+"],
  ["Einsatzleitung", "(?:chef d')?exploitation|dispatch(?:er)?|operations|planification|operasyon\\w*|planlama\\w*|dyspozytor\\w*|dyspozycj\\w*|dispecerat\\w*|dispecer\\w*"], ["Fuhrpark", "parc (?:auto(?:mobile)?|vehicules)|fleet(?: management| department)?|filo\\w*|flot\\w*|parc(?:ul)? auto"],
  ["Material", "materiel|magasin|warehouse|material department|depo\\w*|malzeme birim\\w*|magazyn\\w*|depozit\\w*|magazi\\w+"], ["Unterkunft", "hebergements?|logements?|accommodation|housing|konaklama\\w*|zakwaterowani\\w*|cazar\\w*"],
  ["Teamleitung", "chef d'equipe|team ?lead(?:er)?|ekip lider\\w*|takim lider\\w*|kierownik\\w* zespolu|lider\\w* zespolu|sef(?:ul)?(?:ui)? de echipa"], ["Projektmanagement", "(?:chef|gestion) de projets?|project manage(?:r|ment)|proje yonetic\\w*|kierownik\\w* projektu|manager\\w* de proiect"],
  ["Geschäftsführung", "direction|management|mudur\\w*|zarzad\\w*|dyrekcj\\w*|conducere\\w*"]]);
const EINHEIT = [[/^(?:min|dakika)/, "Minuten"], [/^(?:heure|hour|saat|godz|or[ae])/, "Stunden"], [/^(?:jour|day|gun|dni|dzien|zi)/, "Tagen"], [/^(?:semaine|week|hafta|tygod|tydz|saptam)/, "Wochen"]];
const VOR = "(?:[,;] *| +|^|([^a-z0-9,; ]))";   // virgule et blancs partent avec le mot ; un autre signe (groupe 1) reste
const Z = "(?![a-z0-9])", amWort = (q) => mitGrenze(q, "", "a-z0-9");
const bau = (() => { const m = new Map(); return (q) => { if (!m.has(q)) m.set(q, amWort(`(?:${q})${Z}`)); return m.get(q); }; })();

/** Un texte et son pli, effacés ensemble. */
function blatt(roh) {
  let o = roh, f = falten(roh);
  return {
    get o() { return o; }, get f() { return f; },
    find: (q) => bau(q).exec(f),
    weg(m, i = m.index, n = m[0].length) { o = o.slice(0, i) + " ".repeat(n) + o.slice(i + n); f = f.slice(0, i) + " ".repeat(n) + f.slice(i + n); },
    nimm(q) { const m = bau(q).exec(f); if (m) this.weg(m); return m; },
  };
}
const einheit = (w) => (EINHEIT.find(([re]) => re.test(w)) || [])[1];
const uhrWort = (m) => {
  const g = m.slice(1).filter((x) => x !== undefined); const pm = g.includes("pm"), am = g.includes("am"); const z = g.filter((x) => /^\d+$/.test(x)).map(Number);
  let h = z[0]; if (pm && h < 12) h += 12; if (am && h === 12) h = 0; return `um ${h}:${String(z[1] || 0).padStart(2, "0")} Uhr`;
};

/** Les mots de temps, pris dans la feuille et rendus en allemand. `frist` : le jour sans « am » (pour « bis … »). */
function zeiten(b, L, { uhr = false } = {}) {
  const aus = []; let frist = null; let m;
  const DATUM = "\\d{1,2}[./]\\d{1,2}[./]?(?:\\d{2,4})?"; const tagQ = `${L.ueber}|${L.heute}|${L.morgen}|${L.tage.join("|")}|${DATUM}`;
  const wort = (t) => { const x = new RegExp(`^(?:${L.ueber})$`).test(t) ? "übermorgen" : new RegExp(`^(?:${L.heute})$`).test(t) ? "heute" : new RegExp(`^(?:${L.morgen})$`).test(t) ? "morgen" : TAG[L.tage.findIndex((q) => new RegExp(`^(?:${q})$`).test(t))]; if (x) return x; const d = t.split(/[./]/).filter(Boolean); return `${d[0]}.${d[1]}.${d[2] || ""}`; };
  // Une date à l'anglaise (12/01) peut dire deux jours : elle reste dans la phrase, et sort comme « pas compris ».
  const lesbar = (t) => !(L === S.en && /\d\/\d/.test(t));
  if ((m = b.find(L.in)) && uhr) { b.weg(m); const n = L.zahl[m[1]] || Number(m[1]); aus.push(`in ${n} ${einheit(m[2])}`); }
  if ((m = b.find(L.vorher))) { b.weg(m); aus.push(`${L.zahl[m[1]] || Number(m[1])} ${einheit(m[2]).replace(/n$/, m[2] && einheit(m[2]) === "Tagen" ? "" : "n")} vorher`); }
  if (uhr && (m = b.find(L.uhr))) { b.weg(m); aus.push(uhrWort(m)); }
  if (b.nimm(L.naechste)) aus.push("nächste Woche"); else if (b.nimm(L.diese)) aus.push("diese Woche");
  if (L.hinten) { while ((m = b.nimm(`${L.kw}|kw ?(\\d{1,2})`))) aus.push(`KW ${m[1] || m[2] || m[3]}`); } else while ((m = b.nimm(`(?:${L.kw}|kw) ?(\\d{1,2})`))) aus.push(`KW ${m[1]}`);
  const spanne = L.hinten ? `(${tagQ})(?:${L.nachVon}) (${tagQ})(?:${L.nachBis})?` : `(?:${L.von}) (${tagQ}) (?:${L.bis}) (${tagQ})`;
  if ((m = b.find(spanne)) && lesbar(m[0])) { b.weg(m); aus.push(`von ${wort(m[1])} bis ${wort(m[2])}`); }
  const einer = L.hinten ? `(?:(?:${L.am}) )?(${tagQ})(?:${L.nachBis}|${L.nachVon}|${L.nachAm})` : `(?:(?:${L.von}|${L.bis}|${L.am}) )?(${tagQ})`;
  while ((m = b.find(einer)) && lesbar(m[0])) { b.weg(m); const w = wort(m[1]); frist = frist || w; aus.push(/^(?:heute|morgen|übermorgen)$/.test(w) ? w : `am ${w}`); }
  return { zeit: aus.join(" "), frist, n: aus.length };
}

/** Les noms de l'app dans la phrase, même fléchis (« od Anny Arndt », « Anna Arndt'tan ») : remis comme dans l'app. */
function namenNehmen(b, namen) {
  const aus = [];
  const nimm = (q, name) => { const m = bau(q).exec(b.f); if (!m) return false; b.weg(m); aus.push(name); return true; };
  const l = [...new Set((namen || []).map(txt).filter((n) => n.length >= 2))].sort((x, y) => y.length - x.length); const q = (s) => falten(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const n of l) nimm(`${q(n)}(?:'[a-z]{1,5})?`, n);
  for (const n of l) { const t = n.split(" "); if (t.length < 2 || aus.includes(n)) continue; nimm(t.map((w) => `${q(w.length > 3 ? w.replace(/[aeiouy]$/iu, "") : w)}[a-z]{0,4}`).join(" ") + "(?:'[a-z]{1,5})?", n); }
  // un prénom ou un nom seul : seulement s'il ne désigne qu'une personne ; sinon il reste tel quel, et l'ambiguïté se dit plus loin
  for (const w of new Set(l.flatMap((n) => (n.includes(" ") ? n.split(" ") : [])).filter((x) => x.length >= 3))) nimm(`${q(w)}(?:'[a-z]{1,5})?`, w);
  return aus;
}
const reste = (b, L) => b.o.replace(/[,;.!?"„“”»«()]+/g, " ").split(/[\s'’]+/u).filter((w) => w && !new RegExp(`^(?:${L.fuell})$`).test(falten(w)));
const KENN = mitGrenze("[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\\s?\\d{1,4}[EH]?(?!\\d)");

/** Verbe en tête (turc : à la fin) ET objet, dans la même langue. */
function passt(b, L, verb, objekt, extra = "") {
  const v = L.hinten ? amWort(`(?:${verb})[ .!]*$`).exec(b.f) : new RegExp(`^ *(?:${L.hoeflich})(?:${verb})${Z}${extra}`).exec(b.f);
  const x = objekt ? b.find(objekt) : true; return v && x ? { v, o: x } : null;
}
const abteilungNehmen = (b) => { for (const [de, q] of ABTEILUNG) if (b.nimm(q)) return de; return null; };

/**
 *  @returns `null` : allemand, ou aucun de ces ordres. Sinon `{ satz, sprache, unklar: [mots] }`.
 *  @param o.namen personnes de l'app ; o.orte chantiers du plan
 */
export function satzAufDeutsch(...a) { return merk("satzAufDeutsch", a, () => satzAufDeutschEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function satzAufDeutschEinmal(roh, { namen = [], orte = [] } = {}) {
  const s = txt(roh); if (s.length < 6 || s.length > 600) return null;
  for (const [sprache, L] of Object.entries(S)) { const r = lesen(s, L, namen, orte, sprache); if (r) return { satz: txt(r.satz).replace(/ ([:,])/g, "$1"), sprache, unklar: r.unklar || [] }; }
  return null;
}

function lesen(s, L, namen, orte, sprache) {
  const i = s.search(/ ?:(?!\d)/u); const kopf = i > 0 ? s.slice(0, i) : s; const text = i > 0 ? txt(s.slice(s.indexOf(":", i) + 1)) : "";
  const neu = () => blatt(kopf); let b = neu(), m;
  const offen = (x) => { const k = KENN.exec(x.o); const kz = k ? txt(k[0]).toUpperCase() : ""; if (k) x.weg(k); const ort = namenNehmen(x, orte), wer = namenNehmen(x, namen); return { kz, ort, wer, ziel: [...ort, ...wer].join(", ") }; };

  // « chaque lundi … » est un ordre permanent (dauerSatz.js lit les six langues) : jamais un ordre d'une seule fois.
  if (b.find(`(?:${L.jeder}) (?:${L.tage.join("|")}|jours?|day|gun|dzien|zi)`)) return null;

  // ---- pour moi : « rappelle-moi », « dis-moi quand » ----
  if ((m = b.find(L.erinnere)) && passt(b, L, L.erinnere) && (!L.ich || b.find(L.ich))) {
    b.weg(m); if (L.ich) b.nimm(L.ich); const z = zeiten(b, L, { uhr: true }); let rest = txt(b.o); const f = new RegExp(`^(?:${L.vorText})`).exec(falten(rest)); if (f) rest = rest.slice(f[0].length);
    return { satz: `Erinnere mich ${z.zeit}: ${text || rest.replace(/^[,\s]+|[,.!\s]+$/gu, "")}` };
  }
  const sag = L.hinten ? amWort(`(?:${L.sag})[ .!]*$`).exec(b.f) : new RegExp(`^ *(?:${L.hoeflich})(?:${L.sag})`).exec(b.f);
  const wache = sag && (!L.hinten || b.find(`${L.da}|${L.bestaetigt}|(?:${L.ablauf})|${L.unter}`) && !b.find(L.besatzung));
  if (wache) {
    b.weg(sag); const rest = txt(b.o); const z = zeiten(b, L); const x = offen(b); const hat = (q) => b.find(q); const wort = (qs) => { for (const q of qs) b.nimm(q); return [x.kz, x.ziel, ...reste(b, L)].filter(Boolean).join(" "); }; const vorher = /\d+ \S+ vorher/.exec(z.zeit); const kw = /KW \d+/.exec(z.zeit);
    if (hat(L.tuev)) return { satz: `Sag mir, wenn der TÜV von ${wort([L.tuev, L.ablauf, L.fahrzeug])} abläuft${vorher ? `, ${vorher[0]}` : ""}` };
    if (hat(L.ln) && hat(L.da)) return { satz: `Sag mir, wenn der LN ${wort([L.ln, L.da])} ${kw ? kw[0] : ""} da ist` };
    if (hat(L.unter)) return { satz: `Sag mir, wenn ${wort([L.unter])} unter dem Mindestbestand ist` };
    if (hat(L.ablauf)) return { satz: `Sag mir, wenn der Nachweis von ${wort([L.ablauf, L.nachweis])} abläuft${vorher ? `, ${vorher[0]}` : ""}` };
    if (hat(L.bestaetigt)) return { satz: `Sag mir, wenn ${wort([L.bestaetigt])} ${kw ? kw[0] : ""} bestätigt hat` };
    return { satz: `Sag mir, wenn ${rest}` };
  }

  // ---- le plan : la phrase part au Planungsassistent ----
  if (passt(b, L, L.kopier, L.woche)) { const z = zeiten(b, L); const kw = z.zeit.match(/KW \d+/g) || []; return { satz: kw.length ? `Kopiere die ${kw[0]}${kw[1] ? ` nach ${kw[1]}` : ""}` : "Kopiere die Woche auf die nächste" }; }
  if ((m = passt(b, L, L.fuellen, L.posten))) { b.weg(m.v); b.nimm(L.posten); const x = offen(b); return { satz: `Fülle die offenen Posten ${x.ziel} ${zeiten(b, L).zeit}` }; }
  if ((m = passt(b, L, L.ersatz))) { b.weg(m.v); const x = offen(b); return { satz: `Such einen Ersatz für ${x.wer.join(", ") || reste(b, L).join(" ")} ${zeiten(b, L).zeit}` }; }

  // ---- le bureau ----
  if ((m = passt(b, L, `${L.fordern}|${L.sagen}`, L.nicht))) {
    b.weg(m.v); b.weg(m.o); const z = zeiten(b, L); if (offen(b).wer.length || /\p{Lu}/u.test(b.o)) return null;   // une personne nommée n'est pas « tous »
    return { satz: `Erinnere alle, die noch nicht bestätigt haben ${z.zeit}${text ? `: ${text}` : ""}` };
  }
  b = neu();
  const auf = passt(b, L, L.schieben, L.aufgabe);
  if (auf) { b.weg(auf.v); b.weg(auf.o); const z = zeiten(b, L); const t = txt(b.o).replace(/^(?:la|le|the|sarcina)\s+/iu, "").replace(/["„“”»«]/gu, ""); return { satz: `Verschieb die Aufgabe ${txt(t)} auf ${z.frist || ""}` }; }
  b = neu(); const gib = passt(b, L, L.geben, L.aufgabe);
  if (gib) {
    b.weg(gib.v); b.weg(gib.o); const an = abteilungNehmen(b); let bis = zeiten(b, L).frist; let t = text;
    if (!bis && t) { const e = blatt(t); const alle = [L.ueber, L.heute, L.morgen, ...L.tage, "\\d{1,2}[./]\\d{1,2}[./]?(?:\\d{2,4})?"].join("|"); const am = new RegExp(L.hinten ? `${VOR}(?:${alle})(?:${L.nachBis})[ .!]*$` : `${VOR}(?:${L.bis}) (?:${alle})[ .!]*$`).exec(e.f); if (am) { const ort = am.index + (am[1] || "").length, w = zeiten(blatt(t.slice(ort)), L).frist; if (w) { bis = w; t = txt(t.slice(0, ort)); } } }
    return { satz: `Weise ${an ? `der ${an} ` : ""}eine Aufgabe zu: ${t}${bis ? `, bis ${bis}` : ""}` };
  }
  if (text && L.fragen) { b = neu(); const fr = passt(b, L, L.fragen); if (fr) { b.weg(fr.v); const an = abteilungNehmen(b); if (an) return { satz: `Frag die ${an}: ${text}` }; } }
  b = neu(); const fz = passt(b, L, L.geben, L.fahrzeug) || (KENN.test(kopf) ? passt(b, L, L.geben) : null);
  if (fz) { b.weg(fz.v); b.nimm(L.fahrzeug); const x = offen(b); return { satz: `Weise ${x.wer.join(", ")} das Fahrzeug ${x.kz} zu, ${zeiten(b, L).zeit}` }; }
  const bes = passt(b, L, L.sagen, L.besatzung);
  if (bes) { b.weg(bes.v); b.weg(bes.o); const x = offen(b); const z = zeiten(b, L); return { satz: `Informiere die Besatzung von ${x.ziel} ${z.zeit}${text ? `: ${text}` : ""}`, unklar: x.ziel ? [] : reste(b, L).filter((w) => w.length > 2) }; }
  // « Préviens toute l'équipe à Hanau jeudi : … », « Send the team in Hanau the address » : seulement si une Baustelle du plan est dite.
  b = neu(); const tm = passt(b, L, `${L.sagen}|${D[sprache].schick}`, D[sprache].team);
  if (tm) { b.weg(tm.v); b.weg(tm.o); const adr = b.nimm(D[sprache].adr); const x = offen(b); const z = zeiten(b, L); if (x.ort.length) return { satz: adr && !text ? `Schick dem Team in ${x.ort[0]} ${z.zeit} die Adresse` : `Sag allen in ${x.ort[0]} ${z.zeit} Bescheid${text ? `: ${text}` : ""}` }; }
  b = neu(); const nz = passt(b, L, L.ablehnen, L.aufgabe);
  if (nz) {
    b.weg(nz.v); b.weg(nz.o); let grund = text; const w = b.find(L.weil); if (!grund && w) { grund = txt(b.o.slice(w.index + w[0].length)); b = blatt(b.o.slice(0, w.index)); }
    return { satz: `Lehn die Aufgabe ${txt(b.o).replace(/^(?:la|le|the|sarcina)\s+/iu, "").replace(/["„“”»«,]/gu, "")} ab${grund ? `: ${grund}` : ""}` };
  }
  // ---- les neuf derniers gestes ----
  const G = D[sprache]; const kein = (x) => x.replace(/^[,;\s]+|[.,;\s]+$/gu, "");
  const teil = (t) => { const x = blatt(t); const wer = namenNehmen(x, namen), z = zeiten(x, L); return { wer, z, rest: kein(txt(x.o.replace(/\s+([,;])/gu, "$1").replace(/(?:[,;]\s*)+/gu, ", ").replace(new RegExp(`(?:^|\\s)(?:${L.fuell})\\s*$`, "iu"), ""))) }; };
  b = neu(); m = passt(b, L, G.weisen, G.unterw); if (m && !b.find(L.aufgabe)) { b.weg(m.v); b.weg(m.o); const x = offen(b); return { satz: `Weise ${x.wer.join(", ")} die Pflichtunterweisungen zu`, unklar: x.wer.length ? [] : reste(b, L).filter((w) => /^\p{Lu}/u.test(w)) }; }
  b = neu(); m = passt(b, L, G.laden, G.app); if (m) { b.weg(m.v); b.weg(m.o); const x = offen(b); return { satz: `Lade ${x.wer.join(", ")} zur App ein`, unklar: x.wer.length ? [] : reste(b, L).filter((w) => /^\p{Lu}/u.test(w)) }; }
  b = neu(); m = passt(b, L, G.schreiben, G.bericht); if (m) { b.weg(m.v); b.weg(m.o); return { satz: `Erstell den Wochenbericht ${zeiten(b, L).zeit}${text ? `: ${text}` : ""}` }; }
  b = neu(); m = passt(b, L, `${G.setzen}|${L.eintragen}`, G.ziel); if (m) { b.weg(m.v); b.weg(m.o); const an = abteilungNehmen(b); return { satz: `Setz das Wochenziel ${zeiten(b, L).zeit}${an ? ` für ${an}` : ""}${text ? `: ${text}` : ""}` }; }
  b = neu(); m = passt(b, L, G.ja, G.fahrt); if (m) { b.weg(m.v); b.weg(m.o); const x = offen(b); const z = zeiten(b, L); return { satz: `Bestätige die Fahrt${x.wer.length ? ` von ${x.wer.join(", ")}` : ""}${x.ort.length ? ` nach ${x.ort.join(", ")}` : ""} ${z.zeit}`, unklar: x.wer.length || x.ort.length ? [] : reste(b, L).filter((w) => /^\p{Lu}/u.test(w)) }; }
  b = neu(); m = passt(b, L, L.vorbereiten, G.ausgabe); if (m) { const x = blatt(text || kopf); if (!text) { const y = passt(x, L, L.vorbereiten, G.ausgabe); x.weg(y.v); x.weg(y.o); } const ort = namenNehmen(x, orte), wer = namenNehmen(x, namen), z = zeiten(x, L); return { satz: `Bereite die Ausgabe vor: ${reste(x, L).join(" ")}${wer.length ? ` für ${wer.join(", ")}` : ""}${ort.length ? ` in ${ort.join(", ")}` : ""} ${z.zeit}` }; }
  b = neu(); m = passt(b, L, L.eintragen, G.mass); if (m) { b.weg(m.v); b.weg(m.o); const x = offen(b); const t = teil(text); return { satz: `Lege eine Maßnahme zu ${x.ort.join(", ") || kein(txt(b.o))} an${t.rest ? `: ${[t.rest, ...t.wer, t.z.frist ? `bis ${t.z.frist}` : ""].filter(Boolean).join(", ")}` : ""}` }; }
  b = neu(); m = passt(b, L, L.eintragen, G.schulung); if (m) { b.weg(m.v); b.weg(m.o); const x = offen(b); const z = zeiten(b, L); const t = blatt(text); const zt = zeiten(t, L); const rest = kein(txt(t.o)); return { satz: `Lege eine Schulung für ${x.wer.join(", ")} ${z.zeit} an${rest ? `: ${rest}${zt.zeit ? `, ${zt.zeit}` : ""}` : ""}`, unklar: x.wer.length ? [] : reste(b, L).filter((w) => /^\p{Lu}/u.test(w)) }; }
  b = neu(); m = passt(b, L, L.eintragen, G.bedarf); if (m) { b.weg(m.v); b.weg(m.o); const x = offen(b); const t = blatt(text); const zt = zeiten(t, L); const frist = zt.frist || zeiten(b, L).frist; const rest = kein(txt(t.o)); return { satz: `Lege den Bedarf für ${x.ort.join(", ")} an${rest ? `: ${rest}${frist ? `, bis ${frist}` : ""}` : ""}` }; }
  b = neu(); const ab = passt(b, L, L.eintragen, L.abw); if (ab) { b.weg(ab.v); b.weg(ab.o); return { satz: `Erfass eine Abweichung zu ${offen(b).ort.join(", ")}${text ? `: ${text}` : ""}` }; }
  b = neu(); const kr = passt(b, L, L.eintragen, L.krank); if (kr) { b.weg(kr.v); b.weg(kr.o); const x = offen(b); return { satz: `Trag eine Krankmeldung für ${x.wer.join(", ")} ein, ${zeiten(b, L).zeit}` }; }
  b = neu(); const we = passt(b, L, L.eintragen, L.werkstatt); if (we) { b.weg(we.v); b.weg(we.o); const x = offen(b); return { satz: `Lege einen Werkstatt-Termin für ${x.kz} ${zeiten(b, L, { uhr: true }).zeit} an${text ? `: ${text}` : ""}` }; }
  for (const [q, de] of [[L.tank, "Bereite die Entscheidung über eine Tankanfrage"], [L.nichtErhalten, "Bearbeite eine Meldung über nicht erhaltenes Material"], [L.urlaub, "Bereite die Genehmigung eines Urlaubs"]]) {
    b = neu(); const x = passt(b, L, L.vorbereiten, q); if (x) { const w = offen(b).wer.join(", "); return { satz: q === L.nichtErhalten ? de : `${de} ${w ? `von ${w} ` : ""}vor` }; }
  }
  for (const [q, de] of [[L.beleg, "Fordere die fehlenden Tankbelege"], [L.rueck, "Mahne die Rückgabe"], [L.ist, "Fordere die fehlenden Ist-Zeiten"], [L.ln, "Mahne die fehlenden Leistungsnachweise"], [L.protokoll, "Fordere die fehlenden Protokolle"], [L.dok, "Fordere das Dokument"]]) {
    b = neu(); const x = passt(b, L, L.fordern, q); if (!x) continue;
    b.weg(x.v); b.nimm(q); const w = offen(b); const z = zeiten(b, L);
    if (q === L.dok) return { satz: `${de} ${reste(b, L).join(" ")}${w.wer.length ? ` von ${w.wer.join(", ")}` : ""} an` };   // le nom du document reste celui de l'app
    return { satz: `${de} an ${w.ziel} ${z.zeit}`, unklar: reste(b, L).filter((y) => y.length > 2) };
  }
  return null;
}

/** Les ordres du Mitarbeiter, dans son app (voll1224/ma.js), par langue : [verbe ou tournure, objet]. Écrits pliés. Une question (« ? ») n'est jamais un ordre. */
const MA = Object.freeze({
  fr: { krank: ["je (?:suis|reste|serai)|signalez?|declare|dis|previens|mets-moi", "malade|arret maladie"], urlaub: ["demandez?|je (?:veux|voudrais|souhaite)|pose", "conges?|vacances"], material: ["signalez?|declare", "(?:materiel|outil|equipement).*(?:pas (?:recu|arrive|la)|manqu\\w+)|(?:pas recu|manqu\\w+).*(?:materiel|outil|equipement)"], abw: ["signalez?|declare", "ecart|anomalie|non-conformite"], beleg: ["envoie|envoyez?|charge|telecharge|depose", "(?:recu|ticket|justificatif).*(?:carburant|essence|gasoil|plein)|ticket"], ist: ["signalez?|declare|note|saisis|enregistre", "heures|horaires"], ja: ["confirmez?|valide", "service|poste|planning|semaine|travail|journee"] },
  en: { krank: ["i am|i'm|report|tell|call", "sick|ill"], urlaub: ["request|apply for|i (?:want|need|would like)|book", "leave|vacation|holidays?|time off"], material: ["report", "(?:material|tool|equipment).*(?:not (?:received|arrived|there)|missing)|(?:not received|missing).*(?:material|tool|equipment)"], abw: ["report", "deviation|discrepancy|non-conformity|issue on site"], beleg: ["upload|send|submit", "(?:fuel|petrol|gas).*receipt|receipt"], ist: ["report|log|enter|record", "(?:working |actual )?(?:hours|times)"], ja: ["confirm", "shift|schedule|week|plan"] },
  tr: { krank: ["", "hastayim|hasta oldugumu|hasta bildir\\w*"], urlaub: ["iste\\w*|talep\\w*", "izin\\w*|izni\\w*|tatil"], material: ["bildir\\w*", "(?:malzeme|alet|ekipman)\\w*.*(?:gelmedi\\w*|almadi\\w*|eksik)|eksik (?:malzeme|alet|ekipman)\\w*"], abw: ["bildir\\w*", "sapma\\w*|uygunsuzlu\\w*"], beleg: ["yukle\\w*|gonder\\w*", "(?:yakit|benzin|mazot) (?:fis|makbuz)\\w*"], ist: ["bildir\\w*|kaydet\\w*|gir", "(?:calisma|mesai|gercek) saat\\w*"], ja: ["onayla\\w*", "vardiya\\w*|hafta\\w*|plan\\w*"] },
  pl: { krank: ["", "(?:jestem|jestem dzis|zglos\\w*(?: mnie)?(?: jako)?|powiedz.*ze jestem) (?:chor[ya]\\w*)|zwolnienie lekarskie"], urlaub: ["zloz|popros|chce|chcialbym|chcialabym|wniosek", "urlop\\w*"], material: ["zglos", "(?:material|narzedzi|sprzet)\\w*.*(?:nie (?:dotar\\w*|otrzyma\\w*|dosta\\w*)|brak\\w*)|(?:brak\\w*|nieotrzyman\\w*).*(?:material|narzedzi|sprzet)\\w*"], abw: ["zglos", "odchyleni\\w*|niezgodnosc\\w*|nieprawidlowosc\\w*"], beleg: ["wyslij|przeslij|wgraj|zalacz", "paragon\\w*|rachun\\w*"], ist: ["zglos|zapisz|wpisz", "godzin\\w*|czas\\w* pracy"], ja: ["potwierdz", "zmian\\w*|ty(?:dzien|godni\\w*)|plan\\w*|grafik\\w*"] },
  ro: { krank: ["", "(?:sunt|raman|voi fi) bolnav\\w*|concediu medical"], urlaub: ["cere|solicita|vreau|as vrea|doresc", "concediu\\w*|vacant\\w*"], material: ["raporteaza|anunta|semnaleaza", "(?:material|scul|unealt|echipament)\\w*.*(?:nu (?:a|au|am) (?:ajuns|primit)|neprimit\\w*|lips\\w*)|(?:lips\\w*|neprimit\\w*).*(?:material|scul|echipament)\\w*"], abw: ["raporteaza|anunta|semnaleaza", "abater\\w*|neconformit\\w*"], beleg: ["incarca|trimite", "bon\\w*|chitant\\w*"], ist: ["raporteaza|inregistreaza|noteaza|trimite", "ore\\w*|orele"], ja: ["confirma", "tura\\w*|schimb\\w*|saptaman\\w*|plan\\w*|program\\w*"] },
});
const MA_SATZ = Object.freeze([["krank", "Melde mich krank"], ["urlaub", "Beantrage Urlaub"], ["material", "Melde Material als nicht erhalten"], ["abw", "Melde eine Abweichung"], ["beleg", "Lade meinen Tankbeleg hoch"], ["ist", "Melde meine Ist-Zeiten"], ["ja", "Bestätige meine Schicht"]]);
const MA_UHR = /(\d{1,2})(?:[:.h](\d{2})|h)?(?:\s*uhr)?\s*(?:a|à|au|to|until|till|do|la|pana la|bis|-|–|ile)\s*(\d{1,2})(?:[:.h](\d{2})|h)?(?![\d./])/iu;
/** `null` : allemand, une question, ou aucun de ces ordres. Sinon la phrase allemande que voll1224/ma.js connaît. */
export function maSatzAufDeutsch(roh) {
  const s = txt(roh); if (s.length < 5 || s.length > 600 || /\?\s*$/u.test(s)) return null; const i = s.search(/ ?:(?!\d)/u), kopf = i > 0 ? s.slice(0, i) : s, text = i > 0 ? txt(s.slice(s.indexOf(":", i) + 1)) : "";
  for (const [sprache, L] of Object.entries(S)) for (const [id, de] of MA_SATZ) {
    const [verb, objekt] = MA[sprache][id]; const b = blatt(kopf); if (!b.find(objekt) || (verb && !b.find(verb))) continue; const woche = id === "ja" && b.find(L.woche);
    const uhr = id === "ist" ? MA_UHR.exec(text) || (/\d[:.h]\d{2}/iu.test(kopf) && MA_UHR.exec(kopf)) : null; if (uhr && !text) b.weg({ index: uhr.index, 0: uhr[0] }); const z = zeiten(b, L), zt = id === "krank" || id === "urlaub" ? zeiten(blatt(text), L) : { zeit: "" }; const zeit = [z.zeit, zt.zeit].filter(Boolean).join(" ");
    const euro = id === "beleg" ? /\d{1,4}(?:[.,]\d{1,2})?\s*(?:€|eur\w*)/iu.exec(s) : null; const dazu = uhr ? `${uhr[1]}:${uhr[2] || "00"} bis ${uhr[3]}:${uhr[4] || "00"}` : euro ? euro[0] : id === "ist" || id === "beleg" || zt.n ? "" : text;
    return txt(`${woche ? "Bestätige meine Woche" : de} ${zeit}${dazu ? `: ${dazu}` : ""}`).replace(/ :/g, ":");
  }
  return null;
}
