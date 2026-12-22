// concept 15.2 · concept:v2_nachtabfahrt_echt_1222 à l'écran « Ergebniskontrolle ». AUS : octet identique, rien n'est lu.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2Ergebniskontrolle } from "../V2Ergebniskontrolle.jsx";
import { V2_NACHTABFAHRT_ECHT } from "../schalter.js";
import { ergebnisLesen } from "../echt.js";

afterEach(() => schalterLeserSetzen(null));
const BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_ergebnis_echt_1219": "an" };
const karte = (w) => schalterLeserSetzen(() => (w === undefined ? BASIS : { ...BASIS, [V2_NACHTABFAHRT_ECHT]: w }));
const f = (id, ts) => ({ id, datum: "2026-12-01", abfahrtZeit: "20:30", abfahrtTageVorher: 0, ts, status: "Bestätigt", fahrzeugArt: "dienst", startQuelle: "unterkunft" });
const nacht = { fahrten: [f("a", "2026-11-20T09:00:00Z"), f("b", "2026-12-01T09:00:00Z")],
  ereignisse: [{ ref: "a", aktion: "bestaetigt", ts: "2026-11-20T09:00:00Z", nachher: "" }, { ref: "b", aktion: "bestaetigt", ts: "2026-12-01T09:00:00Z", nachher: "" }, { ref: "b", aktion: "geaendert", ts: "2026-12-01T17:00:00Z", nachher: "" }] };
const bild = (anfang) => r(h(V2Ergebniskontrolle, { anfang }));
const leser = (log) => ({ rpc: async () => ({ fehler: true }), dossierLesen: async () => ({ lief: false }), messungenLesen: async () => ({ lief: false }), fahrtenLesen: async () => { log.push(1); return nacht; } });

describe("écran", () => {
  it("AUS / absente / autre valeur : même HTML, trajets jamais lus", async () => {
    karte(); const vorher = bild({ dossiers: null });
    expect(vorher).toContain("Transportdaten nicht gelesen");
    for (const w of ["aus", "AN", true]) { karte(w); expect(bild({ dossiers: null, nacht })).toBe(vorher); const log = []; expect(await ergebnisLesen(leser(log))).not.toHaveProperty("nacht"); expect(log).toEqual([]); }
  });
  it("AN : les deux groupes, le lien sans effet, la limite dite", async () => {
    karte("an"); const log = []; const g = await ergebnisLesen(leser(log)); expect(log).toEqual([1]);
    const t = bild(g);
    for (const x of ["Abfahrt 18–22 Uhr · ab Unterkunft · Firmenfahrzeug", "1 von 1 ohne Umplanung", "0 von 1 ohne Umplanung", "Baustellentyp in der App nicht erfasst", "kein Beleg für eine Wirkung"]) expect(t).toContain(x);
  });
  it("AN mais lecture tombée : « nicht gelesen »", async () => {
    karte("an"); expect(bild(await ergebnisLesen({ ...leser([]), fahrtenLesen: async () => { throw new Error("x"); } }))).toContain("Transportdaten nicht gelesen");
  });
});
