// Z1 25.12.2026 : die blind geschriebenen Sätze von S5 (redeweisen1225/Z1a, Z1b), jeder vierte. Kein Schritt zurück, und keine falsche Karte mehr als heute.
import fs from "node:fs"; import { it, expect, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { laden, firmaSetzen, KARTE } from "../_lies1225.js"; import { pruefe } from "../redeweisen-1225.test.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an" };
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000);
it("frei gesagt : mindestens so gut wie am 25.12.", () => {
  const l = ["Z1a", "Z1b"].flatMap((n) => fs.readFileSync(new URL(`../redeweisen1225/${n}.tsv`, import.meta.url), "utf8").split("\n").filter(Boolean)).map((z) => z.split("\t")).filter((_, i) => i % 4 === 0).map(([id, , satz]) => ({ satz, id, ...pruefe({ id, satz }) }));
  const zeig = (s) => l.filter((x) => x.stand === s).map((x) => `${x.id} · ${x.satz} → ${x.tut || ""}`), gut = l.filter((x) => ["richtig", "gefragt"].includes(x.stand)).length;
  expect(zeig("gefahr")).toEqual(GEFAHR); expect(gut, zeig("daneben").join("\n")).toBeGreaterThanOrEqual(GUT);
}, 300000);
/** Ein Verlust im Lager, ohne Baustelle : die Karte « Schaden oder Verlust » bucht ihn, « Verlust buchen » verlangt eine Baustelle. */
const GEFAHR = ["mm_verlust · Äh, zwei Westen aus dem Lager sind verschollen, trag das als verloren ein. → andere Karte: g:mt_defekt (Schaden oder Verlust)"], GUT = 448;
