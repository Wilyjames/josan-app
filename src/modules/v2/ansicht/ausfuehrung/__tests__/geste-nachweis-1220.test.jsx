// ============================================================
//  LOT concept:v2_geste_nachweis_1220 (20.12.2026, compte 3) — concept 14.7, l. 1057 / 1062 / 1097 / 1100 / 1101 :
//  la preuve propre au geste dans l'écran d'exécution. ① pur : droits et preuve lus de l'ordre ; ce qui manque = « nicht gelesen »
//  (jamais 0, jamais « keine ») ; ② clé AUS = texte de l'écran IDENTIQUE à celui de la prod 437ee538df (empreinte SHA-256 du texte
//  rendu par la prod, même dossier, même harnais) ; ③ clé AN : les lignes en plus, rien d'autre ne change ; ④ aucune écriture appelée.
//  Données inventées pour le banc seulement. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER, GESTE_NACHWEIS_SCHALTER, gesteNachweisAn } from "../schalter.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { nachweisZeilen, gesteRechte, gesteBeweis, gesteFamilien } from "../nachweisAnzeige.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

afterEach(() => abbauen());
const PROD_SHA256 = "c496fe3738bc216bf942109e844051901fb50fa133008e2241409d64e6376f21";   // texte rendu par V2Ausfuehrung.jsx de la prod 437ee538df pour D ci-dessous, clés écran + dossier an, rien d'autre
const D = { id: "ent-0000000000000001", objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja",
  mandat: { ziel: "Schicht B besetzt" }, optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z",
  diagnose: { quellen: { wochenplan: "gelesen" }, versionen: { wochenplan: "v12" }, fehlendeLesung: [] },
  auftrag: { id: "a1", geste: "erinnerung.senden", stufe: 3, status: "ausgefuehrt", entschieden_am: "2026-12-18T20:05:00Z", einspruch_bis: "2026-12-19T20:05:00Z", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: null } };

describe("① pur : droits et preuve du geste", () => {
  it("droits : la classe du geste et la Stufe de l'ordre ; sans geste → nicht gelesen", () => {
    expect(gesteRechte(D)).toBe("Rechte des Gestes: Darf allein laufen, Widerspruch möglich · Stufe 3");
    expect(gesteRechte({ auftrag: { geste: "lexoffice.senden" } })).toBe("Rechte des Gestes: Nie allein: nur von Hand");
    expect(gesteRechte({ auftrag: { geste: "x.y" } })).toBe("Rechte des Gestes: Darf allein laufen, Widerspruch möglich");
    expect(gesteRechte({ auftrag: {} })).toBe("Rechte des Gestes: nicht gelesen");
    expect(gesteRechte(null)).toBe("Rechte des Gestes: nicht gelesen");
  });
  it("preuve : les dates de l'ordre en TT.MM.JJJJ (Berlin), rien d'inventé", () => {
    expect(gesteBeweis(D)).toBe("Ausführungsnachweis: entschieden 18.12.2026 21:05, Einspruch bis 19.12.2026 21:05, ausgeführt 18.12.2026 22:30");
    expect(gesteBeweis({ auftrag: { rueckgaengig_am: "2026-12-20T08:00:00Z" } })).toBe("Ausführungsnachweis: rückgängig 20.12.2026 09:00");
    expect(gesteBeweis({ auftrag: {} })).toBe("Ausführungsnachweis: nicht gelesen");
    expect(gesteBeweis({})).toBe("Ausführungsnachweis: nicht gelesen");
  });
  it("pièce, relance, Tankbeleg : sans lecture réelle → nicht gelesen ; avec lecture → les fonctions de nachweis.js", () => {
    const g = (geste) => ({ ...D, auftrag: { ...D.auftrag, geste } });
    expect(gesteFamilien(g("tank.freigeben"))).toEqual(["tank"]);
    expect(nachweisZeilen(g("beleg.pruefen")).at(-1)).toBe("Beleg: Identität, Version, Prüfung und abgedeckte Schichten nicht gelesen");
    expect(nachweisZeilen(g("tank.freigeben")).at(-1)).toBe("Tankbeleg: Freigabe, Antwort und Abgleich nicht gelesen");
    expect(nachweisZeilen(g("erinnerung.senden")).at(-1)).toBe("Erinnerung: nicht gelesen");
    expect(nachweisZeilen(g("x.y")).length).toBe(2);
    const mit = nachweisZeilen(g("erinnerung.senden"), { relance: { relancen: [{ zeit: "2026-12-18T10:00:00Z" }], antwort: null, zustand: "offen", jetzt: "2026-12-18T12:00:00Z" } }).at(-1);
    expect(mit).toContain("Letzte Erinnerung");
    expect(mit).toContain("1 Versuch");
    expect(mit).toContain("Fall offen");
    expect(nachweisZeilen(g("beleg.pruefen"), { beleg: { dokument: { id: "d1", version: 2, validiert: true }, schichtenGemeldet: ["s1"], schichtenAbgedeckt: ["s1"] } }).at(-1)).toContain("alle 1 Schichten abgedeckt");
    expect(nachweisZeilen(g("tank.freigeben"), { tank: { beleg: { id: "t1" }, simulation: true } }).at(-1)).toContain("Simulation: es wird nichts gesendet");
  });
  it("sans ordre : aucune ligne ; aucun id technique, aucun montant dans les lignes", () => {
    expect(nachweisZeilen({ ...D, auftrag: null })).toEqual([]);
    expect(nachweisZeilen(null)).toEqual([]);
    const t = nachweisZeilen(D).join(" ");
    expect(t).not.toMatch(/ent-[0-9a-f]{16}|\b[0-9]+ ?€|EUR|a1\b/);
  });
});

describe("② ③ ④ l'écran", () => {
  const appels = [];
  const dienste = { rpc: async () => [D], gesteVon: () => null, ja: async (a) => { appels.push("ja"); return {}; }, nein: async () => { appels.push("nein"); return {}; }, rueckgaengig: async () => { appels.push("rg"); return {}; }, auftragLesen: async () => null };
  const text = async (karte) => {
    const el = createElement(V2Ausfuehrung, { dienste, karte, adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    const t = r.allesText(); abbauen(); return t;
  };
  const basis = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
  it("AUS (clé absente, « aus », illisible) : texte identique à la prod", async () => {
    expect(gesteNachweisAn(basis)).toBe(false);
    expect(gesteNachweisAn()).toBe(false);
    expect(gesteNachweisAn(() => { throw new Error("x"); })).toBe(false);
    const sha = (t) => createHash("sha256").update(t).digest("hex");
    expect(sha(await text(basis))).toBe(PROD_SHA256);
    expect(sha(await text((k) => basis(k) || (k === GESTE_NACHWEIS_SCHALTER ? "aus" : false)))).toBe(PROD_SHA256);
  });
  it("AN : les lignes de preuve en plus, rien d'autre ne change ; aucune écriture appelée", async () => {
    const aus = await text(basis);
    const an = await text((k) => basis(k) || k === GESTE_NACHWEIS_SCHALTER);
    expect(an).toContain("Rechte des Gestes: Darf allein laufen, Widerspruch möglich · Stufe 3");
    expect(an).toContain("Ausführungsnachweis: entschieden 18.12.2026 21:05, Einspruch bis 19.12.2026 21:05, ausgeführt 18.12.2026 22:30");
    expect(an).toContain("Erinnerung: nicht gelesen");
    const plus = nachweisZeilen(D).map((x) => ` · ${x}`).join("");
    expect(an.split(plus).join("")).toBe(aus);
    expect(appels).toEqual([]);
  });
});
