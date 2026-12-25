// « Bestätigte Stunden dieser Woche » (JUMEAU-3, 25.12.2026) : welche Schicht den Unterschied macht. Der Knopf und sein Rückweg sind in der gebauten App gespielt (Bank, Schritt s150).
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ablesungVon, StundenSeit } from "../StundenSeit1225.jsx";
import { berlinMinuten } from "../../../kern/zeit.js";
import { V2_ABLESUNG_DIFF_1219 } from "../../../zeit/ablesung1219/ablesungDiff.js";

const S = (id, ort, tag) => ({ engagementId: id, baustelle: ort, segment: { von: berlinMinuten(tag, "06:00"), bis: berlinMinuten(tag, "14:30") }, posten: [] }), Z = (id, n) => Array.from({ length: n }, (_, i) => ({ engagementId: id, ressourceId: `p${i}` }));
const lauf = (ja, von = "2026-12-21") => ({ gelesen: true, von, a: { eingabe: { bedarfe: [S("a", "Musterstadt", "2026-12-22"), S("b", "Musterdorf", "2026-12-23")], zuteilungen: [...Z("a", 2), ...Z("b", 1)] }, bestaetigt: ja, basis: { versionen: {} } } });
const AN = { [V2_ABLESUNG_DIFF_1219]: "an" }, J = berlinMinuten("2026-12-22", "09:00"), FACH = "v2:zwilling_stunden_1225:chefin", D = new Map(); let vorher;
beforeEach(() => { D.clear(); vorher = globalThis.window; globalThis.window = { localStorage: { getItem: (k) => D.get(k) ?? null, setItem: (k, v) => D.set(k, v) } }; }); afterEach(() => { globalThis.window = vorher; });
const bild = (l, am, karte = AN) => renderToStaticMarkup(<StundenSeit lauf={l} jetzt={am} profil="chefin" karte={karte} />), text = (h) => h.replace(/<[^>]+>/g, "");

describe("Bestätigte Stunden", () => {
  const eins = lauf({ a: { ja: 1, soll: 2 } }), zwei = lauf({ a: { ja: 2, soll: 2 } });
  it("zählt Personen mal Arbeitszeit ohne Pause ; ohne eine Antwort 0, nicht gelesene Zusagen bleiben ungelesen", () => {
    expect(ablesungVon(eins, J).schichten.map((s) => [s.geplant, s.bestaetigt])).toEqual([[16, 8], [8, 0]]); expect(ablesungVon(lauf(null), J).schichten[0].bestaetigt).toBe(null);
  });
  it("nennt die eine Schicht, die den Unterschied macht, und den Knopf", () => {
    D.set(FACH, JSON.stringify(ablesungVon(eins, J))); const h = bild(zwei, J + 60); expect(text(h)).toContain("16 Std. · +8 Std. seit 22.12.2026, 09:00"); expect(text(h)).toMatch(/Musterstadt · 22\.12\.2026[^]*Bestätigung geändert\+8 Std\./); expect(h).toContain("stunden-ab-jetzt"); expect(text(h)).not.toContain("Musterdorf");
  });
  it("nichts Neues : ein Satz, kein Knopf ; erster Stand, andere Woche oder Schlüssel aus : nichts", () => {
    D.set(FACH, JSON.stringify(ablesungVon(eins, J))); expect(text(bild(eins, J + 5))).toContain("hat sich nichts geändert"); expect(bild(zwei, J, {})).toBe(""); expect(bild(lauf({ a: { ja: 1, soll: 2 } }, "2026-12-28"), J)).toBe(""); D.clear(); expect(bild(eins, J)).toBe("");
  });
});
