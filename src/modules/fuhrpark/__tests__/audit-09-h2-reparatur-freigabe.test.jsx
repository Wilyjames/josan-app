// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 09-H2 — „REPARATUR-RECHNUNG ZUR FREIGABE“
//  OHNE FREIGABE.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/09-fuhrpark-tuev.md, H2) : die
//  Glocke ging an die Geschäftsführung, das Ereignis zeigte bei `an_leitung`
//  nur „Rechnung ansehen“ und „✓ Erledigt“ — für den Fuhrpark wie für die
//  Leitung. Wer freigibt, wurde nirgends festgehalten.
//
//  Soll (Koordinator #20 6523956998 §3) : Freigabe nur mit dem Recht
//  `sonder.reparatur_freigeben` (Standard GF + Administrator, im Rechte-Schirm
//  einstellbar) ; jede Freigabe und Ablehnung mit Zeit und Person im Verlauf ;
//  „Erledigt“ erst nach der Freigabe ; die Freigabe übersteht das Neuladen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// GF-11 (train 41) : repris de fix/k3-reparatur-freigabe @adbc7bd386 ; la règle vit sous read_from["fuhrpark:gf11_reparatur_freigabe"].
const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setRechteZeilen, setRechteKatalog } from "../../../lib/rechteSpeicher.js";
import { GF11_REPARATUR_FREIGABE_SCHALTER } from "../reparaturFreigabe.js";
import { fuhrparkRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import ReparaturFreigabe from "../components/ReparaturFreigabe.jsx";

const GF = { rolle: "chefin", akteur: "Gerda Probe" };
const FP = { rolle: "fuhrpark", akteur: "Fritz Probe" };

async function rechnungBeiDerLeitung() {
  await fuhrparkRepository.speichern({ kennzeichen: "KL-RF 209", name: "Transporter", typ: "bus" });
  const fz = (await fuhrparkRepository.liste()).find((x) => x.kennzeichen === "KL-RF 209");
  const p = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "ma-probe", maName: "Mia Probe", beschreibung: "Bremse quietscht" });
  await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 640, ...FP });
  await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung", ...FP });
  return p.id;
}
const neuGelesen = async (id) => (await fuhrparkRepository.uebersicht()).ereignisse.find((e) => e.id === id);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Probe", rolle: "Geschäftsführung" });
  setRechteZeilen(null); setRechteKatalog(null);
  karte[GF11_REPARATUR_FREIGABE_SCHALTER] = "an";
});
afterEach(() => { setRechteZeilen(null); setRechteKatalog(null); });

describe("GF-11 · clé AUS = le cycle d'aujourd'hui", () => {
  it("AUS : « freigegeben » reste un statut inconnu, le Fuhrpark ferme lui-même comme avant", async () => {
    delete karte[GF11_REPARATUR_FREIGABE_SCHALTER];
    const id = await rechnungBeiDerLeitung();
    await expect(fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...GF })).rejects.toThrow(/Unbekannter Status/);
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "erledigt", ...FP });
    const e = await neuGelesen(id);
    expect(e.panneStatus).toBe("erledigt"); expect(e.freigabe).toBeUndefined();
  });
  // La ligne de catalogue de `sonder.reparatur_freigeben` vient avec le SQL de M1.a3-sql (pas ici) :
  // sans elle, rechtOderStandard retombe sur le standard du code (master, chefin) — c'est ce que jugent les bancs ci-dessous.
});

describe("09-H2 · ohne das Recht keine Freigabe", () => {
  it("der Fuhrpark gibt seine eigene Rechnung nicht frei", async () => {
    const id = await rechnungBeiDerLeitung();
    await expect(fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...FP })).rejects.toThrow(/Recht/);
    expect((await neuGelesen(id)).panneStatus).toBe("an_leitung");
  });
  it("ohne genannte Rolle gibt niemand frei", async () => {
    const id = await rechnungBeiDerLeitung();
    await expect(fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben" })).rejects.toThrow(/Recht/);
  });
  it("der Fuhrpark schließt nicht vor der Freigabe", async () => {
    const id = await rechnungBeiDerLeitung();
    await expect(fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "erledigt", ...FP })).rejects.toThrow(/Freigabe/);
    expect((await neuGelesen(id)).panneStatus).toBe("an_leitung");
  });
  it("die GF ohne das Recht (im Rechte-Schirm entzogen) gibt nicht frei — der Fuhrpark mit dem Recht schon", async () => {
    const id = await rechnungBeiDerLeitung();
    setRechteKatalog(["sonder.reparatur_freigeben"]);
    setRechteZeilen([{ rolle: "administrator", permission: "sonder.reparatur_freigeben" },
      { rolle: "fuhrpark", permission: "sonder.reparatur_freigeben" }]);
    await expect(fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...GF })).rejects.toThrow(/Recht/);
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...FP });
    expect((await neuGelesen(id)).panneStatus).toBe("freigegeben");
  });
});

