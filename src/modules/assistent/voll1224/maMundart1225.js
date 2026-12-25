// ============================================================
//  MUNDART UND AKZENT IN DER APP DES MITARBEITERS (MA-3, 25.12.2026, Prüfung von Z0 : 27 von 60 falsch gelesen). PUR.
//  « i ko am dienschdag net, frog da arvid ob er mit mir dauscht » → « ich kann am Dienstag nicht, frag den arvid ob er mit mir tauscht ».
//  Einmal und vor allen Lesern : ① ein zerteiltes Wort der App, ② ein Wort der Mundart, ③ ein Wort der App, das nur hart oder weich gesprochen ist.
//  Ein Wort, das auch in einer anderen Sprache steht (« de », « ma », « no »), wird nur gelesen, wenn der Satz sonst schon Mundart ist.
//  Namen von Kollegen und Orten bleiben, wie sie sind ; der Text nach « : » wird nie geändert.
// ============================================================
const flach = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
/** Sicher Mundart : das Wort gibt es sonst nicht. */
const FEST = { gwen: "gewesen", gwesen: "gewesen", gwä: "gewesen", konn: "kann", mecht: "möchte", möcht: "möchte", woaß: "weiß", woass: "weiß", wia: "wie", vui: "viel", scho: "schon", göid: "Geld", goid: "Geld", koa: "kein", keen: "kein", hoib: "halb", janz: "ganz", jibts: "gibts", jibt: "gibt", kohle: "Geld", verlorn: "verloren", mim: "mit dem", fertisch: "fertig", feddich: "fertig", ferdich: "fertig", näschde: "nächste", nägschde: "nächste", näxte: "nächste", nägste: "nächste", nächschte: "nächste", woch: "Woche", ned: "nicht", zwoa: "zwei", zwee: "zwei", leit: "Leute", oana: "einer", koana: "keiner", nedd: "nicht", nich: "nicht", nit: "nicht", nischt: "nicht", nemme: "nicht mehr", nimmer: "nicht mehr", mei: "mein", meim: "meinem", dor: "der", dr: "der", dui: "die", uff: "auf", aufm: "auf dem", uffm: "auf dem", ausm: "aus dem", mitm: "mit dem", mitn: "mit dem", oda: "oder", odr: "oder", heid: "heute", heit: "heute", haid: "heute", heint: "heute", geschdern: "gestern", gschdern: "gestern", gestan: "gestern", kimm: "komme", kumm: "komme", kimmst: "kommst", kummt: "kommt", kimmt: "kommt", frog: "frag", froog: "frag", dauscht: "tauscht", dauschen: "tauschen", hob: "habe", hamm: "haben", ham: "haben", homma: "haben wir", hammer: "haben wir", wos: "was", wors: "war es", goht: "geht", gohts: "geht es", gebs: "gib es", weidr: "weiter", weida: "weiter", gannste: "kannst du", kannste: "kannst du", gann: "kann", haste: "hast du", biste: "bist du", zoag: "zeig", zaag: "zeig", hoid: "halt", zoin: "zahlen", zoihn: "zahlen", muass: "muss", kriag: "kriege", griech: "kriege", grieg: "kriege", dahoam: "zu Hause", bscheid: "Bescheid", eusch: "euch", eischntlich: "eigentlich", eigentli: "eigentlich", abzogn: "abgezogen", angegomm: "angekommen", angekomm: "angekommen", rausnehm: "rausnehmen", warets: "waren es", schaffa: "arbeiten", nochad: "nachher", saukalt: "sehr kalt", arschkalt: "sehr kalt", funzt: "funktioniert", kapott: "kaputt", kabutt: "kaputt", kapudd: "kaputt", fuffzig: "fünfzig", fünfzisch: "fünfzig", zwanzisch: "zwanzig", dreissisch: "dreißig", achtzisch: "achtzig", grad: "gerade", net: "nicht", äpp: "App", abb: "App", sin: "sind", san: "sind", sans: "sind es", nua: "nur", bidde: "bitte", dangge: "danke", arweit: "Arbeit", arbeet: "Arbeit", jehts: "geht es", jeht: "geht", jestern: "gestern", jearbeitet: "gearbeitet", ick: "ich", ik: "ich", dat: "das", wat: "was", datt: "das", fria: "früh", friah: "früh", moang: "morgen", moing: "morgen", servus: "", grüezi: "", spääter: "später", spoeter: "später", spoter: "später", speder: "später", nimma: "nicht mehr", sundog: "Sonntag", sunnda: "Sonntag", sundach: "Sonntag", mondog: "Montag", freidog: "Freitag", grank: "krank", feid: "fehlt", brauchan: "brauchen", oan: "einen", nehma: "nehmen", dausch: "tausche", foahr: "fahre", alloa: "allein", koane: "keine", koan: "keinen", kriagt: "gekriegt", vastopft: "verstopft", wieda: "wieder", garbat: "gearbeitet", garbeit: "gearbeitet", dad: "würde", sogs: "sag", sog: "sag", arbeitn: "arbeiten", sprinta: "Sprinter", brauchma: "brauchen wir", hoibe: "halbe", mia: "wir", fuffzisch: "fünfzig", tankt: "getankt", beds: "Bett", stoßtange: "Stoßstange" };
/** Nur, wenn der Satz schon Mundart ist : sonst können es Wörter einer anderen Sprache oder Namen sein. */
const WENN = { i: "ich", mi: "mich", ko: "kann", no: "noch", de: "die", da: null, em: "dem", ma: "mal", a: "eine", host: "hast", wor: "war", ni: "nicht", en: "in", nu: "jetzt", hinta: "hinter", find: "finde", is: "ist" };
const VERB_ICH = /^(?:seh|sehe|hab|habe|bin|kann|will|brauch|brauche|komm|komme|mach|mache|geh|gehe|war|muss|find|finde|weiss|weiß|fahr|fahre|arbeit|arbeite|krieg|kriege|bekomm|bekomme|schaff|möchte|glaub|hatte|soll|darf|versteh|verstehe)$/iu;
/** Zerteilte Wörter, die kein deutscher Satz so nebeneinander sagt. */
const GANZ = ["Sprache", "türkisch", "polnisch", "rumänisch", "Unfall", "Parkplatz", "Warnweste", "Silvester", "Neujahr", "Weihnachten", "Tankstelle", "Tankkarte", "angenommen", "abgelehnt", "bestellen", "bestellt", "bekommen", "Kleinwagen", "Kastenwagen", "Kombi", "Krankenschein", "Krankmeldung", "Handynummer", "Telefonnummer", "Telefon", "Treffpunkt", "Unterkunft", "Baustelle", "Feierabend", "Überstunden", "abgezogen", "Vorschuss", "Werkstatt", "Fahrgemeinschaft", "genehmigt", "verloren", "Heizung", "Schlüssel", "Benachrichtigung", "Leistungsnachweis", "Tankbeleg", "Tankquittung", "Lohnabrechnung", "Abrechnung", "unterschrieben", "unterschreiben", "Nachtschicht", "Frühschicht", "Spätschicht", "arbeiten", "arbeite", "gemacht", "gearbeitet", "gekommen", "gefahren", "getankt", "Besichtigung", "verschieben", "vergessen", "verstehe", "bezahlt", "bezahlen", "beantragen", "Urlaubsantrag", "Schutzbrille", "Handschuhe", "Sicherheitsschuhe", "Nachricht", "Adresse", "Kollege", "Kollegen", "Disposition", "Stundenzettel", "Stundenkonto", "Mitarbeiter", "Führerschein", "Schulung", "Unterweisung", "Einstellungen"];
const ZERTEILT = new Map(GANZ.map((w) => [flach(w), w]));
/** Hart und weich gleich, stumme Laute weg : « granknschein » und « Krankenschein » klingen gleich. Nur für lange Wörter der App. */
const klang = (s) => flach(s).replace(/qu/g, "kf").replace(/kw/g, "kf").replace(/ph|v|w/g, "f").replace(/ck|[gcq]/g, "k").replace(/tz|z/g, "s").replace(/b/g, "p").replace(/d/g, "t").replace(/h/g, "").replace(/ie/g, "i").replace(/ei|ai|ey|ay/g, "Y").replace(/eu|oi/g, "O").replace(/e/g, "").replace(/(.)\1+/g, "$1");
const ZERKLANG = new Map([...GANZ.filter((w) => w.length >= 8).map((w) => [klang(w), w]), [klang("parplatz"), "Parkplatz"]]);
const WEICH = new Map(["Krankenschein", "Tankquittung", "Tankbeleg", "Urlaubsantrag", "Überstunden", "Leistungsnachweis", "Unterkunft", "Baustelle", "Treffpunkt", "Feierabend", "Krankmeldung", "Vorschuss", "Werkstatt", "Dienstag", "Donnerstag", "Heizung", "Schlüssel", "Fahrgemeinschaft", "Handynummer", "Lohnabrechnung", "Nachtschicht", "Frühschicht", "Spätschicht", "Benachrichtigung", "gearbeitet", "angekommen", "genehmigt", "abgezogen", "Wochenende", "Fahrzeug", "Kastenwagen", "Kleinwagen", "Transporter", "Stundenkonto", "Berufsgenossenschaft", "Handschuhe", "Kollegen", "arbeiten", "vergessen", "Quittung", "Unfallbericht"].map((w) => [klang(w), w]));
const TAGE = [["montag", "Montag"], ["dienst", "Dienstag"], ["dinst", "Dienstag"], ["donnerst", "Donnerstag"], ["freit", "Freitag"], ["samst", "Samstag"], ["sonnt", "Sonntag"], ["mittw", "Mittwoch"], ["mond", "Montag"], ["mondd", "Montag"], ["freid", "Freitag"], ["sund", "Sonntag"]];
/** « dienschdag », « mondach », « samschtag » → der Tag ; sonst null. */
function wochentag(f) { const m = /^(\p{L}{3,})(?:ag|ach|och|og|oog)$/u.exec(f); if (!m || f.length > 12) return null; const k = f.replace(/sch(?=[dt])/u, "s").replace(/sd/u, "st"); const t = TAGE.find(([a]) => k.startsWith(a) && /^(?:ag|ach|och|stag|tag|tach|dag|dach|woch|stach|og|oog|tog|dog)?$/u.test(k.slice(a.length))); return t ? t[1] : null; }

