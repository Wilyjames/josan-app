// ============================================================
//  R33 · UNTERKUNFT — « BIS » LEEREN WAR EIN STILLER RÜCKWEG.
//
//  Rolle Unterkunft, Ansicht Unterkünfte, Tabelle der Belegungen. Wer das
//  Feld « bis » eines ausgezogenen Aufenthalts leerte, öffnete ihn über
//  `belegungAendern` wieder — ohne Pflicht-Grund, ohne Verlauf-Eintrag
//  « wieder geöffnet », ohne Nachricht an den Mitarbeiter. Genau das, was
//  `belegungWiederOeffnen` (« ↺ Auszug zurücknehmen ») verlangt.
//  Dazu zeigten die Datumszellen nach « ↩ zieht heute aus » / « ↺ » das alte
//  Datum weiter (DatumFeld liest `defaultValue` nur beim Einhängen).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "P-R33-UNTERKUNFT";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

async function ausgezogen() {
  const u = await unterkunftRepository.anlegen({ name: "R33-Haus", adresse: "Teststr. 3", plaetze: 4 }, AKTEUR);
  const b = await unterkunftRepository.belegen(u.id, { name: "Marlène", von: "2026-10-01", bis: "" }, AKTEUR);
  const bId = b.id || (b.belegung && b.belegung.id);
  await unterkunftRepository.freigeben(u.id, bId, "2026-10-20", AKTEUR);
  return { uId: u.id, bId };
}
const belegung = async (uId, bId) =>
  ((await unterkunftRepository.liste()).find((x) => x.id === uId).belegungen || []).find((x) => x.id === bId);

describe("R33 — ein geleertes « bis » öffnet den Aufenthalt nicht still", () => {
  it("belegungAendern verweigert das Leeren und nennt den Rückweg", async () => {
    const { uId, bId } = await ausgezogen();
    await expect(unterkunftRepository.belegungAendern(uId, bId, { bis: "" }, AKTEUR))
      .rejects.toThrow(/Auszug zurücknehmen/);
    expect((await belegung(uId, bId)).bis).toBe("2026-10-20");
  });

  it("ein anderes Ende bleibt erlaubt", async () => {
    const { uId, bId } = await ausgezogen();
    await unterkunftRepository.belegungAendern(uId, bId, { bis: "2026-10-22" }, AKTEUR);
    expect((await belegung(uId, bId)).bis).toBe("2026-10-22");
  });

  it("der Rückweg mit Grund öffnet ihn", async () => {
    const { uId, bId } = await ausgezogen();
    await unterkunftRepository.belegungWiederOeffnen(uId, bId, "Auszug war ein Irrtum", AKTEUR);
    expect((await belegung(uId, bId)).bis || "").toBe("");
  });

  it("die Datumszellen hängen an ihrem Datum (Quelle)", () => {
    const src = readFileSync(new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(src).toContain("<DatumFeld key={`${b.id}:von:${b.von}:${neuZeichnen}`}");
    expect(src).toContain("<DatumFeld key={`${b.id}:bis:${b.bis || \"\"}:${neuZeichnen}`}");
    expect(src).toMatch(/toast\(e\.message, "err"\); setNeuZeichnen\(\(n\) => n \+ 1\);/);
  });
});
