// ============================================================
//  DER ZWILLING LÖST · PLAN (A1, 24.12.2026 ; Chef 23:08) — `zusage`, `plan`, `uhrzeit`, `sakra`. PUR : die Knöpfe ; die Türen stehen in u-plan-tueren.js. Vertrag : vertrag.js.
//  « Aufgabe an die Einsatzleitung » kommt für jede Ursache aus u-aufgabe.js.
// ============================================================
import { personenZahl, viele } from "./vertrag.js";
export const PLAN_LOESEN = Object.freeze({ ERINNERN: "planZusageErinnern", BESTAETIGEN: "planZusageBestaetigen", ERSATZ: "planZusageErsatz", ERSATZ_LISTE: "planZusageErsatzListe", SENDEN: "planSchichtenSenden",
  ZEIT: "planUhrzeit", SAKRA: "planSakra", SAKRA_LISTE: "planSakraListe", ZURUECK: "planLoesenZurueck", BESTAETIGT_ZURUECK: "planZusageZurueck", ERINNERT_ZURUECK: "planErinnertZurueck", WISSEN: "planZusageWissen" });
/** Was die Tür WISSEN je Ding gelesen hat : { erinnern, eintragen, senden, ersatz } (wahr : der Weg führt zu etwas). Unbekannt : der Knopf bleibt da. */
const WISSEN = new Map();
export function zusageWissenSetzen(je) { if (!je) return WISSEN.clear(); for (const [id, w] of Object.entries(je)) if (w) WISSEN.set(id, { ...(WISSEN.get(id) || {}), ...w }); else WISSEN.delete(id); }
const geht = (weg) => (d) => { const w = WISSEN.get(kennung(d)), x = zusageDing(d); return !!x && !(x.alle && weg !== "erinnern") && !(x.ort && weg === "ersatz") && (!w || w[weg] !== false); };

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), kennung = (d) => txt(d && typeof d === "object" ? d.id : d);
const ids = (dinge) => [...new Set(L(dinge).map(kennung).filter(Boolean))];
/** Was die Stadt zeigt : eine Schicht (« schicht:2026-12-28:3-1 », ohne Montag : diese Woche ; « ohne-sakra:… », « sakra:…-0 ») oder eine Person. */
export function planDing(id) {
  const t = kennung(id), p = /^(?:mitarbeiter|ma|person):(.+)$/u.exec(t); if (p) return { maId: p[1] };
  const s = /^[a-z_-]+:(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])(?:-\d+)?$/u.exec(t); return s ? { montag: s[1] || "", bi: Number(s[2]), d: Number(s[3]) } : null;
}
/** Für die Zusage auch : eine Zeile der Bestätigungen (Person), eine ganze Baustelle, die Zeile « alles zusammen » des Kompasses. */
export function zusageDing(id) {
  const t = kennung(id), m = /^(bestaetigung|baustelle):(.+)$/u.exec(t); if (m && m[1] === "baustelle") return { ort: m[2] }; if (m && !/^(?:\d{4}-|\d+-)/u.test(m[2])) return { maId: m[2] };
  return /^stoerungen:kompass:schicht_unbestaetigt:gesamt$/u.test(t) ? { alle: true } : planDing(id);
}
/** Der Name, den die Seite zeigt, geht mit : steht am Platz inzwischen eine andere Baustelle, wird nichts getan. */
const namen = (dinge) => Object.fromEntries(L(dinge).filter((d) => typeof d === "object" && txt(d.n || d.name)).map((d) => [kennung(d), txt(d.n || d.name)]));
const zeitWort = (e) => (e && typeof e === "object" ? (txt(e.beginn) || txt(e.ende) ? `${txt(e.beginn)}-${txt(e.ende)}` : "") : txt(e));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), namen: namen(dinge), ...(zeitWort(eingabe) ? { eingabe: zeitWort(eingabe) } : {}) });
const schicht = (d) => { const x = planDing(d); return !!x && Number.isInteger(x.bi); }, beides = (d) => !!planDing(d);
const n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
/** Wen die Erinnerung wirklich erreicht : gelesen, nicht nur gezeigt. */
const offene = (dinge) => { const l = L(dinge).map((d) => (WISSEN.get(kennung(d)) || {}).leute); return l.length && l.every(Boolean) ? new Set(l.flat()).size : 0; };
/** « 6 Personen » : wenn die Seite sagt, wer dahintersteht ; sonst zählen die Schichten. */
const leute = (dinge) => personenZahl(dinge) || (L(dinge).length && L(dinge).every((d) => (planDing(d) || {}).maId) ? L(dinge).length : 0);

const ZUSAGE = { ursache: "zusage", wissen: PLAN_LOESEN.WISSEN }, PLAN = { ursache: "plan", recht: ["plan"], passt: beides }, ZEIT = { ursache: "uhrzeit", recht: ["plan"], passt: (d) => schicht(d) || /^baustelle:./u.test(kennung(d)) }, SAKRA = { ursache: "sakra", recht: ["plan"], passt: schicht };

