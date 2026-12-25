// ============================================================
//  SO REDEN DIE LEUTE AUF DER BAUSTELLE (MA-1, 25.12.2026, 40 geschriebene und 40 diktierte Sätze, Stand Zug 44). Nach Gruppen von Wörtern, nie nach
//  einem ganzen Satz : wer frei HABEN WILL, stellt einen Antrag (« kann ich am Dienstag frei bekommen », « need day off friday ») ; wer fragt, ob er
//  frei HAT, bekommt seinen Plan. PUR : hier wird nichts gelesen und nichts geschrieben ; der Satz öffnet dieselbe Karte wie immer. `null` : der bisherige Weg.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { tagGesagt, zahlWert } from "./maFrage1225.js";

const re = (q) => new RegExp(q, "iu"), E = "(?![\\p{L}])", A = "(?:^|[\\s,.!?])";
const TAGE = [["montag", "lundi", "monday", "mo"], ["dienstag", "mardi", "tuesday", "di"], ["mittwoch", "mercredi", "wednesday", "mi"], ["donnerstag", "jeudi", "thursday", "do"], ["freitag", "vendredi", "friday", "fr"], ["samstag", "samedi", "saturday", "sa"], ["sonntag", "dimanche", "sunday", "so"]];
const DEUTSCH = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const MONATE = [["Januar", "januar|janvier|january"], ["Februar", "februar|février|fevrier|february"], ["März", "märz|maerz|mars|march"], ["April", "april|avril"], ["Mai", "mai|may"], ["Juni", "juni|juin|june"], ["Juli", "juli|juillet|july"], ["August", "august|août|aout"], ["September", "september|septembre"], ["Oktober", "oktober|octobre|october"], ["November", "november|novembre"], ["Dezember", "dezember|décembre|decembre|december"]];
const ZAHL = { ein: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, vierzehn: 14, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, one: 1, two: 2, three: 3, four: 4, five: 5 };

const FREI = re(`${A}(?:frei|freien?\\s+tage?|urlaub|day\\s+off|days\\s+off|off|holidays?|congés?|vacances)${E}`);
const WILL = re(`${A}(?:(?:kann|kan|könnt?e?|darf|dürfte?|möchte?|will|würde?)\\s+(?:ich|i)|ich\\s+(?:möchte?|will|brauche?|hätte|würde)|brauche?|(?:can|could|may)\\s+i|i\\s+(?:need|want|would\\s+like)|need|want|je\\s+(?:veux|voudrais|peux|pourrais)|puis\\s*-?\\s*je|(?:j['’]\\s*ai|ai)\\s+besoin)${E}`);
/** Fragen nach dem Stand, ein Kollege, verneint, früher gehen, Überstunden : andere Wege. */
const ANDERS = re(`${A}(?:wann|warum|wieso|wer|wie|wo|was|when|why|who|how|quand|pourquoi|combien|nicht|nich|kein\\p{L}*|not|pas|kollege\\p{L}*|früher|frueher|später|spaeter|halb\\p{L}*|überstunden|ueberstunden|genehmigt|resturlaub|storn\\p{L}*|zurück|verschieben|statt|zeig\\p{L}*|geld|urlaubsgeld|platz|stunden?|minuten?)${E}`);

