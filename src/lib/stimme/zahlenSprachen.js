// ============================================================
//  ZAHLEN, WIE SIE GESAGT WERDEN (FONCTIONS-2, 24.12.2026) — Vosk schreibt « de sept heures à quinze heures trente », Josan liest « de 7h à 15:30 ».
//  Französisch, Englisch, Türkisch, Polnisch, Rumänisch. PUR. Uhrzeiten, Beträge, Tage mit Monat (« du quatre au huit janvier » → « du 4.1. au 8.1. »), Größen.
//  « un », « one », « bir », « jeden » allein bleiben Wörter : es sind meist Artikel.
// ============================================================
const paare = (s) => Object.fromEntries(s.split(" ").map((x) => { const [w, n] = x.split("="); return [w, Number(n)]; }));
const Z = {
  fr: paare("zéro=0 un=1 une=1 deux=2 trois=3 quatre=4 cinq=5 six=6 sept=7 huit=8 neuf=9 dix=10 onze=11 douze=12 treize=13 quatorze=14 quinze=15 seize=16 vingt=20 trente=30 quarante=40 cinquante=50 soixante=60 cent=100 cents=100 mille=1000 premier=1"),
  en: paare("zero=0 one=1 two=2 three=3 four=4 five=5 six=6 seven=7 eight=8 nine=9 ten=10 eleven=11 twelve=12 thirteen=13 fourteen=14 fifteen=15 sixteen=16 seventeen=17 eighteen=18 nineteen=19 twenty=20 thirty=30 forty=40 fifty=50 sixty=60 seventy=70 eighty=80 ninety=90 hundred=100 thousand=1000 first=1 second=2 third=3 fourth=4 fifth=5 sixth=6 seventh=7 eighth=8 ninth=9 tenth=10 eleventh=11 twelfth=12 thirteenth=13 fourteenth=14 fifteenth=15 sixteenth=16 seventeenth=17 eighteenth=18 nineteenth=19 twentieth=20 thirtieth=30"),
  tr: paare("sıfır=0 bir=1 iki=2 üç=3 dört=4 beş=5 altı=6 yedi=7 sekiz=8 dokuz=9 on=10 yirmi=20 otuz=30 kırk=40 elli=50 altmış=60 yetmiş=70 seksen=80 doksan=90 yüz=100 bin=1000"),
  pl: paare("zero=0 jeden=1 dwa=2 trzy=3 cztery=4 pięć=5 sześć=6 siedem=7 osiem=8 dziewięć=9 dziesięć=10 jedenaście=11 dwanaście=12 trzynaście=13 czternaście=14 piętnaście=15 szesnaście=16 siedemnaście=17 osiemnaście=18 dziewiętnaście=19 dwadzieścia=20 trzydzieści=30 czterdzieści=40 pięćdziesiąt=50 sześćdziesiąt=60 siedemdziesiąt=70 osiemdziesiąt=80 dziewięćdziesiąt=90 sto=100 dwieście=200 trzysta=300 czterysta=400 pięćset=500 sześćset=600 siedemset=700 osiemset=800 dziewięćset=900 tysiąc=1000 pierwszej=1 drugiej=2 trzeciej=3 czwartej=4 piątej=5 szóstej=6 siódmej=7 ósmej=8 dziewiątej=9 dziesiątej=10 jedenastej=11 dwunastej=12 trzynastej=13 czternastej=14 piętnastej=15 szesnastej=16 siedemnastej=17 osiemnastej=18 dziewiętnastej=19 dwudziestej=20 pierwszego=1 drugiego=2 trzeciego=3 czwartego=4 piątego=5 szóstego=6 siódmego=7 ósmego=8 dziewiątego=9 dziesiątego=10 jedenastego=11 dwunastego=12 trzynastego=13 czternastego=14 piętnastego=15 szesnastego=16 siedemnastego=17 osiemnastego=18 dziewiętnastego=19 dwudziestego=20 trzydziestego=30"),
  ro: paare("zero=0 un=1 unu=1 o=1 una=1 doi=2 două=2 trei=3 patru=4 cinci=5 șase=6 șapte=7 opt=8 nouă=9 zece=10 unsprezece=11 doisprezece=12 douăsprezece=12 treisprezece=13 paisprezece=14 cincisprezece=15 șaisprezece=16 șaptesprezece=17 optsprezece=18 nouăsprezece=19 douăzeci=20 treizeci=30 patruzeci=40 cincizeci=50 șaizeci=60 șaptezeci=70 optzeci=80 nouăzeci=90 sută=100 sute=100 mie=1000 mii=1000"),
};
/** Türkisch hängt « von / bis / um » an die Zahl : « yediden üçe kadar ». */
for (const [w, n] of Object.entries({ ...Z.tr })) { const v = [...w].reverse().find((c) => "aeıioöuü".includes(c)), d = "aıou".includes(v), hart = /[çfhkpsşt]$/.test(w), vokal = /[aeıioöuü]$/.test(w), st = w === "dört" ? "dörd" : w;
  for (const [form, wo] of [[w + (hart ? "t" : "d") + (d ? "an" : "en"), "den"], [st + (vokal ? "y" : "") + (d ? "a" : "e"), "e"], [w + (hart ? "t" : "d") + (d ? "a" : "e"), "de"], [st + (vokal ? "y" : "") + (d ? "ı" : "i"), "i"]]) if (!(form in Z.tr)) Z.tr[form] = [n, wo]; }
