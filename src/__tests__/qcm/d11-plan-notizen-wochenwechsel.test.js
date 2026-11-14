// ============================================================
//  QCM D11 (30.10.2026) — DIE NOTIZEN DER PLAN-ZELLEN, DIE DIE WOCHE
//  WECHSELN: SICHERUNG, PROBE UND ZÄHLUNG VORHER/NACHHER.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID D11) : « Notes des cases du
//  plan qui changent de semaine ». Antwort, wörtlich : « a) Oui, avec
//  sauvegarde, essai et comptage avant/après ».
//
//  Drei Worte, drei Wachen, und sie sind die eigentliche Antwort:
//   · SICHERUNG — ⑦ liest am Quelltext nach, dass das Foto VOR der ersten
//     Schreibzeile kommt und dass ohne Foto nichts geschrieben wird.
//   · PROBE — ④ : die Zählung hat Zähne. Gezählt werden nicht Stückzahlen,
//     sondern ABDRÜCKE; `verloren` ist die Menge der Notizen, die nachher
//     NIRGENDS mehr stünden, und ist diese Menge nicht leer, hält der Lauf
//     an. Eine entfernte Kopie ist kein Verlust, und genau das kann eine
//     Stückzahl nicht unterscheiden.
//   · ZÄHLUNG VORHER/NACHHER — ④ und ⑥ : nachher wird NEU GEZÄHLT, nicht
//     von vorher abgezogen, und das Werkzeug vergleicht am Ende mit der
//     Welt selbst, nicht mit seiner eigenen Rechnung.
//
//  UND DIE GRENZE, DIE DER INHABER AN ANDERER STELLE GEZOGEN HAT (D12,
//  « sans écraser ») GILT HIER MIT: trägt die Zielzelle eine ANDERE Notiz,
//  passiert nichts. Zwei verschiedene Notizen sind zwei Aussagen von
//  Menschen; kein Lauf überschreibt eine davon. ③ ist dafür die Wache.
//
//  Dieses Banc bringt seine eigenen Wochen mit (26.10.–01.11.26 und
//  02.11.–08.11.26, dazu die Jahreswechsel-Woche 28.12.–03.01.27), damit
//  sein Urteil nicht mit der Zeit kippt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { weekTagFor } from "../../lib/dates.js";
import { schluesselLesen, montagVonDatum, tagVonDatum, abdruckVon, zelleLesen,
  notizZaehlung, umzugsPlan, planStimmt, PLAN_SCHLUESSEL }
  from "../../lib/planung/notizenWochenwechsel.js";
import { argumenteFehler, argumenteLesen, bericht, berichtZeilen, SCHALTER }
  from "../../../scripts/qcm/d11-plan-notizen-wochenwechsel.mjs";

const MODUL = readFileSync(fileURLToPath(new URL("../../lib/planung/notizenWochenwechsel.js", import.meta.url)), "utf8");
const SKRIPT = readFileSync(fileURLToPath(new URL("../../../scripts/qcm/d11-plan-notizen-wochenwechsel.mjs", import.meta.url)), "utf8");

/** Nur der CODE, ohne Kommentare. Die Köpfe dieser zwei Dateien SPRECHEN über
 *  das Schreiben, über `sSet` und über die Deploy-Sitzung, um zu sagen, was
 *  sie NICHT tun — eine Wache, die den Kommentar liest, würde genau diese
 *  Erklärung bestrafen. */
const nurCode = (q) => q.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ")
  .replace(/([^:])\/\/.*$/gm, "$1");
const MODUL_CODE = nurCode(MODUL);
const SKRIPT_CODE = nurCode(SKRIPT);

const MONTAG_A = new Date(2026, 9, 26);   // Montag 26.10.2026
const MONTAG_B = new Date(2026, 10, 2);   // Montag 02.11.2026
const WA = weekTagFor(MONTAG_A), WB = weekTagFor(MONTAG_B);

const NOTIZ = { hinweise: [{ text: "Schlüssel beim Hausmeister" }],
  bemerkungen: [{ text: "Zufahrt gesperrt" }] };
const ANDERE = { bemerkungen: [{ text: "Kran erst ab Mittag" }] };

/** Eine Zeile `schichten`, so wie `weekToRows` sie schreibt. */
const zeile = (weekTag, bi, t, datum, z, { monday = null, sidecar = true } = {}) => ({
  source_key: `plan:${weekTag}:b${bi}:t${t}`,
  datum,
  notiz: sidecar
    ? JSON.stringify({ v2kv: { monday: (monday || MONTAG_A).toISOString(), bi, t, ...(z ? { z } : {}) } })
    : JSON.stringify({ irgendwas: 1 }),
});

