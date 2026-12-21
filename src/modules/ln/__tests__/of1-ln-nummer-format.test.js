// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — src/modules/ln/lnNummer.js, fonctions pures + l'appel RPC (doublure).
//  Format « <Lettre>-<AAAA>-<NNNN> », lecture, lettre proposée, lettre permise, objet du mail (OF-2), une nouvelle
//  version garde son numéro, et AUS = aucun appel. Monde inventé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import {
  lnNummerFormat, lnNummerParse, buchstabeVorschlag, buchstabeGueltig, lnMailBetreff, lnNummerZuteilen,
  lnNummerNoetig, lnNummerUebernehmen, LN_NUMMER_FELD, LN_BUCHSTABE_FELD, LN_NUMMER_RPC,
} from "../lnNummer.js";
import { lnProjektBueroSetzen } from "../projektBuero.js";

afterEach(() => lnProjektBueroSetzen(null));

describe("format et lecture", () => {
  it("F, 2026, 1 → F-2026-0001 ; 42 → 0042 ; 12345 garde ses chiffres", () => {
    expect(lnNummerFormat("F", 2026, 1)).toBe("F-2026-0001");
    expect(lnNummerFormat("K", 2027, 42)).toBe("K-2027-0042");
    expect(lnNummerFormat("M", 2026, 9999)).toBe("M-2026-9999");
    expect(lnNummerFormat("M", 2026, 12345)).toBe("M-2026-12345");
  });
  it("pièces hors forme → null", () => {
    for (const a of [["f", 2026, 1], ["FF", 2026, 1], ["", 2026, 1], [null, 2026, 1], ["F", 1999, 1], ["F", 3000, 1], ["F", 2026, 0], ["F", 2026, 1.5], ["F", "x", 1]])
      expect(lnNummerFormat(...a), JSON.stringify(a)).toBe(null);
  });
  it("lecture : aller-retour exact ; hors forme → null", () => {
    expect(lnNummerParse("F-2026-0001")).toEqual({ buchstabe: "F", jahr: 2026, n: 1 });
    expect(lnNummerParse(" K-2027-0042 ")).toEqual({ buchstabe: "K", jahr: 2027, n: 42 });
    for (const [b, j, n] of [["A", 2026, 1], ["Z", 2999, 9999], ["L", 2030, 12345]]) expect(lnNummerParse(lnNummerFormat(b, j, n))).toEqual({ buchstabe: b, jahr: j, n });
    for (const s of ["f-2026-0001", "F-26-0001", "F-2026-001", "F-2026-0000", "F2026-0001", "", null, undefined, 7, "[LN F-2026-0001]"])
      expect(lnNummerParse(s), String(s)).toBe(null);
  });
  it("objet du mail (OF-2) : « [LN F-2026-0001] » ; hors forme → \"\"", () => {
    expect(lnMailBetreff("F-2026-0001")).toBe("[LN F-2026-0001]");
    expect(lnMailBetreff("K-2027-0042")).toBe("[LN K-2027-0042]");
    expect(lnMailBetreff("x")).toBe("");
    expect(lnMailBetreff(null)).toBe("");
  });
  it("les noms du contrat : champ du LN `lnNummer`, champ du projet `ln_buchstabe`, RPC `ln_nummer_ziehen`", () => {
    expect([LN_NUMMER_FELD, LN_BUCHSTABE_FELD, LN_NUMMER_RPC]).toEqual(["lnNummer", "ln_buchstabe", "ln_nummer_ziehen"]);
  });
});

describe("lettre proposée (préremplie, jamais imposée)", () => {
  it("Mühlberg / Frankfurt → F, Kaiserlei → K, Ledermuseum → L, Marktplatz → M ; sans casse ; titel, name ou ort", () => {
    expect(buchstabeVorschlag({ titel: "Offenbach Mühlberg" })).toBe("F");
    expect(buchstabeVorschlag({ titel: "MUEHLBERG Los 2" })).toBe("F");
    expect(buchstabeVorschlag({ titel: "X", ort: "frankfurt am main" })).toBe("F");
    expect(buchstabeVorschlag({ name: "kaiserlei" })).toBe("K");
    expect(buchstabeVorschlag({ titel: "Brücke", ort: "LEDERMUSEUM" })).toBe("L");
    expect(buchstabeVorschlag({ titel: "Offenbach Marktplatz" })).toBe("M");
  });
  it("rien ne correspond → \"\" ; projet absent → \"\"", () => {
    expect(buchstabeVorschlag({ titel: "Erfundene Strecke", ort: "Mainz" })).toBe("");
    expect(buchstabeVorschlag(null)).toBe("");
    expect(buchstabeVorschlag({})).toBe("");
  });
});

