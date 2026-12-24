// A1 SMART (24.12.2026, V5 §7.4.3) — « Prüfe die Unterkunft für Hanau neu » : le juge de la file, personne par personne ; un inconnu reste un inconnu.
import { describe, it, expect } from "vitest";
import { satzLesen, ART, FRAGE } from "../saetze.js";
import { unterkunftPruefung } from "../unterkunftPruefung.js";
import { emptyBlock } from "../../../../lib/woche.js";

const block = (titel, addr, namen, tage) => { const b = emptyBlock(); b.addr = addr; for (const d of tage) { b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00" }; }
  b.pers = namen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet: n, funktion: "SI", abgerechnet: "", maId: "" } : { gemeldet: "", funktion: "", abgerechnet: "", maId: "" })) })); return b; };
const SD = { mitarbeiter: [{ id: "a", name: "Muster A", start: "Weg 1, 80331 München" }, { id: "b", name: "Muster B", start: "" }, { id: "c", name: "Muster C", start: "Weg 2, 63450 Hanau" }, { id: "d", name: "Muster D", start: "Weg 3, 80331 München" }] };
const W = { tag: "KW 32", monday: "2026-08-03T00:00:00.000Z", blocks: [block("Hanau", "Bahnhof 1, 63450 Hanau", ["Muster A", "Muster B", "Muster C", "Muster D"], [0, 1, 2]), block("Kandel", "Bahnhof 1, 76870 Kandel", ["Muster A"], [4])] };
const UK = [{ id: "u", name: "Haus", adresse: "Weg 9, 63450 Hanau", baustelle: "Hanau", plaetze: 4, belegungen: [{ id: "x", maId: "d", maName: "Muster D", von: "2026-08-01", bis: "2026-08-10" }] }];
describe("Prüfe die Unterkunft", () => {
  it("les tournures, et la question quand la Baustelle manque", () => {
    for (const s of ["Prüfe die Unterkunft für Hanau neu", "Prüfe die Betten für Hanau", "Wer braucht in Hanau noch ein Bett?"]) expect(satzLesen(s, { week: W, stammdaten: SD }), s).toEqual({ art: ART.UNTERKUNFT, baustelle: "Hanau" });
    expect(satzLesen("Prüfe die Unterkunft neu", { week: W, stammdaten: SD })).toMatchObject({ art: ART.RUECKFRAGE, frage: FRAGE.BAUSTELLE });
  });
  it("sans lit de loin, avec lit, tout près, sans adresse : quatre réponses, une fois par personne", () => {
    const r = unterkunftPruefung({ week: W, baustelle: "Hanau", unterkuenfte: UK, stammdaten: SD });
    expect(r.fehlt).toEqual([{ name: "Muster A", tage: "Mo bis Mi", grund: "Kein Bett für diese Baustelle" }]); expect(r.ok.map((x) => x.name)).toEqual(["Muster C", "Muster D"]); expect(r.unklar).toEqual([{ name: "Muster B", tage: "Mo bis Mi", was: "Startadresse der Person fehlt" }]);
  });
  it("logements pas lus : pas de réponse, jamais « geklärt »", () => { expect(unterkunftPruefung({ week: W, baustelle: "Hanau", unterkuenfte: null, stammdaten: SD })).toBeNull(); });
});
