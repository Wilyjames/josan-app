// ============================================================
//  PR-dispo-c-11 (mineur, r28, 11.11.2026) — double clic « zieht heute aus » :
//  deux écritures, deux lignes « freigegeben » au Verlauf (sonde U8).
//  « Speichern » (U5) avait déjà sa serrure (MOD-1111, `einmal`) : témoin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { heuteIso, berlinTagPlus } from "../../../lib/dates.js";
import { _resetDemo } from "../../notifications/repository.js";
import { unterkunftRepository } from "../repository.js";

const AKTEUR = "P-DISPO-C-11";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

describe("PR-dispo-c-11 — un Auszug, une fois", () => {
  it("U8 · la même fin rejouée : une seule écriture, une seule ligne « freigegeben »", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Eins", adresse: "Teststr. 1", plaetze: 2 }, AKTEUR);
    const b = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: berlinTagPlus(heuteIso(), -3) }, AKTEUR);
    await Promise.all([unterkunftRepository.freigeben(u.id, b.id, heuteIso(), AKTEUR),
      unterkunftRepository.freigeben(u.id, b.id, heuteIso(), AKTEUR)]);
    await unterkunftRepository.freigeben(u.id, b.id, heuteIso(), AKTEUR);
    const zeilen = (await verlaufListe("unterkunft")).filter((e) => e.aktion === "freigegeben" && e.ref === u.id);
    expect(zeilen).toHaveLength(1);
  });
  it("une AUTRE date reste un geste neuf (correction de la fin)", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Eins", adresse: "Teststr. 1", plaetze: 2 }, AKTEUR);
    const b = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: berlinTagPlus(heuteIso(), -3) }, AKTEUR);
    await unterkunftRepository.freigeben(u.id, b.id, heuteIso(), AKTEUR);
    await unterkunftRepository.freigeben(u.id, b.id, berlinTagPlus(heuteIso(), -1), AKTEUR);
    expect((await verlaufListe("unterkunft")).filter((e) => e.aktion === "freigegeben")).toHaveLength(2);
  });
  it("l'écran : « zieht heute aus » et « Speichern » passent par la serrure `einmal`", () => {
    const ECRAN = readFileSync(new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(ECRAN).toMatch(/onClick=\{\(\) => einmal\(aendernLaeuftRef, "freigeben:" \+ b\.id, async \(\) => \{/);
    expect(ECRAN).toMatch(/const aenderungSpeichern = \(\) => einmal\(aendernLaeuftRef, "aendern",/);
  });
});
