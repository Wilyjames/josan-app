// 25.12.2026 (ordre du Chef) : la semaine de l'en-tête change chaque onglet ; la semaine en cours ne filtre rien.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { kopfWocheVon, useWochenFilter } from "../kopfWoche1225.js";
import KopfWocheZeile from "../components/KopfWocheZeile.jsx";

const JETZT = new Date("2026-12-25T10:00:00Z"), HEUTE = { tag: "KW 52", monday: "2026-12-21" }, VOR = { tag: "KW 51", monday: "2026-12-14" };
const LISTE = [{ d: "2026-12-13" }, { d: "2026-12-14" }, { d: "2026-12-20" }, { d: "2026-12-21" }, { d: null }];

describe("die Woche im Kopf", () => {
  it("diese Woche ist keine andere, die Woche davor schon ; ohne Montag nichts", () => {
    expect(kopfWocheVon(HEUTE, JETZT)).toMatchObject({ montag: "2026-12-21", andere: false });
    expect(kopfWocheVon(VOR, JETZT)).toMatchObject({ montag: "2026-12-14", andere: true });
    expect(kopfWocheVon(null, JETZT)).toBe(null); expect(kopfWocheVon({}, JETZT)).toBe(null);
  });
  const zeig = (kopf) => { let f; const P = () => { f = useWochenFilter(kopf); return <KopfWocheZeile filter={f} n={f.nur(LISTE, (x) => x.d).length} von={LISTE.length} />; }; return { html: renderToStaticMarkup(<P />), f }; };
  it("eine andere Woche zeigt Montag bis Sonntag, sagt es und gibt den Weg zu allen", () => {
    const { html, f } = zeig(kopfWocheVon(VOR, JETZT));
    expect(f.nur(LISTE, (x) => x.d).map((x) => x.d)).toEqual(["2026-12-14", "2026-12-20"]);
    expect(html).toContain("KW 51: 2 von 5"); expect(html).toContain("Alle Wochen zeigen");
  });
  it("diese Woche : alles, keine Zeile ; ohne Kopf ebenso", () => {
    for (const k of [kopfWocheVon(HEUTE, JETZT), null]) { const { html, f } = zeig(k); expect(html).toBe(""); expect(f.nur(LISTE, (x) => x.d)).toHaveLength(5); }
  });
});
