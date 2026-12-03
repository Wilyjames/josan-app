// ============================================================
//  OF-1 · Offenbach (M9, 03.12) — LE NUMÉRO DU LN BÜRO, CÔTÉ PDF ET NAISSANCE (clé ln:projekt_buero_1203).
//   ① le pont : AUS / projet non Büro / sans attributeur → aucun numéro inventé ; format F-2026-0001 seul ;
//   ② la naissance par la VRAIE porte `dokumentAblage.nachfuehren` (lnNummerHolen) range `lnNummer` ;
//     sans lui, le document est celui d'aujourd'hui ; une version neuve GARDE le numéro ;
//   ③ le planFolger ne passe `lnNummerHolen` qu'au LN Büro ;
//   ④ le PDF Büro : la case « Leistungsnachweis - Nr. » remplie, « F-2026-0001 · v1 » sous le QR, le QR garde
//     l'id technique ; l'Infrago standard : md5 épinglés inchangés ;
//   ⑤ DokumentAnsicht › Rückgabe (décision M3) : QR d'un autre LN / d'une autre version → avertissement SEUL.
//  Fixtures P-, attributeur de banc (aucun serveur).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { neuesDokument, neueVersion, normDokument } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { gabaritFuerDokument } from "../gabarite.js";
import { lnQrRueckgabeWarnung, lnQrLesen, lnQrUnterschrift, lnNummerVon } from "../../../modules/ln/lnQr.js";
import { lnNummerFuerGeburt, lnNummerJahr, lnNummerZuteilerSetzen } from "../../../modules/ln/lnNummerBruecke.js";
import { lnProjektBueroSetzen } from "../../../modules/ln/projektBuero.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

await import("jspdf");
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const VORLAGE = new Uint8Array(readFileSync("src/assets/vorlagen/lnw-infrago.pdf"));
const md5 = (b) => createHash("md5").update(b).digest("hex");
const MD5_INFRAGO_SIGNIERT = "5a4703603bea1f6fd660a4895df4e520";
const MD5_INFRAGO_LEER = "1d9c2c208e4815da2d3e96bc0a514402";
const P_BUERO = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-9001"], ln_modus: "infrago_buero" };
const P_STANDARD = { id: "p-std", name: "P-Projekt Standard", anrs: ["A-9002"] };
const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", sapIh: "5201260922", interneNr: "4711", auftraggeber: "P-Muster Bahn GmbH" };
function lnw(extra = {}) {
  const kunde = normKunde({ name: "P-Kunde", lnwTyp: LNW_INFRAGO, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = [];
  for (const d of ["2026-06-15", "2026-06-16", "2026-06-17"]) {
    es.push({ id: `S-${d}`, sid: `s1-s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    es.push({ id: `A-${d}`, sid: `s1-a-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  const ist = Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
  const v = lnwVorbereiten({ kunde, einsaetze: es, ist, kopf: KOPF, material: [], akte: "AKTE-2026-1203" }).vorbereitungen[0];
  return { gabarit: v.gabarit, entwurf: v.entwurf, dok: { ...neuesDokument({ id: "dok-of1-1203", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf }), ...extra } };
}
const sig = (zone, name) => ({ zone, name, zeit: "2026-06-18T05:10:00.000Z", bild: STRICH, angaben: zone === "auftraggeber" ? { organisation: "P-Auftraggeber AG" } : null });
const ausgabe = (g, d) => dokumentPdfAusgabe(g, d, { erstelltAm: "18.06.2026", vorlage: VORLAGE });

beforeEach(() => { setPausenregel(PAUSE_DEF()); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-03T10:00:00.000Z")); });
afterEach(() => { vi.useRealTimers(); lnNummerZuteilerSetzen(null); lnProjektBueroSetzen(null); vi.unstubAllGlobals(); });

describe("OF-1 numéro · ① le pont", () => {
  it("AUS, projet non Büro, sans attributeur, sans année, réponse hors format → null ; sinon le numéro du serveur", async () => {
    const zuteilen = vi.fn(async (key, jahr) => ({ nummer: `F-${jahr}-0001` }));
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 }, { an: false, zuteilen })).toBeNull();
    expect(await lnNummerFuerGeburt({ projekt: P_STANDARD, jahr: 2026 }, { an: true, zuteilen })).toBeNull();
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 }, { an: true, zuteilen: null })).toBeNull();
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: null }, { an: true, zuteilen })).toBeNull();
    expect(zuteilen).not.toHaveBeenCalled();
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 }, { an: true, zuteilen })).toBe("F-2026-0001");
    expect(zuteilen).toHaveBeenCalledWith("p-of1", 2026);
    for (const falsch of ["F-26-1", "f-2026-0001", "", null, { nummer: "XX" }])
      expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 }, { an: true, zuteilen: async () => falsch })).toBeNull();
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 }, { an: true, zuteilen: async () => "G-2026-0042" })).toBe("G-2026-0042");
    // l'attributeur posé par le pont, l'interrupteur par la clé
    lnNummerZuteilerSetzen(async () => "F-2026-0007");
    lnProjektBueroSetzen(false);
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 })).toBeNull();
    lnProjektBueroSetzen(true);
    expect(await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 })).toBe("F-2026-0007");
    expect(lnNummerJahr({ zeitraum: { von: "2026-06-15" } })).toBe(2026);
    expect(lnNummerJahr({})).toBeNull();
  });
});

