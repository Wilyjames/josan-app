//  PLANSPIEL 1222 · MOTOR — les pièces du Zwilling et de sa Werkstatt : de vrais objets, ou la raison exacte. Données inventées.
import { describe, it, expect, vi } from "vitest";
import { motorModell } from "../modell.js";
import { zwillingZimmer, ZIMMER } from "../zimmer.js";
import { vertragFehler } from "../../../../lesen/innen/modell1222/_vertrag.js";
import { probe, JETZT } from "./_probe.js";
const M = (mehr = {}) => motorModell({ ...probe(), dossiers: [], ...mehr }, { jetzt: JETZT, profil: "chefin" });
const je = (r) => Object.fromEntries(ZIMMER.map((z) => [z, r.objekte.filter((o) => o.stufe === z).length]));

describe("les dix pièces", () => {
  it("lues : le contrat tenu, des objets lus dans chacune", () => {
    const r = zwillingZimmer(M()); expect(ZIMMER.every((z) => r.gelesen[z] === true && r.leer[z])).toBe(true);
    expect(vertragFehler({ frage: "Was?", achse: { stufen: ZIMMER.map((id) => ({ id, name: id })) }, objekte: r.objekte, nichtGelesen: [] })).toEqual([]);
    const n = je(r); expect(n).toMatchObject({ stoerungen: 6, regler: 4, vorschlaege: 2, probe: 1, stimme: 1, zeit: 2, kanal: 1, umsetzung: 7 }); expect(n.katalog).toBe(4); expect(n.fenster).toBeGreaterThan(5);
    expect(JSON.stringify(r)).not.toMatch(/GEHEIM|undefined|NaN|\[object|lohn\.azk/);
  });
  it("une Störung rouge bloque avec sa raison ; une probe dit que rien n'est exécuté", () => {
    const o = zwillingZimmer(M()).objekte; for (const x of o.filter((y) => y.zustand === "blockiert")) expect(x.grund, x.id).toBeTruthy(); expect(o.find((x) => x.stufe === "probe").grund).toMatch(/Nichts wurde ausgeführt/);
  });
  it("lu et vide : dit vide ; pas lu : dit pourquoi ; jamais « leer » pour une source tombée", () => {
    const v = zwillingZimmer(M({ netzVerlauf: { aktionen: [] }, auftraege: [], leitung: { ...probe().leitung, offen: [] }, stand: { fakten: [] } })); expect(v.gelesen).toMatchObject({ vorschlaege: true, probe: true, stimme: true, kanal: true }); expect(v.leer).toMatchObject({ vorschlaege: "kein Vorschlag offen", kanal: "alles angekommen", stoerungen: "keine gemeldet, aber nicht alles gelesen" });
    const n = zwillingZimmer(motorModell({}, { jetzt: JETZT })); expect(ZIMMER.filter((z) => n.gelesen[z])).toEqual([]); expect(new Set(Object.values(n.leer))).toEqual(new Set(["nicht gelesen"])); expect(n.objekte).toEqual([]);
    const f = zwillingZimmer(motorModell({}, { jetzt: JETZT }), { leitung: false }); expect(f.leer.probe).toBe("nur für Geschäftsführung und Administrator lesbar"); expect(f.leer.stoerungen).toBe("nicht gelesen"); expect(zwillingZimmer(null).gelesen.regler).toBe(false);
  });
  it("aucune paie dans les proben ni les envois", () => {
    const b = probe().netzVerlauf.aktionen[0], r = zwillingZimmer(M({ netzVerlauf: { aktionen: [{ ...b, ablauf_id: "monat.lohn", simuliert: true }, { ...b, ablauf_id: "lohn_x" }] } })); expect(je(r)).toMatchObject({ probe: 0, stimme: 0 }); expect(vi).toBeTruthy();
  });
});
