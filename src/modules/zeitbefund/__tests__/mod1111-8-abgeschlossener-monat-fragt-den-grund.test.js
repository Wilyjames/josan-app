// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ⑧ MOIS CLOS : L'ÉCRAN DEMANDE
//  LE MOTIF QUE LA PORTE EXIGE.
//
//  MESURÉ AVANT (rouge sur ee22ef58b5), octobre clos, profil Einsatzleitung :
//    · Ist-Zeit 07:00–16:00 → « Grund ist Pflicht — ohne ihn ist die Änderung
//      später nicht erklärbar » ; même refus pour « Freigeben », « anwesend »,
//      le constat de Durchführung, « Alle anwesend », « Kasten durchgeführt » ;
//    · « Planzeiten übernehmen » : 0 reprise, chaque ligne sautée avec ce
//      même motif ;
//  et l'écran n'avait AUCUN champ pour donner ce motif. Avec le motif, la
//  porte accepte (§5.2) — la Präsenz-Kontrolle le demande déjà. La
//  Zeiterfassung pose maintenant la même question, avec les mêmes mots.
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository } = await import("../repository.js");
const { eKey } = await import("../adapter.js");
const { grundNachAbschluss, SPAET_TITEL, SPAET_DETAILS, SPAET_FRAGE, SPAET_OK } = await import("../spaeteKorrektur.js");

const TAG = "19.10-25.10.26";
const FALL = { sid: "S-ZU", tag: "2026-10-20", person: { name: "Testperson Fiktiv" }, ort: { weekTag: TAG, bi: 0, d: 1, pi: 0 },
  akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" };
const GRUND = "Stundenzettel kam erst nach dem Abschluss (erfunden)";
const OHNE = "Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar";
/** Une boîte de banc : note ce qu'on lui demande, rend ce qu'on lui a dit. */
const kasten = (antwort) => { const rufe = []; const frage = async (o) => { rufe.push(o); return antwort; }; return { rufe, frage }; };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
  await sSet("state:monatsabschluss", { "2026-10": { status: "geschlossen", monat: "2026-10" } });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("audit zeitbefund ⑧ · die Frage", () => {
  it("offener oder nicht gelesener Monat : nichts wird gefragt, die Geste geht wie immer", async () => {
    for (const monatZu of [false, null, undefined]) {
      const k = kasten({ ok: true, text: GRUND });
      expect(await grundNachAbschluss({ monatZu, rolle: "einsatzleiter", frage: k.frage })).toEqual({ ok: true, grund: "" });
      expect(k.rufe).toHaveLength(0);
    }
  });

  it("abgeschlossener Monat : eine Kiste mit Pflichtfeld und den Worten der Präsenz-Kontrolle", async () => {
    const k = kasten({ ok: true, text: `  ${GRUND}  ` });
    const r = await grundNachAbschluss({ monatZu: true, rolle: "Einsatzleiter", frage: k.frage, text: "Testperson Fiktiv · 20.10.2026" });
    expect(r).toEqual({ ok: true, grund: GRUND });
    expect(k.rufe).toHaveLength(1);
    expect(k.rufe[0]).toMatchObject({ titel: SPAET_TITEL, details: SPAET_DETAILS, okLabel: SPAET_OK, gefahr: false,
      text: "Testperson Fiktiv · 20.10.2026", eingabe: { label: SPAET_FRAGE, pflicht: true, mehrzeilig: true } });
  });

  it("abgebrochen oder leer : ok false — die Geste schreibt nichts", async () => {
    for (const antwort of [{ ok: false, text: GRUND }, { ok: true, text: "   " }, null]) {
      const k = kasten(antwort);
      expect(await grundNachAbschluss({ monatZu: true, rolle: "chefin", frage: k.frage })).toEqual({ ok: false, grund: "" });
    }
  });

  it("ein Profil, das §5.2 ohnehin verweigert, wird nicht erst nach einem Grund gefragt", async () => {
    for (const rolle of ["mitarbeiter", "lnb", "lohn", ""]) {
      const k = kasten({ ok: true, text: GRUND });
      expect(await grundNachAbschluss({ monatZu: true, rolle, frage: k.frage })).toEqual({ ok: true, grund: "" });
      expect(k.rufe).toHaveLength(0);
    }
  });
});

describe("audit zeitbefund ⑧ · mit diesem Grund nimmt die Tür an, ohne ihn nicht", () => {
  const grund = async () => (await grundNachAbschluss({ monatZu: true, rolle: "einsatzleiter", frage: kasten({ ok: true, text: GRUND }).frage })).grund;

  it("Ist-Zeit : ohne Grund verweigert, mit Grund geschrieben, der Grund steht im Verlauf", async () => {
    await expect(zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "16:00" })).rejects.toThrow(OHNE);
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "16:00", grund: await grund() });
    expect((await sGet("state:ist", {}))[eKey(TAG, 0, 1, 0)]).toMatchObject({ von: "07:00", bis: "16:00" });
    const zeile = (await verlaufListe("zeitbefund")).find((e) => e.aktion === "zeitbefund_ist_gesetzt");
    expect(zeile.details.grund).toBe(GRUND);
  });

  it("« anwesend » : mit Grund geschrieben — und die Zelle trägt ihn NICHT als Abwesenheitsgrund", async () => {
    await expect(zeitbefundRepository.qualifizieren({ ...FALL, status: "anwesend", grund: "" })).rejects.toThrow(OHNE);
    await zeitbefundRepository.qualifizieren({ ...FALL, status: "anwesend", grund: await grund() });
    const z = (await sGet("state:anwesen", {}))[eKey(TAG, 0, 1, 0)];
    expect(z.st).toBe("anwesend");
    expect("grund" in z).toBe(false);
    const zeile = (await verlaufListe("zeitbefund")).find((e) => e.aktion === "zeitbefund_qualifiziert");
    expect(zeile.grund).toBe(GRUND);
  });

  it("Durchführung : der Grund reist als Notiz", async () => {
    await expect(zeitbefundRepository.durchfuehrungSetzen({ ...FALL, status: "durchgefuehrt", schichtDatum: FALL.tag })).rejects.toThrow(OHNE);
    const r = await zeitbefundRepository.durchfuehrungSetzen({ ...FALL, status: "durchgefuehrt", schichtDatum: FALL.tag, notiz: await grund() });
    expect(r.eintrag.st).toBe("durchgefuehrt");
  });

  it("« Planzeiten übernehmen » : ohne Grund 0 und übersprungen, mit Grund 1 (vorher : immer 0)", async () => {
    const eintraege = [{ ...FALL, von: "07:00", bis: "15:00", planNetto: 450 }];
    const ohne = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege, akteur: FALL.akteur, rolle: FALL.rolle });
    expect(ohne.anzahl).toBe(0);
    expect(ohne.uebersprungen[0].grund).toContain(OHNE);
    const mit = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege, akteur: FALL.akteur, rolle: FALL.rolle, grund: await grund() });
    expect(mit.anzahl).toBe(1);
    const zeile = (await verlaufListe("zeitbefund")).find((e) => e.aktion === "zeitbefund_nach_plan");
    expect(zeile.grund).toBe(GRUND);
  });

  it("ein offener Monat braucht weiterhin keinen Grund", async () => {
    const nov = { ...FALL, tag: "2026-11-10", ort: { ...FALL.ort, weekTag: "09.11-15.11.26" } };
    await zeitbefundRepository.istSetzen({ ...nov, von: "07:00", bis: "16:00" });
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege: [{ ...nov, ort: { ...nov.ort, pi: 1 }, von: "07:00", bis: "15:00" }],
      akteur: FALL.akteur, rolle: FALL.rolle });
    expect(r.anzahl).toBe(1);
  });
});

