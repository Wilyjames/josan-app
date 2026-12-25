// JOSAN HANDELN 12 (24.12.2026) — « Bereite die Aufnahme einer neuen Person vor. » : la fiche est créée après le « Ja », par la porte de l'écran Stammdaten
// (verwaltung/mitarbeiterAnlegen.js). Ni compte, ni Einladung, ni Stundensatz : la carte le dit.
import { txt, klein, maVon, sdVon, nein, stand, tagLesen, RUECKNAHME } from "../handelnBueroHilfe.js";
import { teilen, tagVoll, tagWort, wer, spur, kurz } from "./geldHilfe.js";
import { berlinTag } from "../../../lib/dates.js";

export const PERSON_TUER = Object.freeze({ AUFNAHME: "personAufnehmen" });
const BSP = "Zum Beispiel: Bereite die Aufnahme von Bernd Neuling vor: Telefon 0170 1234567, Geburtstag 12.03.1990, Eintritt 01.02.2027, Wohnort Kassel";
const RE = /^(?:bitte\s+)?(?:bereite\b.*\baufnahme\b(?!\S*antrag)|nimm\b.*\bneu\s+auf\b|nimm\s+(?:herrn?\s+|frau\s+)?\p{L}[\p{L}'’.-]*(?:\s+\p{L}[\p{L}'’.-]*){1,3}\s+auf[.!]*$|(?:leg|lege|erstell|erstelle|erfass|erfasse)\b.*\b(?:neuen?\s+(?:mitarbeiter(?:in)?|person|kolleg(?:e|en|in))|als\s+(?:neuen?\s+)?mitarbeiter(?:in)?)\b)/iu;
const WORT = "[\\p{Lu}][\\p{L}'’.-]*(?:\\s+(?:von|van|de|der|den|el|al|zu|[\\p{Lu}][\\p{L}'’.-]*))*";
const KOPF_NAME = [new RegExp(`\\b[Aa]ufnahme\\s+von\\s+(?:Herrn?\\s+|Frau\\s+)?(${WORT})`, "u"), new RegExp(`^(?:[Bb]itte\\s+)?[Nn]imm\\s+(?:Herrn?\\s+|Frau\\s+)?(${WORT})\\s+(?:neu\\s+)?auf\\b`, "u"), new RegExp(`^(?:[Bb]itte\\s+)?\\p{L}+\\s+(?:Herrn?\\s+|Frau\\s+)?(${WORT})\\s+als\\s+`, "u"), new RegExp(`(?:[Mm]itarbeiter(?:in)?|[Pp]erson|[Kk]olleg(?:e|en|in))\\s+(${WORT})(?:\\s+an)?$`, "u")];
const FELDER = [
  ["email", /^(?:e-?mail|mail)(?:-?adresse)?:?\s+(.+)$/iu], ["tel", /^(?:telefon(?:nummer)?|tel\.?|handy(?:nummer)?|mobil|nummer):?\s+(.+)$/iu],
  ["geburtstag", /^(?:geburtstag|geburtsdatum|geboren(?:\s+am)?|geb\.?):?\s+(.+)$/iu], ["eintritt", /^(?:eintritt(?:\s+am)?|(?:beginnt|startet|fängt|kommt)(?:\s+am|\s+ab)?|ab|zum|beginn):?\s+(.+)$/iu],
  ["start", /^(?:wohnort|wohnt\s+in|adresse|startpunkt|startort|anschrift|aus):?\s+(.+)$/iu], ["funktionen", /^(?:funktion(?:en)?|als):?\s+(.+)$/iu], ["name", /^name:?\s+(.+)$/iu]];

/** Ce que la phrase dit de la personne ; ce qu'elle ne sait pas ranger reste nommé. */
export function aufnahmeTeile(satz) {
  const { kopf, text } = teilen(satz); const f = {}; const rest = []; let letztes = null;
  for (const re of KOPF_NAME) { const m = re.exec(kopf.replace(/[.!]+$/u, "").replace(/\s+vor$/u, "")); if (m) { f.name = txt(m[1]); break; } }
  for (const s of text.replace(/[.!\s]+$/u, "").split(/[,;]\s*|\s+und\s+(?=(?:telefon|e-?mail|geburtstag|eintritt|wohnort|funktion|adresse)\b)/iu).map(txt).filter(Boolean)) {
    const t = FELDER.map(([k, re]) => [k, re.exec(s)]).find(([, m]) => m);
    if (t) { f[t[0]] = txt(t[1][1]); letztes = t[0]; }
    else if (/^\S+@\S+\.\S+$/u.test(s)) { f.email = s; letztes = "email"; }
    else if (!f.name && /^\p{Lu}/u.test(s) && !/\d/u.test(s)) { f.name = s; letztes = "name"; }
    else if (letztes === "start" || letztes === "funktionen") f[letztes] += `, ${s}`;
    else rest.push(s);
  }
  return { felder: f, rest };
}

