// MA-TELEFON 23.12.2026 — « ⏳ wartet auf Netz » blieb stehen, obwohl alles gesendet war : der Haken verglich mit dem Stand beim Aufbau, nicht mit dem Bild.
import { it, expect, vi } from "vitest";
const bild = { neu: 0 }; vi.mock("react", async (o) => ({ ...(await o()), useState: (v) => [v, () => { bild.neu++; }], useRef: (v) => (bild.ref = bild.ref || { current: v }), useEffect: (f) => { bild.ab = f(); } }));   // pas de DOM ici : les trois crochets suffisent
const file = { wartet: false, rejeu: new Set(), schreib: new Set() };
vi.mock("../storage.js", async (o) => ({ ...(await o()), zeileWartet: () => file.wartet, aufRejeu: (f) => { file.rejeu.add(f); return () => file.rejeu.delete(f); }, aufSchreiben: (f) => { file.schreib.add(f); return () => file.schreib.delete(f); } }));
const { default: WartetAufNetz } = await import("../../components/WartetAufNetz.jsx");
const zeichne = () => WartetAufNetz({ schluessel: "state:msgs", id: "a", children: "da" });
it.each([["schreib"], ["rejeu"]])("die Schlange füllt sich NACH dem Aufbau und leert sich (%s) : das Etikett geht", (weg) => {
  bild.ref = null; file.wartet = false; expect(zeichne()).toBe("da"); const ab = bild.ab;
  file.wartet = true; expect(zeichne()).not.toBe("da"); bild.neu = 0; file.wartet = false; for (const f of file[weg]) f("state:msgs");
  expect(bild.neu).toBeGreaterThan(0); expect(zeichne()).toBe("da"); ab(); bild.ab();
});
it("im Faden der Disposition sagt eine EMPFANGENE Nachricht nie, dass sie wartet", async () => {
  const fs = await import("node:fs"); expect(fs.readFileSync("src/modules/maTeamB1/DispoFaden.jsx", "utf8")).toContain('{m.from === "ma" && <WartetAufNetz schluessel="state:msgs"');
});
