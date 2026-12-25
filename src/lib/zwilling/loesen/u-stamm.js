// ============================================================
//  DER ZWILLING LÖST · STAMMDATEN UND LAGER (JUMEAU-3, 25.12.2026 ; Chef, 24.12. 23:08) — `adresse`, dazu zwei Zeilen, die unter einer anderen Ursache stehen als ihre Lösung :
//  `lager` mit einem Artikel unter dem Mindestbestand, `pruefen` mit « nicht planbar ». PUR. Vertrag : vertrag.js ; Türen : u-stamm-tueren.js.
//  Ding der Adresse : « bedarf:<Mitarbeiter>:<Baustelle> », der Grund sagt, welche Angabe fehlt (unterkunft/ukBedarf.js) : die der Baustelle oder die Startadresse der Person.
// ============================================================
import { darfBaustellenAdresseBearbeiten } from "../../../modules/stammdaten/baustellenAdressen.js";
import { ids, viele } from "./vertrag.js";
import { teile } from "./u-ressourcen.js";
import { verwDing, VERW_TUER } from "./u-verwaltung.js";

const txt = (v) => String(v ?? "").trim(), PLATZ = /^bedarf:([^:|]+):([^|]+)$/u;
/** → { person, ort } ; null : keine Zeile der Unterkunft. */
export const adressDing = (id) => { const m = PLATZ.exec(txt(id && typeof id === "object" ? id.id : id)); return m ? { person: m[1], ort: m[2].trim() } : null; };
const sagt = (d, re) => !txt(d && d.grund) || re.test(d.grund);
const BAU = (d) => !!adressDing(d) && sagt(d, /Baustelle/u), PERSON = (d) => !!adressDing(d) && !!txt(d.grund) && /Startadresse/u.test(d.grund);
export const orte = (dinge) => [...new Set((dinge || []).filter(BAU).map((d) => adressDing(d).ort))];
const personen = (dinge) => [...new Set((dinge || []).filter(PERSON).map((d) => adressDing(d).person))];

/** Was die Tür `stammWissen` im Plan gefunden hat : { [Baustelle]: Adresse }, vollständig und in allen Wochen dieselbe. */
const IM_PLAN = new Map(); export const planAdressenSetzen = (je) => { IM_PLAN.clear(); for (const [ort, a] of Object.entries(je || {})) IM_PLAN.set(ort, a); };
const gefunden = (d) => BAU(d) && IM_PLAN.has(adressDing(d).ort);

const TEXT = (id, wort, frei) => ({ id, art: "text", wort, ...(frei ? { frei: true } : {}) }), ADRESSE = [TEXT("strasse", "Straße und Nummer", true), TEXT("plz", "Postleitzahl"), TEXT("ort", "Ort")];
const felder = (e) => ({ strasse: txt(e && e.strasse), plz: txt(e && e.plz), ort: txt(e && e.ort) });
const AD = { ursache: "adresse", recht: null, darf: (wer) => darfBaustellenAdresseBearbeiten(wer.drole), wissen: "stammWissen", einzeln: true };