const MONATE = {
  fr: "janvier février mars avril mai juin juillet août septembre octobre novembre décembre", en: "january february march april may june july august september october november december",
  tr: "ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık", pl: "stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia", ro: "ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie",
};
const STUNDE = { fr: /^heures?$/, en: /^(o'clock|hours)$/, tr: /^$/, pl: /^$/, ro: /^$/ }, HALB = { fr: "demie", tr: "buçuk" }, ALLEIN = /^(o|unu|una|un|une|one|second|bir|jeden|premier|first)$/;
const MASS = /^(euros?|€|pointure|taille|size)$/;

/** Die Wörter ab i als EINE Zahl : { n, bis, ende } oder null. « seven thirty » sind zwei Zahlen. */
function zahlAb(w, i, sprache) {
  const T = Z[sprache]; let ganz = 0, teil = null, frei = 1000, j = i, ende = "";
  for (; j < w.length; j++) {
    const k = w[j]; if (/^(et|and|și)$/.test(k) && teil !== null && w[j + 1] in T && (sprache === "en" ? teil % 100 === 0 : teil % 10 === 0)) continue;
    let v = T[k], an = ""; if (v === undefined) break; if (Array.isArray(v)) [v, an] = v;
    if (v === 1000) { ganz += (teil || 1) * 1000; teil = null; frei = 1000; }
    else if (v === 100) { if (teil !== null && teil > 9) break; teil = (teil || 1) * 100; frei = 100; }
    else if (sprache === "fr" && v === 20 && teil !== null && teil % 100 === 4) { teil += 76; frei = 20; }   // quatre-vingt
    else if (sprache === "fr" && teil !== null && v >= 10 && v < 20 && (teil % 100 === 60 || teil % 100 === 80)) { teil += v; frei = v === 10 ? 10 : 1; }
    else if (sprache === "fr" && teil !== null && frei === 10 && teil % 10 === 0 && v >= 7 && v <= 9) { teil += v; frei = 1; }   // dix-sept
    else { if (v >= frei) break; teil = (teil || 0) + v; frei = v >= 100 ? 100 : v >= 20 && v % 10 === 0 ? 10 : v === 10 && sprache !== "en" && sprache !== "pl" ? 10 : 1; }
    if (an) { ende = an; j++; break; }
  }
  return j === i || (teil === null && !ganz) ? null : { n: ganz + (teil || 0), bis: j, ende, allein: j === i + 1 && ALLEIN.test(w[i]) };
}

/** Der gehörte Text mit Ziffern, wo Josan Ziffern liest. Andere Sprache : unverändert. */
export function zahlenSchreiben(text, sprache) {
  const T = Z[sprache], roh = String(text || ""); if (!T) return roh;
  const w = roh.split(/\s+/).flatMap((x) => (sprache === "fr" && x.includes("-") && x.split("-").every((y) => y in T || y === "et") ? x.split("-") : [x])).filter(Boolean), monate = MONATE[sprache].split(" ");
  const aus = [], uhr = (h, m) => `${h}:${String(m).padStart(2, "0")}`; let offen = [];   // `offen` : Stellen, die noch auf ihren Monat warten (« du 4 au 8 janvier »)
  for (let i = 0; i < w.length;) {
    if (sprache === "en" && w[i] === "half" && w[i + 1] === "past") { const z = zahlAb(w, i + 2, sprache); if (z) { aus.push(uhr(z.n, 30)); i = z.bis; continue; } }
    if (sprache === "pl" && w[i] === "wpół" && w[i + 1] === "do") { const z = zahlAb(w, i + 2, sprache); if (z) { aus.push(uhr(z.n - 1, 30)); i = z.bis; continue; } }
    if (sprache === "en" && w[i] === "of" && offen.length && offen.at(-1).nach === i && monate.includes(w[i + 1])) { offen.at(-1).nach = ++i; }
    const m = monate.indexOf(w[i]); if (m >= 0 && offen.length && i === offen.at(-1).nach) { for (const o of offen) aus[o.stelle] = `${o.n}.${m + 1}.`; offen = []; i++; continue; }
    if (sprache === "en" && m >= 0) { const z = zahlAb(w, i + 1, sprache); if (z && z.n >= 1 && z.n <= 31) { aus.push(`${z.n}.${m + 1}.`); i = z.bis; continue; } }   // january fourth
    const z = zahlAb(w, i, sprache); if (!z) { aus.push(w[i++]); continue; }
    let j = z.bis; if (sprache === "ro" && w[j] === "de" && MASS.test(w[j + 1] || "")) j++; const stunde = STUNDE[sprache].test(w[j] || "");
    if (stunde) j++;
    const halb = HALB[sprache] && (w[j] || "").startsWith(HALB[sprache]) ? w[j].slice(HALB[sprache].length) : null;   // « yedi buçuktan »
    if (z.n <= 24 && halb !== null) { aus.push(uhr(z.n, 30) + (halb ? `'${halb}` : "")); i = j + 1; continue; }
    if (sprache === "fr" && stunde && w[j] === "et" && w[j + 1] === "demie") { aus.push(uhr(z.n, 30)); i = j + 2; continue; }
    if (z.n <= 24 && !z.ende && !MASS.test(w[j] || "") && (stunde || sprache !== "fr")) { const y = zahlAb(w, j, sprache); if (y && y.n < 60 && y.n >= 10 && y.n % 5 === 0 && !MASS.test(w[y.bis] || "") && monate.indexOf(w[y.bis]) < 0) { aus.push(uhr(z.n, y.n) + (y.ende ? `'${y.ende}` : "")); i = y.bis; continue; } }
    if (z.allein && !stunde && !MASS.test(w[j] || "") && monate.indexOf(w[j]) < 0) { aus.push(w[i++]); offen = offen.filter((o) => i - o.nach <= 4); offen.push({ stelle: aus.length - 1, nach: i, n: z.n }); continue; }
    const tag = z.n >= 1 && z.n <= 31 && !stunde; aus.push(String(z.n) + (stunde && sprache === "fr" ? "h" : "") + (z.ende ? `'${z.ende}` : "")); i = j;
    if (tag) { offen = offen.filter((o) => i - o.nach <= 4); offen.push({ stelle: aus.length - 1, nach: i, n: z.n }); }
  }
  return aus.join(" ");
}