/** Ein Satz einer anderen Sprache : « dat », « net », « a » sind dort eigene Wörter, « i'm » hat denselben Strich wie « hab' ». */
const FREMD = /\b(?:i'm|i've|i'll|can't|don't|the|there'?s|my|if|for|who|what|where|when|with|about|gonna|today|tomorrow|est-ce|qu'on|j'ai|c'est|je|mon|ma\s+(?:fiche|paie|voiture)|les|des|une|pour|avec|ce|mi-au|mi-a|nu|sunt|pentru|este|unde|cand|jest|nie|mam|gdzie|kiedy|proszę|hoy|mi|puedo|donde|cuando|bir|için|nerede|yarın|bugün)\b/iu, DEUTSCH = /\b(?:ich|isch|nicht|ned|nix|der|die|das|und|mit|auf|bin|hab|mein|mei|heute|morgen|morgn|wann|wo|dem|den|im|vom|für)\b/iu;

const istFremd = (s) => FREMD.test(s) && !DEUTSCH.test(s);
export const istDeutsch = (s) => !FREMD.test(s) && (DEUTSCH.test(s) || /\b(?:mir|wer|wie|was|wieviel|ist|kann|muss|haben|welche\S*|bitte|nach|von|aus|kein\S*)\b|[äöüß]/iu.test(s));

/** → der Satz in einfachem Hochdeutsch, oder derselbe Text. `namen` : Vornamen und Orte, die bleiben. */
export function mundart(roh, { namen = [] } = {}) {
  const ganz = String(roh == null ? "" : roh); if (!ganz.trim() || ganz.length > 300 || istFremd(ganz)) return ganz;
  const inhalt = /:\s+(?=\S)|["„“«]/u.exec(ganz), grenze = inhalt ? inhalt.index : ganz.length, rest = ganz.slice(grenze), bleibt = new Set(namen.flatMap((n) => flach(n).split(/\s+/u)));
  let T = ganz.slice(0, grenze).split(/\s+/u).filter(Boolean).map((x) => { const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su.exec(x); return { vor: m[1], w: m[2], hin: m[3] }; }); if (!T.length) return ganz;
  const vorher = T.map((t) => t.vor + t.w + t.hin).join(" "), f = (i) => (T[i] ? flach(T[i].w) : "");
  // ① zerteilt
  for (let n = 4; n >= 2; n--) for (let i = 0; i + n <= T.length; i++) { const l = T.slice(i, i + n); if (l.slice(0, -1).some((t) => t.hin) || l.some((t) => !t.w || bleibt.has(flach(t.w)))) continue; const j = l.map((t) => t.w).join(""), z = ZERTEILT.get(flach(j)) || (j.length >= 8 ? ZERKLANG.get(klang(j)) : null); if (z) T.splice(i, n, { vor: l[0].vor, w: z, hin: l[n - 1].hin }); }
  const buchst = (re, w) => { for (let i = 0; i + re.length <= T.length; i++) if (re.every((x, k) => f(i + k) === x)) T.splice(i, re.length, { vor: T[i].vor, w, hin: T[i + re.length - 1].hin }); };
  buchst(["x", "x", "l"], "XXL"); buchst(["x", "l"], "XL"); buchst(["a", "z", "k"], "AZK"); buchst(["l", "n"], "LN"); buchst(["sie", "ben"], "7"); buchst(["p", "s", "a"], "PSA");
  // ② Mundart
  const treffer = T.filter((t) => FEST[t.w.toLowerCase()] !== undefined || wochentag(flach(t.w)) && !/^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/u.test(flach(t.w)) || /\p{L}'\p{L}?$/u.test(t.w)).length, dialekt = treffer > 0 || T.some((t) => /^(?:isch|muaß|wart?n|morgn)$/iu.test(t.w));
  T = T.map((t, i) => {
    const k = t.w.toLowerCase(), g = flach(t.w), setz = (w) => ({ ...t, w }); if (!t.w || bleibt.has(g)) return t;
    if (k === "isch") return setz(VERB_ICH.test(f(i + 1)) || VERB_ICH.test(f(i - 1)) || i === 0 ? "ich" : "ist");
    if (k === "muaß") return setz("muss"); if (g === "et" && /^(?:goht|geht|tut|funktioniert|ging)$/u.test(f(i - 1))) return setz("nicht"); if (g === "sex" && /^(?:bus|kombi|kastenwagen|kleinwagen|transporter)$/u.test(f(i - 1))) return setz("6");
    if ((g === "ab" || g === "abb" || g === "app") && /^(?:die|der|dor)$/u.test(f(i - 1)) && /^(?:in|auf|bei)$/u.test(f(i - 2))) return setz("App");
    if (/^stu?nd$/u.test(g)) return setz(/^(?:halbe?|hoibe?|a|ne|eine|ane)$/u.test(f(i - 1)) ? "Stunde" : /^(?:viel|vui|\d+|zwoa|zwei|drei|vier|paar|wieviel|meine?)$/u.test(f(i - 1)) ? "Stunden" : t.w);
    if (g === "mir" && !T.slice(0, i).some((x) => /^(?:kannst|konnt|kann|konntest|wer|gib|sag|schick|zeig|hilf)/u.test(flach(x.w))) && /(?:en|rn|hn|^ham|^hom|^san|^sin)$/u.test(f(i + 1)) && !/^(?:den|einen|gestern|morgen|dann)$/u.test(f(i + 1)) && dialekt) return setz("wir");
    if (g === "moin") return setz(i ? "morgen" : ""); if (k === "o" && i === T.length - 1 && T.some((x) => /^fang/iu.test(x.w))) return setz("an");
    if (g === "fahrn") return setz("fahren");
    if (g === "hammer" && (/^(?:der|den|ein|einen|mein|meinen|nen|dem|vorschlag|kein|keinen|neuen|\d+)$/u.test(f(i - 1)) || /^(?:weg|kaputt|fehlt|verloren|ist|is|gebrochen|stiel|vergessen)?$/u.test(f(i + 1)))) return t;
    if (Object.hasOwn(FEST, k)) return setz(FEST[k]);
    if (dialekt && Object.hasOwn(WENN, k)) {
      if (k === "da") return setz(/^(?:frag|frog|sag|schreib|gib)$/u.test(f(i - 1)) ? "den" : "da"); if (k === "ma" && /^(?:zoag|zaag|zeig|gib)$/u.test(f(i - 1))) return setz("mir"); if (k === "de" && /^(?:nach|zu)$/u.test(f(i - 1))) return setz("der"); if (k === "en" && !/^(?:der|dr|dem|da)$/u.test(f(i + 1))) return setz("ein"); return setz(WENN[k]);
    }
    const tag = wochentag(g); if (tag && flach(tag) !== g) return setz(tag);
    if (g.length >= 7 && !/^\p{Lu}{2,}$/u.test(t.w)) { const w = WEICH.get(klang(t.w)); if (w && flach(w) !== g) return setz(/^\p{Lu}/u.test(w) ? w : w); }
    if (/^\p{L}{2,}[bdfgkpstz]n$/u.test(k) && k.length >= 5 && dialekt) return setz(`${t.w.slice(0, -1)}en`); if (/^(?:morgn|wartn|plattn)$/u.test(k)) return setz(`${t.w.slice(0, -1)}en`);
    return t;
  }).filter((t) => t.w || t.hin);
  const neu = T.map((t) => t.vor + t.w + t.hin).join(" ").replace(/\s+/gu, " ").replace(/^[\s,.!]+/u, "").trim();
  return neu === vorher || !neu ? ganz : neu + rest;
}

const WAGEN = /\b(kleinwagen|kastenwagen|kombi|transporter|sprinter|bus|lkw)\s+(?:nr\.?\s*)?(\d{1,3}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)(?![\p{L}\d:.,]*\s*uhr)(?![\p{L}\d])/iu;
export const wagenIm = (s) => { const m = WAGEN.exec(s); return m ? m[0] : null; };
const FEIERABEND = /\b(?:feierabend|fertig|schluss|ende|geschafft|heim|nach\s+hause|vorbei|done|finished|fini\S*|termin\S*|bitti|paydos|koniec|fajrant|skonczy\S*|gata)\b/iu, ANDERES = /\b(?:urlaub|frei|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|beleg|quittung|antrag|krank|plan)\b/iu;
const ZAHL = { ten: 10, fifteen: 15, twenty: 20, thirty: 30 };
/** « stau auf der a5 komme 20 min später » → die Karte der Verspätung, mit den Minuten und dem Grund. */
export function spaeterSatz(q) {
  const s = String(q || "").trim().replace(/[\s.!]+$/u, ""), de = /sp[äa]e?ter|verspät/iu.test(s), n = /(\d{1,3}|ten|fifteen|twenty|thirty)\s*min/iu.exec(s);
  if (!de) return n ? `Ich komme heute ${ZAHL[n[1].toLowerCase()] || n[1]} Minuten später` : null;
  if (!/\d|minute|stund|viertel|halb|morgen|tag(?![\p{L}])/iu.test(s)) return null; const m = /^(.*?)[\s,]*(?:ich\s+)?(komme?\s.*)$/iu.exec(s);
  return m ? `Ich ${m[2][0].toLowerCase()}${m[2].slice(1)}${m[1].trim() ? `, ${m[1].trim()}` : ""}` : `Schreib der Disposition: ${s[0].toUpperCase()}${s.slice(1)}`;
}
/** Eine kurze Meldung (« Das Auto ist kaputt ») darf nicht verschlucken, was die Person dazu gesagt hat : Wagen, Teil, Ort, Minuten, Tag. Eine Meldung, die man nicht zurückholt, braucht ihr eigenes Wort. */
export function maTreu(m, q) {
  const s = String(q || "").trim(), viel = s.split(/\s+/u).length > 4, gross = `${s.slice(0, 1).toUpperCase()}${s.slice(1)}`.replace(/[\s.!]+$/u, "");
  if (m === "Das Auto ist kaputt" && viel) return `Am Auto ist ein Schaden: ${gross}`;
  if (m === "Es gab einen Unfall" && /\b(?:rücken|kreuz|knie|schulter|zahn|bauch|hals|kopf)\s+(?:ist\s+|is\s+)?(?:kaputt|hin|weh|tut\s+weh)\b/iu.test(s) && !/\b(?:gefallen|gestürzt|ausgerutscht|unfall|blut\S*|drauf|getroffen|baustelle|arbeit\S*)\b/iu.test(s)) return "Ich bin krank";   // S5 25.12 : ein kranker Rücken ist kein Unfall
  if (m === "Es gab einen Unfall" && /\bblut\s*(?:spend|abnahme|abnehm|test|probe)/iu.test(s)) return `Schreib der Disposition: ${gross}`;
  if (m === "Es gab einen Unfall" && /\b(?:app|handy|tele(?:f|ph)on\w*|phone|portable|tablet|programm)\b/iu.test(s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) && !/\b(?:verletzt|blutet|kopf|kollege)\b/iu.test(s)) return `Schreib der Disposition: ${gross}`;
  if (m === "Ich mache Feierabend" && (!FEIERABEND.test(s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) || ANDERES.test(s))) return null;
  if (/^(?:Das Gerät ist kaputt|Hier fehlt Material)$/u.test(m || "") && viel && /\b\d/u.test(s)) return `Schreib der Disposition: ${gross}`;
  if (/^Ich habe (?:heute|gestern) von /u.test(m || "") && /\b(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|\p{L}+tag|mittwoch)\b|\d\s*(?:std|stunden)\b|\d\.\d/iu.test(s)) return `Schreib der Disposition: ${gross}`;   // « am 3 dezember 10 stunden, nicht 8 » ist nicht « heute von 3 bis 8 »
  if (m === "Ich komme später") return spaeterSatz(s) || m;
  return m;
}