describe("D11 ① der Schlüssel nennt die Woche, das Datum nennt den Tag", () => {
  it("der Schlüssel wird gelesen, wie `weekToRows` ihn schreibt", () => {
    expect(schluesselLesen(`plan:${WA}:b3:t6`)).toEqual({ weekTag: WA, bi: 3, t: 6 });
    expect(PLAN_SCHLUESSEL.test(`plan:${WA}:b0:t0`)).toBe(true);
  });
  it("was keine Plan-Zelle ist, gehört diesem Lauf nicht", () => {
    for (const k of ["bst:halle-7", "", null, "plan::b0:t0", `plan:${WA}:b0:t7`, "state:ketten"])
      expect(schluesselLesen(k)).toBe(null);
  });
  it("ein unlesbarer weekTag ist kein Schlüssel (sonst wäre die Woche geraten)", () => {
    expect(schluesselLesen("plan:irgendwann:b0:t0")).toBe(null);
  });
  it("der Montag eines Datums, Montag als Tag 0 wie überall im Haus", () => {
    expect(montagVonDatum("2026-10-26").getDate()).toBe(26); // Montag selbst
    expect(montagVonDatum("2026-11-01").getDate()).toBe(26); // Sonntag gehört zum Montag davor
    expect(tagVonDatum("2026-10-26")).toBe(0);
    expect(tagVonDatum("2026-11-01")).toBe(6);
    expect(montagVonDatum("")).toBe(null);
    expect(tagVonDatum("kein datum")).toBe(null);
  });
  it("die Woche über den Jahreswechsel wird nicht um ein Jahr verlesen", () => {
    // n°191: « 28.12-03.01.27 » — der Montag liegt in 2026. Diese Wache hängt
    // an `montagVonWeekTag`, damit die Falle nicht hier neu gebaut wird.
    const c = zelleLesen(zeile("28.12-03.01.27", 0, 0, "2026-12-28", NOTIZ, { monday: new Date(2026, 11, 28) }));
    expect(c.montagKey).toBe("2026-12-28");
    expect(c.gewechselt).toBe(false);
  });
});

describe("D11 ② wann eine Zelle die Woche wechselt", () => {
  it("Datum in derselben Woche wie der Schlüssel: kein Wechsel", () => {
    const c = zelleLesen(zeile(WA, 0, 1, "2026-10-27", NOTIZ));
    expect(c.gewechselt).toBe(false);
    expect(c.zielKey).toBe(null);
  });
  it("Datum in einer anderen Woche: Wechsel, mit Zielschlüssel in der neuen Woche", () => {
    const c = zelleLesen(zeile(WA, 1, 6, "2026-11-03", NOTIZ));
    expect(c.gewechselt).toBe(true);
    expect(c.wocheDatum).toBe(WB);
    expect(c.zielKey).toBe(`plan:${WB}:b1:t1`); // Dienstag der neuen Woche
  });
  it("der Kasten bleibt derselbe Kasten: `bi` wandert nicht", () => {
    expect(zelleLesen(zeile(WA, 4, 6, "2026-11-05", NOTIZ)).zielKey).toBe(`plan:${WB}:b4:t3`);
  });
  it("OHNE DATUM KEIN URTEIL: eine Zeile ohne lesbares Datum wechselt nichts", () => {
    const c = zelleLesen({ ...zeile(WA, 0, 1, "2026-10-27", NOTIZ), datum: null });
    expect(c.datum).toBe("");
    expect(c.gewechselt).toBe(false);
    expect(c.zielKey).toBe(null);
  });
  it("der Beifahrer, der eine andere Woche nennt als der Schlüssel, ist ein Befund", () => {
    const c = zelleLesen(zeile(WA, 0, 1, "2026-10-27", NOTIZ, { monday: MONTAG_B }));
    expect(c.beifahrerAbweichend).toBe(true);
    const p = umzugsPlan([zeile(WA, 0, 1, "2026-10-27", NOTIZ, { monday: MONTAG_B })]);
    expect(p.beifahrer_abweichend).toEqual([`plan:${WA}:b0:t1`]);
    expect(p.umzuege).toEqual([]); // ein Befund bewegt keine Notiz
  });
  it("eine Zeile ohne Beifahrer-Notiz trägt keinen Zusatz und wird nur gezählt", () => {
    const c = zelleLesen(zeile(WA, 0, 1, "2026-10-27", NOTIZ, { sidecar: false }));
    expect(c.sidecar).toBe(false);
    expect(c.z).toBe(null);
    expect(umzugsPlan([zeile(WA, 0, 6, "2026-11-03", NOTIZ, { sidecar: false })]).ohne_sidecar).toBe(1);
  });
});

