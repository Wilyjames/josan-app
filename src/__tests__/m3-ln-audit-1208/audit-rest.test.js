// ============================================================
//  M3 · AUDIT LN (08.12.2026) — les autres constats : C5, C6, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18,
//  C20–C24. Pur quand c'est possible, sinon la source (fichiers d'écran trop lourds pour un rendu de banc).
//  Clé ln:audit_fix_1208 : AUS = hier (témoin), AN = le correctif. Sans clé : C9, C11, C12, C15, C16.
//  ROUGE sur c7856fce90 (chaque `it` nomme ce qu'il attend). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } } }));

const SRC = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const AF = await import("../../modules/ln/auditFix1208.js");
afterEach(() => { AF.lnAuditFixSetzen(null); });

describe("la clé ln:audit_fix_1208", () => {
  it("la carte décide (sans carte : AUS) ; le forçage du banc l'emporte", async () => {
    const { readFromKarte } = await import("../../data/backendFlag.js");   // 08.12 (allumage) : la suite se joue aussi carte AN
    expect(AF.lnAuditFixAn()).toBe((readFromKarte() || {})["ln:audit_fix_1208"] === "an");
    AF.lnAuditFixSetzen(false); expect(AF.lnAuditFixAn()).toBe(false);
    AF.lnAuditFixSetzen(true); expect(AF.lnAuditFixAn()).toBe(true);
    expect(SRC("docs/schalter/ln-audit-fix-1208.md")).toContain("ln:audit_fix_1208");
  });
});

describe("C5 / C6 : l'archivage du Postfach suit le droit étroit", () => {
  const ablage = { archivieren: vi.fn(async () => ({ dokument: {} })), zustand: vi.fn(async () => ({ dokument: {} })) };
  it("C5 AUS : zustand (hier) ; AN : archivieren, motif passé", async () => {
    await AF.archivGeste(ablage, "d1", { von: "P", grund: "G" }, { an: false });
    expect(ablage.zustand).toHaveBeenCalledWith("d1", "archiviert", { von: "P", grund: "G" });
    await AF.archivGeste(ablage, "d1", { von: "P", grund: "G" }, { an: true });
    expect(ablage.archivieren).toHaveBeenCalledWith("d1", { von: "P", grund: "G" });
    expect(SRC("src/modules/ln/components/LnPostfach.jsx")).toContain("archivGeste(dokumentAblage, d.dokumentId");
  });
  it("C6 : AN, sans dokument_archivieren le bouton est grisé et dit pourquoi ; AUS : hier", () => {
    const basis = { darf: true, grund: null };
    const darf = (b, r) => b === "dokument_archivieren" && r === "chefin";
    expect(AF.archivRecht(basis, "teamleiter", null, { an: false, darf })).toBe(basis);
    expect(AF.archivRecht(basis, "teamleiter", null, { an: true, darf })).toMatchObject({ darf: false, grund: AF.ARCHIV_RECHT_TEXT });
    expect(AF.archivRecht(basis, "chefin", null, { an: true, darf })).toBe(basis);
    expect(SRC("src/modules/ln/components/LnPostfach.jsx")).toContain("archivRecht(r.archivieren, drole, schreibRechte, { darf: darfSchreiben })");
  });
});

describe("C9 : le retour QR sous la garde d'un geste", () => {
  it("un geste à la fois, l'erreur dite, la garde relâchée", () => {
    const s = SRC("src/modules/ln/components/LnPostfach.jsx");
    const zeile = s.split("\n").find((l) => l.includes("const papierAnlegen = async (datei) =>"));
    expect(zeile).toContain("if (laeuft) return;");
    expect(zeile).toContain("catch (e) { setFehler(schreibFehlerText(e)); return; } finally { setLaeuft(false); }");
  });
});