async function aufnahmeLesen(o) {
  const { stammGruppeDarf } = await import("../../../lib/roles.js"); const rechte = (sdVon(o.welt) || {}).schreibrechte || o.kontext.schreibRechte || null; const ich = o.kontext.drole;
  if (!stammGruppeDarf("mitarbeiter", ich, rechte)) return { halt: "Das gehört nicht zu deinem Bereich." };
  if (!sdVon(o.welt) || !Array.isArray(sdVon(o.welt).mitarbeiter)) return { halt: "Die Personen sind nicht gelesen. Es wird nichts angelegt." };
  const [{ nameUrteil, nameNormal, geburtstagSchritt }, { eintrittFehler }, { funktionsCode, funktionsLabel, standardFunktion }, { uid }] = await Promise.all([import("../../stammdaten/maAnlage.js"), import("../../stammdaten/eintritt.js"), import("../../../lib/funktionen.js"), import("../../../lib/format.js")]);
  const { felder: f, rest } = aufnahmeTeile(o.satz); const name = nameNormal(f.name); const heute = berlinTag(o.jetzt); const fehler = []; const neu = { name }, fkt = stammGruppeDarf("funktionen", ich, rechte);   // S5 25.12 : der Teamleiter legt an, die Funktion trägt die Verwaltung ein ; die Karte versprach sie ihm
  if (f.tel) { const z = f.tel.replace(/\D/gu, "").length; if (z < 6 || z > 15) fehler.push("Die Telefonnummer ist nicht vollständig."); else neu.tel = f.tel; }
  if (f.email) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(f.email)) fehler.push("Die E-Mail ist nicht vollständig."); else if (!stammGruppeDarf("email", ich, rechte)) fehler.push("Die E-Mail darf dein Profil nicht eintragen. Lass sie bitte weg."); else neu.email = f.email; }
  if (f.geburtstag) { const s = geburtstagSchritt(tagVoll(f.geburtstag) || "", heute); if (!s.schreiben) fehler.push("Der Geburtstag ist kein gültiger Tag. Schreib ihn so: 12.03.1990."); else neu.geburtstag = s.schreiben; }
  if (f.eintritt) { const t = tagVoll(f.eintritt) || (/\d{1,2}\.\d{1,2}\.\d{4}/u.test(f.eintritt) ? null : tagLesen(f.eintritt.replace(/\s+an$/u, ""), o.jetzt)); const x = t ? eintrittFehler(t, heute) : "Der Eintritt ist kein gültiger Tag. Schreib ihn so: 01.02.2027."; if (x) fehler.push(x); else neu.eintritt = t; }
  if (f.start) neu.start = f.start;
  if (f.funktionen) { const l = f.funktionen.split(/\s*(?:,|\bund\b|\/)\s*/iu).filter(Boolean); const c = l.map((x) => funktionsCode(x)); if (c.some((x) => !x)) fehler.push(`Diese Funktion kennt Wily nicht: ${l.filter((_, i) => !c[i]).join(", ")}.`); else if (!fkt) fehler.push("Die Funktion darf dein Profil nicht eintragen, das macht die Verwaltung. Lass sie bitte weg."); else neu.funktionen = [...new Set(c)].map((x) => funktionsLabel(x)); }
  const zeilen = [["Name", name || "fehlt"], ...(neu.tel ? [["Telefon", neu.tel]] : []), ...(neu.email ? [["E-Mail", neu.email]] : []), ...(neu.geburtstag ? [["Geburtstag", tagWort(neu.geburtstag)]] : []), ...(neu.eintritt ? [["Eintritt", tagWort(neu.eintritt)]] : []), ...(neu.start ? [["Startpunkt", neu.start]] : []), ...(fkt ? [["Funktion", (neu.funktionen || [standardFunktion()]).join(", ")]] : [])];
  if (!f.name) return { halt: `Wily braucht den Vor- und Nachnamen. ${BSP}`, zeilen };
  if (nameUrteil(name)) return { halt: nameUrteil(name), zeilen }; if (!name.includes(" ")) return { halt: `Bitte Vor- und Nachnamen nennen. ${BSP}`, zeilen };
  if (fehler.length) return { halt: fehler.join(" "), zeilen }; if (rest.length) return { halt: `Das versteht Wily nicht: ${rest.join(", ")}. ${BSP}`, zeilen };
  if (maVon(o.welt).some((m) => klein(m && m.name) === klein(name))) return { halt: `${name} steht schon bei den Personen. Es wird nichts angelegt.`, zeilen };
  const frueher = Object.values(sdVon(o.welt).austritte || {}).some((a) => a && klein(a.name) === klein(name)); const fehlt = [["tel", "Telefon"], ["email", "E-Mail"], ["geburtstag", "Geburtstag"], ["eintritt", "Eintritt"], ["start", "Startpunkt"]].filter(([k]) => !neu[k]).map(([, w]) => w);
  return { zeilen, offen: [...(frueher ? ["Eine Person mit diesem Namen war schon einmal hier. Wily legt trotzdem eine neue an."] : []), ...(fehlt.length ? [`Noch nicht genannt: ${kurz(fehlt)}. Das trägst du später in der Zeile ein.`] : []), ...(fkt ? [] : ["Die Funktion trägt die Verwaltung ein."]), "Wily verschickt keine Einladung, trägt keinen Stundensatz ein und plant die Person nicht ein."],
    schritt: { porte: PERSON_TUER.AUFNAHME, args: { id: uid(), neueId: true, felder: neu, ...wer(o) }, text: `${name} bei den Personen anlegen` } };
}

