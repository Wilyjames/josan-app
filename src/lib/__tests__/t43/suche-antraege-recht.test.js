// ============================================================
//  T43 (file commune, validée par le propriétaire 12.11) — RECHERCHE GLOBALE :
//  LES ANTRÄGE SELON LE DROIT DE LECTURE (A.chef-lib).
//  src/lib/globalSuche.js (l.154 aujourd'hui) rendait les Anträge de TOUT LE MONDE à
//  tout profil qui porte la vue « antr ». Derrière l'interrupteur AUS
//  read_from["suche:antraege_recht"], la loupe applique la règle de l'écran :
//  `sichtbarTyp(drole, typ)` (modules/antraege/logic.js) voit tout le type ; sinon,
//  seulement les siens (`mitarbeiterId`, comme `antraegeVon`).
//   ① AUS (défaut) : la loupe d'aujourd'hui, à l'identique ;
//   ② AN, Mitarbeiter : il ne trouve que SES Anträge ;
//   ③ AN, Verwaltung : elle trouve ceux de tous ;
//   ④ AN, appelant sans drole ni mitarbeiterId : aucun (jamais « tous » par défaut) ;
//   ⑤ l'interrupteur se lit dans la carte app_config.
//  DONNÉES INVENTÉES (personas de démo).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
const KARTE = vi.hoisted(() => ({ werte: {} }));
vi.mock("../../../data/backendFlag.js", async (echt) => ({ ...(await echt()), schalterAn: (k) => KARTE.werte[k] === "an" }));
import { sucheAlles, ANTRAEGE_RECHT_SCHALTER } from "../../globalSuche.js";

const A = [
  { id: "a1", mitarbeiterId: "m-demo-1", name: "VT2609 Mitarbeiter (Demo)", typ: "sonstiges", detail: "Ersatzteil Kiste" },
  { id: "a2", mitarbeiterId: "m-demo-2", name: "VT2609 Kollege (Demo)", typ: "sonstiges", detail: "Ersatzteil Werkzeug" },
];
const suche = (o) => sucheAlles("Ersatzteil", { antraege: A, allow: ["antr"], antraegeNurAntr: false, ...o })
  .filter((t) => /Antrag/.test(t.typ || t.art || t.kategorie || JSON.stringify(t)));
const namen = (l) => l.map((t) => JSON.stringify(t)).map((s) => (s.includes("Kollege") ? "kollege" : "ich")).sort();
afterEach(() => { KARTE.werte = {}; });

describe("T43 · recherche globale : les Anträge selon le droit de lecture", () => {
  it("le nom de l'interrupteur", () => expect(ANTRAEGE_RECHT_SCHALTER).toBe("suche:antraege_recht"));
  it("① AUS (carte vide) : la loupe d'aujourd'hui — un Mitarbeiter trouve les DEUX", () => {
    expect(namen(suche({ drole: "mitarbeiter", mitarbeiterId: "m-demo-1" }))).toEqual(["ich", "kollege"]);
  });
  it("② AN, Mitarbeiter : seulement les siens", () => {
    KARTE.werte = { [ANTRAEGE_RECHT_SCHALTER]: "an" };
    expect(namen(suche({ drole: "mitarbeiter", mitarbeiterId: "m-demo-1" }))).toEqual(["ich"]);
  });
  it("③ AN, Verwaltung : ceux de tous", () => {
    KARTE.werte = { [ANTRAEGE_RECHT_SCHALTER]: "an" };
    expect(namen(suche({ drole: "verwaltung", mitarbeiterId: null }))).toEqual(["ich", "kollege"]);
  });
  it("④ AN, appelant sans drole ni mitarbeiterId : aucun", () => {
    KARTE.werte = { [ANTRAEGE_RECHT_SCHALTER]: "an" };
    expect(suche({})).toEqual([]);
  });
  it("⑤ booléen de l'appelant (banc) et valeur « ein » : la carte n'allume que « an »", () => {
    expect(namen(suche({ antraegeRecht: true, drole: "mitarbeiter", mitarbeiterId: "m-demo-2" }))).toEqual(["kollege"]);
    KARTE.werte = { [ANTRAEGE_RECHT_SCHALTER]: "ein" };
    expect(namen(suche({ drole: "mitarbeiter", mitarbeiterId: "m-demo-1" }))).toEqual(["ich", "kollege"]);
  });
});
