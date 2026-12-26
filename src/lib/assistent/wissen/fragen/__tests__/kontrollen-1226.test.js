// K7 · 26.12.2026 (Messung von S2 : l19, p40, n38) — Kontrollen haben keine Note, Beinaheunfälle keine Liste : Wily sagt das und nennt, was es gibt. Erfundene Namen.
import { it, expect } from "vitest"; import { blockDays } from "../../../../woche.js"; import { dayDate, isoDay } from "../../../../dates.js"; import { Z_ENTWURF, Z_GESENDET } from "../../../../dokument/objekt.js"; import { frag, text, id } from "./hilfe-neu-1224.js"; import { welt } from "./welt.js"; import { alltagWeg } from "../../../alltagWeg1226.js";
const O = { drole: "chefin", orte: ["Gleis Beispiel", "Bahnhof Muster"], personen: [] }, weg = (q) => alltagWeg(q, O);
const fragW = (d, q, w) => frag(d, weg(q) || q, w);
it("die Wege", () => {
  for (const q of ["welche baustelle hat bei den kontrollen am schlechtesten abgeschnitten", "Wo sind wir bei der Kontrolle durchgefallen?"]) expect(weg(q), q).toMatch(/^⇢qm-f20 #kontrolle /);
  for (const q of ["wie viel qualitätskontrollen haben wir gemacht und wie viele durchgefallen", "Wie viele Kontrollen haben wir im Dezember gemacht?"]) expect(weg(q), q).toMatch(/^⇢qm-f15 #gemacht /);
  for (const q of ["Welche Baustellen wurden noch nicht kontrolliert?", "Wie viele Führerscheinkontrollen haben wir gemacht?", "Wie viele Kontrollen fehlen?", "wie viele autos haben wir kontrolliert"]) expect(weg(q), q).not.toMatch(/#/);
});
it("Beinaheunfall : der Weg ; ein Arbeitsunfall und ein Auto nicht", () => { for (const q of ["Hatten wir dieses Jahr Beinaheunfälle?", "ist diese Woche beinahe ein Unfall passiert", "ist beinah was passiert?"]) expect(weg(q), q).toMatch(/^⇢qm-f20 #beinahe /); for (const q of ["Wie viele Arbeitsunfälle hatten wir?", "Hatte Bus 5 beinahe einen Unfall?"]) expect(weg(q), q).not.toContain("#beinahe"); });
it("schlechteste Baustelle : zuerst « keine Note », dann die Abweichungen je Baustelle", () => {
  const e = fragW("qm", "welche baustelle hat bei den kontrollen am schlechtesten abgeschnitten"); expect(id(e)).toBe("qm-f20"); expect(text(e)).toMatch(/führt die App nicht\. Die meisten Abweichungen (?:hat|haben) /); expect(text(e)).not.toMatch(/ohne Kontrolle/);
  expect(text(fragW("qm", "welche baustelle hat bei den kontrollen am schlechtesten abgeschnitten", { ...welt(), abweichungen: null }))).toMatch(/konnte ich gerade nicht lesen/);
});
it("wie viele gemacht : Bogen und bestätigte Tage, einzeln gezählt ; ein Entwurf zählt nicht ; nicht gelesen ist keine Null", () => {
  const Q = "wie viel qualitätskontrollen haben wir gemacht und wie viele durchgefallen"; expect(text(fragW("qm", Q))).toContain("nicht gelesen");
  const w = welt(), M = w.fragen.dokMappe.wert, W = M.weeks.find((k) => blockDays(k).length), b = blockDays(W)[0], tag = isoDay(dayDate(W.monday, b.tag)), bogen = (zustand) => ({ vorlage: "JOS-QM-FB-IBK-001", zustand, baustelle: `${W.tag}|${b.block}`, zeitraum: { von: tag, bis: tag } });
  M.elkontrolle = { [`${W.tag}|${b.block}|${b.tag}`]: { status: "bestaetigt" }, [`${W.tag}|${b.block}|99`]: { status: "offen" } }; M.dokumente = [bogen(Z_GESENDET), bogen(Z_ENTWURF)];
  const t = text(fragW("qm", Q, w)); expect(t).toContain("Dieses Jahr: 1 Kontrollbogen ist fertig, 1 Schicht-Tag ist als kontrolliert bestätigt. Ein Ergebnis wie"); expect(t).toContain(`Kontrollbogen: ${b.name}, `); expect(t).toContain("Abweichungen in dieser Zeit:");
});
it("beinah was passiert", () => { const w = welt(); const e = frag("qm", "⇢qm-f20 #beinahe", w); expect(text(e)).toContain("Beinaheunfälle haben in der App keine eigene Liste. In den Abweichungen steht keiner mit diesem Wort.");
  const a = structuredClone(w.abweichungen); a[0].titel = "Beinaheunfall am Gleis"; const t = text(frag("chefin", "⇢qm-f20 #beinahe", { ...w, abweichungen: a })); expect(t).toContain("nennt 1 Eintrag dieses Wort"); expect(t).not.toContain("am Gleis\n");
});