describe("D11 ③ drei Fälle, und nur zwei davon fassen etwas an", () => {
  const verwaist = zeile(WA, 1, 6, "2026-11-03", NOTIZ);
  const alteKopie = zeile(WA, 2, 6, "2026-11-04", NOTIZ);
  const zielKopie = zeile(WB, 2, 2, "2026-11-04", NOTIZ, { monday: MONTAG_B });
  const alteAndere = zeile(WA, 3, 6, "2026-11-05", NOTIZ);
  const zielAndere = zeile(WB, 3, 3, "2026-11-05", ANDERE, { monday: MONTAG_B });

  it("VERWAIST: die Notiz steht nur in der alten Woche, sie zieht mit", () => {
    const p = umzugsPlan([verwaist]);
    expect(p.umzuege).toHaveLength(1);
    expect(p.umzuege[0]).toMatchObject({ key: `plan:${WA}:b1:t6`, zielKey: `plan:${WB}:b1:t1`,
      vonWoche: WA, nachWoche: WB, grund: "verwaist", notizen: 2 });
    expect(p.doppel).toEqual([]);
    expect(p.abweichend).toEqual([]);
  });
  it("DOPPELT: am Ziel steht Abdruck für Abdruck dieselbe Notiz, die Kopie geht", () => {
    const p = umzugsPlan([alteKopie, zielKopie]);
    expect(p.doppel).toHaveLength(1);
    expect(p.doppel[0]).toMatchObject({ key: `plan:${WA}:b2:t6`, grund: "doppelt" });
    expect(p.umzuege).toEqual([]);
  });
  it("ABWEICHEND: am Ziel steht eine ANDERE Notiz — es passiert NICHTS", () => {
    const p = umzugsPlan([alteAndere, zielAndere]);
    expect(p.abweichend).toHaveLength(1);
    expect(p.abweichend[0]).toMatchObject({ key: `plan:${WA}:b3:t6`, grund: "ziel_traegt_andere_notiz" });
    expect(p.umzuege).toEqual([]);
    expect(p.doppel).toEqual([]);
    // Und die Zählung bleibt stehen: nichts wird überschrieben, nichts fällt weg.
    expect(p.zaehlung.nachher.notizen).toBe(p.zaehlung.vorher.notizen);
    expect(p.zaehlung.verloren).toEqual([]);
  });
  it("eine gewechselte Zelle OHNE Notiz ist nicht die Frage dieses Laufs", () => {
    const p = umzugsPlan([zeile(WA, 5, 6, "2026-11-03", null)]);
    expect(p.gewechselt).toBe(1);
    expect(p.gewechselt_ohne_notiz).toBe(1);
    expect(p.umzuege).toEqual([]);
  });
  it("alle Fälle in einem Lauf, jeder in seinem Fach", () => {
    const p = umzugsPlan([verwaist, alteKopie, zielKopie, alteAndere, zielAndere,
      zeile(WA, 0, 1, "2026-10-27", NOTIZ), { source_key: "bst:halle-7", datum: "2026-11-05", notiz: null }]);
    expect(p.zellen).toBe(6);
    expect(p.fremde_zeilen).toBe(1);
    expect(p.gewechselt).toBe(3);
    expect([p.umzuege.length, p.doppel.length, p.abweichend.length]).toEqual([1, 1, 1]);
  });
});