describe("09-H2 · mit dem Recht : Freigabe, Verlauf, Neuladen", () => {
  it("die GF gibt frei — nach dem Neuladen steht die Freigabe mit Person und Zeit", async () => {
    const id = await rechnungBeiDerLeitung();
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...GF });
    const e = await neuGelesen(id);
    expect(e.panneStatus).toBe("freigegeben");
    expect(e.freigabe).toMatchObject({ entscheidung: "freigegeben", von: "Gerda Probe", rolle: "chefin" });
    expect(Number.isNaN(Date.parse(e.freigabe.am))).toBe(false);
  });
  it("die Freigabe steht im Verlauf, mit Person und Zeit", async () => {
    const id = await rechnungBeiDerLeitung();
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...GF });
    const z = (await verlaufListe("fuhrpark")).find((x) => x.aktion === "reparatur_freigegeben" && x.ref === id);
    expect(z, "Verlauf-Eintrag").toBeTruthy();
    expect(z.akteur).toBe("Gerda Probe");
    expect(Number.isNaN(Date.parse(z.ts))).toBe(false);
  });
  it("die Ablehnung braucht einen Grund und steht mit Person, Zeit und Grund im Verlauf", async () => {
    const id = await rechnungBeiDerLeitung();
    await expect(fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "abgelehnt", ...GF })).rejects.toThrow(/Grund/);
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "abgelehnt", grund: "Zweites Angebot einholen", ...GF });
    expect((await neuGelesen(id)).freigabe).toMatchObject({ entscheidung: "abgelehnt", grund: "Zweites Angebot einholen" });
    const z = (await verlaufListe("fuhrpark")).find((x) => x.aktion === "reparatur_abgelehnt" && x.ref === id);
    expect(z).toBeTruthy();
    expect(z.akteur).toBe("Gerda Probe");
    expect(z.grund).toBe("Zweites Angebot einholen");
    expect(Number.isNaN(Date.parse(z.ts))).toBe(false);
  });
  it("nach der Freigabe schließt der Fuhrpark — und erfährt die Entscheidung per Glocke", async () => {
    const id = await rechnungBeiDerLeitung();
    _resetDemo();
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "freigegeben", ...GF });
    const n = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(n.some((x) => /Reparatur freigegeben/.test(x.titel || ""))).toBe(true);
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "erledigt", ...FP });
    expect((await neuGelesen(id)).panneStatus).toBe("erledigt");
  });
});

describe("09-H2 · der Knopf, den die Glocke verspricht", () => {
  const e = { id: "ev-1", kennzeichen: "KL-RF 209", panneStatus: "an_leitung" };
  const html = (p) => renderToStaticMarkup(<ReparaturFreigabe panneAktion={() => {}} {...p} />);
  it("die GF sieht „Reparatur freigeben“ und „Ablehnen“, kein „Erledigt“", () => {
    const h = html({ e, drole: "chefin" });
    expect(h).toMatch(/Reparatur freigeben/);
    expect(h).toMatch(/Ablehnen/);
    expect(h).not.toMatch(/Erledigt/);
  });
  it("der Fuhrpark sieht bei der Leitung nur „Wartet auf die Freigabe“", () => {
    const h = html({ e, drole: "fuhrpark" });
    expect(h).toMatch(/Wartet auf die Freigabe/);
    expect(h).not.toMatch(/freigeben|Erledigt/);
  });
  it("nach der Freigabe : wer und wann, dann „Erledigt“", () => {
    const h = html({ e: { ...e, panneStatus: "freigegeben", freigabe: { entscheidung: "freigegeben", von: "Gerda Probe", am: "2026-10-30T09:15:00.000Z" } }, drole: "fuhrpark" });
    expect(h).toMatch(/Gerda Probe/);
    expect(h).toMatch(/Erledigt/);
  });
});
