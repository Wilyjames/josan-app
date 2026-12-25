// WILY · ANTWORTEN STATT ZURÜCKFRAGEN (COORD, 25.12.2026).
// Der Chef, 01:00 : « Wer arbeitet morgen? » kam vom Mikrofon als « Am morgen arbeite » an. Wily hatte den Tag und das Thema, und fragte trotzdem « Meintest du: Wer arbeitet an einem bestimmten Tag? ».
// Hier, ohne KI : eine Frage, die nur LIEST, bekommt sofort die Antwort auf das wahrscheinlichste Thema, mit dem Tag aus dem Satz. Darunter steht, wie Wily sie verstanden hat, und die andere Möglichkeit.
// Ein Auftrag wird hier nie erraten. Nennt der Satz jemanden oder einen Ort, den die Vorschlagsfrage nicht nennt, bleibt es beim Vorschlag : keine allgemeine Antwort auf eine genaue Frage. PUR.
import { istAenderungsauftrag } from "./auftragOffen1224.js";
import { auftragAmEnde } from "./themaWahl1224.js";

const flach = (t) => String(t == null ? "" : t).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9.]+/g, " ").replace(/\s+/g, " ").trim();
const MONAT = "januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember";
const TAGE = [["uebermorgen", "übermorgen"], ["vorgestern", "vorgestern"], ["heute", "heute"], ["gestern", "gestern"], ["morgen", "morgen"]];
const WOCHENTAG = /\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/, DATUM = new RegExp(`\\b(\\d{1,2}\\.(?: ?\\d{1,2}\\.(?:\\d{2,4})?| (?:${MONAT})(?: \\d{4})?))`), WOCHE = /\b(naechste|letzte|diese|kommende|vorige)[rn]? woche\b/, KW = /\bkw ?(\d{1,2})\b/, MON = new RegExp(`\\b(${MONAT})\\b`);
const gross = (w) => w.replace(/^./, (c) => c.toUpperCase()), schoen = (w) => w.replace("maerz", "März").replace("naechste", "nächste");

/** Der Tag oder die Woche, die der Satz nennt, so wie man es in eine Frage schreibt ; "" : keine. « am morgen » vom Mikrofon ist morgen. */
export function zeitAus(satz) {
  const t = flach(satz); let m;
  if ((m = DATUM.exec(t))) return `am ${m[1].replace(new RegExp(MONAT), (x) => gross(schoen(x)))}`;
  if ((m = WOCHENTAG.exec(t))) return `am ${gross(m[1])}`;
  for (const [k, w] of TAGE) if (new RegExp(`\\b${k}\\b`).test(t) && !(k === "morgen" && /\b(?:guten|jeden) morgen\b/.test(t))) return w;
  if ((m = WOCHE.exec(t))) return `${schoen(m[1])} Woche`;
  if ((m = KW.exec(t))) return `in KW ${m[1]}`;
  return (m = MON.exec(t)) ? `im ${gross(schoen(m[1]))}` : "";
}

const LOCH = /\b(?:bestimmte[srnm]?|eine[rsnm]? (?:Person|Baustelle|Kunden|Mitarbeiters?|Funktion|Fahrzeugs?))\b/u;
/** Die Vorschlagsfrage mit dem Tag des Satzes ; null : es bleibt eine Lücke, die der Satz nicht füllt. */
export function frageMitZeit(vorschlag, satz) {
  const z = zeitAus(satz); let q = String(vorschlag || "").trim(); if (!q) return null;
  if (/an einem bestimmten Tag/.test(q)) { if (!z) return null; q = q.replace("an einem bestimmten Tag", z); }
  else if (z && !zeitAus(q)) q = q.replace(/\s*\?$/, "") + ` ${z}?`;
  return LOCH.test(q) ? null : q;
}

