// ============================================================
//  SMART-FIN-1121 · LOT 9 — QUATRE ORDRES DE BUREAU QUE JOSAN NE LISAIT PAS.
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026) et mesuré
//  par JA1 (`josan-16` : « handeln 3/16 — nicht als Auftrag gelesen ») :
//  « Lege den Nachtrag an », « Weise Berta Muster die Aufgabe zu », « Weise
//  Berta Muster ein Fahrzeug zu », « Stell die Fahrgemeinschaft für morgen
//  zusammen » ne sont pas des ordres. Josan cite un manuel, ou rien.
//
//  CE QUE LE BANC TIENT. Sous l'ajout nommé « buero » (demandé par l'hôte
//  derrière la clé `josan:buero_auftraege_1121`), la grammaire lit deux objets
//  de plus (Aufgabe, Fahrgemeinschaft) et AUCUN verbe de plus (« lege … an »,
//  « stell … zusammen » sont déjà `bereite_vor`, « weise … zu » déjà
//  `ordne_zu` — constaté en écrivant le correctif, le banc rouge en supposait
//  trois) ; le catalogue porte quatre ordres « zeigen » qui OUVRENT l'écran où
//  le geste se fait. Josan n'écrit rien : la personne agit sur
//  l'écran. Sans l'ajout : la lecture et le catalogue d'hier, au caractère près.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesen } from "../grammatik.js";
import { auftragAusSatz } from "../auftragAusSatz.js";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { TUER, TUEREN_VORHANDEN, AUFTRAG_IDS, BUERO_ZUSATZ, BUERO_AUFTRAEGE_SCHALTER, bueroAuftraegeAn } from "../auftragKatalog.js";
import { STUFE, brauchtJa } from "../auftraege.js";

const HOST = Object.freeze(Object.fromEntries(TUEREN_VORHANDEN.map((t) => [t, () => null])));
const WOERTER = { personen: ["Berta Muster"], baustellen: ["Musterstadt Nord"] };
const mit = (satz) => auftragAusSatz(satz, { tueren: HOST, woerter: WOERTER, zusatz: [BUERO_ZUSATZ] });
const ohne = (satz) => auftragAusSatz(satz, { tueren: HOST, woerter: WOERTER });

/** phrase → [id de l'ordre, vue ouverte] */
const FAELLE = [
  ["Lege den Nachtrag an", "nachtrag-anlegen", "projekte"],
  ["Lege ein neues Projekt an", "nachtrag-anlegen", "projekte"],
  ["Nachtrag anlegen", "nachtrag-anlegen", "projekte"],
  ["Weise Berta Muster die Aufgabe zu", "aufgabe-zuweisen", "todos"],
  ["Lege eine Aufgabe für Berta Muster an", "aufgabe-zuweisen", "todos"],
  ["Weise Berta Muster ein Fahrzeug zu", "fahrzeug-zuweisen", "fzliste"],
  ["Stell die Fahrgemeinschaft für morgen zusammen", "fahrgemeinschaft-zusammenstellen", "fahrgemeinschaft"],
];
/** phrases d'hier : même ordre (ou même absence d'ordre) avec et sans l'ajout */
const GESTERN = [
  "Plane Berta Muster am Montag in Musterstadt Nord ein",
  "Erinnere Berta Muster an die Stunden",
  "Zeig mir das Fahrzeug",
  "Zeig mir den Auftrag",
  "Wie lege ich einen Nachtrag an?",
  "Wie weise ich ein Fahrzeug zu?",
  "Buche eine Unterkunft für Berta Muster",
  "Beantrage Urlaub vom 5. bis 9. Oktober",
  "Mach mir einen Kaffee",
  "Lege dich hin",
  "Stell dir vor",
  "Bereite den LN der KW 40 für Musterbahn vor",
  "Weise das Material zu",
];

describe("SMART-FIN-1121 · lot 9 — sans l'ajout : hier", () => {
  it("le nom de l'ajout", () => { expect(BUERO_ZUSATZ).toBe("buero"); });
  for (const [satz] of FAELLE) it(`« ${satz} » : pas un ordre`, () => { expect(ohne(satz)).toBeNull(); });
  it("le catalogue de base ne gagne aucun id", () => {
    for (const id of ["nachtrag-anlegen", "aufgabe-zuweisen", "fahrzeug-zuweisen", "fahrgemeinschaft-zusammenstellen"]) expect(AUFTRAG_IDS).not.toContain(id);
  });
});

