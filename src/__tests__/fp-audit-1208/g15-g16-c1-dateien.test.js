// ============================================================
//  AUDIT 08.12.2026 — G16 (réponse obligatoire, bewilligt / abgelehnt),
//  G15 (la cloche du MA mène à sa retenue, clé), C1 (meineMeldungen dit la
//  sorte), et la préparation des fichiers (G9 : un refus ne fait plus tomber
//  les autres ; G10/G11 : une serrure synchrone).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { heuteIso } from "../../lib/dates.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { fuhrparkAbzugTuer, _fpAbzugGlockenRuhe } from "../../modules/fuhrpark/abzugTuer.js";
import { meineMeldungen } from "../../modules/fuhrpark/meineMeldungen.js";

const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "verfuegbar" };
const A = { id: "ma-a", name: "Fahrer A" };
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [],
    fahrzeugAnfragen: [{ id: "fa-1", maId: A.id, maName: A.name, grund: "Nachtschicht", status: "offen", createdAt: "2026-12-07T08:00:00.000Z" }],
    kfzKosten: [], versicherungen: [], einstellungen: {} });
});

describe("G16 — Fahrzeug-Anfrage : bewilligt / abgelehnt, réponse obligatoire", () => {
  it("avec une décision, la réponse est exigée", async () => {
    await expect(fuhrparkRepository.fahrzeugAnfrageErledigen({ id: "fa-1", antwort: " ", entscheidung: "abgelehnt" })).rejects.toThrow(/Antwort ist Pflicht/);
  });
  it("la décision s'écrit et se dit au MA", async () => {
    const r = await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: "fa-1", antwort: "Kein Fahrzeug frei", entscheidung: "abgelehnt" });
    expect(r).toMatchObject({ status: "erledigt", entscheidung: "abgelehnt" });
    const m = meineMeldungen({ fahrzeugAnfragen: [r] }, { maId: A.id });
    expect(m.anfragen[0].entscheidung).toBe("abgelehnt");
  });
  it("sans décision : la porte d'hier (réponse facultative)", async () => {
    const r = await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: "fa-1", antwort: "" });
    expect(r.status).toBe("erledigt"); expect(r.entscheidung).toBeUndefined();
  });
});

describe("C1 — Meine Meldungen dit Schaden / Unfall", () => {
  it("la sorte déclarée accompagne la ligne", () => {
    const m = meineMeldungen({ ereignisse: [{ id: "e1", typ: "panne", schadenArt: "unfall", meldungMaId: A.id, datum: "2026-12-01", panneStatus: "gemeldet" }] }, { maId: A.id });
    expect(m.pannen[0].art).toBe("Unfall");
  });
});

describe("G15 — la cloche « Lohnabzug » du MA mène à sa carte (clé fuhrpark:audit_fix_1208)", () => {
  async function vorschlag() {
    karte["fuhrpark:bussgeld_abzug"] = "an";
    const gesendet = vi.spyOn(notificationsRepository, "sende");
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: heuteIso(), uhrzeit: "10:00", beschreibung: "x", kosten: 30,
      dateiId: "f1", fahrerMaId: A.id, fahrerName: A.name, wer: "Büro" });
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 30, monat: heuteIso().slice(0, 7) });
    await _fpAbzugGlockenRuhe();
    const ma = gesendet.mock.calls.map((c) => c[0]).find((n) => n.an === "ma:" + A.id);
    gesendet.mockRestore();
    return ma;
  }
  it("AN : ziel = profil", async () => { karte["fuhrpark:audit_fix_1208"] = "an"; expect((await vorschlag()).ziel).toEqual({ tab: "profil" }); });
  it("AUS : ziel d'hier (antr)", async () => { expect((await vorschlag()).ziel).toEqual({ tab: "antr" }); });
  it("meineAbzugMeldungen : une ligne par retenue, la plus récente", async () => {
    const { meineAbzugMeldungen } = await import("../../modules/fuhrpark/components/MeineAbzuege.jsx");
    const l = meineAbzugMeldungen([
      { id: "fp-lohnabzug-ma:x1", typ: "fuhrpark_lohnabzug", titel: "Bußgeld: Abzug vom Lohn vorgeschlagen", text: "30,00 €", created_at: "2026-12-01T08:00:00Z" },
      { id: "fp-lohnabzug-ma:x1", typ: "fuhrpark_lohnabzug", titel: "Bußgeld: vom Lohn abgezogen", text: "30,00 € — Lohn 2026-12", created_at: "2026-12-02T08:00:00Z" },
      { id: "anders", typ: "fz_panne", titel: "x", created_at: "2026-12-03T08:00:00Z" }]);
    expect(l).toHaveLength(1); expect(l[0].titel).toMatch(/abgezogen/);
  });
});

describe("G9/G10 — préparer les fichiers sans en perdre", () => {
  it("un fichier refusé ne fait pas tomber les autres, et il est nommé", async () => {
    const { dateienVorbereiten, abgelehntText } = await import("../../modules/gemeinsam/dateiVorbereitung.js");
    const prep = async (f) => { if (/kaputt/.test(f.name)) throw new Error("Nur PDF oder Foto"); return { name: f.name }; };
    const r = await dateienVorbereiten([{ name: "a.jpg" }, { name: "kaputt.exe" }, { name: "b.jpg" }], prep);
    expect(r.ok.map((x) => x.name)).toEqual(["a.jpg", "b.jpg"]);
    expect(abgelehntText(r.abgelehnt)).toMatch(/kaputt\.exe.*Nur PDF oder Foto/);
  });
  it("la serrure : deux appuis dans le même instant, un seul passe", async () => {
    const { einmalig } = await import("../../modules/gemeinsam/dateiVorbereitung.js");
    const s = einmalig(); expect(s.nehmen()).toBe(true); expect(s.nehmen()).toBe(false); s.geben(); expect(s.nehmen()).toBe(true);
  });
});
