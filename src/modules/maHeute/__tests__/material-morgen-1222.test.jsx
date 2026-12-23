// ============================================================
//  22.12.2026 · DÉFAUT EN SERVICE (trouvé par K8) — après 13:00 (plus de six heures après un début à 07:00), « Mein digitaler
//  Zwilling » montre la Schicht de DEMAIN avec le Material d'AUJOURD'HUI. Cause : la Mappe ne porte que les Schichten du jour ;
//  (MA-1, 23.12 : la Schicht du jour reste montrée jusqu’à sa vraie fin, 15:00, plus seulement six heures.)
//  sans id commun, mappeSchichtVon retombait sur « même Baustelle », même un autre jour. Règle : le repli reste le même jour.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMaKetteDaten } from "../components/DeinStand.jsx";
import { sakraMappe } from "../../../lib/sakra-mappe.js";
import { mappeSchichtVon } from "../../ma-design/mappeSchicht.js";

const NAME = "Anna Muster", tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
// KW 52 : lundi 21.12.2026 ; la même Baustelle mardi et mercredi, chaque jour son Material.
const WOCHE = { tag: "KW52", monday: new Date(2026, 11, 21), blocks: [{ titles: tage((d) => (d === 1 || d === 2 ? "Musterstadt Gbf" : "")),
  days: tage((d) => (d === 1 || d === 2 ? { uhrzeit: "07:00-15:00" } : {})), mat: [{ tag: 1, name: "Leuchte heute", menge: 6 }, { tag: 2, name: "Gitter morgen", menge: 2 }],
  pers: [{ perDay: tage((d) => (d === 1 || d === 2 ? { gemeldet: NAME, funktion: "100 SI" } : {})) }] }] };
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [] } };
const JE_KASTEN = { "KW52|0": [{ name: "Leuchte heute", menge: 6 }] };

function lies(zeit, daten = DATA) {
  const q = { data: daten, me: { id: "", name: NAME }, mappe: sakraMappe(daten, NAME, { jetzt: zeit, materialJeKasten: JE_KASTEN, person: { name: NAME } }) };
  let d = null; const Lies = () => { d = useMaKetteDaten({ q, name: NAME, zeit, lage: null, zurUnterschrift: null, aushaenge: null, fgListe: [] }); return null; };
  renderToStaticMarkup(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Lies /></QueryClientProvider>);
  return { datum: d.schicht && d.schicht.datum, material: (d.material || []).map((m) => m.name), q };
}

describe("le Material est celui de la Schicht montrée", () => {
  it("avant la fin : la Schicht d’aujourd’hui, avec la Mappe d'aujourd'hui", () => {
    expect(lies(new Date(2026, 11, 22, 13, 30))).toMatchObject({ datum: "2026-12-22", material: ["Leuchte heute"] });
  });
  it("après la fin (15:00) : la Schicht de demain, avec le Material de demain, jamais celui d'aujourd'hui", () => {
    const r = lies(new Date(2026, 11, 22, 15, 30));
    expect(r.q.mappe.schichten.length, "témoin : la Mappe du jour est bien là").toBe(1);
    expect(r).toMatchObject({ datum: "2026-12-23", material: ["Gitter morgen"] });
  });
  it("demain sans Material au plan : rien, pas la liste du jour", () => {
    const ohne = { ...DATA, weeks: [{ ...WOCHE, blocks: [{ ...WOCHE.blocks[0], mat: [WOCHE.blocks[0].mat[0]] }] }] };
    expect(lies(new Date(2026, 11, 22, 15, 30), ohne)).toMatchObject({ datum: "2026-12-23", material: [] });
  });
});
describe("mappeSchichtVon", () => {
  const mappe = (e) => ({ schichten: [{ einsatz: { baustelle: "A", ...e } }] }), s = (e) => ({ id: "neu", baustelle: "A", ...e });
  it("repli sur la Baustelle le même jour ou quand un côté ne dit pas son jour ; jamais un autre jour, jamais une autre semaine", () => {
    expect(mappeSchichtVon(mappe({ weekTag: "W1", tag: 1 }), s({ weekTag: "W1", tag: 1 }))).not.toBeNull();
    expect(mappeSchichtVon(mappe({}), s({ weekTag: "W1", tag: 1 }))).not.toBeNull();
    expect(mappeSchichtVon(mappe({ weekTag: "W1", tag: 1 }), s({}))).not.toBeNull();
    expect(mappeSchichtVon(mappe({ weekTag: "W1", tag: 1 }), s({ weekTag: "W1", tag: 2 }))).toBeNull();
    expect(mappeSchichtVon(mappe({ weekTag: "W1", tag: 1 }), s({ weekTag: "W2", tag: 1 }))).toBeNull();
  });
});