export const PERSONEN_GESTEN = Object.freeze([{ id: "aufnahme", titel: "Neue Person aufnehmen", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], re: RE, lesen: aufnahmeLesen }]);

const gelesenOderHalt = async () => { const s = await stand("app:stammdaten"); if (!s || !Array.isArray(s.mitarbeiter)) throw new Error("Die Personen sind nicht gelesen. Es wird nichts geändert."); return s; };
export const personenTueren = () => ({
  [PERSON_TUER.AUFNAHME]: async ({ id, felder, profil, von } = {}) => {
    const [{ mitarbeiterAnlegen }, { stammdatenLesen }] = await Promise.all([import("../../verwaltung/mitarbeiterAnlegen.js"), import("../../../lib/lohnsaetze.js")]);
    const r = await mitarbeiterAnlegen({ id, ...felder }, { akteur: { name: von, drole: profil }, lesen: async () => {
      const s = await gelesenOderHalt(); if (s.mitarbeiter.some((m) => m && m.id !== id && klein(m.name) === klein(felder.name))) throw new Error(`${felder.name} steht inzwischen schon bei den Personen. Es wird nichts angelegt.`);
      return stammdatenLesen(); } });
    return { ok: true, id, neu: r.angelegt, fiche: JSON.parse(JSON.stringify(r.fiche)), hinweis: r.angelegt ? null : "Diese Person ist schon angelegt." };
  },
  personAufnehmenZurueck: async ({ id, profil, ergebnis } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Person stand schon vorher da.");
    const [{ stammdatenLesen, stammdatenSchreiben }, { sSet, sSeriell }, { stammGruppeDarf }, { normSd }, { planungRepository, wochenLesen }] = await Promise.all([import("../../../lib/lohnsaetze.js"), import("../../../lib/storage.js"), import("../../../lib/roles.js"), import("../../../lib/lohn.js"), import("../../../data/repositories/planung.js")]);
    const tags = await planungRepository.listWeeks(); const wochen = Array.isArray(tags) && tags.length ? await wochenLesen(tags, { basis: false }) : [];
    if ((Array.isArray(tags) ? tags : []).length !== wochen.length || wochen.some((w) => !w)) return nein("nicht_gelesen", "Der Plan ist nicht ganz gelesen. Es wird nichts geändert.");
    const marke = JSON.stringify(id); if (wochen.some((w) => JSON.stringify(w).includes(marke) || (w.blocks || []).some((b) => (b.pers || []).some((p) => (p.perDay || []).some((c) => c && klein(c.gemeldet) === klein(ergebnis.fiche.name)))))) return nein("benutzt", "Diese Person steht inzwischen im Plan. Bitte in den Stammdaten entfernen.");
    const akten = await stand("state:verwaltung", {}); if (!akten) return nein("nicht_gelesen", "Die Unterlagen sind nicht gelesen. Es wird nichts geändert."); if (JSON.stringify(akten).includes(marke)) return nein("benutzt", "Zu dieser Person gibt es inzwischen Unterlagen. Bitte in den Stammdaten entfernen.");
    const r = await sSeriell("app:stammdaten", async () => {
      const roh = await gelesenOderHalt(); const frisch = normSd(await stammdatenLesen()); if (!stammGruppeDarf("mitarbeiter", profil, frisch.schreibrechte || null)) return nein("recht", "Das gehört nicht zu deinem Bereich.");
      const da = frisch.mitarbeiter.find((m) => m && m.id === id); if (!da) return nein("weg", "Diese Person ist nicht mehr da.");
      const zeile = (roh.mitarbeiter || []).find((m) => m && m.id === id) || da, leer = (v) => (v == null || v === false || (typeof v === "object" && !Object.keys(v).length) ? "" : v), gleich = Object.keys(zeile).every((k) => JSON.stringify(leer(zeile[k])) === JSON.stringify(leer(ergebnis.fiche[k])));   // S5 25.12 : die gespeicherte Zeile, nicht die beim Lesen ergänzte (normSd) ; ergänzt ist nicht geändert
      if (!gleich || (frisch.loehne && frisch.loehne[id] && Object.keys(frisch.loehne[id]).length)) return nein("geaendert", "Die Angaben zu dieser Person wurden inzwischen geändert. Es wird nichts gelöscht.");
      const ok = await stammdatenSchreiben({ ...frisch, mitarbeiter: frisch.mitarbeiter.filter((m) => m !== da) }, { schreiben: sSet, drole: profil }); return ok === false ? nein("nicht_gespeichert", "Der Server hat die Änderung abgelehnt.") : { ok: true };
    });
    if (r.ok) await spur({ domaene: "stammdaten", aktion: "mitarbeiter_entfernt", ref: id, vorher: ergebnis.fiche.name, nachher: null, grund: RUECKNAHME, details: { id, name: ergebnis.fiche.name } });
    return r;
  },
});
