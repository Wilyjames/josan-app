// 24.12.2026 — une règle de Zuschlag ne change plus un mois clos (Konditionen, et l'éditeur du Lohn-Monat).
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { an, sdMit, schicht, MA, NAME, TAG, leererBefund } from "./_welt.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { zuschlagGeschlossenerMonat, zuschlagMonatRefus, regelSpurWartet, useZuschlagMonatSchutz } from "../../modules/lohn/zuschlagMonatSchutz.js";
import { geprueftSchreiben } from "../../modules/lohn/stammdatenRueckleser.js";

const ZU = ["2026-11", "2026-12"], sd = sdMit(), regeln = sd.zuschlaege.regeln;
const so = regeln.findIndex((r) => r.name === "Sonntagszuschlag");
const mit = (patch, i = so) => regeln.map((r, x) => (x === i ? { ...r, ...patch } : r));

describe("le mois clos qu'une règle changerait", () => {
  beforeEach(() => an());
  it("« gültig ab » du dimanche posé au 31.12. : le Nachweis de décembre passerait de 248 € à 168 € — refusé", () => {
    const neu = mit({ gueltigAb: "2026-12-31" }), e = [schicht(TAG(6), "07:00", "15:30", { maId: MA })];
    const summe = (r) => nachweisMonat({ monat: "2026-12", name: NAME, sd: { ...sd, zuschlaege: { ...sd.zuschlaege, regeln: r } }, einsaetze: e, ist: {}, befund: leererBefund(), kategorien: [] }).lohnkosten.gesamt;
    expect([summe(regeln), summe(neu)]).toEqual([248, 168]);
    expect(zuschlagGeschlossenerMonat(regeln, neu, ZU)).toBe("2026-11");
    expect(zuschlagMonatRefus(regeln, neu, ZU)).toMatch(/geschlossenen Monat 2026-11/);
  });
  it("taux, Aktiv, suppression, fenêtre : refusés ; nom, Lohnart, règle inactive, nouvelle version après les mois clos : libres", () => {
    for (const neu of [mit({ proz: 30 }), mit({ proz: "" }), mit({ aktiv: false }), regeln.filter((_, i) => i !== so)]) expect(zuschlagGeschlossenerMonat(regeln, neu, ZU)).toBe("2026-11");
    const nz = regeln.findIndex((r) => r.typ === "nacht" && r.gueltigAb); expect(zuschlagGeschlossenerMonat(regeln, mit({ von: "20:00" }, nz), ZU)).toBe("2026-11");
    for (const neu of [mit({ lohnart: 8199 }), mit({ proz: String(regeln[so].proz) }), [...regeln, { id: "n", name: "Neuer Zuschlag", proz: 10, typ: "nacht", von: "22:00", bis: "06:00", aktiv: false }],
      [...regeln, { ...regeln[so], id: "v2", proz: 60, gueltigAb: "2027-01-01" }]]) expect(zuschlagGeschlossenerMonat(regeln, neu, ZU)).toBe("");
    expect(zuschlagGeschlossenerMonat(regeln, mit({ proz: 30 }), [])).toBe("");
  });
  it("mois clos pas lus : rien qui paie ne change, et la raison est dite ; un numéro de Lohnart reste libre", () => {
    expect(zuschlagMonatRefus(regeln, mit({ proz: 30 }), "fehler")).toMatch(/nicht gelesen/);
    expect(zuschlagMonatRefus(regeln, mit({ proz: 30 }), null)).toMatch(/werden gelesen/);
    expect(zuschlagMonatRefus(regeln, mit({ lohnart: 8199 }), "fehler")).toBe("");
  });
});

describe("à l'écran", () => {
  let schutz; const toast = vi.fn(), setStammdaten = vi.fn(() => Promise.resolve()), spur = vi.fn();
  const Schirm = () => { schutz = useZuschlagMonatSchutz({ sd, setStammdaten, toast }); return null; };
  const spurSchreiben = () => { if (regelSpurWartet("zuschlag_regel_geaendert", spurSchreiben)) return; spur(); };
  const neu = (r) => ({ ...sd, zuschlaege: { ...sd.zuschlaege, regeln: r } }), gleich = () => new Promise((r) => setTimeout(r, 0));
  beforeEach(() => {
    an(); vi.clearAllMocks(); const qc = new QueryClient();
    qc.setQueryData(["abschluss"], Object.fromEntries(ZU.map((m) => [m, { status: "geschlossen" }])));
    renderToStaticMarkup(<QueryClientProvider client={qc}><Schirm /></QueryClientProvider>);
  });
  it("refus : rien d'écrit, un seul message pour deux frappes, aucune trace « geändert » ; la suivante, permise, laisse la sienne", async () => {
    schutz.schreiben(neu(mit({ proz: 3 }))); const r = schutz.schreiben(neu(mit({ proz: 30 })));
    const ok = vi.fn(); expect(await geprueftSchreiben(r, () => true, { ok, toast })).toBe("abgelehnt");
    spurSchreiben(); await gleich();
    expect(setStammdaten).not.toHaveBeenCalled(); expect(ok).not.toHaveBeenCalled(); expect(spur).not.toHaveBeenCalled(); expect(toast).toHaveBeenCalledTimes(1);
    spurSchreiben(); schutz.schreiben(neu(mit({ lohnart: 8199 }))); await gleich();
    expect(setStammdaten).toHaveBeenCalledTimes(1); expect(spur).toHaveBeenCalledTimes(1);
  });
});

describe("les deux écrans passent par la garde", () => {
  it("Konditionen (setRegel et les taux du Nachweis) et l'éditeur du Lohn-Monat", () => {
    const L = fs.readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8"), A = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const K = L.slice(L.indexOf("function KonditionenTab("), L.indexOf("export default function LohnBereich")), Z = A.slice(A.indexOf("function ZuschlagConfig("), A.indexOf("function printEinsatzplan("));
    expect(K.match(/regelSchutz\.schreiben\(/g)).toHaveLength(3);   // 25.12 : + « Regel speichern » (der Entwurf unter zwilling:folgen_vor_geste_1224), durch dieselbe Wache
    expect(K).toMatch(/geprueftSchreiben\(regelSchutz\.schreiben\(\{ \.\.\.sdJetzt\.current, zuschlaege: \{/);
    expect(Z.match(/regelSchutz\.schreiben\(/g)).toHaveLength(2);   // 25.12 : 3 — l'enregistrement du brouillon « Speichern » passe aussi par la garde
    expect(K).not.toMatch(/setStammdatenF?\([^)]*\{ \.\.\.sd(?:Jetzt\.current)?, zuschlaege: \{[^}]*regeln/);
  });
});
