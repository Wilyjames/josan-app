// 25.12.2026 — josan:stimme_ohr_1225. Was das neue Ohr in diesem Haus erwarten darf : die Sätze der zweiten Runde (hausSprache.js), das Satzbuch (so fragen Leute wirklich), der Katalog und die Bitten der Baustelle, gesprochene Tage.
// Namen kommen nur von dem Schirm, der sie schon zeigt. Rein, ohne Netz, ohne Speicher.
import { hausListe } from "./hausSprache.js";
import { SATZBUCH } from "../assistent/satzbuch1225.js";
import { ohrSaetze } from "../assistent/ohrSaetze1224.js";
const EINER = " ein zwei drei vier fünf sechs sieben acht neun".split(" "), BIS19 = "null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn".split(" "), ZEHNER = "  zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig".split(" ");
export const zahlGesagt = (n) => (n < 20 ? BIS19[n] : n < 100 ? `${n % 10 ? EINER[n % 10] + "und" : ""}${ZEHNER[Math.floor(n / 10)]}` : n < 1000 ? `${n < 200 ? "ein" : EINER[Math.floor(n / 100)]}hundert${n % 100 ? zahlGesagt(n % 100) : ""}` : String(n));
const kleinSatz = (s) => String(s).toLowerCase().normalize("NFC").replace(/\d+/g, (z) => ` ${zahlGesagt(Number(z))} `).replace(/[^a-zäöüß ]+/g, " ").replace(/\s+/g, " ").trim();
const ORDN = [..."ersten zweiten dritten vierten fünften sechsten siebten achten neunten zehnten elften zwölften".split(" "), ...Array.from({ length: 7 }, (_, i) => `${BIS19[13 + i]}ten`), ...Array.from({ length: 12 }, (_, i) => `${zahlGesagt(20 + i)}sten`)], MONATE = "januar februar märz april mai juni juli august september oktober november dezember".split(" ");
//  Die erfundenen Namen im Satzbuch stehen für irgendeinen Namen.
const ORT = /\b(?:gleis |bahnhof |strecke |haus |pension |baustelle )?(?:musterstadt|modellingen|probeheim|beispielhausen|testdorf|übungstal|musterhausen|musterheim|beispiel(?:dorf|heim|stadt)|probe(?:dorf|stadt)|muster(?:dorf|tal))(?: (?:tunnel|bahnhof|strecke|gbf|güterbahnhof|hbf|nord|süd|ost|west))?\b/g, PERSON = /\b(?:enno|elif|cleo|dario|arvid|falk|linus|joris|ida|jaro|alba|bruno|sandmark|brachfeld|demowski|tannreich|fernbach|fantasius|erfunden|testmann|probst|musterfeld|übungsberg)\b/g;
const wort = (x) => kleinSatz(x).split(" ").filter((y) => y.length > 1);
let merk = { schluessel: null, haus: null };
/** `namen` : { personen, baustellen, haeuser } → { saetze, klassen: [[Wort, Klasse]], liste } ; `liste.zurueck` schreibt die Namen richtig. */
export function ohrHaus(namen) {
  const n = namen || {}, personen = Array.isArray(n.personen) ? n.personen : [], orte = [...(Array.isArray(n.baustellen) ? n.baustellen : Array.isArray(n.orte) ? n.orte : []), ...(Array.isArray(n.haeuser) ? n.haeuser : [])], schluessel = JSON.stringify([personen, orte]);
  if (merk.schluessel === schluessel) return merk.haus;
  const liste = hausListe({ personen, orte }, () => true), klassen = new Map(), P = [], O = [];
  for (const o of orte) { const w = wort(o); if (w[0] && w[0].length > 3) { klassen.set(w[0], "{O}"); O.push(w[0]); } }
  for (const p of personen) { const w = wort(p); for (const x of w) if (x.length > 2) klassen.set(x, "{P}"); if (w.length) P.push(w[0], w.join(" ")); }
  //  Ein einzelner Name (« enno », « testdorf ») bekommt seine Schreibweise zurück ; ganze Namen richtet schon die Liste.
  const gross = new Map(); for (const x of [...orte, ...personen]) for (const y of String(x).replace(/\([^)]*\)/g, " ").split(/[^\p{L}-]+/u)) if (klassen.has(kleinSatz(y)) && y !== y.toLowerCase()) gross.set(kleinSatz(y), y);
  const zurueck = (t) => liste.zurueck(t).split(" ").map((x) => gross.get(x) || x).join(" ");
  let i = 0, j = 0; const saetze = [...liste.saetze.map(kleinSatz)];
  for (const s of [...SATZBUCH.split("\n").flatMap((z) => z.replace(/^[\w-]+:\s*/, "").split("|")), ...ohrSaetze("de")]) { let ohne = false; const t = kleinSatz(s).replace(ORT, () => (O.length ? O[i++ % O.length] : (ohne = true, "")) ).replace(PERSON, () => (P.length ? P[j++ % P.length] : (ohne = true, ""))); if (t && !ohne) saetze.push(t); }
  for (const [k, o] of ORDN.entries()) for (const [m, x] of [[k % 12, "am"], [(k + 5) % 12, "vom"], [(k + 9) % 12, "ab dem"]]) { saetze.push(`${x} ${o} ${MONATE[m]}`); saetze.push(`${x} ${o} ${ORDN[m]}`); if (x === "vom") saetze.push(`vom ${o} bis zum ${ORDN[(k + 3) % 31]} ${MONATE[m]}`); }
  for (let z = 0; z < 60; z++) saetze.push(`um ${zahlGesagt(z % 24)} uhr ${zahlGesagt(z)}`);
  merk = { schluessel, haus: { saetze: saetze.filter(Boolean), klassen: [...klassen], liste: { zurueck, gleich: liste.gleich } } }; return merk.haus;
}
