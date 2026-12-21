// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ③ (C17) — UN LOYER « IN KLÄRUNG » : STATUT + CLOCHE AU DÉCIDEUR + CLÔTURE.
//  Rouge sur 264be35ca3 : « In Klärung » fait taire la cloche « Miete fällig » et rien ne sonne à sa
//  place ; « geklärt » n'a rien à retirer. Après, sous unterkunft:zahlung_klaerung_1130 (AUS) :
//  mise en Klärung → une cloche `unterkunft_zahlung_klaerung` chez dispo:chefin (mois, maison, motif) ;
//  « geklärt » → la cloche est retirée. AUS : rien. Monde inventé, aucun nom, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const gesendet = [], zurueck = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { gesendet.push(n); return n; }, sendeAlle: async (l) => { gesendet.push(...l); return l; },
    zurueckziehen: async (id) => { zurueck.push(id); }, zurueckziehenAlle: async (ids) => { zurueck.push(...ids); } } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { ansichtenVon, darfSchreiben } = await import("../../lib/roles.js");
const { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository } = await import("../../modules/unterkunft/repository.js");
const { _ukGlockenRuhe } = await import("../../modules/unterkunft/repository.js");

const A = "BANC-F4";
const SCHALTER = "unterkunft:zahlung_klaerung_1130";
const ruhe = async () => { if (typeof _ukGlockenRuhe === "function") await _ukGlockenRuhe(); for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const klaer = () => gesendet.filter((n) => n.typ === "unterkunft_zahlung_klaerung");

let zId;
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  gesendet.length = 0; zurueck.length = 0;
  setDemo(true); setVerlaufAkteur({ name: A, rolle: "Verwaltung" });
  _readFromFuerBank({ [SCHALTER]: "an" });
  const h = await unterkunftRepository.anlegen({ name: "F4-Haus", typ: "Haus", adresse: "F4-Str. 1, 68159 Mannheim", baustelle: "F4-BS", plaetze: 2 }, A);
  const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "F4-V", von: "2026-10-01", bis: "", betrag: 500 }, A);
  await unterkunftZahlungRepository.planErzeugen(v.id, "2026-11", A);
  zId = `uz:${v.id}:2026-11`;
  await ruhe(); gesendet.length = 0; zurueck.length = 0;
});
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); });

describe("F4 ③ C17 · « In Klärung » a un décideur", () => {
  it("mise en Klärung : une cloche chez dispo:chefin, avec le mois, la maison et le motif", async () => {
    const z = await unterkunftZahlungRepository.klaerung(zId, true, A, "Vermieter meldet Doppelbuchung");
    await ruhe();
    expect(z.status).toBe("In Klärung");
    expect(klaer()).toHaveLength(1);
    const n = klaer()[0];
    expect(n).toMatchObject({ id: "uk-zahlung-klaerung:" + zId, an: "dispo:chefin", prioritaet: "wichtig", ziel: { view: "unterkunft" } });
    expect(n.titel).toBe("Miete in Klärung: F4-Haus");
    expect(n.text).toContain("11.2026");
    expect(n.text).toContain("Vermieter meldet Doppelbuchung");
  });
  it("« geklärt » : la cloche du décideur est retirée (retrait logique), le statut revient", async () => {
    await unterkunftZahlungRepository.klaerung(zId, true, A, "Grund");
    await ruhe();
    const z = await unterkunftZahlungRepository.klaerung(zId, false, A, null);
    await ruhe();
    expect(z.status).toBe("");
    expect(zurueck).toContain("uk-zahlung-klaerung:" + zId);
  });
  it("une seconde Klärung après « geklärt » est un avis NEUF (daten.seit) : la garde 1064 ne l'avale pas", async () => {
    const { zahlungKlaerungGlocke } = await import("../../modules/unterkunft/zahlungKlaerung.js");
    const z = { id: zId, monat: "2026-11" };
    const a = zahlungKlaerungGlocke({ zahlung: z, grund: "Grund", seit: "2026-11-30T08:00:00.000Z" });
    const b = zahlungKlaerungGlocke({ zahlung: z, grund: "Grund", seit: "2026-11-30T09:30:00.000Z" });
    expect(a.id).toBe(b.id);
    expect(a.daten).not.toEqual(b.daten);
    expect(a.text).toContain("(seit 30.11.2026)");
    await unterkunftZahlungRepository.klaerung(zId, true, A, "Grund");
    await ruhe();
    expect(klaer()[0].daten.seit).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
  it("le décideur peut agir : vue « unterkunft » au menu et droit d'écrire « geklärt »", () => {
    expect(ansichtenVon("chefin")).toContain("unterkunft");
    expect(darfSchreiben("unterkunft", "chefin", null)).toBe(true);
  });
  it("AUS (clé absente) : ni cloche ni retrait, le statut comme hier", async () => {
    _readFromFuerBank(null);
    const z = await unterkunftZahlungRepository.klaerung(zId, true, A, "Grund");
    await unterkunftZahlungRepository.klaerung(zId, false, A, null);
    await ruhe();
    expect(z.status).toBe("In Klärung");
    expect(klaer()).toEqual([]);
    expect(zurueck.filter((x) => String(x).startsWith("uk-zahlung-klaerung:"))).toEqual([]);
  });
  it("la clé a sa fiche, et l'id ne tombe pas sous le balayage « uk-zahlung: » (écran et serveur)", () => {
    expect(existsSync("docs/schalter/unterkunft-zahlung-klaerung-1130.md")).toBe(true);
    expect("uk-zahlung-klaerung:x".startsWith("uk-zahlung:")).toBe(false);
    const ui = readFileSync("src/modules/unterkunft/components/UnterkunftUebersicht.jsx", "utf8");
    expect(ui).toContain('const UK_ZAHLUNG_PRAEFIX = "uk-zahlung:";');
  });
});
