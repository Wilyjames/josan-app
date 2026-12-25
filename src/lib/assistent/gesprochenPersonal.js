// ============================================================
//  JOSAN · URLAUB, ABWESENHEITEN, PERSONAL, VERTRÄGE, WIE MAN IM BÜRO SCHREIBT (A6, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Vierzig Sätze sind gefragt worden ; diese hier bekamen keine Antwort oder die eines anderen Themas. Gelesen vor gesprochenMehr.js.
//  Das Recht steht beim Leser der Frage (menu, darf) : hier wird nur verstanden, nie erlaubt.
// ============================================================
const FEST = "(?: (?:über|an|zu|um))? ((?:weihnachten|silvester|neujahr|heiligabend)|zwischen den (?:jahren|feiertagen))";
const URLAUB = "(?:urlaub|urlaubstage|resturlaub|tage urlaub)", JAHR = "(?: (?:dieses jahr|in diesem jahr|heuer|bisher|schon|bis jetzt|bereits|insgesamt))*";
const VOM_VORJAHR = "(?:(?:vom|aus dem) (?:letzten jahr|vorjahr)|von letztem jahr|aus dem alten jahr)", VERTRAG = "(?:arbeits-?)?vertrag", VERTRAEGE = "(?:arbeits-?)?verträge";
const KRANKTAGE = "(?:krankheitstage|kranktage|krankentage|fehltage)";
const AB_WANN = "(?: noch| gerade| denn)*((?: ab| ab dem| nach| nach dem| seit| im| am| ab dem ersten| vom)? (?:\\S+ ?){1,3}?)?";
export const personalFragen = ({ B, P, Z, ZEIT, LEUTE }) => [
  // Z3 24.12 : wessen Schein endet
  B(`(?:wer|wen|welche ${LEUTE}) (?:darf|dürfen|kann|können|dürfte)(?: ich| wir)?${AB_WANN} nicht mehr (?:arbeiten|raus|auf die baustelle|ins gleis|eingesetzt werden|einsetzen|einplanen|eingeplant werden)(?:,? weil .*)?`, Z("pers-f2", "$1")),
  B(`(?:wer|welche ${LEUTE}) (?:braucht|brauchen|muss|müssen)(?: bald| wieder| noch)*(?: einen| die)? (?:neuen?|nächsten?) (?:schein|scheine|prüfungsschein|prüfungsscheine)(?: machen| holen)?`, Z("pers-f1", "Scheine")),
  B(`(?:wie viele|welche|wessen|gibt es) (?:prüfungs)?scheine?,? (?:enden|endet|laufen|läuft|gehen|sind)(?: denn)?(.*?)(?: ab| aus| zu ende)?`, Z("pers-f1", "Scheine $1")).map((v, i) => (i ? v : new RegExp(`(?=.*(?:enden|endet|läuft|laufen|gehen))${v.source}`, "i"))),
  // Urlaubskonto
  P(`wie viele?(?: tage)? ${URLAUB} (?:hat|hatte) (.+?)${JAHR} (?:genommen|verbraucht|gehabt|weg)`, Z("pers-f5", "genommen 〔$1〕"), 1),
  P(`(?:wie viele?(?: tage)? ${URLAUB} (?:stehen|steht|bekommt|kriegt) (.+?)${JAHR}(?: zu| im jahr)?|(?:wie hoch ist der|welchen) urlaubsanspruch (?:von|hat) (.+?))${JAHR}`, Z("pers-f5", "anspruch 〔$1$2〕"), 1),
  B(`wer hat${JAHR}(?: noch)?(?: gar| überhaupt)? (?:keinen|nie|nicht einen tag) urlaub${JAHR} (?:genommen|gehabt|gemacht)`, Z("pers-f5", "ohne genommen")),
  B(`(?:wer hat(?: noch)?|bei wem gibt es(?: noch)?|gibt es(?: noch)?|wie viel) (?:urlaub|resturlaub|urlaubstage|übertrag) ${VOM_VORJAHR}|wer hat(?: noch)? (?:einen )?übertrag|bei wem ist(?: noch)? (?:urlaub|resturlaub) ${VOM_VORJAHR}(?: offen| übrig)?`, Z("pers-f5", "vorjahr")),
  B("(?:bei wem|wessen|wann|welcher|wem|wie viel)(?: verfällt| verfallen)?(?: der| die| noch| bald)*(?: alte)? (?:urlaub|urlaubstage|resturlaub)(?: verfällt| verfallen)?(?: bald| demnächst| am 31.03.?)?", Z("pers-f5", "verfall")).map((v, i) => (i ? v : new RegExp(`(?=.*verf[aä]ll)${v.source}`, "i"))),
  B(`wer hat (?:keinen (?:urlaub|resturlaub)|keine urlaubstage) mehr(?: übrig)?|wessen (?:urlaub|resturlaub) ist (?:aufgebraucht|weg|alle)`, Z("pers-f5", "aufgebraucht")),
  B(`wer hat(?: schon)?${JAHR} (?:zu viele?|mehr) (?:urlaub|urlaubstage)${JAHR}(?: genommen| gehabt| verbraucht)?(?: als erlaubt| als er darf| als ihm zusteht)?`, Z("pers-f5", "zuviel")),
  // Anträge auf Urlaub
  B(`(?:wer hat|gibt es|welche|von wem gibt es)(?: noch)?(?: einen| neue)? ?(?:offenen?|neuen?|unbearbeiteten?) (?:urlaubsanträge|urlaubsantrag)(?: gibt es| sind da)?`, Z("pers-f6", "nur Urlaub")),
  B("(?:welche|wie viele) (?:urlaubsanträge|anträge auf urlaub) (?:muss|soll|kann) ich(?: noch| heute)* (?:entscheiden|genehmigen|bearbeiten|prüfen)", Z("pers-f6", "nur Urlaub")),
  B("(?:welche|wie viele) anträge (?:muss|soll|kann) ich(?: noch| heute)* (?:entscheiden|genehmigen|bearbeiten|prüfen)", Z("pers-f6"), ["verwaltung", "einsatzleiter", "lohn", "teamleiter"]),
  P(`(?:(?:warum|wieso|weshalb|wann) )?(?:wurde|ist|hat) (?:der |die )?(?:urlaub|urlaubsantrag)(?: von)? (.+?)(?: abgelehnt| nicht genehmigt)(?: worden)?`, Z("pers-f6", "abgelehnt 〔$1〕"), 1),
  B(`(?:welche|wie viele|gibt es|wessen) (?:abgelehnten? )?(?:urlaubsanträge|urlaube|urlaub|urlaubsantrag)(?: wurden| sind| wurde| ist)?${ZEIT}(?: abgelehnt)?(?: worden)?`, Z("pers-f6", "abgelehnt")).map((v, i) => (i ? v : new RegExp(`(?=.*abgelehnt)${v.source}`, "i"))),
  P(`hat (.+?)${ZEIT}(?: schon| noch)? (?:einen |seinen |ihren )?(?:urlaub|urlaubsantrag|urlaubsanträge) (?:beantragt|eingereicht|gestellt|angefragt)${ZEIT}`, Z("pers-f6", "nur Urlaub 〔$1〕"), 1),
  // Wer fehlt, wer kommt wieder
  B(`(?:wer|wie viele ${LEUTE}|welche ${LEUTE}) (?:hat|haben|ist|sind|nimmt|fehlt|fehlen)${FEST}(?: alles)?(?: im| in)?(?: urlaub| frei| weg| nicht da| abwesend)?`, Z("plan-f8", "$1")),
  B(`(?:wer|welche ${LEUTE}|wie viele ${LEUTE}|gibt es jemanden,? der|ist jemand) (?:ist |sind |fehlt |fehlen )?(?:schon )?(?:seit )?(?:länger als|mehr als|über|länger wie) ((?:einer?|einen|zwei|drei|vier|sechs|\\d+) (?:tage?n?|wochen?|monate?n?))(?: schon| am stück)? ?(?:krank|krankgeschrieben|krankgemeldet|weg|abwesend|nicht da)?(?: ist)?`, Z("plan-f8", "dauer $1")),
  B(`(?:können|könnten|dürfen|dürften) (.+?) und (.+?) (?:gleichzeitig|zusammen|zur gleichen zeit|zur selben zeit|beide)(.*?) (?:urlaub|frei)(?: haben| nehmen| machen| bekommen| kriegen)?(.*)`, Z("plan-f8", "beide $1 und $2 $3 $4")),
  B(`(?:können|könnten|dürfen|dürften) (.+?) und (.+?) (.*?)(?:gleichzeitig |zusammen |zur gleichen zeit |beide )?(?:urlaub|frei)(?: haben| nehmen| machen| bekommen| kriegen)(.*)`, Z("plan-f8", "beide $1 und $2 $3 $4")),
  P(`(?:ab )?wann (?:kommt|ist) (.+?)(?: aus dem urlaub)? (?:wieder|zurück|wieder da|wieder zurück|wieder gesund|wieder im dienst|aus dem urlaub zurück)`, Z("plan-f8", "zurück 〔$1〕"), 1),
  P(`(?:wie lange|bis wann) (?:ist|fehlt) (.+?)(?: noch)?(?: weg| abwesend| im urlaub| krank| krankgeschrieben| nicht da)?`, Z("plan-f8", "zurück 〔$1〕"), 1),
  B(`(?:wer|wie viele ${LEUTE}|welche ${LEUTE}) (?:hat|haben|ist|sind)(?: sich)?${ZEIT}(?: neu| alles)? (?:krank ?gemeldet|krank ?geschrieben|abgemeldet)${ZEIT}`, Z("plan-f8", "$1$2 jetzt")),
  B(`wie viele (?:${LEUTE} )?(?:sind|fehlen|haben)(?: denn)?${ZEIT}(?: alle| gerade)? (?:krank|krankgemeldet|krankgeschrieben|wegen krankheit)${ZEIT}`, Z("plan-f8", "$1$2 jetzt")),
  P(`(?:wie viele?|welche) ${KRANKTAGE} (?:hat|hatte) (.+?)${ZEIT}${JAHR}(?: gehabt)?`, Z("koo-f7", "krankheit"), 1),
  P(`(?:warum|weshalb|wieso|weswegen) (?:ist|war) (.+?)${ZEIT}${JAHR} (?:krank|krankgeschrieben|krank geschrieben|krankgemeldet)(?: gewesen)?`, Z("koo-f7", "krankgrund"), 1),
  P(`(?:was hat (.+?) für eine krankheit|welche krankheit hat (.+?))`, Z("koo-f7", "krankgrund"), 1),
  P(`(?:wie oft|wie viele tage) (?:war|ist) (.+?)${ZEIT}${JAHR} krank(?: gewesen)?`, Z("koo-f7", "krankheit"), 1),
  P(`wer (?:vertritt|ist die vertretung von|ist die vertretung für|macht die vertretung für) (.+?)(?: (?:im|während dem|in seinem|in ihrem) urlaub|${ZEIT})?`, Z("koo-f7", "vertretung"), 1),
  // « kann cleo auch büp machen » : die Funktionen der Person sagen es
  P(`(?:kann|darf|könnte|dürfte) (.+?)(?: auch| schon| eigentlich| überhaupt| noch| mal| als)* (büp|bahnübergangsposten|sipo|sicherungsposten|sakra|sicherungsaufsicht|si|sa)(?: machen| arbeiten| sein| gehen| eingesetzt werden)?`, Z("plan-f23", "kann $2 〔$1〕"), 1),
  // Verträge
  B(`(?:welche|wessen|wie viele) (?:befristeten? )?(?:${VERTRAEGE}|${VERTRAG}) (?:laufen|läuft|enden|endet)${ZEIT}(?: bald| demnächst| als nächstes)?(?: aus| ab)?${ZEIT}`, Z("pers-f18", "ende $1$2"), ["verwaltung", "lohn", "einsatzleiter", "teamleiter"]),
  B(`(?:welche|wessen|wie viele) (?:befristeten? )?(?:${VERTRAEGE}|${VERTRAG}) (?:laufen|läuft|enden|endet)(?: bald| demnächst| als nächstes)?(?: aus| ab)?`, Z("pers-f18", "ende"), ["chefin", "master"]),   // mit einem Zeitraum meint die Leitung die Kundenverträge (pro-f15, gesprochenGeld.js)
  P(`(?:bis wann|wann|wie lange) (?:läuft|endet|geht|gilt) (?:der )?${VERTRAG} (?:von|mit) (.+?)(?: noch| aus| ab)*`, Z("pers-f18", "ende 〔$1〕"), 1),
  P(`(?:bitte )?(?:verlänger|befriste|entfriste)\\S* (?:den |die )?${VERTRAG} (?:von|mit|für) (.+)`, Z("pers-f18", "ende 〔$1〕"), 1),
  P(`(?:wie viele|welche) (?:stunden|wochenstunden|monatsstunden|vertragsstunden) (?:stehen |steht |hat |sind )?(?:(?:im|laut) ${VERTRAG}(?: von)? (.+)|(.+?) (?:im|laut|nach) ${VERTRAG})`, Z("pers-f15", "〔$1$2〕 vertrag"), 1),
  P(`(?:arbeitet|ist|hat) (.+?)(?: in| auf)? (?:einen? )?(?:vollzeit|teilzeit|minijob|minijobber|werkstudent)(?: beschäftigt| angestellt)?`, Z("pers-f15", "〔$1〕 vertrag"), 1),
  P(`hat (.+?)(?: schon| noch| überhaupt| bei uns)*(?: einen| keinen)(?: gültigen)? ${VERTRAG}(?: bei uns)?`, Z("pers-f15", "〔$1〕 vertrag da"), 1),
  // Was die Verwaltung sonst fragt (S1, 24.12.2026)
  B(`(?:welche|was für|wie viel|wie viele) (?:psa|schutzausrüstung|arbeitskleidung|kleidung) (?:wurden?|ist|sind|haben wir)${ZEIT}(?: schon| alles)* bestellt(?: worden)?|was (?:wurde|haben wir) (?:an|für) (?:psa|schutzausrüstung|arbeitskleidung|kleidung) bestellt`, Z("pers-f7", "bestellliste$1")),
  B(`(?:wer|welche ${LEUTE}) (?:hat|haben)(?: noch)?(?: nie)? (?:keinen|keine|kein) ((?:warn|winter|regen|sicherheits|arbeits|schutz)(?:westen?|jacken?|hosen?|schuhe?|helme?|brillen?|kleidung|handschuhe?)|helme?|handschuhe?|gehörschutz|warnschutz)(?: bekommen| erhalten| gekriegt)`, Z("pers-f17", "ohne artikel $1")),
  B(`(?:welche|wie viele|gibt es) (?:schulungen|schulung|unterweisungen|lehrgänge|kurse)(?: sind| gibt es| stehen| finden| haben wir| laufen)?${ZEIT}(?: statt| geplant| an| eingetragen)?`, Z("pers-f8", "termine$1")).map((v, i) => (i ? v : new RegExp(`(?=.*(?:sind|gibt es|stehen|finden|haben wir|laufen))${v.source}`, "i"))),
  B(`(?:wer|welche ${LEUTE}) (?:braucht|brauchen|muss|müssen)(?: bald| wieder| noch)*(?: eine| zur| zu einer)?(?: neuen?| nächsten?)? (?:unterweisung|schulung|unterweisungen)(?: machen| auffrischen| erneuern)?|(?:welche|wessen) (?:unterweisungen?|schulungen?) (?:müssen|muss|sind|ist)(?: bald)? (?:erneuert|aufgefrischt|abgelaufen|fällig)(?: werden)?`, Z("pers-f8", "auffrischen")),
  B("(?:welche|wie viele|gibt es) (?:abgelehnten? |ungültigen? )?(?:dokumente|nachweise|scheine)(?: der mitarbeiter)?(?: wurden| sind| haben wir)?(?: abgelehnt| ungültig| zurückgewiesen)(?: worden)?|(?:welche|gibt es) (?:abgelehnte|ungültige) (?:dokumente|nachweise|scheine)", Z("pers-f1", "abgelehnt"), ["verwaltung"]),
  B("(?:welche|wie viele|gibt es) (?:abgelehnten? |ungültigen? )?(?:dokumente|scheine)(?: der mitarbeiter)?(?: wurden| sind| haben wir)?(?: abgelehnt| ungültig| zurückgewiesen)(?: worden)?|(?:welche|gibt es) (?:abgelehnte|ungültige) (?:dokumente|scheine)", Z("pers-f1", "abgelehnt"), ["chefin", "master", "teamleiter", "qm"]),   // « Nachweise » sind dort die des Kunden
  B("(?:welche|wessen|bei wem ist die) (?:personalakten?|mitarbeiterakten?|akten?|stammdaten) (?:ist|sind)?(?: noch)? ?(?:unvollständig|nicht vollständig|lückenhaft)|(?:bei wem|wo) fehlen(?: noch)? (?:angaben|pflichtangaben|daten)(?: in der (?:personal)?akte| in den stammdaten)?", Z("pers-f15", "akteluecken")),
  B(`(?:wer|welche ${LEUTE}) (?:hat|haben)(?: noch)? (?:kein|ein) (?:foto|passfoto|bild|profilbild|profilfoto)|(?:von wem|bei wem) fehlt(?: noch)? (?:das|ein) (?:foto|passfoto|bild|profilfoto)`, Z("pers-f23", "ohne")),
  P("hat (.+?)(?: schon| noch)? (?:ein|kein) (?:foto|passfoto|profilbild|profilfoto)(?: hochgeladen)?", Z("pers-f23", "〔$1〕"), 1),
  B("(?:welche|was ist die) (?:nationalität|staatsangehörigkeit|staatsbürgerschaft)(?: hat| von)? .+|(?:aus welchem land|woher) kommt .+|wer (?:hat|ist) .*(?:staatsangehörigkeit|nationalität).*", Z("koo-f7", "nationalitaet")),
  B(`wie ?viele?(?: tage)? (?:urlaub|urlaubstage)(?: wurden?| haben wir| haben alle| sind| ist)${JAHR}(?: insgesamt| zusammen)?${JAHR} (?:genommen|verbraucht)(?: worden)?`, Z("pers-f5", "genommen")),
  B("welche post ist (?:neu|neu da|gekommen|reingekommen)|(?:gibt es|haben wir|ist) neue post(?: da| gekommen)?", Z("ln-f3")),
  // Angaben zu einer Person
  P("(?:(?:welche|was ist die|wie (?:ist|lautet) die) (?:personalnummer|personal-nr\\.?|pnr)(?: hat| von)? (.+)|personalnummer(?: von)? (.+))", Z("pers-f15", "〔$1$2〕 personalnummer"), 1),
  B(`(?:wer|welche ${LEUTE}|gibt es) (?:hat|haben|feiert|feiern)?${ZEIT}(?: bald| demnächst| ein| sein)* ?(?:jubiläum|jubiläen|dienstjubiläum|firmenjubiläum)${ZEIT}( dieses jahr| in diesem jahr)?`, Z("pers-f15", "jubilaeum$1$2$3")),
];
