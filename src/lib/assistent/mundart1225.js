// ============================================================
//  JOSAN · MUNDART WIRD SCHRIFTDEUTSCH (S1, 25.12.2026, nach den Sätzen von Z0). PUR, ohne Datum und ohne Daten.
//  « wer vo de leit hot koa auto », « wem ghört dui bescheinigung », « is dit schon abjehakt » : die Leser kennen nur das geschriebene Wort.
//   · eine Regel, wo die Sprache eine hat : « gfahrn » → « gefahren », « jemacht » → « gemacht » ; sonst eine Liste ganzer Wörter ;
//   · ein Wort, das auch etwas anderes heißen kann (« no », « de », « do »), wird nur gelesen, wenn der Satz schon Mundart ist ;
//   · ein Name des Betriebs bleibt immer, wie er ist.
//  Falsch gehörte Wörter (« eute », « uhr laub ») liest die Schicht davor (Z0).
// ============================================================
import { normalisieren } from "./lesehilfe.js";
import { wortBekannt } from "./themaWahl1224.js";

const flach = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss"));
const liste = (s) => Object.fromEntries(s.trim().split(/\s*;\s*/).filter(Boolean).flatMap((z) => { const [von, zu] = z.split("="); return von.trim().split(/\s+/).map((w) => [w, zu.trim()]); }));
/** Nur in der Mundart ein Wort : gilt immer. */
const STARK = liste(`
 dere derer=dieser ; nausschicka nausschicke=rausschicken ; stonda stond stonn schdonda schdond stundn=Stunden ; frog frogsch=frag ; gändert gendert=geändert ; krankaschein krankaschei=Krankenschein ; zuschläg=Zuschläge ; einedreißigschda einedreißigschte=einunddreißigsten ;
 ned nedd net nit=nicht ; nix nüscht nuscht nüx=nichts ; nischt=nicht ; koa koan koi=kein ; koane koine koani=keine ; koaner koiner koinr kaaner=keiner ; koam=keinem ;
 hob=habe ; hom hend hen hent hamm=haben ; hots hods=hat es ; hod hodd=hat ; homma hamma hemmer hemmr hammer hamwa hammwa=haben wir ; hams homs=haben sie ; hobts habts=habt ihr ;
 waas woas=weiß ; wui=will ; vui vei=viel ; kricht kriggt=bekommt ; neie neia=neue ; hätt=hätte ; näh=Nähe ; unsre=unsere ; abglaufa abglaufn=abgelaufen ; glaufa glaufn=gelaufen ; san sann=sind ; samma sammer semmer=sind wir ; werd wead wiad=wird ; wern werdn=werden ;
 ick icke ikke=ich ; dit det dat=das ; dea=der ; dui dia=die ; wat wos wås=was ; wia wiä=wie ; wea=wer ; weam=wem ;
 leit leut leitn=Leute ; ois ollas alls allet älles=alles ; olle älle ålle=alle ; oana oaner oiner eener=einer ; oa oan=ein ; oans oins eens=eins ; zwoa zwoi zwee=zwei ; oiner=einer ;
 heit heid heut haid=heute ; moing moang morgn morng=morgen ; gestan gestarn geschtern=gestern ; iatz jatz jetzad jetzat jetz jez etz etzt itz=jetzt ; heier hajer heuer=dieses Jahr ;
 woch wochn wocha=Woche ; monad monatn=Monat ; johr joar=Jahr ; nägschdens nächschtens nägscht=demnächst ; nägschde nächschte=nächste ; letschte letzschte=letzte ;
 kummt kimmt kommd=kommt ; kumma kemma=kommen ; geiht jeht gäht=geht ; gengan gehn=gehen ; stehn stengan=stehen ; schaug gugg kiek=schau ; zoag zoagt zeich zaag=zeig ; sogt sagd sacht=sagt ; sog=sag ;
 moant=meint ; moan=meine ; braucha=brauchen ; brauchma=brauchen wir ; schaffa=arbeiten ; hockt hockn=ist ; hoam hoim=nach Hause ; dahoam=zuhause ; wieda wiada wida=wieder ; nimma nimmer nemme=nicht mehr ;
 ghört ghert=gehört ; gseit gsoat gsogt=gesagt ; glesa gelesn=gelesen ; glada=geladen ; gessn=gegessen ; ghabt ghet=gehabt ; gwen gwesn gwesa=gewesen ; gschafft=gearbeitet ; gfalln=gefallen ; gnua gnug gnuag=genug ;
 kriagt kriegts kriejt kriagn kriaga=bekommt ; kriag=bekommen ; hochglada=hochgeladen ; rom=herum ; nauf nuff=hinauf ; aussi naus=hinaus ; ond un unn=und ; odr oda=oder ; abr aba=aber ;
 fia fier=für ; vo vun vonna=von ; mitm mim=mit dem ; aufm uffm offm=auf dem ; uff=auf ; vonner=von der ; koscht kost=kostet ; koschtet=kostet ; lauft=läuft ; looft=läuft ; loofen=laufen ; eischentlich=eigentlich ; ablaufet ablaufa=ablaufen ; liegat liegn=liegen ; fehlat fehlet fehln=fehlen ;
 waga=Wagen ; johr johre=Jahr ; lappa=Lappen ; dieset=dieses ; dis dit det=das ; zwische zwischa=zwischen ; warn=waren ; sin=sind ; nochma=nochmal ;
 eijentlich ejentlich eigentli eigntlich oigentlich=eigentlich ; janz=ganz ; jut=gut ; jibt jibts gibts=gibt es ; jeld=Geld ; jenau=genau ; verdorri= ; gell gelle= ;
 derf derfst=darf ; jib jibb=gib ; muass miassn=muss ; ham=haben ; sach sachma=sag ; jenuch jenug genuch=genug ; ons=uns ; adress adresss=Adresse ; liecht liechn=liegt ; agfanga ogfanga ogfangt=angefangen ; abgebe abgebn=abgegeben ; reikomma reikumma einakemma=reingekommen ; kilometa=Kilometer ; feit=fehlt ; bstell bschtell=bestell ;
 isn=ist ; hatn hattn hotn=hat ; dor=der ; ooch och=auch ; alleene alloi alloa=allein ; gehtsn gehtsch gehts=geht es ; ufgabn uffgabn uffjabn aufgabn=Aufgaben ; offn=offen ; müssn mussn=müssen ; ebm=eben ; kee=kein ; keen keene=keine ; gugge guck gugg=schau ; audo audos=Auto ; uflisten uffschreiben=auflisten ; koofen=kaufen ; eena=einer ; unsan=unseren ; inner=in der ; hon=haben ; gefahrn=gefahren ; abgelaufnen=abgelaufenen ; zusamm=zusammen ;
 ebbes=etwas ; fuffzig fuffzich fuffzg fuchzig=fünfzig ; rottenwarnding warnding=Rottenwarngerät ; verlora=verloren ; buba buam=Jungs ; drhoim dahoim drhoam=zu Hause ; ondrem=unter dem ; nausghaua=ausgegeben ; wega=wegen ; zletscht zletzt=zuletzt ; langet=reicht ; zom=zum ; mol=mal ; zrückbrocht zrückbracht zruckbracht=zurückgebracht ; zrückgäba zruckgem zrückgebn=zurückgeben ; hee hie=kaputt ; frogt=fragt ; eibucht=eingebucht ; rottawarngerät rottawarngeräte=Rottenwarngerät ; worda worn=worden ; fascht fasch=fast ; erscht erschd=erst ; hoiba hoibe hoib=halb ; sechse=sechs ; fünfe fümfe=fünf ; viere=vier ; siebene siwwe=sieben ; neune=neun ; zehne=zehn ; zwölfe zwölwe=zwölf ; garbat garbeit garwat=gearbeitet ; koana=keiner ; ebber=jemand ; moije=morgen ; widder=wieder ; dorsch=durch ; zamme zsamme zsamma=zusammen ; nochher=nachher ; vum=vom ; hosche=hast du ;
 muada mudder mudda=Mutter ; achtzge=achtzig ; zwanzge=zwanzig ; dreißge=dreißig ; sechzge=sechzig ; siebzge=siebzig ; fuffzehn fuffzehne=fünfzehn ; fuffzehnten=fünfzehnten ; het=hat ; sott sottet=sollte ; standa=stehen ; weeß woaß=weiß ; nich=nicht ; emol amol amoi=mal ; neia=neuen ; zwoaten zwoate=zweiten ; owend owed=Abend ; hawwe hawe häwwe=haben ; bissl bissle bisserl=bisschen ; eahm=ihm ; eich=euch ; ebe=eben ;
 abgebn=abgegeben ; wochenend=Wochenende ; hats=hat es ; wochebericht wocheberischt=Wochenbericht ; baustell bauschdell bauschtell=Baustelle ; berischt=Bericht ; schischt=Schicht ; nachtschischt=Nachtschicht ; frühschischt=Frühschicht ; rischtisch=richtig ; fertisch ferdisch=fertig ; wischtisch=wichtig ; genehmischt genehmigd=genehmigt ; nischd=nicht ; hosn=Hose ; schua=Schuhe ; mitn=mit dem ; beim=beim ; kannste=kannst du ; haste=hast du ; biste=bist du ; willste=willst du ; defekta=defekten ; reinkomma reinkommen=reingekommen ;
 krankn=kranken ; urlaubn=Urlaub ; antrach anträch=Antrag ; anträg=Anträge ; urlaubsanträg=Urlaubsanträge ; tach=Tag ; schlüssl=Schlüssel ; zettl=Zettel ; wagn wagerl=Wagen ; kastn=Kasten ; verbandskastn=Verbandskasten ; jackn=Jacke ; schuah=Schuhe ;
 mondach=Montag ; sunndach sunndag=Sonntag ; samschdag samschdach=Samstag ; dunnerschdag dunnerschdach=Donnerstag ; schun=schon ; stunne stunn=Stunden ; frog=frag ; odder=oder ; fer=für ; nemmt=nimmt ;
 samstach=Samstag ; sonntach=Sonntag ; montach=Montag ; dienstach=Dienstag ; donnerstach=Donnerstag ; freitach=Freitag ; mondag=Montag ; dinschdag denschdag=Dienstag ; mittwuch=Mittwoch ; schloft schlofft=schläft ; em=dem ; ka=kann ; freijebn freijeben=freigeben ; gekricht jekricht=bekommen ; zwanzich=zwanzig ; warnleuchtn=Warnleuchten ; baka=Baken ; mitfahra=mitfahren
`);
/** Auch in einer anderen Sprache oder an anderer Stelle ein Wort : nur im Satz, der schon Mundart ist. */
const SCHWACH = liste(`

 mor=wir ; mä=wir ; mer=wir ; of=auf ; et=es ; ka=kann ; nu=nun ;
 ä=ein ; des dees=das ; mei=mein ; mai=mein ; ko=kann ; schaff=mach ; send=sind ; wa=wir ; ma=mal ; sei=seine ;
 hot=hat ; mia=wir ; no=noch ; na=dann ; do=da ; de=die ; di=die ; dr=der ; da=der ; a=ein ; am=am ; i=ich ; end=Ende ; si=sich ; se=sie ; es=es ; is=ist ; so=so ; han=haben ; hen=haben ; hatt=hat ; wo=die ; scho=schon ; au=auch ; aa=auch ; ja=ja ; nachert=dann ; olls=alles ; mim=mit dem ; d=die ; s=es ; vom=vom ; is=ist
`);
delete SCHWACH.da; delete SCHWACH.wo; delete SCHWACH.a; if (SCHWACH.ma !== "mal") delete SCHWACH.ma;   // « da » ist meist « da », « wo » meist « wo »
const VOR = "(ab|an|auf|aus|ein|her|hin|hoch|mit|nach|rein|raus|um|vor|weg|zu|zruck|zurück|runter|rum)?";
const GE = new RegExp(`^${VOR}g((?:[bdfghjkmpqstvwz]|sch).{2,})$`, "i"), JE = new RegExp(`^${VOR}je(.{3,})$`, "i"), NIE_GE = /^(?:gmbh|gps|gbf|gbr|gvo|gwg|gps\w*)$/i, NIE_JE = /^(?:je|jed\w*|jetzt|jeman\w*|jewei\w*|jemals|jena|jens|jenni\w*|jeans|jersey)$/i;
/** Laute, die sich verschieben (MA-1, 25.12.) : gilt nur, wenn dabei ein Wort herauskommt, das hier jemand kennt. « aufjabe » → « aufgabe », « vajessen » → « vergessen », « bsetzt » → « besetzt », « agstellt » → « angestellt ». */
const LAUTE = [[/sch(?=[td])/g, "s"], [/^(.*)sd(?=e)/, "$1st"], [/tsch$/, "tig"], [/onga?$/, "ungen"], [/^zr[uü]ck/, "zurück"], [/j/g, "g"], [/^va(?=[bdfgjklmnstz])/, "ver"], [/ch$/, "g"], [/^b(?=[dfgkmnstwz])/, "be"], [/^a(?=g)/, "an"], [/^(ab|an|auf|aus|ein|mit|vor|zu)g(?=[^aeiou])/, "$1ge"], [/^g(?=[bdfhjkmpqstvwz])/, "ge"], [/a$/, "er"], [/a$/, "en"], [/e$/, "en"]];
const ALLTAG = new Set("lappen wagen kasten kleinwagen kastenwagen zwischen fertig zeiten meisten kosten jahren karten hallen schaden laden garten boden ofen vergessen gestern ganze ganzen ganzes gegen gegeben gesagt gesund reagiert abgelegt abgegeben aufgegeben gegangen gelegen gesehen gemeldet krankgeschrieben besetzt bestellt angestellt eingestellt aufgabe aufgaben genommen genehmigt umgezogen gut gross gerade garantiert morgen fertig wenig zwanzig richtig wichtig ruhig fahren fragen sagen eintragen angetragen jemand geschrieben aufgeschrieben angerufen gekriegt".split(" "));
const lautWort = (k) => { let l = [k]; for (const [re, neu] of LAUTE) l = [...new Set(l.flatMap((w) => [w, w.replace(re, neu)]))]; return l.slice(1).map((w) => [w, flach(w)]).filter(([, f]) => ALLTAG.has(f) || wortBekannt(f)).sort((a, b) => Math.abs(a[0].length - k.length) - Math.abs(b[0].length - k.length)).map(([w]) => w)[0] || null; };
const ende = (w) => w.replace(/a$/, "en").replace(/([bdfghkmprstwzl])n$/, "$1en");
function wort(w) {
  let k = w.toLowerCase(), m; if (/[a-zß]tach$/.test(k) && k.length > 5) { k = k.replace(/tach$/, "tag"); return wort(k) || k; }
  if ((m = GE.exec(k)) && !NIE_GE.test(k) && /(?:t|n|a|d)$/.test(k)) return `${m[1] || ""}ge${ende(m[2])}`;   // « gfahrn », « abgholt », « hochglada » : kein deutsches Wort beginnt mit « gf », « gh », « gm »
  if ((m = JE.exec(k)) && !NIE_JE.test(k) && (/(?:t|en)$/.test(k) || wortBekannt(flach(`ge${m[2]}`)))) return `${m[1] || ""}ge${m[2].replace(/^j/, "g")}`;   // « jemacht », « abjehakt »
  if (/^(?:krank|gesund)je/.test(k)) return k.replace("je", "ge");
  if (/scht[a-zäöü]/.test(k) && !/(?:misch|wisch|fisch|lösch|tausch|wünsch|herrsch|forsch|rutsch|rausch)t/.test(k)) { k = k.replace(/scht/g, "st").replace(/^b(?=st)/, "be"); if (!/ong(?:a|en)?$/.test(k)) return wort(k) || k; }   // « Mindeschtbestand », « geschtern »
  if (k.length >= 7 && /[a-zäöü]{4}ong(?:a|en)?$/.test(k)) return k.replace(/ong(a|en)?$/, (_, e) => (e ? "ungen" : "ung"));   // « Bestellonga »
  const f = flach(k); if (wortBekannt(f)) return null;
  if (/[bdfghkmprstwzl]n$/.test(k) && k.length >= 5 && wortBekannt(flach(ende(k)))) return ende(k);   // « arbeitn », « schichtn »
  if (/[^aeiou]a$/.test(k) && k.length >= 5 && wortBekannt(flach(ende(k)))) return ende(k);   // « bestella », « stunda »
  return k.length >= 5 && !ALLTAG.has(f) && /j|sch[td]|tsch$|onga?$|^zr[uü]ck|^va|^b[dfgkmnstwz]|^ag|^(?:ab|an|auf|aus|ein|mit|vor|zu)g[lnrw]|[^aeiou]a$/.test(k) && !NIE_JE.test(k) ? lautWort(k) : null;
}
/** Der Satz in Schriftdeutsch. Ohne Mundart kommt er unverändert zurück. */
export function mundart(text, woerter = null) {
  const t = String(text == null ? "" : text); if (!t || t.length > 400 || t.startsWith("⇢")) return t;
  const namen = new Set(Object.values(woerter || {}).flatMap((l) => (Array.isArray(l) ? l : [])).flatMap((n) => flach(n).split(/[^a-z0-9]+/)));
  let stark = 0;
  const isch = t.replace(/\bisch\b(?=\s+(?:bin|abe?|habe?|will|kann|muss|soll|darf|geh|[\p{L}]{3,}e)(?=[\s?!.,]|$))/giu, () => { stark += 1; return "ich"; }).replace(/\b(muss|will|kann|soll|darf|abe|habe|hab|bin|komme|arbeite|wohne|schlafe) isch\b/giu, (_, v) => { stark += 1; return `${v} ich`; }).replace(/\bisch\b/giu, () => { stark += 1; return "ist"; });   // aus Frankreich « ich », aus Schwaben « ist »
  const eins = isch.replace(/[\p{L}]+(?:['’][\p{L}]+)?/gu, (w, i) => {
    const k = w.toLowerCase(); if (k === "hammer" && (/(?:^|\s)(?:der|den|dem|ein|einen|kein|keinen|mein|meinen|unser|unseren|neuen|großen|kleinen|\d+)\s$/iu.test(isch.slice(0, i)) || /^\s+(?:fehlt|weg|ist|is|kaputt|liegt|verloren|und\s+\p{Lu})(?!\p{L})/u.test(isch.slice(i + w.length)))) return w;   /* MA-3 26.12 : das Werkzeug, nicht « haben wir » */ if (/^h(?:ie|i|ee)$/.test(k) && /(?:^|\s)(?:wo|wohin|do|da|dort)\s/iu.test(isch.slice(0, i))) { stark += 1; return "hin"; } if (w === "oda" && /^\s+(?:steht|is|ist|noch|net|nich|nicht|schon|braucht|muss|kommt|doch|erst|feit|was|wer|wie)\b/iu.test(isch.slice(i + w.length))) { stark += 1; return "oder"; }   /* klein geschrieben mitten im Satz : nie Oda */ if (/^\p{Lu}{2,3}$/u.test(w) || namen.has(flach(w)) || isch[i - 1] === "-" || isch[i + w.length] === "-") return w;
    if (/^\p{L}['’]\p{Lu}/u.test(w)) { stark += 1; return `${/^z/iu.test(w) ? "in" : "die"} ${w.slice(2).replace(/^Ei(?=weis|trag|kauf|teil)/u, "Ein")}`; }   // « d'Elif », « d'spätschicht »
    const nn = /^(.{2,})['’]n$/.exec(k); if (nn) { stark += 1; const g = nn[1]; return Object.hasOwn(STARK, g) ? STARK[g] : g === "hot" ? "hat" : wort(g) || w.slice(0, -2); }   // « steht'n », « hot'n »
    const zu = Object.hasOwn(STARK, k) ? STARK[k] : wort(w); if (zu == null || zu === undefined) return w; stark += 1; return /^\p{Lu}/u.test(w) && zu ? zu[0].toUpperCase() + zu.slice(1) : zu;
  });
  const gekommen = (x) => x.replace(/\b(scho|schon|scho no) (?:komma|kommen)\b(?=\s*(?:$|[?!.,]|wo\b|oder\b))/giu, "$1 gekommen");
  if (!stark) return t.replace(/\b(sag|sagt|gib|schreib) alle bescheid\b/giu, "$1 allen Bescheid");
  return gekommen(eins).replace(/\bmir (?=(?:ham|haben|hend|wellet|wollen|brauchen|sind|müssen|fahren)\b)/giu, "wir ").replace(/(^|\s)s (?=\p{L}{4,})/giu, "$1das ").replace(/(^|[\s,])([\p{L}]{1,8})(?=[\s,?!.]|$)/gu, (alles, vor, w) => (!namen.has(flach(w)) && Object.hasOwn(SCHWACH, w.toLowerCase()) ? `${vor}${SCHWACH[w.toLowerCase()]}` : alles)).replace(/\b(sag|sagt|gib|schreib) alle bescheid\b/giu, "$1 allen Bescheid").replace(/\s{2,}/g, " ").trim();
}
