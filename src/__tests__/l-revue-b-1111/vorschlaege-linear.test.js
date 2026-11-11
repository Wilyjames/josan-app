// l-revue-b (11.11.2026) · LENTEUR — src/lib/dokument/vorschlaege.js, étape ④
// (« la pièce qui ressemble »). Chaque fiche était comparée à TOUTES les autres :
// mesuré 263 ms pour 1000 fiches, 2409 ms pour 4000 (fil principal bloqué ; la
// passe est lancée seule par registerNachfuehrung). Banc de COMPTAGE, pas de
// temps : le nombre de lectures du nom croît avec n, pas avec n².
import { describe, it, expect } from "vitest";
import { vorschlaegeFuer } from "../../lib/dokument/vorschlaege.js";

const fiches = (n, zaehler) => Array.from({ length: n }, (_, i) => {
  const e = { wurzel: "w" + i, wurzelArt: "persistent", anzeige: { lieferant: "Aral " + (i % 50), betragCt: 1000 + i, datum: "2026-10-0" + (1 + (i % 9)) }, zeiger: [], dateien: [] };
  Object.defineProperty(e, "name", { enumerable: true, get() { zaehler.n++; return `Beleg ${i}.pdf`; } });
  return e;
});

describe("vorschlaege ④ · linéaire", () => {
  it("500 fiches : moins de 20 lectures du nom par fiche (avant : ~1000 par fiche)", () => {
    const z = { n: 0 };
    vorschlaegeFuer(fiches(500, z), { kaesten: [], zeiger: [] });
    expect(z.n).toBeLessThan(500 * 20);
  });
  it("même résultat qu'avant : la pièce semblable prête son rattachement confirmé, dans l'ordre", () => {
    const Z = (id) => ({ ziel: { art: "kasten", id }, rolle: "beleg", bestaetigt: true });
    const es = [
      { wurzel: "neu", name: "Scan.pdf", anzeige: { lieferant: "Aral", betragCt: 4590, datum: "2026-10-05" }, zeiger: [] },
      { wurzel: "alt-name", name: "scan.PDF", anzeige: {}, zeiger: [Z("k1")] },
      { wurzel: "alt-beleg", name: "Anders.pdf", anzeige: { lieferant: "ARAL", betragCt: 4590, datum: "2026-10-05T09:00:00" }, zeiger: [Z("k2"), { ziel: { art: "kasten", id: "k3" }, rolle: "beleg", bestaetigt: false }] },
      { wurzel: "fremd", name: "Fremd.pdf", anzeige: {}, zeiger: [Z("k9")] },
    ];
    const r = vorschlaegeFuer(es, { nurWurzeln: ["neu"] });
    expect(r.map((p) => [p.wurzel, p.ziel.id, p.indizien[0].werte.wurzel, p.indizien[0].text])).toEqual([
      ["neu", "k1", "alt-name", "Ein bereits zugeordnetes Dokument mit gleichem Dateinamen"],
      ["neu", "k2", "alt-beleg", "Ein bereits zugeordnetes Dokument mit gleichem Lieferanten, Betrag und Tag"],
    ]);
  });
});
