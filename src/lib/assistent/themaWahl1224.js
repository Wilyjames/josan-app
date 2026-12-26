// ============================================================
//  JOSAN · LE SUJET D'UNE PHRASE NEUVE (S1, 24.12.2026, après l'examen de Z0). PUR.
//  Une règle par phrase ne tient pas : 528 questions jamais vues, 111 justes. Ici la phrase est lue par IDÉES, sans ordre des mots :
//   · chaque sujet (themen1224.js) dit les idées qu'il lui faut et les choses qu'il sait filtrer (personne, véhicule, maison …) ;
//   · chaque mot de la phrase doit s'expliquer : une idée, un nom, un temps, un mot vide. Un mot qui reste sans explication coûte cher ;
//   · un sujet clair est choisi ; deux sujets proches se proposent (« Meinst du … oder …? ») ; sinon null, et rien n'est deviné.
//  L'ancienne lecture prenait le mot le plus proche (« rechnung » → la liste des factures qui manquent) et répondait à côté.
// ============================================================
import { merk } from "./lauf1226.js";
import { normalisieren, monatVon } from "./lesehilfe.js";
import { fastGleich } from "./grammatik.js";
import { THEMEN, IDEEN } from "./themen1224.js";

export const flachWorte = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss")).replace(/(\d)\.(?=\d)/g, "$1§").replace(/[^a-z0-9§]+/g, " ").replace(/§/g, ".").trim();
/** Ce que les gens tapent → le mot écrit. Un mot entier seulement. */
const KURZ = { is: "ist", isn: "ist ein", nich: "nicht", net: "nicht", nit: "nicht", nix: "nichts", ne: "eine", nen: "einen", nem: "einem", ner: "einer", ham: "haben", hams: "haben es", hamma: "haben wir", hab: "habe", wieviel: "wie viel", wieviele: "wie viele", sin: "sind", sind: "sind", ma: "mal", grad: "gerade", grade: "gerade", heut: "heute", drin: "drin", rum: "herum", raus: "raus", fahrn: "fahren", bestelln: "bestellen", zähln: "zaehlen", zahln: "zahlen", kriegn: "bekommen", kriegt: "bekommt", kriegen: "bekommen", kriege: "bekomme", krieg: "bekomme", gekriegt: "bekommen", warn: "waren", fürn: "fuer ein", furn: "fuer ein", inner: "in der", inne: "in die", aufm: "auf dem", ausm: "aus dem", beim: "bei dem", vom: "von dem", zum: "zu dem", zur: "zu der", im: "in dem", am: "am", mim: "mit dem", eig: "eigentlich", jetz: "jetzt", morgn: "morgen", iwo: "irgendwo", penn: "wohnen", pennen: "wohnen", wohn: "wohnen", dies: "dieses", malocht: "gearbeitet", geschafft: "gearbeitet", gekloppt: "gearbeitet", karre: "auto", karren: "autos", kiste: "auto", kohle: "geld", knete: "geld", sprit: "sprit", max: "max", dez: "dezember", nov: "november", okt: "oktober", jan: "januar" };
/** Des mots qui ne disent rien du sujet. */
const LEER = new Set(("kasten mitnimmt davor geworden gehabt herumliegen herumliegt monaten monate lang neue neuer neuen fest steh brief genau ubungs drum haufen falle ausgegangen gerechnet umgekehrt angerufen sich dann jemand jemanden irgendwem wegen weil gewesen seine seinen seiner seinem gleichzeitig durch zuletzt trotzdem zehn mann wochen stimmt ausser tunnel strecke bahnhof nachstes laut mindestens hoechstens hochstens konnten konnte ersten rausgegeben mach wolln wollen verdammt nochmal fertig der die das den dem des ein eine einen einem einer eines und oder aber auch nur schon noch mal bitte denn doch halt so wie was wer wen wem wessen wo wann warum wieso welche welcher welches welchen welchem ist sind war waren sein bin bist wird werden wurde wurden worden wuerde haben habe hat hatte hatten habt gibt gab es er sie ihr ihm ihn ihnen ihre ihrer ihren ihrem ich du wir uns unser unsere unserer unseren unserem mein meine meiner meinen meinem mir mich dir dich man in an auf bei mit von zu fuer fur aus nach ueber uber unter vor im am um als dass wenn ob da dort hier nicht nichts kein keine keiner keinen nein ja oder also mal eigentlich jetzt gerade momentan aktuell derzeit moment insgesamt zusammen alles alle allen aller jeder jede jeden jedes irgendwo irgendwas irgendwer etwas genau ungefaehr ungefahr so etwa circa ca zeig zeige zeigen sag sage sagen nenn nenne nennen gib geben such suche suchen finde finden liste auflisten uebersicht ubersicht brauch brauche braucht brauchen will wollen moechte mochte muss mussen soll sollen kann kann koennen konnen darf durfen wissen weiss kennt kenne steht stehen stehn stand liegt liegen lauft laeuft laufen geht gehen macht machen gemacht tut tun kommt kommen komme gekommen bekommt bekommen bekomme bleibt bleiben ding dinger sache sachen zeug leute leuten person personen mitarbeiter mitarbeitern kollege kollegen firma betrieb chef chefin system app josan wily drin drauf dran dabei damit davon dafuer dafur daran darauf dazu her hin rein raus weg los herum rueber ruber ueberhaupt uberhaupt endlich leider vielleicht bestimmt sicher wirklich ganz sehr viel viele vielen wenig mehr weniger anzahl zahl summe hoch gross klein gut ok okay danke hallo hey mein ich sagt sagen meint meine hier bei schnell kurz nett gibts wars ists mans hats bis ab seit zwischen ohne gegen pro je selbst selber eigenen eigene anderen andere anderer welch solche einzelne einzelnen normalerweise immer nie wieder zurzeit steckt frisst drei zwei vier fuenf sechs erste ersten erster letzte letzten letzter letztes naechste naechsten naechster nachste nachsten nachster dieses diese diesen dieser diesem jahr monat woche tag tage tagen heute morgen gestern uebermorgen ubermorgen vorgestern montag dienstag mittwoch donnerstag freitag samstag sonnabend sonntag wochenende bisher spaeter spater frueh fruh abend nacht mittag vormittag nachmittag uhr zeit zeitraum kw quartal halbjahr weihnachten silvester neujahr feiertag feiertage feiertagen kalenderwoche stk stueck stuck").split(/\s+/));
/** La chose nommée, par sa forme : elle vaut sans aucune liste. */
const DINGE = [
  ["F", /\b(?:bus|kombi|kastenwagen|kleinwagen|transporter|sprinter|caddy|crafter|corsa|vito|ducato|neunsitzer|kleinbus|wagen|auto|fahrzeug) \d{1,4}\b|\b(?!(?:bei|von|fur|mit|zum|zur|der|die|das|und|ist|zu|im|in|am|auf|aus|hat|nr) )[a-z]{1,3} (?!(?:am|im|um|ab|zu|an|in|kw|es|er|du|mo|di|mi|do|fr|sa|so|ca|je|nr|so|ob|bf) )[a-z]{1,2} \d{1,4}e?\b/],
  ["J", /\b[ap] ?\d{3,6}\b|\bprojekt (?!(?:hat|ist|sind|war|lauft|endet|mit|ohne|nummer|nr|und|wird|macht|im|in|am|bis|von|zu|zum|zur|fur|der|die|das|bei|an|auf|noch|schon|kostet|braucht|gibt)\b)[a-z]+(?: (?:eins|zwei|drei|vier|\d+))?\b|\b(?:ubung|uebung|muster) (?:eins|zwei|drei|vier)\b/],
  ["K", /\bkunden? (?:eins|zwei|drei|vier|\d+)\b|\b(?:infrago|db infrago|fwd|fsg)\b|\b[a-z]{3,} (?:ag|gmbh|kg|ohg)\b/],
  ["H", /\b(?:haus|pension|wohnung|hotel|ferienwohnung|apartment|hostel) (?!in\b|an\b|auf\b|zu\b|mit\b|ist\b|oder\b|und\b|noch\b|ohne\b|von\b|der\b|wohnen\b|gibt\b|hat\b|im\b|am\b)[a-z]+\b|\b(?:der|die|das|bei der|in der) pension\b/],
];
const passt = (wort, stamm) => {
  if (stamm.startsWith("*")) return wort.includes(stamm.slice(1).replace(/\*$/, ""));
  if (stamm.endsWith("*")) return wort.startsWith(stamm.slice(0, -1));
  if (wort === stamm) return true;
  if (stamm.length >= 4 && wort.startsWith(stamm) && /^(?:e|n|s|en|er|es|em|ern|se|st|t|te|ten)$/.test(wort.slice(stamm.length))) return true;
  return stamm.length >= 6 && wort.length >= 5 && !wortBekannt(wort) && !/^\d/.test(wort) && Math.abs(wort.length - stamm.length) <= 2 && fastGleich(wort, stamm);
};
let WORTSCHATZ = null;
/** Un mot que la table connaît elle-même n'est pas une faute de frappe (« gearbeitet » n'est pas « bearbeitet », « Kosten » n'est pas « Konten »). */
const BEKANNT = new Map();
export const wortBekannt = (w) => { if (BEKANNT.has(w)) return BEKANNT.get(w); WORTSCHATZ ||= [Object.values(IDEEN), THEMEN.map((t) => t[2].replace(/@\w+/g, " "))].flat().flatMap((x) => x.split(/[\s|_!+]+/)).filter((x) => x.length > 3); const j = LEER.has(w) || WORTSCHATZ.some((x) => (x.endsWith("*") ? w.startsWith(x.slice(0, -1).replace(/^\*/, "")) : w === x || (w.startsWith(x) && w.length - x.length <= 2))); if (BEKANNT.size > 4000) BEKANNT.clear(); BEKANNT.set(w, j); return j; };
/** Ein Wort, das ein Thema trägt : bekannt, und kein Füllwort. */
export const sachWort = (w) => !LEER.has(w) && w.length > 2 && wortBekannt(w);
/** Une idée (« a|b_c|d* ») dans la phrase → les mots qu'elle explique, ou null. */
function trifft(worte, idee) {
  const aus = [];
  for (const form of idee) for (let i = 0; i + form.length <= worte.length; i++) if (form.every((s, j) => passt(worte[i + j], s))) for (let j = 0; j < form.length; j++) aus.push(i + j);
  return aus.length ? aus : null;
}
const ideeLesen = (s) => s.split("|").flatMap((a) => (a.startsWith("@") ? IDEEN[a.slice(1)].split("|") : [a])).map((a) => a.split("_"));
let FERTIG = null;
const fertig = () => (FERTIG ||= THEMEN.map(([id, dinge, idee, text = "", nur = ""]) => {
  const w = idee.split(/\s+/).filter(Boolean);
  return { id, ma: id.startsWith("ma-"), muss: [...dinge].filter((d, i) => dinge[i + 1] === "!"), darf: new Set(dinge.replace(/!/g, "")), soll: w.filter((x) => !/^[!+]/.test(x)).map(ideeLesen), nie: w.filter((x) => x.startsWith("!")).map((x) => ideeLesen(x.slice(1))), dazu: w.filter((x) => x.startsWith("+")).map((x) => ideeLesen(x.slice(1))), text, nur: nur ? nur.split(",") : null };
}));
/** Chaque idée citée existe (le banc le tient). */
export const themenFehler = () => { try { FERTIG = null; fertig(); return []; } catch (e) { return [String(e)]; } };