describe("C10 : facturer les Kästen couverts, nommer les autres (AN)", () => {
  it("la clé de Kasten devient lisible", async () => {
    const R = await import("../../modules/ln/rechnungLnPflicht.js");
    expect(R.kastenLesbar("01.09-07.09.26|2", "Bf Muster")).toBe("Bf Muster (Woche 01.09-07.09.26, Kasten 3)");
    expect(R.kastenLesbar("01.09-07.09.26|0")).toBe("Woche 01.09-07.09.26, Kasten 1");
  });
  it("la porte filtre sous AN, le plan ne pose RE que sur les couverts", () => {
    const r = SRC("src/modules/ln/rechnungRepository.js");
    expect(r).toContain("if (lnAuditFixAn()) {");
    expect(r).toContain("return ohneLn.length ? { zuordnung: neu, ohneLn } : { zuordnung: neu };");
    const h = SRC("src/modules/ln/hooks.js");
    expect(h.match(/ziele = ziele\.filter\(\(o\) => !ohneLn\.has\(o\.key\)\)/g)).toHaveLength(2);
  });
});

describe("C11 : « Zuordnung aufheben » écrit le plan, attendu", () => {
  it("rechnungImPlanSetzen(e, \"\", false) attendu, plus de setRechnung non attendu", () => {
    const h = SRC("src/modules/ln/hooks.js");
    const block = h.slice(h.indexOf("const rechnungAufheben = async (e) =>"), h.indexOf("const rechnungZeitraumZuordnen"));
    expect(block).toContain('await rechnungImPlanSetzen(e, "", false)');
    expect(block).not.toContain('setRechnung(e, "", false)');
  });
});

