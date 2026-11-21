// rev-fahrgemeinschaft 11.11.2026 · D1 TRANCHÉ — la date d'une cloche se lit
// « 10.08.2026 », plus « 2026-08-10 » ; la clé de la cloche ne bouge pas ; le
// texte d'un CAS (dédoublonné par son texte) garde sa forme.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, fgProblemRepository, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { fgAbgelehntGlockenId } from "../../modules/fahrgemeinschaft/glocken.js";
import { tagDe } from "../../modules/fahrgemeinschaft/fgTueren1111.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

const V = (o = {}) => ({ id: "fgv:2026-08-10:frankfurt-west:ma-a", datum: "2026-08-10", baustelle: "Frankfurt West",
  uhrzeit: "07:00", fahrer: { maId: "ma-a", name: "Anton", start: "64283 Darmstadt" },
  fahrzeugId: "privat", fahrzeugArt: "privat", plaetze: 4, mitfahrer: [{ maId: "ma-b", name: "Bruno" }],
  kmErsparnis: 10, ...o });

describe("D1 · la date des cloches en allemand", () => {
  it("tagDe : ISO → TT.MM.JJJJ ; vide et ancien restent tels quels", () => {
    expect(tagDe("2026-08-10")).toBe("10.08.2026");
    expect(tagDe("")).toBe("");
    expect(tagDe(null)).toBe("");
    expect(tagDe("10.08.2026")).toBe("10.08.2026");
  });
  it("le refus : texte « 10.08.2026 · Grund », même id de cloche", async () => {
    await fahrgemeinschaftenRepository.ablehnen(V(), "Zu weit", "EL"); await _fgGlockenRuhe();
    const n = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .find((x) => x.typ === "fahrgemeinschaft_abgelehnt");
    expect(n.id).toBe(fgAbgelehntGlockenId("2026-08-10", "Frankfurt West", "einsatzleiter"));
    expect(n.text).toContain("10.08.2026 · Grund: Zu weit");
    expect(n.text).not.toContain("2026-08-10");
  });
  it("la confirmation : le passager lit « am 10.08.2026 »", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(V(), "EL"); await _fgGlockenRuhe();
    const n = (await notificationsRepository.list({ art: "ma", id: "ma-b" }))
      .find((x) => x && String(x.text || "").includes("Frankfurt West"));
    expect(n, "une cloche pour le passager").toBeTruthy();
    expect(n.text).toContain("am 10.08.2026");
    expect(n.text).not.toContain("2026-08-10");
  });
  it("un cas (melden) garde son texte tel quel : le dédoublonnage par texte tient", async () => {
    const t = "Frankfurt West 2026-08-10: Bruno fehlt";
    const a = await fgProblemRepository.melden({ fgId: "fg1", typ: "sonstiges", text: t }, "EL", { still: true });
    const b = await fgProblemRepository.melden({ fgId: "fg1", typ: "sonstiges", text: t }, "EL", { still: true });
    expect(b.id).toBe(a.id);
    expect(a.text).toBe(t);
  });
});