/** Der Tag, eindeutig ausgerechnet, wo die Woche genannt ist. → « am 23.12. » · « am Dienstag » · « morgen » · « im Februar » · "" (keiner) · null (mehrere : nicht raten) */
function tag(s, jetzt) {
  const heute = berlinTag(jetzt), kurz = (iso) => `${Number(iso.slice(8, 10))}.${Number(iso.slice(5, 7))}.`;
  const da = TAGE.flatMap((w, i) => (re(`${A}(?:${w.slice(0, 3).join("|")})s?${E}`).test(s) ? [i] : [])), zahlen = s.match(/\b\d{1,2}\.(?:\s*\d{1,2}\.?)?(?=$|[\s,?!])/gu) || [];
  const monat = MONATE.filter(([, w]) => re(`${A}(?:${w})${E}`).test(s)).map(([m]) => m);
  const zwei = /\b(\d{1,2})\.\s*(?:und|bis|\+|-)\s*(?:zum\s+)?(\d{1,2})\.(?=\s+\D|$)/iu.exec(s); if (zwei && !da.length && !monat.length && zahlen.length === 2 && Number(zwei[1]) >= 1 && Number(zwei[2]) <= 31 && Number(zwei[1]) >= Number(heute.slice(8, 10)) && (Number(zwei[2]) === Number(zwei[1]) + 1 || /bis|-/iu.test(zwei[0]) && Number(zwei[2]) > Number(zwei[1]))) { const mo = Number(heute.slice(5, 7)); return `vom ${Number(zwei[1])}.${mo}. bis ${Number(zwei[2])}.${mo}.`; }   // « am 23. und 24. » : zwei Tage hintereinander, in diesem Monat
  if (da.length > 1 || monat.length > 1 || zahlen.length > 1 || re(`${A}(?:bis|jusqu\\S*|until|till|to)${E}`).test(s)) return null;
  if (zahlen.length || /\b\d{1,2}\s+(?:\p{L}+)/u.test(s) && monat.length && !/\b\d{1,2}\s+(?:tage?|jours?|days?|wochen?|semaines?|weeks?)/iu.test(s)) return null;   // ein Datum lesen schon die alten Wege
  if (da.length) { const naechste = re(`${A}(?:nächste\\S*\\s+woche|naechste\\S*\\s+woche|kommende\\S*\\s+woche|next\\s+week|(?:la\\s+)?semaine\\s+prochaine)${E}`).test(s); if (!naechste) return `am ${DEUTSCH[da[0]]}`; const wt = (new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7; return `am ${kurz(berlinTagPlus(heute, 7 - wt + da[0]))}`; }
  if (monat.length) return `im ${monat[0]}`;
  if (re(`${A}(?:übermorgen|uebermorgen|après\\s*-?\\s*demain)${E}`).test(s)) return "übermorgen"; if (re(`${A}(?:morgen|tomorrow|demain)${E}`).test(s)) return "morgen"; if (re(`${A}(?:heute|today|aujourd\\S*)${E}`).test(s)) return "heute";
  return "";
}
function wunsch(s, jetzt) {
  if (!FREI.test(s) || !WILL.test(s) || ANDERS.test(s)) return null; const t = tag(s, jetzt); if (t == null) return null;
  const m = new RegExp(`${A}(\\d{1,2}|${Object.keys(ZAHL).join("|")})\\s+(?:freie\\s+)?(?:tage?|jours?|days?)${E}`, "iu").exec(s), n = m ? Number(m[1]) || ZAHL[m[1].toLowerCase()] : 0;
  const wo = new RegExp(`${A}(\\d{1,2}|${Object.keys(ZAHL).join("|")})\\s+(?:wochen?|semaines?|weeks?)${E}`, "iu").exec(s), nw = wo ? Number(wo[1]) || ZAHL[wo[1].toLowerCase()] : 0;
  if (/^im /u.test(t)) return nw ? `Ich möchte ${nw === 1 ? "eine Woche" : `${nw} Wochen`} Urlaub ${t}` : n > 1 ? `Ich möchte ${n} Tage Urlaub ${t}` : null; if (nw) return null; if (n > 1) return null; if (!t) return null;
  const arzt = re(`${A}(?:arzt\\S*|zahnarzt\\S*|doktor|doctor|médecin|medecin)${E}`).test(s); if (!arzt && /\bbrauche?\b/iu.test(s) && /^am \p{L}/u.test(t)) return null;   // « ich brauch am Montag frei » : der alte Weg kann es
  return `Ich möchte Urlaub ${t}${arzt ? " wegen Arzttermin" : ""}`;
}
/** Der Satz kommt schon so in der Karte an ; die eigenen Worte bleiben stehen. */
const eigen = (q) => { const t = q.replace(/[\s.!]+$/u, ""); return `${t[0].toUpperCase()}${t.slice(1)}`; };
const FAHRT = re(`${A}(?:der|unser|mein|bus|the|le)\\s*(?:bus|fahrer|abholer|abholdienst|driver|chauffeur)${E}`), KAM_NICHT = re(`${A}(?:nicht|nich|nit|net|not|noch\\s+nicht|pas)\\s+(?:mehr\\s+)?(?:gekommen|gekomm|da|here|come|came|venu|arrivé)${E}|${A}kommt?\\s+(?:nicht|nich|nit|net)${E}`);
const SCHEIN_DA = re(`${A}(?:hab\\S*|hier|ist|bekommen|gekriegt|fertig|da)${E}`), SCHEIN = re(`${A}(?:krankmeldung|krankenschein|krankschreibung|krankschein|attest)${E}`);
const ESSEN = re(`${A}(?:essen|frühstück\\S*|imbiss|bäcker\\S*|supermarkt|einkaufen|restaurant|kiosk|kantine|döner)${E}`), WO = re(`${A}(?:wo|wohin|gibt\\s+es|gibt['’]?s|where|où)${E}`);

/** « Ist morgen alles klar? » : eine Frage nach der eigenen Schicht, keine Meldung. */
const KLAR = re("^(?:ist|is|passt|läuft|geht)\\s+(?:für\\s+)?(?:(?:heute|morgen|übermorgen|am\\s+\\p{L}+|bei\\s+mir)\\s+)*(?:alles|alle)\\s*(?:klar|gut|bereit|ok|okay|fertig|in\\s+ordnung)?(?:\\s+(?:für\\s+)?(?:heute|morgen|übermorgen|am\\s+\\p{L}+))*\\s*\\??$");
/** « von elf januar bis fünfzehn », « vom 5. februar bis zum 9. » : der Monat steht nur einmal. */
const SPANNE = re(`(?:vo[nm]?|ab)\\s+(\\p{L}{3,}|\\d{1,2})\\.?\\s+(${MONATE.map(([, w]) => w).join("|")})\\s+bis\\s+(?:zum\\s+)?(\\p{L}{3,}|\\d{1,2})\\.?(?=$|[\\s,.!?])(?!\\.?\\s*(?:uhr|${MONATE.map(([, w]) => w).join("|")}))`);

/** @returns null · { satz } · { f: { kopf, mehr, frage, chips } } */
export function arbeiterSatz(roh, { jetzt = new Date() } = {}) {
  const q = String(roh == null ? "" : roh).replace(/\s+/gu, " ").trim(); if (q.length < 6 || q.length > 200) return null; const frag = /\?\s*$/u.test(q);
  const w = wunsch(q, jetzt); if (w) return { satz: w };
  if (re(`${A}wann${E}`).test(q) && re(`${A}wieder\\s+(?:mal\\s+)?frei${E}`).test(q)) return { satz: "Wann habe ich wieder frei?" };
  if (re(`^(?:und\\s+)?(?:wie\\s+hei(?:ß|ss)t|wer\\s+(?:ist|war|is|macht))${E}`).test(q) && re(`${A}(?:sakra|teamleiter\\p{L}*|vorarbeiter\\p{L}*|gruppenleiter\\p{L}*|sicherungsaufsicht)${E}`).test(q)) { const t = tagGesagt(q); if (t && !/Woche/u.test(t)) return { satz: `Mit wem arbeite ich ${t}?` }; if (!t && /^(?:und\s+)?wie/iu.test(q)) return { satz: "Wer ist mein Teamleiter?" }; }   // die Antwort nennt jede Person mit ihrer Funktion
  if (!frag && FAHRT.test(q) && KAM_NICHT.test(q) && !/\bnicht\s+vor\s+\d/iu.test(q)) return { satz: `Problem mit der Fahrt: ${eigen(q)}` };
  if (SCHEIN.test(q) && re(`${A}(?:ja\\s+oder\\s+nein|angekommen|(?:büro|ihr|euch)\\s.*(?:bekommen|gekriegt|da)|(?:bekommen|gekriegt).*büro)${E}`).test(q) && !re(`${A}(?:kein\\p{L}*|muss|brauch\\S*|kolleg\\S*)${E}`).test(q)) return { satz: "Ist mein Krankenschein angekommen?" };
  if (re(`${A}wer${E}`).test(q) && re(`${A}(?:nach\\s+mir|löst\\s+mich\\s+ab|ablösung)${E}`).test(q)) return { f: { kopf: "Wer dich ablöst, steht nicht in deiner App.", mehr: ["Das weiß die Einsatzleitung."], frage: "Soll ich das Büro fragen?", chips: [{ text: "Ja, Büro fragen", frage: "Mein Anliegen: Wer löst mich nach meiner Schicht ab?" }] } };
  if (KLAR.test(q)) { const t = tagGesagt(q) || "morgen"; return { satz: `Was fehlt für meine Schicht ${t}?` }; }
  const spanne = SPANNE.exec(q); if (spanne && FREI.test(q) && !ANDERS.test(q)) { const a = zahlWert(spanne[1]), b = zahlWert(spanne[3]), mo = MONATE.findIndex(([, w]) => re(`^(?:${w})$`).test(spanne[2])) + 1; if (a && b && mo && b > a && b <= 31) return { satz: `Ich möchte Urlaub vom ${a}.${mo}. bis ${b}.${mo}.` }; }
  if (re(`${A}(?:wetter|regen|schnee|regnet|schneit|glatteis)${E}`).test(q) && (frag || re(`${A}(?:oder|wie|wird|gibt|morgen)${E}`).test(q)) && !re(`${A}(?:weiter\\p{L}*|jetzt|stark|aufhören|abbrechen|pause|zu)${E}`).test(q)) return { satz: "Wie wird das Wetter?" };
  if (!frag && SCHEIN.test(q) && SCHEIN_DA.test(q) && !re(`${A}(?:kein\\p{L}*|nicht|noch|wo|wie|wann|wer|muss|brauch\\S*|kolleg\\S*|bis|verloren|verlegt|weg|vergessen|kaputt)${E}`).test(q) && !re(`${A}(?:angekommen|bei\\s+euch)${E}`).test(q)) return { satz: "Hier ist mein Krankenschein" };
  if (WO.test(q) && ESSEN.test(q)) return { f: { kopf: "Das steht nicht in deiner App: Ich kenne keine Läden und keine Restaurants.", mehr: ["Die Adresse deiner Baustelle habe ich. Damit findest du auf der Karte in deinem Telefon, was in der Nähe ist."], chips: [{ text: "Wo ist meine Baustelle?", frage: "Wo ist meine Baustelle?" }] } };
  return null;
}

/** Der Tag, den die Person genannt hat, bleibt im umgeschriebenen Satz : « Wer ist am Dienstag mit mir im Team? » wird nie eine Frage nach heute. Eigene Worte nach « : » bleiben unberührt.
 *  Nur ein Tag, den der neue Satz selbst erfunden hat (« heute », « morgen »), wird ersetzt ; ist es danach derselbe Satz, war er schon gut : `null`. */
export function tagBleibt(r, q) {
  if (/\bdiesen Monat\b/u.test(r.satz) && !/:\s/u.test(r.satz)) { const m = MONATE.filter(([, w]) => re(`${A}(?:${w})${E}`).test(q)).map(([x]) => x); if (m.length === 1) return { ...r, satz: r.satz.replace("diesen Monat", `im ${m[0]}`) }; }   // « wieviel Stunden hab ich November » ist nie dieser Monat
  if (/:\s/u.test(r.satz) || !/\b(?:heute|morgen)\b/iu.test(r.satz) || /\b(?:heute|morgen|gestern|jetzt)\b/iu.test(q)) return r;
  const t = tagGesagt(q); if (!t || t === "heute" || t === "morgen") return r;
  const satz = r.satz.replace(/\b(?:heute|morgen)\b/iu, t).replace(/^\p{Ll}/u, (x) => x.toUpperCase()), platt = (x) => x.toLowerCase().replace(/[\s?.!]+/gu, " ").trim();
  return platt(satz) === platt(q) ? null : { ...r, satz };
}
