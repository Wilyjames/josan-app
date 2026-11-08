// R3.3 · Sakra-LN — « neu hochladen » auf einem inzwischen akzeptierten
// Nachweis setzte ihn auf « hochgeladen » zurück, der Haken im Plan blieb.
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { lnRepository, LN_KEY } from "../repository.js";

const KEY = "02.03-08.03.99|0|0";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

it("ein akzeptierter Nachweis bleibt, der neue Upload wird mit Satz abgelehnt", async () => {
  const rec = { st: "geprueft", fileId: "f-alt", fname: "LN.pdf", wer: "Ben" };
  await sSet(LN_KEY, { [KEY]: rec });
  await expect(lnRepository.einreichen({ key: KEY, fileId: "f-neu", fname: "LN2.pdf", wer: "Ben" }))
    .rejects.toThrow(/Bereits akzeptiert/);
  expect((await sGet(LN_KEY, {}))[KEY]).toEqual(rec);
});