/** Nennt der Satz einen bekannten Namen (Person, Baustelle, Haus, Kunde), den die Frage nicht trägt ? */
function nameVerloren(satz, frage, woerter) {
  if (!woerter) return false; const s = ` ${flach(satz)} `, q = ` ${flach(frage)} `;
  for (const l of [woerter.personen, woerter.baustellen, woerter.haeuser, woerter.kunden]) for (const n of l || []) for (const w of flach(n).split(" ")) if (w.length > 3 && !/^(?:bahnhof|strecke|tunnel|haus|pension|kunde|gmbh)$/.test(w) && s.includes(` ${w} `) && !q.includes(` ${w} `)) return true;
  return false;
}

/** Kurze Stichworte vom Mikrofon : das Thema, als Frage geschrieben. Nur für Sätze bis sechs Wörter, nie für einen Auftrag, nie wenn ein Name verloren ginge. */
const STICHWORT = [
  [/\bsakra\b/, "Wer macht Sakra {z}?", "heute"], [/\b(?:krank|kranke|krankmeldung(?:en)?)\b/, "Wer ist {z} krank?", "heute"], [/\b(?:urlaub|abwesend)\b/, "Wer ist {z} im Urlaub?", "heute"],
  [/\b(?:bett|betten|unterkunft|schlafen?)\b/, "Welche Betten sind {z} frei?", "heute"], [/\b(?:auto|autos|fahrzeuge?)\b/, "Welche Fahrzeuge sind {z} frei?", "heute"], [/\b(?:fahren|fahrt|fahrten|fahrer)\b/, "Wer fährt {z}?", "heute"],
  [/\b(?:tankbelege?|tanken)\b/, "Welche Tankbelege fehlen?", ""], [/\bleistungsnachweise?\b/, "Welche Leistungsnachweise fehlen?", ""], [/\brechnung(?:en)?\b/, "Welche Rechnungen sind offen?", ""],
  [/\babweichung(?:en)?\b/, "Welche Abweichungen sind offen?", ""], [/\bumsatz\b/, "Wie hoch ist der Umsatz {z}?", "diese Woche"], [/\bgewinn\b/, "Wie hoch ist der Gewinn {z}?", "diese Woche"], [/\bkosten\b/, "Wie hoch sind die Kosten {z}?", "diese Woche"],
  [/\b(?:bestaetigt|bestaetigung(?:en)?)\b/, "Wer hat {z} nicht bestätigt?", "diese Woche"], [/\b(?:offen|offene|posten|schichten)\b/, "Welche Posten sind {z} offen?", "heute"], [/\bfrei\b/, "Wer ist {z} frei?", "heute"], [/\b(?:arbeite[nt]?|arbeit|leute|personen)\b/, "Wer arbeitet {z}?", "heute"],
];
const kurz = (satz) => flach(satz).split(" ").filter(Boolean).length <= 6 && !istAenderungsauftrag(satz) && !auftragAmEnde(satz);
export function stichwortFrage(satz) {
  if (!kurz(satz)) return null; const t = flach(satz), x = STICHWORT.find(([re]) => re.test(t));
  return x ? x[1].replace("{z}", zeitAus(satz) || x[2]).replace(/ +/g, " ") : null;
}
/** « morgen frei », « wie viele Leute morgen » : ohne Verb, das Mikrofon hat es verschluckt. Die Frage steht fest, bevor gelesen wird. */
export function ohneVerb(satz) {
  const t = flach(satz).replace(/\b(?:uebermorgen|heute|gestern|am|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/g, " ").replace(/\s+/g, " ").trim(), z = zeitAus(satz) || "heute";
  if (/^(?:wer )?frei$/.test(t)) return `Wer ist ${z} frei?`;
  return /^(?:wie ?viele? )?(?:leute|personen)$/.test(t) ? `Wer arbeitet ${z}?` : null;
}

/** Trägt der Satz ein Wort des Vorschlags (gleicher Stamm) oder dasselbe Stichwort ? Sonst wäre es eine Antwort auf etwas anderes : « Wer verdient am meisten? » ist nie die Marge. */
const FUELL = new Set("wer was wie wo wann welche welcher welches sind ist hat haben eine einen einer einem bestimmten nicht noch alle viel viele heute morgen gestern uebermorgen woche naechste letzte diese monat dass oder und der die das den dem mein meine unser unsere".split(" "));
const stamm = (t) => flach(t).split(" ").filter((w) => w.length > 3 && !FUELL.has(w)).map((w) => w.slice(0, 5));
/** Z0, 25.12. : ein Wort, das niemand gelesen hat, macht die Antwort zur falschen (« wie viel tag uhr laub hat alba noch » bekam Albas Stunden). Dann bleibt es bei der Rückfrage. */
const KALENDER = new RegExp(`^(?:${MONAT}|montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonntags?|monats?|jahre?s?|tage?s?)$`);
function gleichesThema(satz, frage, woerter) {
  const b = stamm(frage), t = flach(satz), z = STICHWORT.find(([re]) => re.test(t)), auch = z && z[0].test(flach(frage)) ? z[0] : null, namen = new Set();
  for (const l of woerter ? [woerter.personen, woerter.baustellen, woerter.haeuser, woerter.kunden] : []) for (const n of l || []) for (const w of flach(n).split(" ")) namen.add(w);
  const rest = t.split(" ").filter((w) => w.length > 3 && !FUELL.has(w) && !KALENDER.test(w) && !namen.has(w));
  return rest.length > 0 && rest.every((w) => (auch && auch.test(w)) || b.some((y) => w.startsWith(y.slice(0, 4)) || y.startsWith(w.slice(0, 5))));
}

/** @param e das Ergebnis mit « frage_nah » ; @param lesen (frage) => Ergebnis derselben Welt. Gibt e zurück, wenn keine Antwort sicher genug ist. */
export function antwortStattFrage(satz, e, lesen, woerter = null) {
  if (e && e.refus && e.refus.text === "Diese Frage kenne ich nicht.") {
    const q = stichwortFrage(satz), r = q && !nameVerloren(satz, q, woerter) ? lesen(q) : null;
    return r && !r.refus && !r.praezisierung && (r.laedt || (r.antwort && !r.antwort.rueckfrage && !r.antwort.recht)) ? { ...r, verstandenAls: q, ...(r.antwort ? { antwort: { ...r.antwort, grenze: [`Ich habe „${q}“ verstanden.`, r.antwort.grenze || ""].filter(Boolean).join(" ") } } : {}) } : e;
  }
  if (!e || e.frage !== "wissen:frage_nah" || e.auftragOffen || !(e.vorschlaege || []).length || istAenderungsauftrag(satz) || auftragAmEnde(satz)) return e;
  const l = [...new Set(e.vorschlaege.map((v) => frageMitZeit(v.ersetzen || v.text, satz)).filter(Boolean))];
  for (const q of l) {
    if (!gleichesThema(satz, q, woerter) || nameVerloren(satz, q, woerter)) continue;
    const r = lesen(q); if (!r || r.refus || r.praezisierung) continue;
    if (r.laedt) return { ...r, verstandenAls: q };
    const a = r.antwort; if (!a || a.rueckfrage || a.recht) continue;
    const andere = l.filter((x) => x !== q);
    return { ...r, verstandenAls: q, antwort: { ...a, grenze: [`Ich habe „${q}“ verstanden.`, a.grenze || ""].filter(Boolean).join(" ") }, ...(andere.length && !(r.vorschlaege || []).length ? { vorschlaege: andere.map((t) => ({ art: "frage", text: t, ersetzen: t })) } : {}) };
  }
  // keine Antwort : die Vorschläge tragen wenigstens den Tag des Satzes
  return l.length ? { ...e, vorschlaege: l.map((t) => ({ art: "frage", text: t, ersetzen: t })) } : e;
}
