// ============================================================
//  C2-ROUGES-SUITE p15 (22.12.2026) — deux défauts relevés par VITESSE-SERVEUR, chacun sous sa clé fix (AUS par défaut).
//   ① fix:dokument_baustellen_1222 : un LN né d'une grappe (nachfuehren({ baustellen })) ne gardait que `baustelle` (le premier
//      Kasten) → kastenHatAngenommenesDokument ne le trouvait pas sous les autres. AUS = hier à l'octet ; AN = la liste est
//      posée à la naissance et à chaque version, normDokument la garde, le lecteur la trouve ; Rückweg immédiat.
//   ② fix:statistik_motiv_1222 : la porte écrit le motif dans `grundCode`, la statistique lisait `motiv` → toujours
//      « unkategorisiert ». AUS = hier ; AN = le motif choisi.
//  Fiches : docs/schalter/fix-dokument-baustellen-1222.md, docs/schalter/fix-statistik-motiv-1222.md.
//  DONNÉES INVENTÉES (« Anna Muster » est inventée), aucun montant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { schalterLeserSetzen } = await import("../../schalterKarte.js");
const { dokumentAblage } = await import("../ablage.js");
const { normDokument, entscheidungEintrag } = await import("../objekt.js");
const { kastenHatAngenommenesDokument } = await import("../../../modules/ln/lnDokumentAngenommen.js");
const { faelleAusDokumenten, UNKATEGORISIERT } = await import("../../erfahrung/statistik.js");
const F = await import("../vitesseServeurFix1222.js");

const ZR = { von: "2026-10-26", bis: "2026-11-01" };
const K1 = "26.10-01.11.26|15", K2 = "26.10-01.11.26|16";
const auftrag = (extra = {}) => ({
  vorlage: "LNW-INFRAGO", vorlageVersion: "1", baustellen: [K2, K1], sids: ["s1-aaa", "s1-bbb"], zeitraum: ZR,
  felder: { lnNr: { wert: "LN-1", schicht: "plan" } }, tabellen: null, zuErgaenzen: null, von: "Anna Muster", grund: "Plan", ...extra,
});
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
});
afterEach(() => { schalterLeserSetzen(null); F.dokumentBaustellenSetzen(null); F.statistikMotivSetzen(null); });

describe("les clés", () => {
  it("noms ; absentes, « aus », carte illisible → AUS ; « an » → AN", () => {
    expect(F.DOKUMENT_BAUSTELLEN_SCHALTER).toBe("fix:dokument_baustellen_1222");
    expect(F.STATISTIK_MOTIV_SCHALTER).toBe("fix:statistik_motiv_1222");
    expect([F.dokumentBaustellenAn(), F.statistikMotivAn()]).toEqual([false, false]);
    karte({ [F.DOKUMENT_BAUSTELLEN_SCHALTER]: "aus", [F.STATISTIK_MOTIV_SCHALTER]: "AN " });
    expect([F.dokumentBaustellenAn(), F.statistikMotivAn()]).toEqual([false, false]);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect([F.dokumentBaustellenAn(), F.statistikMotivAn()]).toEqual([false, false]);
    karte({ [F.DOKUMENT_BAUSTELLEN_SCHALTER]: "an", [F.STATISTIK_MOTIV_SCHALTER]: "an" });
    expect([F.dokumentBaustellenAn(), F.statistikMotivAn()]).toEqual([true, true]);
  });
});