export const LOESUNGEN = Object.freeze([
  // --- Zusage fehlt
  { ...ZUSAGE, recht: null, id: "zusage-erinnern", passt: geht("erinnern"), haupt: true, einzeln: true, porte: PLAN_LOESEN.ERINNERN, args,
    knopf: (n, dinge) => { const p = offene(dinge); return p > 1 || (p && n > 1) ? `${viele(p, "Person", "Personen")} jetzt erinnern` : n1(n, "Jetzt erinnern", (z) => (leute(dinge) ? `${viele(leute(dinge), "Person", "Personen")} jetzt erinnern` : `Bei ${z} Schichten erinnern`)); },
    wirkung: (n) => `Jede Person ohne Zusage bekommt eine Erinnerung in die App.${n > 1 ? " Wer mehrere Schichten offen hat, bekommt eine einzige, die alle nennt." : ""}` },
  // der Plan ist noch nicht gesendet : erst dann kann jemand zusagen ; nur, wo die Tür das gelesen hat
  { ...ZUSAGE, recht: ["plan"], id: "zusage-plan-senden", passt: (d) => !!zusageDing(d) && !zusageDing(d).alle && (WISSEN.get(kennung(d)) || {}).senden === true, haupt: false, einzeln: true, porte: PLAN_LOESEN.SENDEN, args,
    knopf: (n, dinge) => n1(n, "Plan senden", (z) => (leute(dinge) ? `Plan an ${viele(leute(dinge), "Person", "Personen")} senden` : `Plan für ${z} Schichten senden`)), wirkung: () => "Der Plan ist noch nicht gesendet, deshalb fehlt die Zusage. Die Personen bekommen ihn als Mitteilung und können dann zusagen." },
  { ...ZUSAGE, recht: ["bestaetigung"], id: "zusage-bestaetigen", passt: geht("eintragen"), kurz: "Zusage eintragen", haupt: false, einzeln: true, porte: PLAN_LOESEN.BESTAETIGEN, args,
    knopf: (n) => n1(n, "Zusage selbst eintragen", (z) => `Zusage für ${z} selbst eintragen`), wirkung: () => "Trägt die Zusage für die Personen ein, die noch nicht geantwortet haben, mit deinem Namen. Sie können ihre Antwort weiter selbst ändern." },
  { ...ZUSAGE, recht: ["plan"], id: "zusage-ersatz", passt: geht("ersatz"), haupt: false, einzeln: true, nurEinzeln: true, porte: PLAN_LOESEN.ERSATZ, args, eingabe: { art: "wahl", wort: "Ersatz", quelle: PLAN_LOESEN.ERSATZ_LISTE },
    knopf: () => "Ersatz suchen", wirkung: () => "Zeigt, wer einspringen kann. Wen du antippst, der steht danach statt der Person ohne Zusage im Plan." },
  // --- Plan noch nicht gesendet
  { ...PLAN, id: "plan-senden", haupt: true, einzeln: true, porte: PLAN_LOESEN.SENDEN, args,
    knopf: (n, dinge) => n1(n, "Plan senden", (z) => (leute(dinge) ? `Plan an ${viele(leute(dinge), "Person", "Personen")} senden` : `Plan für ${z} Schichten senden`)), wirkung: () => "Die eingeteilten Personen bekommen ihren Wochenplan als Mitteilung in die App. Wer ihn schon so hat, bekommt nichts." },
  // --- Uhrzeit fehlt
  { ...ZEIT, id: "uhrzeit-letzte", kurz: "Wie letztes Mal", haupt: true, einzeln: true, kann: "planUhrzeitKann", porte: PLAN_LOESEN.ZEIT, args,
    knopf: (n) => n1(n, "Uhrzeit wie bei der letzten Schicht", (z) => `${z} Uhrzeiten wie bei der letzten Schicht`), wirkung: () => "Trägt Beginn und Ende so ein, wie sie zuletzt an dieser Baustelle waren. Ohne eine frühere Schicht bleibt die Uhrzeit offen." },
  { ...ZEIT, id: "uhrzeit-eintragen", kurz: "Uhrzeit eintragen", haupt: false, einzeln: true, porte: PLAN_LOESEN.ZEIT, args, eingabe: [{ id: "beginn", art: "uhrzeit", wort: "Beginn" }, { id: "ende", art: "uhrzeit", wort: "Ende" }],
    knopf: (n) => n1(n, "Beginn und Ende eintragen", (z) => `Eine Uhrzeit für alle ${z}`), wirkung: () => "Trägt diese Uhrzeit im Wochenplan ein. Wer schon zugesagt hat, bekommt Bescheid." },
  // --- Sakra fehlt
  { ...SAKRA, id: "sakra-einteilen", haupt: true, einzeln: true, porte: PLAN_LOESEN.SAKRA, args,
    knopf: (n) => n1(n, "Freie Sakra einteilen", (z) => `${z} Schichten mit freien Sakra besetzen`), wirkung: () => "Nimmt die erste freie Person mit Sakra, die alle Prüfungen besteht, in derselben Reihenfolge wie der Planungsassistent." },
  { ...SAKRA, id: "sakra-waehlen", haupt: false, einzeln: true, nurEinzeln: true, porte: PLAN_LOESEN.SAKRA, args, eingabe: { art: "wahl", wort: "Sakra", quelle: PLAN_LOESEN.SAKRA_LISTE },
    knopf: () => "Sakra auswählen", wirkung: () => "Zeigt die freien Sakra, eine nach der anderen, und wer im Team die Sakra machen darf." },
].map(Object.freeze));
