// ============================================================
//  NUIT 21.11.2026 (M8.projektierung) — RESTES ISO DES CLOCHES DE LA DISPOSITION.
//  P027-2 (11.11) : les avis Unterkunft écrivent « 09.11.2026 ». Sept avis lus par
//  unterkunft / verwaltung / einsatzleiter et deux avis de Befund (Statistik) portaient
//  encore « 2026-11-20 ». Les DONNÉES restent ISO ; seul le texte de la cloche change.
//  ① joué : « Bett frei — Mitarbeiter entfernt » ; ② épinglé à la source : les autres avis.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-20T10:00:00+01:00") });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
});
afterEach(() => { vi.useRealTimers(); });

const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const ISO_IM_TEXT = /\$\{(belegung|z|nz|v)\.(von|bis|faelligAm)( \|\| "offen")?\}/;   // une date brute interpolée (les avis du Mitarbeiter ont leur lot : uk-glocke-datum)

describe("NUIT-1121 · restes de dates ISO, cloches de la Disposition", () => {
  it("① « Bett frei — Mitarbeiter entfernt » : « frei ab 20.11.2026 », séjour à venir « 07.12.2026→11.12.2026 »", async () => {
    const a = await U.anlegen({ name: "Haus Eins", ort: "Speyer", plaetze: 4 }, "Banc");
    const b = await U.anlegen({ name: "Haus Zwei", ort: "Speyer", plaetze: 4 }, "Banc");
    await U.belegen(a.id, { maId: "ma-31", name: "Banc Gast", bett: "A1", von: "2026-11-01" }, "Banc");
    await U.belegen(b.id, { maId: "ma-31", name: "Banc Gast", bett: "B2", von: "2026-12-07", bis: "2026-12-11" }, "Banc");
    await U.mitarbeiterEntfernt("ma-31", "Banc", "2026-11-20");
    const g = (await notificationsRepository.list({ art: "dispo", drole: "unterkunft" })).find((n) => n.id === "uk-austritt:ma-31");
    expect(g.text).toBe("Haus Eins · Bett A1 frei ab 20.11.2026 · Haus Zwei · Bett B2 künftiger Aufenthalt 07.12.2026→11.12.2026 gestrichen — Banc Gast wurde aus dem Datencenter entfernt.");
    expect((await U.liste()).find((x) => x.id === a.id).belegungen[0].bis).toBe("2026-11-20");   // la donnée reste ISO
  });

  it("② les autres avis : aucune date brute dans le texte de la cloche", () => {
    const zeilen = quelle("../repository.js").split("\n");
    const texte = zeilen.filter((z) => /^\s*(text: `|\+ `)/.test(z) && ISO_IM_TEXT.test(z));
    expect(texte.map((z) => z.trim().slice(0, 90))).toEqual([]);
    for (const wort of ["ist ${datumDe(belegung.von)} →", "· ${datumDe(z.von)} →", "fällig seit ${datumDe(z.faelligAm)}",
      "text: `${datumDe(nz.von)} → ${datumDe(ende)}", "text: `${datumDe(nz.von)} → ${nz.bis ? datumDe(nz.bis) : \"offen\"}",
      "beendet zum ${datumDe(ende)}.", "vor Beginn (${datumDe(v.von)}) storniert"])
      expect(zeilen.some((z) => z.includes(wort)), wort).toBe(true);
  });

  it("③ Befund (Statistik) : « Frist 30.11.2026 » dans les deux avis, un texte libre reste tel quel", () => {
    const src = quelle("../../statistik/befunde.js");
    expect(src).not.toMatch(/Frist \$\{b\.frist\}/);
    expect(src.match(/Frist \$\{fristDe\(b\.frist\)\}/g) || []).toHaveLength(2);
    const fristDe = new Function(`return ${/const fristDe = ([^;]+);/.exec(src)[1]}`)();
    expect(fristDe("2026-11-30")).toBe("30.11.2026");
    expect(fristDe("Ende KW 49")).toBe("Ende KW 49");
    expect(fristDe("")).toBe("");
  });
});