describe("C12 : le Zahlungseingang écrit ne passe pas pour un échec si la trace tombe", () => {
  it("logEreignis en best-effort, invalidate atteint", () => {
    const r = SRC("src/modules/ln/rechnungRepository.js");
    const z = r.split("\n").find((l) => l.includes("async bezahltSetzen("));
    expect(z).toMatch(/try \{ await logEreignis\(.*\} catch \(e\) \{ console\.warn/);
  });
});

describe("C13 / C14 : un LN Büro (lnProjekt) est Büro avant tout recalcul (AN)", () => {
  it("lnwVarianteFuerDokument : AUS null, AN infrago_buero", async () => {
    const PB = await import("../../modules/ln/projektBuero.js");
    const dok = { vorlage: "LNW-INFRAGO", lnProjekt: "p-1" };
    expect(PB.lnwVarianteFuerDokument(dok, null, { an: true, auditFix: false })).toBeNull();
    expect(PB.lnwVarianteFuerDokument(dok, null, { an: true, auditFix: true })).toBe("infrago_buero");
    expect(PB.lnwVarianteFuerDokument(dok, null, { an: false, auditFix: true })).toBeNull();
    expect(SRC("src/components/MaDokument.jsx")).toContain("lnAuditFixAn() ? { variante: lnwVarianteFuerDokument(dokument, null) } : undefined");
  });
  it("bueroProjektFuerDokument lit lnProjekt d'abord (le numéro du LN choisi parmi plusieurs projets)", async () => {
    const PB = await import("../../modules/ln/projektBuero.js");
    const a = { id: "a", ln_modus: "infrago_buero", anrs: ["X"] }, b = { id: "b", ln_modus: "infrago_buero", anrs: ["X"] };
    expect(PB.bueroProjektFuerDokument({ anr: "X", lnProjekt: "b" }, [a, b], { an: true }).id).toBe("b");
    expect(PB.bueroProjektFuerDokument({ anr: "X" }, [a, b], { an: true })).toBeNull();
  });
});

describe("C15 : le format avant la RPC ln_einreichen", () => {
  it("nurPdfAblagePruefen est appelé avant dualSchreiben() dans einreichen", () => {
    const r = SRC("src/modules/ln/repository.js");
    const teil = r.slice(r.indexOf("  async einreichen(args) {"));
    expect(teil.indexOf("await nurPdfAblagePruefen(")).toBeGreaterThan(0);
    expect(teil.indexOf("await nurPdfAblagePruefen(")).toBeLessThan(teil.indexOf("if (dualSchreiben())"));
  });
});

describe("C16 : l'homonyme ne voit pas la demande d'un autre", () => {
  it("fuerMitarbeiter : l'id décide quand elle est là", async () => {
    const { MEM, setDemo } = await import("../../lib/storage.js");
    void MEM; void setDemo;
    const s = SRC("src/modules/ln/anfrageRepository.js");
    expect(s).toContain("(e && e.id && maId ? e.id === maId : !!(e && e.name && gleicherName(e.name, name)))");
  });
});

describe("C17 : la Freigabe de vN (et son PDF) ne passe plus sur vN+1 d'un LN Büro (AN)", () => {
  it("nachfuehren et versionAnlegen", () => {
    const s = SRC("src/lib/dokument/ablage.js");
    expect(s.match(/freigabeMitnehmen: !dokFreigabeJeFassungAn\(\) && !\(lnAuditFixAn\(\) && String\((letzte|alt)\.lnProjekt/g)).toHaveLength(2);
  });
});

describe("C18 / C20–C22 : écrans", () => {
  it("C18 : le refus « kein Empfänger » dans la carte de sa période (AN)", () => {
    expect(SRC("src/modules/ln/components/LnwVorbereitung.jsx")).toContain("if (lnAuditFixAn() && v) setRefusBei(v.periode.von); if (empfaenger.refus)");
  });
  it("C20 / C21 : la lettre suit la donnée, l'écriture est attendue et son refus dit (AN)", () => {
    const s = SRC("src/modules/projekte/components/ProjektLnModus.jsx");
    expect(s).toContain("if (lnAuditFixAn() && !getippt.current) setEntwurf(gespeichert || vorschlag);");
    expect(s).toContain("const r = await setzen({ [LN_BUCHSTABE_FELD]: b || null });");
  });
  it("C22 : une photo illisible le dit (AN)", () => {
    expect(SRC("src/modules/projekte/components/KontrolleErfassung.jsx")).toContain('tt(kaputt ? "Foto ist nicht ladbar" : "Foto wird geladen …")');
  });
});

describe("C23 : Zahlungseingang", () => {
  it("AN : une date future est refusée ; AUS : acceptée comme hier", async () => {
    const B = await import("../../modules/ln/rechnungBezahlt.js");
    const z = { k1: { nr: "R-1", bestaetigt: true } };
    const jetzt = "2026-12-08T10:00:00Z";
    AF.lnAuditFixSetzen(false);   // AUS forcé : la suite se joue aussi carte AN (allumage 08.12)
    expect(B.bezahltAnwenden(z, { nr: "R-1", datum: "2026-12-09", jetzt }).datum).toBe("2026-12-09");
    AF.lnAuditFixSetzen(true);
    expect(() => B.bezahltAnwenden(z, { nr: "R-1", datum: "2026-12-09", jetzt })).toThrow(B.BEZAHLT_DATUM_ZUKUNFT);
    expect(B.bezahltAnwenden(z, { nr: "R-1", datum: "2026-12-08", jetzt }).datum).toBe("2026-12-08");
    expect(B.berlinHeute("2026-12-08T23:30:00Z")).toBe("2026-12-09");
  });
  it("AN : « aufheben » nomme le paiement retiré (Verlauf + écran)", () => {
    expect(SRC("src/modules/ln/rechnungRepository.js")).toContain("bezahltEntfernt: clean(alt.bezahltAm)");
    expect(SRC("src/modules/ln/hooks.js")).toContain('tt("Zahlungseingang entfernt")');
  });
});

describe("C24 : la cloche « Unterschrift fehlt » nomme le document (AN)", () => {
  it("AUS : { tab: heute } ; AN : + dokumentId", async () => {
    const U = await import("../../modules/ln/unterschriftAnfordern.js");
    const arg = { empfaenger: [{ an: "ma:m1", name: "P-Sakra" }], dossier: { id: "dos-1", dokumentId: "dok-1", wurzel: "dok-0", version: 2 }, text: "t", dokument: { id: "dok-1", wurzel: "dok-0" } };
    AF.lnAuditFixSetzen(false);   // AUS forcé : la suite se joue aussi carte AN (allumage 08.12)
    expect(U.unterschriftGlocken(arg)[0].ziel).toEqual({ tab: "heute" });
    AF.lnAuditFixSetzen(true);
    expect(U.unterschriftGlocken(arg)[0].ziel).toEqual({ tab: "heute", dokumentId: "dok-1", wurzel: "dok-0" });
  });
});