describe("① fix:dokument_baustellen_1222", () => {
  it("normDokument : sans `baustellen`, l'objet d'hier (aucune clé ajoutée) ; avec, la liste nettoyée et unique", () => {
    const ohne = normDokument({ id: "d1", vorlage: "LNW-INFRAGO", baustelle: K1 });
    expect(Object.prototype.hasOwnProperty.call(ohne, "baustellen")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(normDokument({ id: "d1", vorlage: "LNW-INFRAGO", baustellen: ["", null] }), "baustellen")).toBe(false);
    expect(normDokument({ id: "d1", vorlage: "LNW-INFRAGO", baustellen: [` ${K1}`, K1, K2, ""] }).baustellen).toEqual([K1, K2]);
  });
  it("la forme réelle (LnwTab, planFolger : `baustelle` = le premier Kasten + la liste) : AUS → trouvé sous le premier seul ; AN → sous chacun", async () => {
    const ja = (d) => [{ ...d, entscheidungen: [{ art: "angenommen", am: "2026-11-02T08:00:00Z", von: "Anna Muster" }] }];
    const a = await dokumentAblage.nachfuehren(auftrag({ baustelle: K1, baustellen: [K1, K2] }));
    expect(a.dokument.baustelle).toBe(K1);
    expect([K1, K2].map((k) => kastenHatAngenommenesDokument(ja(a.dokument), k))).toEqual([true, false]);
    F.dokumentBaustellenSetzen(true);
    const b = await dokumentAblage.nachfuehren(auftrag({ baustelle: K1, baustellen: [K1, K2], felder: { lnNr: { wert: "LN-2", schicht: "plan" } } }));
    expect(b.art).toBe("neue_version");
    expect(b.dokument.baustelle).toBe(K1);
    expect([K1, K2].map((k) => kastenHatAngenommenesDokument(ja(b.dokument), k))).toEqual([true, true]);
  });
  it("AUS (défaut), liste seule sans `baustelle` : le LN naît sans Kasten, comme hier — le lecteur ne le trouve pas", async () => {
    const a = await dokumentAblage.nachfuehren(auftrag());
    expect(a.art).toBe("angelegt");
    expect(a.dokument.baustelle).toBe(null);
    expect(Object.prototype.hasOwnProperty.call(a.dokument, "baustellen")).toBe(false);
    const akzeptiert = { ...a.dokument, entscheidungen: [{ art: "angenommen", am: "2026-11-02T08:00:00Z", von: "Anna Muster" }] };
    expect(kastenHatAngenommenesDokument([akzeptiert], K1)).toBe(false);
  });
  it("AN : la liste des Kästen naît avec le LN, suit la version neuve, et le lecteur trouve le LN sous chaque Kasten", async () => {
    F.dokumentBaustellenSetzen(true);
    const a = await dokumentAblage.nachfuehren(auftrag());
    expect(a.dokument.baustellen).toEqual([K1, K2]);
    const b = await dokumentAblage.nachfuehren(auftrag({ felder: { lnNr: { wert: "LN-2", schicht: "plan" } } }));
    expect(b.art).toBe("neue_version");
    expect(b.dokument.baustellen).toEqual([K1, K2]);
    expect(normDokument(b.dokument).baustellen).toEqual([K1, K2]);
    const akzeptiert = { ...b.dokument, entscheidungen: [{ art: "angenommen", am: "2026-11-02T08:00:00Z", von: "Anna Muster" }] };
    expect(kastenHatAngenommenesDokument([akzeptiert], K1)).toBe(true);
    expect(kastenHatAngenommenesDokument([akzeptiert], K2)).toBe(true);
    expect(kastenHatAngenommenesDokument([akzeptiert], "anderer|1")).toBe(false);
  });
  it("Rückweg : clé retirée → plus aucune liste posée (un LN neuf naît comme hier)", async () => {
    F.dokumentBaustellenSetzen(true); F.dokumentBaustellenSetzen(null);
    const a = await dokumentAblage.nachfuehren(auftrag({ zeitraum: { von: "2026-11-02", bis: "2026-11-08" }, sids: ["s1-ccc"] }));
    expect(Object.prototype.hasOwnProperty.call(a.dokument, "baustellen")).toBe(false);
  });
});

describe("② fix:statistik_motiv_1222", () => {
  const dok = (e) => ({ id: "dok-1", wurzel: "dok-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "korrektur", baustelle: K1,
    entscheidungen: [e].map(entscheidungEintrag).filter(Boolean) });
  const rueck = () => faelleAusDokumenten({ dokumente: [dok({ art: "korrektur_angefordert", am: "2026-11-02T08:00:00Z", von: "Anna Muster", version: 1, grund: "Unterschrift fehlt", grundCode: "unterschrift_fehlt" })], verlauf: [] })[0].rueckgaben;
  it("la porte écrit `grundCode`, entscheidungEintrag le garde, personne n'écrit `motiv`", () => {
    const e = entscheidungEintrag({ art: "korrektur_angefordert", am: "x", von: "y", grundCode: "unterschrift_fehlt", motiv: "unleserlich" });
    expect(e.grundCode).toBe("unterschrift_fehlt");
    expect(Object.prototype.hasOwnProperty.call(e, "motiv")).toBe(false);
  });
  it("AUS (défaut) : « unkategorisiert », comme hier", () => {
    expect(rueck().map((r) => r.motiv)).toEqual([UNKATEGORISIERT]);
  });
  it("AN : le motif choisi ; un code hors catalogue reste « unkategorisiert » ; Rückweg immédiat", () => {
    F.statistikMotivSetzen(true);
    expect(rueck().map((r) => r.motiv)).toEqual(["unterschrift_fehlt"]);
    const fremd = faelleAusDokumenten({ dokumente: [dok({ art: "korrektur_angefordert", am: "x", von: "y", version: 1, grundCode: "erfunden" })], verlauf: [] })[0].rueckgaben;
    expect(fremd.map((r) => r.motiv)).toEqual([UNKATEGORISIERT]);
    F.statistikMotivSetzen(null);
    expect(rueck().map((r) => r.motiv)).toEqual([UNKATEGORISIERT]);
  });
});