export const LOESUNGEN = Object.freeze([
  { ...AD, id: "adresse-plan", danach: "Adresse übernommen", kurz: "Übernehmen", haupt: true, passt: gefunden, porte: "stammAdressePlan",
    knopf: (_n, l) => { const o = orte(l); return o.length === 1 ? "Adresse aus dem Plan übernehmen" : `${o.length} Adressen aus dem Plan übernehmen`; },
    wirkung: (_n, l) => `${orte(l).slice(0, 3).map((o) => `${o}: ${IM_PLAN.get(o)}`).join(" · ")}. So steht es in einer anderen Woche des Plans. Danach gilt die Adresse für die ganze App.`, args: (l) => ({ dinge: ids(l) }) },
  { ...AD, id: "adresse-eintragen", danach: "Adresse eingetragen", kurz: "Eintragen", haupt: true, passt: (d, _wer, l) => BAU(d) && orte(l).length === 1, porte: "stammAdresse", eingabe: ADRESSE,
    knopf: (_n, l) => `Adresse von ${orte(l)[0]} eintragen`, wirkung: () => "Die Adresse gilt danach für die ganze App: Unterkunft, Fahrgemeinschaft, Kraftstoff und Leistungsnachweis.", args: (l, { eingabe } = {}) => ({ dinge: ids(l), baustelle: orte(l)[0], ...felder(eingabe) }) },
  { ...AD, id: "adresse-wahl", danach: "Adresse eingetragen", haupt: true, passt: (d, _wer, l) => BAU(d) && orte(l).length > 1, porte: "stammAdresse", eingabe: [{ id: "baustelle", art: "wahl", wort: "Baustelle", wahl: (l) => orte(l).map((o) => [o, o]) }, ...ADRESSE],
    knopf: (_n, l) => `Eine von ${orte(l).length} Adressen eintragen`, wirkung: () => "Du wählst die Baustelle. Ihre Adresse gilt danach für die ganze App.", args: (l, { eingabe } = {}) => ({ dinge: ids(l), baustelle: txt(eingabe && eingabe.baustelle), ...felder(eingabe) }) },
  { id: "adresse-fragen", kurz: "Nachfragen", ursache: "adresse", recht: null, darf: (wer) => !["einsatzleiter", "qm"].includes(wer.drole), haupt: false, einzeln: true, passt: BAU, porte: "aufgabeGeben",
    knopf: () => "Einsatzleitung nach der Adresse fragen", wirkung: (_n, l) => `Die Einsatzleitung bekommt eine Aufgabe bis morgen, mit ${viele(orte(l).length, "Baustelle", "Baustellen")}.`, args: (l) => ({ dinge: ids(l), an: "einsatzleiter", ursache: "adresse", namen: orte(l) }) },
  { id: "adresse-person", danach: "Startadresse eingetragen", kurz: "Eintragen", ursache: "adresse", recht: ["verwaltung"], haupt: false, einzeln: true, passt: (d, _wer, l) => PERSON(d) && personen(l).length === 1, porte: "stammStartadresse", eingabe: ADRESSE,
    knopf: () => "Startadresse der Person eintragen", wirkung: () => "Die Adresse steht danach in der Personalakte. Die Strecken dieser Person werden neu gerechnet.", args: (l, { eingabe } = {}) => ({ dinge: ids(l), person: personen(l)[0], ...felder(eingabe) }) },

  // --- « Ausgabe aus dem Lager fehlt », aber der Artikel ist unter dem Mindestbestand : nachbestellen, wie unter « Bestand ist zu klein »
  { id: "lager-bestellen", kurz: "Nachbestellen", ursache: "lager", recht: ["material"], haupt: true, einzeln: true, passt: (d) => teile(d).art === "artikel", porte: "rsBestellAufgabe",
    knopf: (n) => (n === 1 ? "Nachbestellen" : `${n} Artikel nachbestellen`), wirkung: () => "Es wird eine Aufgabe für das Material, mit jedem Artikel und der Menge, die fehlt. Beim Händler bestellt die App nicht selbst.", args: (l) => ({ dinge: ids(l), namen: Object.fromEntries(l.filter((d) => txt(d.name)).map((d) => [d.id, txt(d.name)])), eingabe: "" }) },
  { id: "lager-lieferung", kurz: "Lieferung da", ursache: "lager", recht: ["material"], haupt: false, einzeln: true, nurEinzeln: true, passt: (d) => teile(d).art === "artikel", porte: "rsLieferung", eingabe: { art: "zahl", wort: "Wie viele sind gekommen?" },
    knopf: () => "Lieferung ist da", wirkung: () => "Die Menge kommt zum Bestand dazu." },

  // --- « nicht planbar » : der fehlende Nachweis wird bei den Personen angefordert
  { id: "pruefen-nachweis", kurz: "Anfordern", ursache: "pruefen", recht: ["verwaltung"], haupt: true, einzeln: true, passt: (d) => /ma_nicht_planbar/u.test(d.id) && !!verwDing(d), porte: VERW_TUER.ANFORDERN,
    knopf: () => "Fehlende Nachweise anfordern", wirkung: () => "Jede Person, die deshalb nicht eingeplant werden kann, bekommt eine Nachricht aufs Telefon, in der ihre fehlenden Nachweise stehen." },
].map(Object.freeze));
