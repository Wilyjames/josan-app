// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : le monde de banc fait glisser les semaines d'un jour après le passage à l'heure d'hiver (KW 46 = 15.11–21.11 au lieu de 09.11–15.11) — à verdir par la correction dans scripts/r33/boot-bank/welt.mjs (l.103)
//
// PARCOURS 031 (11.11.2026). Constaté au pilote : avec Node en Europe/Berlin (le fuseau du
// conteneur), la Wochen-Übersicht du monde montrait « KW43 19.10-25.10 » puis « KW43
// 25.10-31.10 », et la semaine courante (09.11-15.11) n'existait plus — tout parcours du
// Plan « aujourd'hui » jouait sur une semaine fausse. Cause : `new Date(start.getTime() +
// i * 7 * 86400000)` ajoute des millisecondes : après le 25.10, minuit moins une heure
// tombe le dimanche à 23:00. Correction : `const montag = new Date(start.getFullYear(),
// start.getMonth(), start.getDate() + 7 * i);` (une ligne pour une ligne).
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import process from "node:process";

describe("PARCOURS 031 · le monde de banc compte des lundis, en Europe/Berlin aussi", () => {
  it("chaque semaine du monde commence un lundi et finit un dimanche", () => {
    const script = `
      const { weltBauen } = await import(${JSON.stringify(new URL("../../../scripts/r33/boot-bank/welt.mjs", import.meta.url).href)});
      const { tags } = await weltBauen({});
      console.log(JSON.stringify(tags));`;
    const out = execFileSync(process.execPath, ["--input-type=module", "-e", script],
      { env: { ...process.env, TZ: "Europe/Berlin" }, encoding: "utf8", maxBuffer: 1 << 24, timeout: 240000 });
    const tags = JSON.parse(out.trim().split("\n").pop());
    expect(tags.length).toBeGreaterThan(20);
    const falsch = tags.filter((t) => {
      const m = /^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)$/.exec(t);
      if (!m) return true;
      const ende = new Date(Date.UTC(2000 + +m[5], +m[4] - 1, +m[3]));
      return ende.getUTCDay() !== 0;   // le dernier jour du tag doit être un dimanche
    });
    expect(falsch).toEqual([]);
    expect(tags).toContain("09.11-15.11.26");
  }, 300000);
});