describe("OF-1 numéro · ② naissance, version neuve, normDokument", () => {
  it("normDokument : sans numéro → JSON d'aujourd'hui ; un numéro hors format reste rangé tel quel mais n'est pas imprimé", () => {
    const { dok } = lnw();
    expect("lnNummer" in normDokument(dok)).toBe(false);
    expect(normDokument({ ...dok, lnNummer: "F-2026-0001" }).lnNummer).toBe("F-2026-0001");
    expect(lnNummerVon({ lnNummer: "irgendwas" })).toBeNull();
  });
  it("une version neuve GARDE le numéro", () => {
    const { dok } = lnw({ lnNummer: "F-2026-0001" });
    const v2 = neueVersion(dok, { id: "dok-of1-1203-v2", jetzt: "2026-06-19T06:00:00.000Z", von: "P-LN" }).dokument;
    expect(v2.version).toBe(2);
    expect(v2.lnNummer).toBe("F-2026-0001");
    expect(lnQrUnterschrift(v2)).toBe("F-2026-0001 · v2");
  });
  it("la porte nachfuehren range le numéro de lnNummerHolen (naissance seule) ; sans lui rien ne change", async () => {
    const frisch = async () => {
      const tisch = new Map();
      vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
      vi.stubGlobal("window", { addEventListener: () => {}, atob: (x) => globalThis.atob(x), btoa: (x) => globalThis.btoa(x),
        storage: {
          async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
          async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
          subscribe() { return () => {}; },
        } });
      vi.resetModules();
      return (await import("../ablage.js")).dokumentAblage;
    };
    const { entwurf } = lnw();
    let dokumentAblage = await frisch();
    const ohne = await dokumentAblage.nachfuehren({ ...entwurf, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test" });
    expect(ohne.refus, JSON.stringify(ohne.refus)).toBeUndefined();
    expect("lnNummer" in ohne.dokument).toBe(false);
    const holen = vi.fn(async () => "F-2026-0003");
    dokumentAblage = await frisch();
    const mit = await dokumentAblage.nachfuehren({ ...entwurf, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test", lnNummerHolen: holen });
    expect(mit.refus, JSON.stringify(mit.refus)).toBeUndefined();
    expect(mit.dokument.lnNummer).toBe("F-2026-0003");
    expect(holen).toHaveBeenCalledTimes(1);
    const gelesen = (await dokumentAblage.liste()).find((d) => d.id === mit.dokument.id);
    expect(gelesen.lnNummer).toBe("F-2026-0003");
    expect(typeof gelesen.lnNummerHolen).toBe("undefined");
    // la même chaîne une seconde fois (version neuve, pas une naissance) : l'attributeur n'est PAS rappelé, le numéro reste
    const v2 = await dokumentAblage.nachfuehren({ ...entwurf, felder: { ...(entwurf.felder || {}), bemerkung: "P-geändert" }, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test", lnNummerHolen: holen });
    expect(holen).toHaveBeenCalledTimes(1);
    expect([v2.art, v2.dokument.version, v2.dokument.lnNummer]).toEqual(["neue_version", 2, "F-2026-0003"]);
    // un attributeur sans numéro (AUS, pas de serveur) : rien de rangé
    dokumentAblage = await frisch();
    const leer = await dokumentAblage.nachfuehren({ ...entwurf, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test", lnNummerHolen: async () => null });
    expect(leer.refus, JSON.stringify(leer.refus)).toBeUndefined();
    expect("lnNummer" in leer.dokument).toBe(false);
  }, 60000);
});

describe("OF-1 numéro · ③ le planFolger", () => {
  it("lnNummerHolen n'est passé qu'au LN Büro ; il appelle le pont avec le projet et l'année", async () => {
    const { emptyBlock } = await import("../../woche.js");
    const { checklisteGrappen } = await import("../../checkliste.js");
    const PF = await import("../planFolger.js");
    const { lnProjektBueroSetzen } = await import("../../../modules/ln/projektBuero.js");
    const { lnNummerZuteilerSetzen } = await import("../../../modules/ln/lnNummerBruecke.js");
    const b = emptyBlock();
    b.titles = Array(7).fill("P-Baustelle Muster");
    b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-0" };
    b.pers = [{ perDay: Array(7).fill(null).map((_, i) => (i < 1 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) }];
    const DATA = { weeks: [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }],
      stammdaten: { mitarbeiter: [{ id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] }], kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] } };
    const auftraege = [];
    const ablage = { async nachfuehren(a) { auftraege.push(a); return { art: "angelegt", dokument: { id: "dok-" + auftraege.length } }; } };
    const opts = { ablage, aufKommando: false, akteMitCheckliste: false, nachKommando: false };
    lnProjektBueroSetzen(true);
    await PF.planFolgen(DATA, { ...opts, bueroProjekte: [P_STANDARD] });
    expect(auftraege.filter((a) => a.vorlage === "LNW-INFRAGO").length).toBeGreaterThan(0);
    expect(auftraege.some((a) => "lnNummerHolen" in a)).toBe(false);
    auftraege.length = 0;
    lnNummerZuteilerSetzen(async (key, jahr) => `F-${jahr}-0009`);
    await PF.planFolgen(DATA, { ...opts, bueroProjekte: [P_BUERO] });
    const ln = auftraege.filter((a) => a.vorlage === "LNW-INFRAGO");
    expect(ln.length).toBeGreaterThan(0);
    expect(await ln[0].lnNummerHolen()).toBe("F-2026-0009");
    lnNummerZuteilerSetzen(null); lnProjektBueroSetzen(null);
  }, 60000);
});

describe("OF-1 numéro · ④ le PDF", () => {
  it("Büro : la case « Leistungsnachweis - Nr. » et « F-2026-0001 · v1 » sous le QR ; sans numéro, l'id comme avant", async () => {
    const mit = lnw({ lnNummer: "F-2026-0001", unterschriften: [sig("ln_management", "P-Buero Muster")] }).dok;
    const a = await ausgabe(gabaritFuerDokument(mit, { variante: "infrago_buero" }), mit);
    const prot = Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort, g.text]));
    expect(prot["buero.lnNummer"]).toBe("F-2026-0001");
    expect(prot["buero.qr.text"]).toBe("F-2026-0001 · v1");
    const ohne = lnw({ unterschriften: [sig("ln_management", "P-Buero Muster")] }).dok;
    const b = await ausgabe(gabaritFuerDokument(ohne, { variante: "infrago_buero" }), ohne);
    const p2 = Object.fromEntries(b.protokoll.geschrieben.map((g) => [g.ort, g.text]));
    expect(p2["buero.lnNummer"] || "").toBe("");
    expect(p2["buero.qr.text"]).toBe("dok-of1-1203:v1");
  }, 90000);
  it("Infrago standard : un numéro rangé n'imprime rien ; md5 épinglés inchangés", async () => {
    const s = lnw({ unterschriften: [sig("sakra", "P-Sakra Muster"), sig("auftraggeber", "P-Bauer Max")] });
    expect(md5((await ausgabe(s.gabarit, s.dok)).bytes)).toBe(MD5_INFRAGO_SIGNIERT);
    expect(md5((await ausgabe(s.gabarit, lnw().dok)).bytes)).toBe(MD5_INFRAGO_LEER);
    const n = await ausgabe(s.gabarit, { ...s.dok, lnNummer: "F-2026-0001" });
    expect(n.protokoll.geschrieben.some((g) => g.ort.startsWith("buero."))).toBe(false);
  }, 90000);
});

describe("OF-1 numéro · ⑤ DokumentAnsicht › Rückgabe : avertissement seul", () => {
  const D = { id: "dok-a2", version: 2 };
  it("autre LN, autre version → avertissement ; même LN même version, pas de QR, QR étranger → rien", () => {
    expect(lnQrRueckgabeWarnung(lnQrLesen("JOSAN-LN:dok-b:v1"), D)).toBe("Achtung: Der QR-Code der Datei gehört zu einem anderen Leistungsnachweis (dok-b · v1).");
    expect(lnQrRueckgabeWarnung(lnQrLesen("JOSAN-LN:dok-a2:v1"), D)).toBe("Achtung: Der QR-Code der Datei gehört zur Fassung v1, geöffnet ist v2.");
    expect(lnQrRueckgabeWarnung(lnQrLesen("JOSAN-LN:dok-a2:v2"), D)).toBeNull();
    expect(lnQrRueckgabeWarnung(lnQrLesen(null), D)).toBeNull();
    expect(lnQrRueckgabeWarnung(lnQrLesen("https://josan-cockpit.de/?mat=1"), D)).toBeNull();
  });
  it("le geste : sous la clé seule, AVANT la porte de retour, qui reste appelée telle quelle (rien bloqué)", () => {
    const src = readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
    const i = src.indexOf("const dateiGewaehlt");
    const bloc = src.slice(i, src.indexOf("toast(tt(\"Rückgabe hinterlegt", i));
    expect(bloc).toContain("lnProjektBueroAn() ? lnQrRueckgabeWarnung(lnQrLesen(await lnQrAusDatei(datei)), d) : null");
    expect(bloc).toMatch(/const r = onRueckgabe && await onRueckgabe\(d\.id, \{\s*datei, woche: clean\(d\.zeitraum && d\.zeitraum\.woche\), version: d\.version, von: akteur,/);
    expect(bloc).toContain("if (qrWarnung && toast) toast(qrWarnung); if (melde(r)) return;");
    expect(bloc).not.toMatch(/qrWarnung[^;]*return/);
  });
});
