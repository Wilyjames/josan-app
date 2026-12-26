// Z2 26.12.2026 — die schnelle Suche lässt keinen Namen durch : was das Muster fände, ist weg, und zurück kommt derselbe Satz. Alles erfunden.
import { expect, it } from "vitest"; import { pseudonymisieren } from "../../lib/ki/pseudonym.js";
const P = ["Arno Tannreich", "Berta von Brachfeld", "Jörg Öztürk-Müller", "Çelik Şahin", "Łukasz Żak", "Ali", "Strasse Weiß", "İbrahim Işık", "Иван Петров", "Νίκος Παπάς", "O'Neil Sandmark"], B = ["Musterstadt Hbf", "Musterstadt", "Probeheim Strecke", "Testdorf (BÜ)", "Übungstal Tunnel"], K = ["Muster & Söhne GmbH", "Beispiel AG"], ALLE = [...P, ...B, ...K];
const hart = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), MUSTER = ALLE.map((x) => new RegExp(`(^|[^\\p{L}\\d⟦])(${hart(x)})(?=$|[^\\p{L}\\d])`, "iu"));
const VORN = ["Hat ", "krank: ", "(", "„", "wo ist\u00a0", "", "Hat ſ und "], HINTEN = ["", " morgen Zeit?", ")", "“, bitte", "s Schicht", "-Kolonne", " und Ali"], ART = [(x) => x, (x) => x.toUpperCase(), (x) => x.toLowerCase(), (x) => x.replace(" ", "   "), (x) => x.split(" ")[0], (x) => x.split(" ").at(-1), (x) => x.replace(/s/u, "ſ")];
it("kein Name bleibt stehen ; und zurück kommt derselbe Satz", () => {
  let n = 0; const schlecht = [];
  for (const name of ALLE) for (const v of VORN) for (const h of HINTEN) for (const a of ART) {
    const satz = `${v}${a(name)}${h}`, r = pseudonymisieren(satz, { personen: P, baustellen: B, kunden: K }); n += 1;
    if (MUSTER.some((re) => re.test(r.text))) schlecht.push(`${satz} → ${r.text}`);
    if (Object.entries(r.karte).reduce((t, [j, o]) => t.replaceAll(j, o), r.text).toLowerCase() !== satz.toLowerCase()) schlecht.push(`zurück: ${satz} → ${r.text}`);
  }
  expect(n).toBeGreaterThan(5000); expect(schlecht.slice(0, 6)).toEqual([]);
});
it("ohne Namen im Satz bleibt er, wie er ist", () => { expect(pseudonymisieren("Wie viele Helme sind im Lager?", { personen: P, baustellen: B, kunden: K })).toEqual({ text: "Wie viele Helme sind im Lager?", karte: {} }); });