describe("audit zeitbefund ⑧ · der Schirm stellt die Frage vor jeder der sieben Gesten", () => {
  const src = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
  const stueck = (von, bis) => src.slice(src.indexOf(von), src.indexOf(bis, src.indexOf(von)));
  it("Präsenz, Ist, Freigabe, Durchführung", () => {
    expect(stueck("const praesenzSetzen =", "const istSetzen =")).toMatch(/await spaeterGrund\(z\)[\s\S]*grund: spaet\.grund \|\| grund/);
    expect(stueck("const istSetzen =", "const istFreigeben =")).toMatch(/await spaeterGrund\(z\)[\s\S]*grund: spaet\.grund \}\)/);
    expect(stueck("const istFreigeben =", "const durchfuehrungSetzen =")).toMatch(/await spaeterGrund\(z\)[\s\S]*grund: spaet\.grund \}\)/);
    expect(stueck("const durchfuehrungSetzen =", "const korrigieren =")).toMatch(/await spaeterGrund\(z\)[\s\S]*notiz: spaet\.grund/);
  });
  it("die drei Kasten-Gesten", () => {
    expect(stueck("const kastenAnwesend =", "const kastenNachPlan =")).toMatch(/await spaeterGrund\(k\)[\s\S]*a\.grund = spaet\.grund/);
    expect(stueck("const kastenNachPlan =", "const kastenDurchfuehrung =")).toMatch(/await spaeterGrund\(k\)[\s\S]*grund: spaet\.grund \}\)/);
    expect(stueck("const kastenDurchfuehrung =", "const abwesenheitEintragen =")).toMatch(/await spaeterGrund\(k\)[\s\S]*notiz: spaet\.grund/);
  });
  it("der Monat kommt aus derselben Lektüre wie der Nachtrag (abschlussQ)", () => {
    expect(src).toMatch(/const spaeterGrund = \(z\) => grundNachAbschluss\(\{ monatZu: monatZuIn\(abschlussQ\.data, z && z\.tag\), rolle: drole, frage, tt,/);
  });
});