/** Les mots de la phrase, les choses nommées et ce qu'elles expliquent. */
export function phraseLesen(...a) { return merk("phraseLesen", a, () => phraseLesenEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function phraseLesenEinmal(text, woerter = null) {
  const roh = flachWorte(text).split(" ").filter(Boolean), worte = roh.flatMap((w) => (Object.hasOwn(KURZ, w) ? flachWorte(KURZ[w]).split(" ") : [w])), dinge = new Map();
  const namen = (liste, d) => { for (const n of liste || []) { const k = flachWorte(String(n).replace(/\([^)]*\)/g, " ")).split(" ").filter((w) => w.length >= 3); worte.forEach((w, i) => { if (!dinge.has(i) && k.some((x) => (w === x || (x.length >= 4 && w === `${x}s`)) && !LEER.has(x) && !/^(?:gbf|hbf|strecke|tunnel|bahnhof|haus|kunde|kunden|projekt|pension|wohnung|bahn|lager)$/.test(x))) dinge.set(i, d); }); } };
  const satz = ` ${worte.join(" ")} `;
  for (const [d, re] of DINGE) for (const m of satz.matchAll(new RegExp(re.source, "g"))) { const i = satz.slice(0, m.index).split(" ").filter(Boolean).length; m[0].split(" ").filter(Boolean).forEach((w, j) => { if (!dinge.has(i + j)) dinge.set(i + j, d); }); }
  // der ganze Name zuerst (« Gleis Beispiel » ist die Baustelle, nicht Beispiel Ben)
  for (const [liste, d] of woerter ? [[woerter.baustellen, "B"], [woerter.haeuser, "H"], [woerter.kunden, "K"], [woerter.projekte, "J"], [woerter.personen, "P"]] : []) for (const n of liste || []) { const k = flachWorte(n).split(" "); if (k.length < 2) continue; for (let i = 0; i + k.length <= worte.length; i++) if (k.every((x, j) => worte[i + j] === x && !dinge.has(i + j))) k.forEach((_, j) => dinge.set(i + j, d)); }
  namen(woerter && woerter.personen, "P"); namen(woerter && woerter.baustellen, "B"); namen(woerter && woerter.kunden, "K"); namen(woerter && woerter.haeuser, "H"); namen(woerter && woerter.artikel, "M");
  return { worte, dinge, arten: new Set(dinge.values()) };
}
/** « Max Muster morgen einplanen », « Can you schedule … » : ein Auftrag, keine Frage. */
const BEFEHL_ENDE = / (?:einplanen|eintragen|austragen|anlegen|loschen|zuweisen|abmelden|krankmelden|stornieren|verschieben|freigeben|umplanen) $|\b(?:planifi\w*|schedule|zaplanowa\w*|planla\w*)\b/, FRAGT = /^ (?:(?:bis|seit|ab|fur) wann|kann ich|konnen wir|darf ich|wer|wen|wem|wessen|was|wo|wohin|wann|wie|wieso|warum|welche\w*|gibt|muss|darf|ist|sind) /;
export const auftragAmEnde = (t) => { const f = ` ${flachWorte(t)} `; return BEFEHL_ENDE.test(f) && !FRAGT.test(f); };
let DARF = null;
/** Das Recht des Profils, vom Katalog gesetzt (index.js) : ein verbotenes Thema weicht einem fast gleich guten erlaubten. */
export const rechtSetzen = (fn) => { DARF = fn; };
const zeitWort = (w) => /^\d+(?:\.\d+)*$/.test(w) || !!monatVon(w) || /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|vor|nach)s?$/.test(w);