describe("D11 ④ die Zählung vorher/nachher hat Zähne", () => {
  it("der Abdruck ist stabil: dieselbe Notiz, dieselbe Zeichenkette", () => {
    expect(abdruckVon({ hinweise: [{ text: "a" }], bemerkungen: [{ text: "b" }] }))
      .toBe(abdruckVon({ bemerkungen: [{ text: "b" }], hinweise: [{ text: "a" }] }));
    expect(abdruckVon(NOTIZ)).not.toBe(abdruckVon(ANDERE));
    expect(abdruckVon(null)).toBe("");
    expect(abdruckVon({})).toBe("");
  });
  it("nachher wird NEU GEZÄHLT, nicht von vorher abgezogen", () => {
    const p = umzugsPlan([zeile(WA, 2, 6, "2026-11-04", NOTIZ),
      zeile(WB, 2, 2, "2026-11-04", NOTIZ, { monday: MONTAG_B })]);
    expect(p.zaehlung.vorher).toMatchObject({ mitNotiz: 2, notizen: 4, hinweise: 2, bemerkungen: 2 });
    // Die Kopie trägt nachher keine Notiz mehr: JEDE Zahl fällt mit, nicht nur
    // die Stückzahl der Notizen.
    expect(p.zaehlung.nachher).toMatchObject({ zellen: 2, mitNotiz: 1, notizen: 2, hinweise: 1, bemerkungen: 1 });
  });
  it("eine entfernte Kopie ist KEIN Verlust: der Abdruck lebt am Ziel weiter", () => {
    const p = umzugsPlan([zeile(WA, 2, 6, "2026-11-04", NOTIZ),
      zeile(WB, 2, 2, "2026-11-04", NOTIZ, { monday: MONTAG_B })]);
    expect(p.zaehlung.verloren).toEqual([]);
    expect(planStimmt(p).ok).toBe(true);
  });
  it("der Umzug ändert keine Zahl: dieselbe Notiz, ein anderer Schlüssel", () => {
    const p = umzugsPlan([zeile(WA, 1, 6, "2026-11-03", NOTIZ)]);
    expect(p.zaehlung.nachher).toEqual(p.zaehlung.vorher);
    expect(planStimmt(p).ok).toBe(true);
  });
  it("die Probe HÄLT AN, wenn eine Notiz nachher niemanden mehr hätte", () => {
    const kaputt = { doppel: [], umzuege: [], abweichend: [],
      zaehlung: { vorher: { notizen: 2, mitNotiz: 1 }, nachher: { notizen: 2, mitNotiz: 1 }, verloren: ["{…}"] } };
    expect(planStimmt(kaputt)).toMatchObject({ ok: false });
    expect(planStimmt(kaputt).grund).toMatch(/niemanden/);
  });
  it("die Probe HÄLT AN, wenn die Zahlen nicht zusammenpassen", () => {
    const schief = { doppel: [], umzuege: [], abweichend: [],
      zaehlung: { vorher: { notizen: 5, mitNotiz: 3 }, nachher: { notizen: 4, mitNotiz: 3 }, verloren: [] } };
    expect(planStimmt(schief)).toMatchObject({ ok: false });
    expect(planStimmt(null).ok).toBe(false);
  });
  it("die leere Welt ist kein Fehler", () => {
    const p = umzugsPlan([]);
    expect(p.zellen).toBe(0);
    expect(planStimmt(p).ok).toBe(true);
  });
});

describe("D11 ⑤ was „Notiz“ zählt, wird zitiert und nicht nachgepflegt", () => {
  it("die Zählung nennt, was das Haus „Notizen“ nennt: Hinweise + Bemerkungen", () => {
    const z = notizZaehlung([zelleLesen(zeile(WA, 0, 0, "2026-10-26", NOTIZ))]);
    expect(z).toMatchObject({ zellen: 1, mitNotiz: 1, notizen: 2, hinweise: 1, bemerkungen: 1 });
  });
  it("Kontakte werden eigens gezählt, nicht unter die Notizen gerechnet", () => {
    const z = notizZaehlung([zelleLesen(zeile(WA, 0, 0, "2026-10-26",
      { kontakte: [{ name: "Testkontakt A", telefon: "000 0000000" }] }))]);
    expect(z).toMatchObject({ mitNotiz: 1, notizen: 0, kontakte: 1, felder: 1 });
  });
  it("ein Zusatz-Feld, das nicht „Notiz“ heisst, geht trotzdem nicht verloren", () => {
    // `felder` zählt, was `zusatzNormalisieren` stehen lässt. Käme morgen ein
    // neues Feld in den Zusatz, zählt es hier mit, ohne dass eine Liste in
    // dieser Datei nachgepflegt werden müsste.
    const c = zelleLesen(zeile(WA, 0, 0, "2026-10-26", { betra: "BETRA 4711", artDerArbeit: "Gleisbau" }));
    expect(notizZaehlung([c])).toMatchObject({ mitNotiz: 1, notizen: 0, felder: 2 });
    expect(c.abdruck).not.toBe("");
  });
  it("eine Zelle ohne Zusatz zählt als Zelle, nicht als Notiz", () => {
    expect(notizZaehlung([zelleLesen(zeile(WA, 0, 0, "2026-10-26", null))]))
      .toMatchObject({ zellen: 1, mitNotiz: 0, notizen: 0, felder: 0 });
  });
});

