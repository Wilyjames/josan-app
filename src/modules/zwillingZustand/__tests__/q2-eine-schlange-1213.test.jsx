// ============================================================
//  Z1 · Q2 ligne 140 (13.12.2026) — « une seule file : celle du serveur » (clé zwilling:q2_konzept_1213, avec
//  zwilling:ein_zustand_1213). Monde inventé.
//   ① AUS (q2 absente) : la file d'étape 2 d'hier — locale + serveur fusionnés —, à l'octet ;
//   ② AN, serveur lu : la file est celle du serveur SEULE (aucun fait local qu'il n'a pas servi), mêmes identifiants,
//      même filtre d'atteignabilité ; la mesure locale est toujours publiée ;
//   ③ AN, serveur pas encore lu ou profil hors du compte : la file d'hier (aucun mélange) ;
//   ④ la porte de publication relit la file dès qu'elle a publié (AUS : la porte d'hier, aucune relecture).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});

import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { ZUSTAND_SCHALTER, zustandSetzen, zustandNurServer, zustandBeobachten, zustandJetztMelden, zustandTorSetzen, _zustandZuruecksetzen } from "../zustand.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";

const WELT = {
  jetzt: "2026-12-13T08:00:00.000Z", problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 3, belegeFehlen: 2, maNichtPlanbar: 1, todosUeberfaellig: 4, einweisungFehlt: [], kontrolleOffen: [],
  abwesenheitOffen: [], materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
};
const welt = () => ({ ...WELT });
const SERVER = { ich: ["einsatzleiter"], gelesenAm: "t", fakten: [
  { id: "netz:funktion_folge:abwesenheit_ersatz:k9#1", quelle: "netz", herkunft: "abwesenheit_ersatz", regel: "kette_schritt_wartet", titel: "Ersatz suchen", daten: { name: "Abwesenheit · Ersatz", nr: 1, anzahl: 2 }, frist: null, schwere: "orange" },
  { id: "ereignis:krankmeldung:schicht:s-0815", quelle: "ereignis", herkunft: "krankmeldung", regel: "krankmeldung", titel: "Krankmeldung: Schicht Mo neu besetzen", daten: {}, frist: null, schwere: "rot" },
  { id: "kompass:aufgabe_ueberfaellig", quelle: "kompass", herkunft: "aufgabe_ueberfaellig", regel: "aufgabe_ueberfaellig", titel: "Aufgabe überfällig", daten: { ziel: "todosall", anzahl: 4 }, frist: null, schwere: "rot" },
  { id: "kompass:aufgabe_ueberfaellig", quelle: "kompass", herkunft: "aufgabe_ueberfaellig", regel: "aufgabe_ueberfaellig", titel: "doppelt", daten: { ziel: "todosall" }, frist: null, schwere: "rot" },
] };
const an = (...k) => { KARTE.an = new Set(k); };

beforeEach(() => { KARTE.an = new Set(); _zustandZuruecksetzen(); });

describe("Q2 ligne 140 · une seule file", () => {
  it("① AUS : la file d'étape 2 d'hier (locale + serveur), à l'octet", () => {
    an(ZUSTAND_SCHALTER); zustandSetzen(SERVER);
    const hier = entscheidungenFuer("einsatzleiter", welt());
    for (const k of [[ZUSTAND_SCHALTER], [ZUSTAND_SCHALTER, "q2-mal-ecrite"]]) { an(...k); expect(entscheidungenFuer("einsatzleiter", welt())).toEqual(hier); }
    // hier contient des faits LOCAUX que le serveur n'a pas servis
    const serverIds = new Set(["netz:funktion_folge:abwesenheit_ersatz:k9#1", "ereignis:krankmeldung:schicht:s-0815", "aufgabe_ueberfaellig"]);
    expect(hier.some((e) => !serverIds.has(String(e.id).toLowerCase()))).toBe(true);
  });
  it("② AN, serveur lu : la file du serveur seule, sans doublon ; la mesure locale part toujours", () => {
    an(ZUSTAND_SCHALTER, Q2_SCHALTER); zustandSetzen(SERVER);
    const tor = vi.fn(async () => ({}));
    zustandTorSetzen(tor);
    const f = entscheidungenFuer("einsatzleiter", welt());
    expect(f.map((e) => e.id)).toEqual(["netz:funktion_folge:abwesenheit_ersatz:k9#1", "ereignis:krankmeldung:schicht:s-0815", "aufgabe_ueberfaellig"]);
    expect(f.every((e) => e.zwillingVia === "zustand")).toBe(true);
    expect(f.find((e) => e.id === "aufgabe_ueberfaellig").anzahl).toBe(4);
    expect(zustandBeobachten.geplant).toBe(true);   // la mesure de ce poste est retenue pour publication
  });
  it("③ AN, serveur pas lu ou profil hors du compte : la file d'hier, aucun mélange", () => {
    an(ZUSTAND_SCHALTER); zustandSetzen(null);
    const ohneServer = entscheidungenFuer("einsatzleiter", welt());
    an(ZUSTAND_SCHALTER, Q2_SCHALTER);
    expect(entscheidungenFuer("einsatzleiter", welt())).toEqual(ohneServer);
    zustandSetzen(SERVER);
    an(ZUSTAND_SCHALTER); const hierChef = entscheidungenFuer("chefin", welt());
    an(ZUSTAND_SCHALTER, Q2_SCHALTER);
    expect(entscheidungenFuer("chefin", welt())).toEqual(hierChef);
    expect(zustandNurServer("chefin", new Set(["lage"]))).toBe(null);
  });
  it("Kompass d'un profil sans « lage » ni la vue du fait : le fait du Kompass d'un autre poste n'entre pas", () => {
    zustandSetzen(SERVER);
    expect(zustandNurServer("einsatzleiter", new Set(["plan"])).map((e) => e.id)).toEqual(["netz:funktion_folge:abwesenheit_ersatz:k9#1", "ereignis:krankmeldung:schicht:s-0815"]);
  });
  it("④ la porte posée par useZwillingZustand : sous q2, relecture après la publication ; AUS, la porte d'hier (echtesRpc)", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../laden.js", import.meta.url), "utf8");
    const zeile = src.split("\n").find((l) => l.includes("zustandTorSetzen("));
    expect(zeile).toMatch(/zustandTorSetzen\(q2An\(\) \? nachMelden\(\) : echtesRpc\)/);
    const { nachMelden } = await import("../laden.js"), rufe = [], tor = nachMelden({ rpc: async (n) => { rufe.push(n); return { fakten: [], ich: ["chefin"] }; }, an: () => true });   // Z0 23.12 : la relecture part derrière la publication
    await tor("zwilling_fakten_melden", {}); await new Promise((f) => setTimeout(f, 5)); expect(rufe).toEqual(["zwilling_fakten_melden", "zwilling_fakten_lesen"]);
  });
});
