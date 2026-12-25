// 25.12.2026 · CONCEPT 1 N° 6 (ZWILLING-SMART-3) : jeder Ablauf, der eine echte Tür hat, läuft allein, wenn SEINE Stufe es sagt. Diese Liste kommt aus dem Code (docs/ablaeufe-1217/ALLEIN-1225.md) :
//  wer allein losgeht und wodurch ; wer es nicht tut und warum. Keine Stufe wird hier geändert. ALLEIN_BAUEN=1 schreibt die Datei neu.
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { wirkungKarteSetzen, _bancLaufLeeren, ausloeserAlle } from "../lauf.js";
import { DOMAENE } from "../wirkung/index.js";
import { gestenAlle, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";

import { FOLGEN_ROH as FOLGEN } from "../ereignisse.gen.js";
import { FOLGEN_V8 } from "../luecken.gen.js";
import { EINGABE, OHNE_REGISTER } from "./_ohneRegister1225.js";
import { BRAUCHT } from "../angaben1225.js";
import { ERSATZ_GESTE_ID } from "../wirkung/planErsatz1224.js";

const ZIEL = path.join(process.cwd(), "docs/ablaeufe-1217/ALLEIN-1225.md"), KAT = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ablaeufe-1217/KATALOG.json"), "utf8")), ABL = Array.isArray(KAT) ? KAT : KAT.ablaeufe;
/** Diese Geste ruft ein anderer Teil der App selbst (zwillingNacht/sofortStufe.js), nicht der gemeinsame Durchgang. */
/** Eine Folge bekommt nur, was der Ablauf davor weiß (seine Nummer). Bleibt eine Angabe leer, die die Tür braucht, geht nichts allein los. */
const KANN_LEER = new Set(["rolle", "drole", "kommentar", "erwartet"]), PROBE = { id: "nummer", ref: "nummer", ereignis: {} };
export const angabenDa = (g) => { let e; try { e = g.entwurf(PROBE); } catch { return false; } const l = Object.entries(e || {}).filter(([k]) => !KANN_LEER.has(k)); return l.length > 0 && l.every(([, v]) => v !== "" && v !== -1 && v !== null) && gesteDeckel(g, { ...PROBE, ...e }) === 4; };
const DIREKT = { [ERSATZ_GESTE_ID]: "ein gemeldeter Ausfall" };
export function alleinListe() {
  wirkungKarteSetzen(() => true); _bancGestenLeeren(); for (const d of Object.values(DOMAENE)) d.registrieren();
  const A = new Set(ausloeserAlle().map((x) => x.geste)), alle = gestenAlle(), folgeVon = new Map(); for (const F of [FOLGEN, FOLGEN_V8]) for (const [von, l] of Object.entries(F)) for (const [nach, schritt, paie, kreis] of l) { if (F === FOLGEN && (paie === 1 || kreis === 1)) continue;   // Lohn und Kreise : immer höchstens Stufe 3 (ereignis.js)
      const g = alle.find((x) => x.ablauf === nach && x.schritt === schritt); if (g) folgeVon.set(g.id, [...(folgeVon.get(g.id) || []), von]); }
  return ABL.map((a) => {
    const g = alle.filter((x) => x.ablauf === a.id), tuer = g.filter((x) => x.ausfuehren), vier = tuer.filter((x) => gesteDeckel(x) === 4), los = vier.filter((x) => A.has(x.id) || (folgeVon.has(x.id) && angabenDa(x)) || DIREKT[x.id]), leer = vier.filter((x) => folgeVon.has(x.id) && !angabenDa(x)), art = (a.ereignis && a.ereignis.art) || "", basis = { id: a.id, titel: a.titel_de, art };
    if (los.length) return { ...basis, gruppe: "allein", wodurch: [...new Set(los.map((x) => (A.has(x.id) ? "ein Fund" : DIREKT[x.id] || "das Ende eines anderen Ablaufs")))].join(", "), schritte: los.map((x) => x.text) };
    if (leer.length) return { ...basis, gruppe: "folge", grund: `Folgt auf ${[...new Set(leer.flatMap((x) => folgeVon.get(x.id)))].join(", ")} ; die Angabe bringt : ${[...new Set(leer.map((x) => (BRAUCHT[x.id] || ["", "?"])[1]))].join(", ")}`, schritte: leer.map((x) => x.text) };
    if (vier.length) return { ...basis, gruppe: art === "eingabe" ? "mensch" : "anlass", schritte: vier.map((x) => x.text) };
    if (tuer.length) { const x = tuer.sort((p, q) => gesteDeckel(q) - gesteDeckel(p))[0]; return { ...basis, gruppe: "ja", grund: x.vierAugen ? "Vier Augen" : gesteGrenzeText(x), schritte: tuer.map((y) => y.text) }; }
    if (g.length && !OHNE_REGISTER[a.id]) return { ...basis, gruppe: "ohne", grund: [...new Set(g.map((x) => gesteGrenzeText(x)))].join(" ; "), schritte: [] };
    if (a.schritte.length && a.schritte.every((s) => s.profil === "system")) return { ...basis, gruppe: "system", schritte: [] };
    const [art1, grund] = OHNE_REGISTER[a.id] || (art === "eingabe" ? ["mensch", EINGABE] : ["", ""]);
    return { ...basis, gruppe: { laeuft: "oLaeuft", mensch: "oMensch", fehlt: "oFehlt" }[art1] || "offen", grund, schritte: [] };
  });
}
afterAll(() => { wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

/** Ein Anlass steht im Katalog, die Tür ist da, aber nichts löst sie aus : warum. Neu dazu : hier begründen oder einen Auslöser bauen. */
const ANLASS = {
  "D4.todo.vorschlagUebernehmen": "Jeder dieser Funde steht schon als Sache mit seinen Knöpfen im Zwilling : eine Aufgabe dazu wäre dieselbe Sache zweimal",
  "D1.bestaetigung.wocheZuruecknehmen": "Nimmt eine Bestätigung zurück : nur, wenn ein Mensch es will", "D1.dispoteam.alleMitarbeiter": "Eine Nachricht schreibt ein Mensch", "D1.dispoteam.aufgabeErledigen": "Ob eine Aufgabe getan ist, sagt, wer sie getan hat", "D1.dispoteam.direktnachrichtEmpfangen": "Aus einer Empfehlung wird eine Aufgabe, wenn der Empfänger es will", "D1.dispoteam.ganzesTeam": "Ob es erledigt ist, sagt ein Mensch",
  "D2.ln.postfachWoche": "Ausnahmen und Vorrang der Woche setzt, wer den Auftraggeber kennt", "D2.notation.schuldfrage": "Schuld beurteilt nur ein Mensch", "D2.projektierung.planErneuern": "Braucht die neue Datei des Sicherungsplans", "D4.chat.abteilungPostfach": "Der Server archiviert beantwortete Fäden selbst", "DL.lohn.vorschussEntscheiden": "Ob ein Vorschuss genehmigt wird, sagt ein Mensch ; das Abziehen danach ist DL.lohn.vorschussAbziehen", "D4.phasec.lnBuero": "Freigabe eines Leistungsnachweises : ein Mensch", "D4.todo.aufgabePruefen": "Die Arbeit eines anderen prüft ein Mensch", "D4.stammdaten.planungNachVertrag": "Eine Regel des Hauses : der Chef", "D4.statistik.befund": "Ob ein Befund stimmt und abgeschlossen ist, sagt ein Mensch",
};
const KOPF = { allein: "Läuft allein, wenn seine Stufe es sagt (4), mit Einspruchsfrist und Rückgängig", ja: "Hat eine Tür, geht aber nur nach deinem Ja (3) oder bleibt ein Vorschlag", folge: "Folgt auf einen anderen Ablauf, braucht aber eine Angabe, die nur ein Mensch hat : ohne sie entsteht kein Auftrag (vernetzung:angaben_1225)", anlass: "Hat eine Tür und einen Anlass, wird aber von nichts ausgelöst", mensch: "Hat eine Tür ; was getan wird, wählt ein Mensch (Einstellung, Eingabe, Auswahl) : es gibt keinen Fund, der es sagen könnte", system: "Läuft schon von selbst (Server oder App), ohne Tür im Register", ohne: "Keine Tür : warum", oFehlt: "Der Zwilling könnte es, es fehlt noch etwas", oLaeuft: "Geschieht laut Katalog schon ohne Klick (Server oder offene App ; nicht einzeln nachgemessen), ohne Tür im Register", oMensch: "Nur ein Mensch kann es, ohne Tür im Register", offen: "Noch nicht angesehen" };
export function alleinText(l) {
  const z = (x) => x.replace(/\|/g, "/"), je = Object.keys(KOPF).map((k) => [k, l.filter((x) => x.gruppe === k)]), aus = ["# Welcher Ablauf geht allein los ? (25.12.2026, Concept 1 n° 6)", "", "Aus dem Code erzeugt : `ALLEIN_BAUEN=1 npx vitest run src/lib/vernetzung/__tests__/allein-1225.test.js`. Nicht von Hand ändern.", "Alle Schlüssel gelten hier als an. Die Stufe stellt nur der Chef. Lexoffice geht nie allein.", "", "| Gruppe | Abläufe |", "|---|---|", ...je.map(([k, a]) => `| ${KOPF[k]} | ${a.length} |`), `| Zusammen | ${l.length} |`];
  for (const [k, a] of je) {
    aus.push("", `## ${KOPF[k]} (${a.length})`, "");
    if (k === "ohne") { const g = new Map(); for (const x of a) g.set(x.grund, [...(g.get(x.grund) || []), x]); for (const [grund, x] of [...g].sort((p, q) => q[1].length - p[1].length || p[0].localeCompare(q[0]))) aus.push(`- **${grund}** (${x.length}) : ${x.map((y) => y.id).join(", ")}`); continue; }
    if (k[0] === "o" && k !== "ohne" && k !== "offen") { const g = new Map(); for (const x of a) g.set(x.grund, [...(g.get(x.grund) || []), x]); for (const [grund, x] of g) aus.push(`- **${grund}** (${x.length}) : ${x.map((y) => (k === "oFehlt" ? `${y.id} (${y.titel})` : y.id)).join(", ")}`); continue; }
    if (k === "system" || k === "offen") { aus.push(...a.map((x) => `- ${x.id} : ${x.titel}`)); continue; }
    aus.push(`| Ablauf | Was | ${k === "allein" ? "Wodurch" : "Warum"} |`, "|---|---|---|", ...a.map((x) => `| ${x.id} | ${z(x.schritte.slice(0, 4).join(", "))} | ${z(k === "allein" ? x.wodurch : k === "ja" || k === "folge" ? x.grund : k === "anlass" ? ANLASS[x.id] || "?" : "Ein Mensch wählt")} |`));
  }
  return `${aus.join("\n")}\n`;
}
describe("wer allein losgeht", () => {
  const l = alleinListe(), je = (k) => l.filter((x) => x.gruppe === k).map((x) => x.id);
  it("die Datei ist der Code von heute", () => { const t = alleinText(l); if (process.env.ALLEIN_BAUEN === "1") fs.writeFileSync(ZIEL, t); expect(fs.readFileSync(ZIEL, "utf8")).toBe(t); });
  it("jeder Ablauf steht genau einmal da ; wer einen Anlass hat und trotzdem stehen bleibt, hat einen Grund", () => { expect(new Set(l.map((x) => x.id)).size).toBe(ABL.length); expect(je("anlass").sort()).toEqual(Object.keys(ANLASS).sort()); for (const x of l) if (x.gruppe === "ohne" || x.gruppe === "ja") expect(x.grund, x.id).toBeTruthy(); expect(je("offen")).toEqual([]); const da = new Set(l.filter((x) => x.gruppe[0] === "o" && x.gruppe !== "ohne").map((x) => x.id)); expect(Object.keys(OHNE_REGISTER).filter((x) => !da.has(x))).toEqual([]); for (const x of l) if (x.gruppe === "folge") expect(x.grund, x.id).not.toContain("?"); });
  it("nie allein : Lexoffice und DATEV ; im Lohn nur die sechs, die jemand ausdrücklich auf 4 stellen kann (Chef, 25.12.) ; und keine Folge löscht oder leert etwas", () => {
    const ids = je("allein"); expect(ids.filter((x) => /lexoffice|datev|export/i.test(x))).toEqual([]); expect(ids.filter((x) => /^DL\./.test(x)).sort()).toEqual(["fuhrparkAbzugEntscheiden", "klaerungFall", "kraftstoffAbzugEntscheiden", "monatAbschluss", "sammelFreigabe", "vorschussAbziehen"].map((x) => `DL.lohn.${x}`)); const ziele = new Set([FOLGEN, FOLGEN_V8].flatMap((F) => Object.values(F).flat().filter(([, , paie, kreis]) => !(F === FOLGEN && (paie === 1 || kreis === 1))).map(([n, s]) => `${n}|${s}`)));
    wirkungKarteSetzen(() => true); expect(gestenAlle().filter((g) => ziele.has(`${g.ablauf}|${g.schritt}`) && gesteDeckel(g) === 4 && /loesch|leeren|entfernen|zuruecksetzen/i.test(g.schritt)).map((g) => g.id)).toEqual([]);
  });
});