describe("D11 ⑥ das Werkzeug: Vorschau ist der Standard", () => {
  it("ohne --anwenden ist es eine Vorschau", () => {
    expect(argumenteLesen(["staging"])).toMatchObject({ welt: "staging", anwenden: false, vorschau: true });
    expect(argumenteLesen(["staging", "--anwenden"])).toMatchObject({ anwenden: true, vorschau: false });
  });
  it("die Welt muss benannt sein", () => {
    expect(argumenteFehler({ welt: "lokal" })).toMatch(/staging oder production/);
    expect(argumenteFehler({ welt: "staging" })).toBe(null);
  });
  it("Produktion nur nach der Messung im Staging", () => {
    expect(argumenteFehler({ welt: "production", anwenden: true })).toMatch(/--produktion-bestaetigt/);
    expect(argumenteFehler({ welt: "production", anwenden: true, produktionBestaetigt: true })).toBe(null);
    expect(argumenteFehler({ welt: "production" })).toBe(null); // die Vorschau darf immer
  });
  it("eine unbekannte Angabe wird nicht stillschweigend geschluckt", () => {
    expect(argumenteLesen(["staging", "--loeschen"]).unbekannt).toEqual(["--loeschen"]);
    expect(argumenteFehler({ welt: "staging", unbekannt: ["--loeschen"] })).toMatch(/Unbekannte Angabe/);
    for (const s of SCHALTER) expect(argumenteLesen(["staging", s]).unbekannt).toEqual([]);
  });
  it("der Bericht trägt die Probe und nennt die Sicherung mit Namen", () => {
    const b = bericht([zeile(WA, 1, 6, "2026-11-03", NOTIZ)]);
    expect(b.probe.ok).toBe(true);
    expect(b.sicherung).toMatch(/backfill_sicherungen/);
    expect(b.sicherung).toMatch(/jsonb_populate_record/);
    const zeilen = berichtZeilen(b).join("\n");
    expect(zeilen).toMatch(/ZIEHT MIT/);
    expect(zeilen).toMatch(/Notizen vorher 2/);
    expect(zeilen).toMatch(/verloren 0/);
  });
});

describe("D11 ⑦ die Grenze steht an der Quelle, nicht im Vorsatz", () => {
  it("das Modul kann nicht schreiben: keine Tür, kein `sSet`, keine Welt", () => {
    expect(MODUL_CODE).not.toMatch(/\bsSet\b/);
    expect(MODUL_CODE).not.toMatch(/repositories?\//);
    expect(MODUL_CODE).not.toMatch(/supabase|createClient|pg\b/i);
    // Es importiert nur Rechenregeln des Hauses.
    const importe = [...MODUL_CODE.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    expect(importe.sort()).toEqual(["../dates.js", "../woche.js"]);
  });
  it("das Werkzeug hat keinen eigenen Zugang zu einer Welt", () => {
    expect(SKRIPT_CODE).not.toMatch(/supabase|createClient|SERVICE_ROLE|process\.env/i);
    expect(SKRIPT_CODE).toMatch(/d11-quelle\.mjs/); // die Lesequelle gehört der Deploy-Sitzung
  });
  it("die Tür zur Welt öffnet sich NACH den Argumenten", () => {
    expect(SKRIPT_CODE.indexOf("argumenteFehler(a)")).toBeLessThan(SKRIPT_CODE.indexOf("await import(\"./d11-quelle.mjs\")"));
  });
  it("die Reihenfolge: Probe, dann Foto, dann schreiben, dann nachzählen", () => {
    const probe = SKRIPT_CODE.indexOf("b.probe.ok");
    const foto = SKRIPT_CODE.indexOf("quelle.sicherung(");
    const schreiben = SKRIPT_CODE.indexOf("quelle.notizSetzen(");
    const nach = SKRIPT_CODE.lastIndexOf("notizZaehlung(");
    expect(probe).toBeGreaterThan(0);
    expect(probe).toBeLessThan(foto);
    expect(foto).toBeLessThan(schreiben);
    expect(schreiben).toBeLessThan(nach);
  });
  it("ohne Foto wird nichts geschrieben, und das steht als Abbruch im Code", () => {
    expect(SKRIPT_CODE).toMatch(/if \(!Number\(fotos\)\)[\s\S]{0,160}return 1/);
    expect(SKRIPT_CODE).toMatch(/typeof quelle\.sicherung !== "function"[\s\S]{0,200}return 1/);
  });
  it("keine abweichende Notiz landet in den Befehlen an die Welt", () => {
    // Geschrieben wird nur, was in `umzuege` und `doppel` steht; `abweichend`
    // kommt im Schreibteil nicht vor.
    const schreibteil = SKRIPT_CODE.slice(SKRIPT_CODE.indexOf("const befehle"));
    expect(schreibteil).toMatch(/plan\.umzuege/);
    expect(schreibteil).toMatch(/plan\.doppel/);
    expect(schreibteil).not.toMatch(/plan\.abweichend/);
  });
});
