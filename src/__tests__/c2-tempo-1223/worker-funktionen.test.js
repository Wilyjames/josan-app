// C2-VITESSE · 23.12.2026 — perf:lauf_worker_1218 : le Worker n'a jamais compté avec les vrais outils de l'app. `welt` porte deux fonctions
// (suchLinks, suchFiche) ; l'envoi levait (DataCloneError) et tout retombait dans la page. Ici : les vraies fonctions, un lit manquant,
// un Worker qui clone comme le vrai — et le résultat est celui de la page, champ pour champ.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { lauf, echterVergleich, _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../modules/v2/anschluss/werkzeugTor.js";
import { laufImHintergrund, vergleichImHintergrund, _laufWorkerFabrik } from "../../modules/v2/anschluss/laufHintergrund.js";
import { gesamtPruefen } from "../../modules/v2/szenario/gesamt.js";
import { suchLinks, suchFiche } from "../../modules/unterkunft/entscheidung.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const opt = { heute: "2026-12-16" };
const fp = (x) => JSON.stringify(x, (_k, v) => (v instanceof Set ? { "§Set": [...v] } : v instanceof Map ? { "§Map": [...v] } : v));
const stand = () => echtStand({ unterkuenfte: [{ id: "H1", name: "Haus Ost", baustelle: "Ost", plaetze: 0, status: "Aktiv", belegungen: [] }] });
let gezaehlt = 0, fehler = null;
const worker = () => ({ postMessage(m) { let d; try { d = structuredClone(m); } catch (e) { fehler = e; throw e; } setTimeout(() => { gezaehlt += 1; this.onmessage({ data: structuredClone({ nr: d.nr, g: gesamtPruefen(d.welt) }) }); }, 0); } });
beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(() => ({})); gezaehlt = 0; fehler = null; _laufWorkerFabrik(worker); });
afterEach(() => { _laufWorkerFabrik(null); _werkzeugeLeeren(); _laufLeeren(); schalterLeserSetzen(null); });

describe("Worker mit den echten Werkzeugen", () => {
  it("zählt wirklich im Worker; Links und Suchzettel wie in der Seite", async () => {
    v2WerkzeugeSetzen({ suchLinks, suchFiche });
    const s = stand(), l = lauf(s, opt), soll = fp(l), vg = fp(echterVergleich(s, opt));
    const suche = l.g.betten.verdikte.flatMap((v) => v.suche || []);
    expect(suche.length).toBeGreaterThan(0); expect(suche[0].links.length).toBe(2); expect(suche[0].fiche).toMatch(/^Ziel: /);
    _laufLeeren();
    expect(fp(await laufImHintergrund(s, opt))).toBe(soll);
    expect(fehler).toBe(null); expect(gezaehlt).toBe(1);
    expect(fp(await vergleichImHintergrund(s, opt))).toBe(vg);
  });
  it("ohne Werkzeuge: gleich", async () => {
    const s = stand(), soll = fp(lauf(s, opt)); _laufLeeren();
    expect(fp(await laufImHintergrund(s, opt))).toBe(soll); expect(gezaehlt).toBe(1);
  });
});