/** La phrase → { id, punkte, offen (mots sans explication), zweite } ou null. `ma` : les sujets du Mitarbeiter. */
export function themaWaehlen(text, { woerter = null, ma = false, drole = null } = {}) {
  if (auftragAmEnde(text)) return null; const p = phraseLesen(text, woerter), { worte, dinge, arten } = p, je = new Map();   // ein Mitarbeiter fragt nach jemand anderem : nie die eigene Schicht als Antwort
  for (const t of fertig()) {
    if ((ma && t.id === "ma-f1" && arten.has("P")) || t.ma !== !!ma || (t.nur && !t.nur.includes(drole)) || t.muss.some((d) => !arten.has(d)) || t.nie.some((i) => trifft(worte, i))) continue;
    const erklaert = new Set(dinge.keys()); let punkte = 0, alle = true;
    for (const s of t.soll) { const w = trifft(worte, s); if (!w) { alle = false; break; } w.forEach((i) => erklaert.add(i)); punkte += 10 + Math.min(12, Math.max(...w.map((i) => worte[i].length))) / 2; }
    if (!alle) continue;
    for (const s of t.dazu) { const w = trifft(worte, s); if (w) { w.forEach((i) => erklaert.add(i)); punkte += 4; } }
    punkte += t.muss.length * 7; for (const d of arten) if (!t.darf.has(d)) punkte -= d === "P" || d === "F" || d === "H" || d === "K" || d === "J" ? 9 : 5;
    const offen = worte.filter((w, i) => !erklaert.has(i) && w.length >= 4 && !LEER.has(w) && !zeitWort(w));
    punkte -= offen.length * 4;
    if (!je.has(t.id) || je.get(t.id).punkte < punkte) je.set(t.id, { id: t.id, punkte, offen, n: t.soll.length + t.muss.length, text: t.text });
  }
  const l = [...je.values()].sort((a, b) => b.punkte - a.punkte); if (!l.length) return null;
  const recht = (t) => !DARF || DARF(t.id, ma ? null : drole), v = recht(l[0]) ? l : [l.find((t) => recht(t) && t.punkte >= l[0].punkte - 6) || l[0], ...l.slice(1)];
  return { ...v[0], darf: recht(v[0]), alle: l.slice(0, 8).map((t) => ({ ...t, darf: recht(t) })), zweite: l.find((t) => t.id !== v[0].id) || null, p };
}
/** Sûr : tout est expliqué, ou presque, et rien d'autre n'est aussi près. */
export const sicher = (t) => !!t && t.punkte >= 10 && (t.offen.length === 0 || (t.offen.length === 1 && t.n >= 2) || (t.offen.length <= 3 && t.n >= 3 && t.punkte >= 26));
/** Le dernier essai, quand rien d'autre n'a compris : une idée longue et claire suffit, un seul mot peut rester. */
export const lose = (t) => !!t && t.darf && !sicher(t) && (t.offen.length <= 1 ? t.punkte >= 9 : t.offen.length <= 2 && t.n >= 2 && t.punkte >= 20);
const NUR_NAME = { F: ["fz-f20/angaben", "fz-f20/werkstatt", "fz-f20/schaden"], H: ["unt-f20/bewohner", "unt-f20/betten", "unt-f20/vertrag"], P: ["plan-f17", "plan-f40", "pers-f30/telefon"], B: ["plan-f47", "plan-f45", "mat-f24"], K: ["wi-f30", "pro-f22"], J: ["pro-f20"], M: ["mat-f23"] };
/** Deux sujets à proposer (« Meinst du … oder …? ») : les meilleurs permis, avec leur clé et les choses nommées. */
export function themenNah(text, opt) {
  const t = themaWaehlen(text, opt), { worte, dinge } = t ? t.p : phraseLesen(text, opt && opt.woerter), namen = {}; for (const [i, d] of dinge) namen[d] = namen[d] ? `${namen[d]} ${worte[i]}` : worte[i];
  if (!t || t.punkte < 2) return opt && opt.ma ? [] : Object.keys(namen).flatMap((d) => NUR_NAME[d] || []).filter((k) => !DARF || DARF(k.split("/")[0], opt && opt.drole)).slice(0, 3).map((k) => ({ id: k.split("/")[0], schluessel: k, namen }));   // nur eine Sache ist genannt : das Übliche zu ihr
  return t.alle.filter((k, i, l) => k.darf && k.punkte >= Math.max(2, t.alle[0].punkte - 12) && l.findIndex((m) => m.id === k.id) === i).slice(0, 4).map((k) => ({ id: k.id, schluessel: k.text ? `${k.id}/${k.text}` : k.id, namen }));
}
/** « ⇢id la phrase », avec la clé du sujet devant quand il en a une ; null quand ce n'est pas sûr. */
export function themaZiel(text, opt, mindestens = 10) {
  const t = themaWaehlen(text, opt); if (!sicher(t) || t.punkte < (t.darf ? mindestens : mindestens && mindestens + (mindestens > 10 ? 8 : 0))) return null;
  return `⇢${t.id} ${t.text ? `${t.text} ` : ""}${String(text).trim()}`;
}
