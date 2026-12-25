// ============================================================
//  DER ZWILLING LÖST · FAHRGEMEINSCHAFT (JUMEAU-2, 25.12.2026) — was an einer Fahrt hängt : die Zusage eines Mitfahrers, das Auto, ein gemeldetes Problem, ein überholter Vorschlag, ein fehlendes Fahrzeug. PUR ; die Türen : u-fahrt-tueren.js.
//  Dinge : fahrgemeinschaft:<id> · vorschlag:<id> · problem:<id> · (stoerungen:|voraus:)kompass:fahrzeug_bedarf:fz-bedarf:<Montag>:<Person>:<von>_<bis>
// ============================================================
const id = (d) => String((d && d.id) || ""), ist = (re) => (d) => re.test(id(d)), satz = (s) => () => s, txt = (v) => String(v == null ? "" : v).trim();
export const PROBLEM = /^(?:(?:stoerungen|voraus):schirm:)?problem:(.+)$/u;
export const BEDARF = /^(?:(?:stoerungen|voraus):)?kompass:fahrzeug_bedarf:fz-bedarf:(\d{4}-\d\d-\d\d):(.+):(\d{4}-\d\d-\d\d)_(\d{4}-\d\d-\d\d)$/u;
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map(id), eingabe });
const FG = { recht: ["fahrgemeinschaft"], args, einzeln: true }, FAHRT = ist(/^fahrgemeinschaft:./u), AUTO = (d) => FAHRT(d) && /TÜV|Fahrzeug|Versicherung|Werkstatt/u.test(txt(d.grund));
const wagen = { art: "wahl", wort: "Fahrzeug", quelle: "faAutoWahl" };
// Der volle Knopf ist der eine Druck « Freies Fahrzeug … » (u-ressourcen.js, A4) ; die Wahl und « Ist geklärt » stehen daneben.
export const LOESUNGEN = Object.freeze([
  { ...FG, id: "zusage-fahrt-erinnern", ursache: "zusage", passt: FAHRT, kann: "faZusageKann", haupt: true, porte: "faZusageErinnern", knopf: satz("Jetzt erinnern"), kurz: "Erinnern", wirkung: satz("Wer noch nicht zugesagt hat, bekommt eine Nachricht: Kommst du mit?") },
  { ...FG, id: "zusage-fahrt-eintragen", ursache: "zusage", passt: FAHRT, kann: "faZusageKann", haupt: false, porte: "faZusageEintragen", knopf: satz("Fährt mit, eintragen"), kurz: "Fährt mit", wirkung: satz("Die Person hat dir zugesagt, zum Beispiel am Telefon. Die Zusage steht danach an der Fahrt.") },
  { ...FG, id: "fahrzeug-fahrt-auto", ursache: "fahrzeug", passt: AUTO, kann: "faAutoKann", haupt: false, nurEinzeln: true, porte: "faAuto", eingabe: wagen, knopf: satz("Anderes Auto nehmen"), kurz: "Anderes Auto", wirkung: satz("Die Fahrt läuft mit diesem Auto. Fahrer und Mitfahrer bleiben.") },
  { ...FG, id: "fahrzeug-vorschlag-weg", ursache: "fahrzeug", passt: ist(/^vorschlag:./u), kann: "faVorschlagKann", haupt: true, porte: "faVorschlagWeg", knopf: (n) => (n === 1 ? "Vorschlag verwerfen" : `${n} Vorschläge verwerfen`), kurz: "Verwerfen", wirkung: satz("Der Vorschlag passt nicht mehr zum Plan und verschwindet. Am Plan ändert sich nichts.") },
  // das gemeldete Problem wirklich lösen (JUMEAU-2, CONCEPTS-100 Nr. 3) : danach steht es auch als geklärt da
  { ...FG, id: "fahrzeug-problem-platz", ursache: "fahrzeug", passt: ist(PROBLEM), kann: "faPlatzKann", haupt: true, porte: "faPlatzFrei", knopf: satz("Platz frei machen"), kurz: "Platz frei", wirkung: satz("Wer an dem Tag nicht mehr dort arbeitet, fährt nicht mehr mit. Alle anderen bleiben, und das Problem ist geklärt.") },
  { ...FG, id: "fahrzeug-problem-fahrer", ursache: "fahrzeug", passt: ist(PROBLEM), kann: "faNeuerFahrerKann", haupt: true, nurEinzeln: true, porte: "faNeuerFahrer", eingabe: { art: "wahl", wort: "Wer fährt?", quelle: "faNeuerFahrerWahl" }, knopf: satz("Anderen Fahrer nehmen"), kurz: "Fahrer", wirkung: satz("Diese Person fährt, die anderen fahren mit. Alle bekommen Bescheid, und das Problem ist geklärt.") },
  { ...FG, id: "fahrzeug-problem-geklaert", ursache: "fahrzeug", passt: ist(PROBLEM), kann: "faProblemKann", haupt: false, porte: "faProblemKlar", knopf: (n) => (n === 1 ? "Ist geklärt" : `Alle ${n} sind geklärt`), kurz: "Geklärt", wirkung: satz("Drück das nur, wenn es wirklich gelöst ist. Das Problem geht dann in den Verlauf.") },
  ...["fahrzeug", "termin"].map((u) => ({ id: `${u}-bedarf-geben`, ursache: u, recht: ["fuhrpark"], args, einzeln: true, nurEinzeln: true, passt: ist(BEDARF), kann: "faBedarfKann", haupt: u === "termin", porte: "faFahrzeugGeben", eingabe: wagen, knopf: satz("Fahrzeug geben"), wirkung: satz("Die Person bekommt dieses Fahrzeug für die Tage, an denen sie eines braucht.") })),
]);
