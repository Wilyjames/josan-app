// C2-KONZEPT-RESTE P6c (concept 5.4) — la carte « Nicht zugeordnete Stunden ». Données inventées.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { nichtZugeordnet, kopfSatz, V2_NICHT_ZUGEORDNET } from "../../../stammqualitaet/nichtZugeordnet1222.js";
import { V2NichtZugeordnetBild } from "../V2NichtZugeordnet1222.jsx";
import { stammDazu } from "../stammHost.jsx";

afterEach(() => schalterLeserSetzen(null));
const S = (id, datum, baustelle, stunden, art, kandidaten = []) => ({ id, datum, baustelle, stunden, personen: 1, ohneZeit: 0, art, kandidaten });
const ZWEI = ["Projekt A · Los P-9", "Projekt B"];
const zeilen = { projekteGelesen: true,
  schichten: [S("1", "2026-12-21", "Nord", 8, "los"), S("2", "2026-12-22", "Süd", 7.5, "mehrdeutig", ZWEI), S("3", "2026-12-23", "Süd", 7.5, "mehrdeutig", ZWEI), S("4", "2026-12-24", "West", 4, "kein_projekt")],
  personen: [{ maId: "m1", name: "Anna Eins", stunden: 8 }, { maId: "", name: "Ben Zwei", stunden: 7.5 }, { maId: "", name: "Cem Drei", stunden: 7.5 }, { maId: "", name: "Dora Vier", stunden: 4 }] };
const mitarbeiter = [{ id: "m1", name: "Anna Eins" }, { id: "m2", name: "Ben Zwei" }, { id: "m3", name: "Cem Drei" }, { id: "m4", name: "Cem Drei" }];
const zuordnungen = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "", von: "2026-12-01" }, { id: "z2", fahrzeugId: "f2", mitarbeiterId: "m1", von: "2026-12-01" }];
const bild = (p) => html(h(V2NichtZugeordnetBild, { von: "2026-11-24", ...p }));

describe("moteur", () => {
  const r = nichtZugeordnet({ zeilen, mitarbeiter, zuordnungen });
  it("heures par famille, jamais rattachées ; homonymes jamais fusionnés", () => {
    expect(r.projekte.gruppen.map((g) => [g.art, g.schichten, g.stunden])).toEqual([["mehrdeutig", 2, 15], ["kein_projekt", 1, 4]]);
    expect(r.projekte.gruppen[0].faelle).toHaveLength(1);
    expect([r.personen.nurName.namen, r.personen.mehrere.namen, r.personen.unbekannt.namen]).toEqual([["Ben Zwei"], ["Cem Drei"], ["Dora Vier"]]);
    expect(r.fahrzeuge.anzahl).toBe(1);
    expect(kopfSatz(r)).toBe("19 von 27 geplanten Stunden sind keinem Projekt sicher zugeordnet (3 von 4 Schichten).");
  });
  it("source non lue : null et « nicht gelesen », jamais 0", () => {
    const n = nichtZugeordnet({});
    expect(n).toEqual({ projekte: null, personen: null, fahrzeuge: null });
    expect(kopfSatz(n)).toMatch(/nicht gelesen/);
    expect(nichtZugeordnet({ zeilen: { ...zeilen, projekteGelesen: false } }).projekte).toBe(null);
  });
});

describe("carte", () => {
  it("candidats, ce qui manque, qui lève le doute ; dates TT.MM.JJJJ ; aucun montant", () => {
    const t = bild({ r: nichtZugeordnet({ zeilen, mitarbeiter, zuordnungen }) });
    for (const x of ["24.11.2026", "Projekt A · Los P-9 / Projekt B", "22.12.2026 – 23.12.2026", "Projektmanager", "Disposition", "Fahrzeug-Zuordnungen ohne Personalnummer: 1"]) expect(t).toContain(x);
    expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}|€/);
  });
  it("non lu : « nicht gelesen » ; lecture en cours : aucun chiffre", () => {
    const t = bild({ r: nichtZugeordnet({}) });
    for (const x of ["Schichten: nicht gelesen", "Personen: nicht gelesen", "Fahrzeuge: nicht gelesen"]) expect(t).toContain(x);
    const l = bild({ r: nichtZugeordnet({}), liest: true });
    expect(l).toContain("Wird gelesen"); expect(l).not.toContain("data-v2-nz-fahrzeuge");
  });
  it("clé AUS : l'hôte rend l'élément LUI-MÊME ; AN sans profil du bureau : idem", () => {
    const el = h("p", null, "x");
    for (const v of [undefined, "aus", "AN"]) { schalterLeserSetzen(() => ({ [V2_NICHT_ZUGEORDNET]: v })); expect(stammDazu(el)).toBe(el); }
    schalterLeserSetzen(() => ({ [V2_NICHT_ZUGEORDNET]: "an" })); expect(stammDazu(el)).toBe(el);
  });
  it("pas de <select>, pas de px", () => {
    const s = fs.readFileSync(path.resolve(__dirname, "../V2NichtZugeordnet1222.jsx"), "utf8");
    expect(s).not.toMatch(/<select|\dpx/);
  });
});