describe("lettre permise", () => {
  const P = [
    { id: "p1", ln_modus: "infrago_buero", ln_buchstabe: "F" },
    { id: "p2", ln_modus: "infrago_buero", ln_buchstabe: "K", archiviert: true },
    { id: "p3", ln_buchstabe: "M" },
  ];
  it("une lettre libre passe ; sa propre lettre passe ; vide = pas de lettre = ok", () => {
    expect(buchstabeGueltig("L", P, "p9")).toEqual({ ok: true });
    expect(buchstabeGueltig("F", P, "p1")).toEqual({ ok: true });
    expect(buchstabeGueltig("", P, "p9")).toEqual({ ok: true });
    expect(buchstabeGueltig(null, P, "p9")).toEqual({ ok: true });
  });
  it("doublon parmi les projets Büro (archivés compris) → doppelt ; un projet Standard ne compte pas", () => {
    expect(buchstabeGueltig("F", P, "p9")).toEqual({ ok: false, grund: "doppelt", projekt: "p1" });
    expect(buchstabeGueltig("K", P, "p9")).toEqual({ ok: false, grund: "doppelt", projekt: "p2" });
    expect(buchstabeGueltig("M", P, "p9")).toEqual({ ok: true });
  });
  it("mauvaise lettre → form", () => {
    for (const b of ["f", "FF", "1", " ", "Ä", 7]) expect(buchstabeGueltig(b, P, "p9"), String(b)).toEqual({ ok: false, grund: "form" });
  });
});

describe("une nouvelle version garde son numéro", () => {
  it("lnNummerNoetig : vrai sans numéro, faux dès qu'il y en a un valide", () => {
    expect(lnNummerNoetig({})).toBe(true);
    expect(lnNummerNoetig(null)).toBe(true);
    expect(lnNummerNoetig({ lnNummer: "kaputt" })).toBe(true);
    expect(lnNummerNoetig({ lnNummer: "F-2026-0003" })).toBe(false);
  });
  it("lnNummerUebernehmen recopie le numéro de l'ancienne version, ne touche rien d'autre", () => {
    const alt = { id: "ln1", version: 1, lnNummer: "F-2026-0003" };
    expect(lnNummerUebernehmen({ id: "ln1", version: 2 }, alt)).toEqual({ id: "ln1", version: 2, lnNummer: "F-2026-0003" });
    expect(lnNummerUebernehmen({ id: "ln1", version: 2, lnNummer: "F-2026-0009" }, alt).lnNummer).toBe("F-2026-0003");
    const neu = { id: "ln1", version: 2 };
    expect(lnNummerUebernehmen(neu, { id: "ln1" })).toBe(neu);
    expect(lnNummerUebernehmen(neu, null)).toBe(neu);
  });
});

describe("lnNummerZuteilen (RPC, doublure)", () => {
  const tuer = (antwort) => { const rufe = []; return { rufe, rpc: async (name, args) => { rufe.push([name, args]); return typeof antwort === "function" ? antwort() : antwort; } }; };
  it("AUS (défaut, clé absente) : AUCUN appel, { ok:false, grund:'aus' }", async () => {
    const t = tuer({ data: 1, error: null });
    expect(await lnNummerZuteilen(t, "p1", 2026)).toEqual({ ok: false, grund: "aus" });
    lnProjektBueroSetzen(false);
    expect(await lnNummerZuteilen(t, "p1", 2026)).toEqual({ ok: false, grund: "aus" });
    expect(t.rufe).toEqual([]);
  });
  it("AN : un appel ln_nummer_ziehen(p_projekt_key, p_jahr) → { ok:true, n }", async () => {
    lnProjektBueroSetzen(true);
    const t = tuer({ data: 7, error: null });
    expect(await lnNummerZuteilen(t, "p1", 2026)).toEqual({ ok: true, n: 7 });
    expect(t.rufe).toEqual([["ln_nummer_ziehen", { p_projekt_key: "p1", p_jahr: 2026 }]]);
  });
  it("refus serveur, réponse absurde, réseau : { ok:false, grund:'fehler', code } — ne jette jamais", async () => {
    expect(await lnNummerZuteilen(tuer({ data: null, error: { code: "23505", message: "x" } }), "p1", 2026, { an: true }))
      .toEqual({ ok: false, grund: "fehler", code: "23505", message: "x" });
    expect((await lnNummerZuteilen(tuer({ data: 0, error: null }), "p1", 2026, { an: true })).ok).toBe(false);
    const r = await lnNummerZuteilen(tuer(() => { throw Object.assign(new Error("offline"), { code: "NET" }); }), "p1", 2026, { an: true });
    expect(r).toEqual({ ok: false, grund: "fehler", code: "NET", message: "offline" });
  });
});
