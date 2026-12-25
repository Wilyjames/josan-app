// 25.12.2026 · die ruhige Zeile nach « Alle erinnern » : ohne Druck nichts, mit Druck wer und der Rückweg.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ErinnertStand from "../components/ErinnertStand.jsx";
const stand = { add: [{ id: "m1" }, { id: "m2" }], namen: ["Ida Fantasius", "Enno Sandmark"], ts: new Date(2026, 11, 25, 9, 13).getTime(), whatsapp: true };
const malen = (p) => renderToStaticMarkup(<ErinnertStand pruefen={async () => "geprueft"} zurueck={async () => ""} onZurueck={() => {}} {...p} />);
describe("ErinnertStand", () => {
  it("ohne Druck bleibt der Platz leer", () => expect(malen({})).toBe(""));
  it("mit Druck : wie viele, wann, Rückgängig, und noch kein « geprüft » vor dem Nachlesen", () => {
    const h = malen({ stand });
    expect(h).toMatch(/2 Personen erinnert, 09:13/); expect(h).toContain("Rückgängig"); expect(h).toContain("WhatsApp"); expect(h).not.toContain("geprüft");
  });
});