describe("SMART-FIN-1121 · lot 9 — avec l'ajout : l'ordre ouvre l'écran du geste", () => {
  for (const [satz, id, view] of FAELLE) it(`« ${satz} » → ${id}, vue « ${view} »`, () => {
    const b = mit(satz);
    expect(b).not.toBeNull();
    expect(b.fehlt).toEqual([]);
    expect(b.auftrag.id).toBe(id);
    expect(b.auftrag.stufe).toBe(STUFE.ZEIGEN);
    expect(brauchtJa(b.auftrag.stufe)).toBe(false);
    const portes = b.auftrag.schritte.map((s) => s.porte);
    expect(portes.filter((p) => p !== TUER.LOG)).toEqual([TUER.GEH_ZU]);   // Josan n'écrit rien : il ouvre
    const s = b.auftrag.schritte.find((x) => x.porte === TUER.GEH_ZU);
    expect(s.args.view).toBe(view);
    expect(s.text).toMatch(/dort, von dir$/);
  });
  it("les phrases d'hier ne bougent pas : même résultat avec et sans l'ajout", () => {
    for (const satz of GESTERN) {
      const a = ohne(satz), m = mit(satz);
      expect(JSON.stringify(m && { id: m.auftrag && m.auftrag.id, fehlt: m.fehlt, schritte: m.auftrag && m.auftrag.schritte }), satz)
        .toBe(JSON.stringify(a && { id: a.auftrag && a.auftrag.id, fehlt: a.fehlt, schritte: a.auftrag && a.auftrag.schritte }));
    }
  });
  it("aucun verbe ne change : la lecture du verbe est celle d'hier, pour toute phrase", () => {
    for (const satz of [...GESTERN, ...FAELLE.map((f) => f[0]), "Wie verteile ich Aufgaben im Team?"]) {
      const a = lesen(satz, { woerter: WOERTER }), m = lesen(satz, { woerter: WOERTER, zusatz: [BUERO_ZUSATZ] });
      expect(m.verb, satz).toBe(a.verb);
    }
  });
  it("« zeig … Aufgaben » ouvre les Aufgaben, « zeig … Fahrgemeinschaft » les Fahrgemeinschaften (hier : un autre écran)", () => {
    const view = (b) => b.auftrag.schritte.find((x) => x.porte === TUER.GEH_ZU).args.view;
    expect(view(ohne("Wie verteile ich Aufgaben im Team?"))).toBe("stamm");
    expect(view(mit("Wie verteile ich Aufgaben im Team?"))).toBe("todos");
    expect(view(ohne("Zeig mir die Fahrgemeinschaft"))).toBe("plan");
    expect(view(mit("Zeig mir die Fahrgemeinschaft"))).toBe("fahrgemeinschaft");
    expect(view(ohne("Wie stelle ich eine Fahrgemeinschaft zusammen?"))).toBe("plan");
    expect(view(mit("Wie stelle ich eine Fahrgemeinschaft zusammen?"))).toBe("fahrgemeinschaft");
  });
  it("un verbe de l'ajout sans son objet n'est pas un ordre", () => {
    for (const satz of ["Lege dich hin", "Stell dir vor", "Weise ihn zurecht", "Lege das Dokument an"]) expect(mit(satz), satz).toBeNull();
  });
});

describe("SMART-FIN-1121 · lot 9 — la clé de l'hôte", () => {
  const CLE = "josan:buero_auftraege_1121";
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(BUERO_AUFTRAEGE_SCHALTER).toBe(CLE);
    try {
      for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
        _readFromFuerBank(k); expect(bueroAuftraegeAn(), JSON.stringify(k)).toBe(false);
      }
      _readFromFuerBank({ [CLE]: "an" }); expect(bueroAuftraegeAn()).toBe(true);
    } finally { _readFromFuerBank(null); }
  });
  it("l'écran ne demande l'ajout que sous la clé ; la demande d'hier (« antrag ») reste écrite telle quelle", () => {
    const src = readFileSync(new URL("../../../modules/assistent/components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(src).toContain('...(antragArtenAn() ? { zusatz: ["antrag"] } : {})');
    expect(src).toContain('...(bueroAuftraegeAn() ? { zusatz: [...(antragArtenAn() ? ["antrag"] : []), BUERO_ZUSATZ] } : {})');
    expect(src.split("BUERO_ZUSATZ").length - 1).toBe(2);   // l'import et cette seule demande
  });
});
