// ============================================================
//  R3.4 · 27.10.2026 — « BAUSTELLE LÖSCHEN = ALLES », P1 (Client).
//
//  Prod 27.10 (« ( FSG ) Karlsruhe ») : der Löschplan kannte nur die Wochen
//  am Schirm. Hier:
//   ① eine Löschung PER NAME liest die Wochen außerhalb des Fensters, entfernt
//     den Kasten auch dort und schreibt diese Woche selbst ;
//   ② der Nachbar-Kasten bleibt BYTE-IDENTISCH — sein Block, seine Magasins
//     (unter der neuen Nummer), in jeder Woche ;
//   ③ `state:dokumente` : die Fiche des gelöschten Kastens wird archiviert und
//     verlässt die Position, der Entwurf eines nachrückenden Kastens folgt ihm,
//     der Entwurf des gelöschten Kastens geht mit ;
//   ④ die Tabellen-Branche läuft VOR dem Lot (die Schlüssel des Nachbarn tragen
//     dann noch nicht die Nummer des gelöschten Kastens) ;
//   ⑤ eine unlesbare Woche hält alles an, bevor irgendetwas geschrieben wird ;
//   ⑦ P2: ein abgeschlossener Lohnmonat (Server-Lese-RPC) wird vor der Frage
//     genannt, und die Kaskade (auch ohne Schirm, z. B. SaatPanel) bricht vor
//     ihrer ersten Schreibung ab.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const reihe = vi.hoisted(() => ({ log: [], wochen: {}, unlesbar: new Set(), geschrieben: [], zuMonate: [] }));

vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (key, val, ...rest) => { reihe.log.push("sSet:" + key); return echt.sSet(key, val, ...rest); } };
});
vi.mock("../../data/repositories/planung.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.planungRepository);
  repo.listWeeks = async () => Object.keys(reihe.wochen);
  repo.writeWeek = async (tag, w) => { reihe.log.push("writeWeek:" + tag); reihe.geschrieben.push({ tag, w: JSON.parse(JSON.stringify(w)) }); };
  return { ...echt, planungRepository: repo,
    wochenLesen: async (tags) => tags.map((t) => (reihe.unlesbar.has(t) ? null : JSON.parse(JSON.stringify(reihe.wochen[t])))) };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom) => {
      reihe.log.push("rpc:" + nom);
      if (nom === "baustellen_loeschlauf_oeffnen") return { data: "11111111-2222-3333-4444-555555555555", error: null };
      if (nom === "baustelle_tabellen_loeschen") return { data: { zeilen: 3 }, error: null };
      if (nom === "baustelle_lohnmonate_gesperrt") return { data: reihe.zuMonate, error: null };
      if (nom === "baustelle_loeschen_vorschau") return { data: { simulation: true, gesperrt: reihe.zuMonate, details: { "id:schichten.baustelle_id": 4, "kasten:ln_kv_anfragen.kasten_key": 1 } }, error: null };
      // HOTFIX 06.11.2026 : la sonde rend un TEXTE, comme le vrai serveur — un `null` y est
      //  désormais une réponse illisible, qui arrête la cascade avant l'intention (audit prod H1.2).
      if (nom === "app_state_probe") return { data: "ok", error: null };
      return { data: null, error: null };
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, sGet, sSet, setDemo, setGlobalDemo } = await import("../storage.js");
const { baustellenLoeschplanAlle, baustellenLoeschplan, baustelleSidecarsLoeschen, KASKADE_WOCHEN_UNLESBAR, KASKADE_LOHNMONAT_ZU } = await import("../baustelleCascade.js");
const { setVerlaufAkteur } = await import("../verlauf.js");

const W1 = "05.10-11.10.26";   // am Schirm
const W2 = "12.10-18.10.26";   // außerhalb des Fensters
const ZIEL = "( R34 ) Karlsruhe";
const block = (titel, kunde) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: d === 0 ? "07:00 - 15:00" : "", kunde, anr: "", ln: "", lo: "", re: "", status: "" })),
  pers: [], mat: [] });
const woche = (tag, monday, bloecke) => ({ tag, monday, blocks: bloecke });
const A = block("Nachbar A", "Kunde A"), B = block("Nachbar B", "Kunde B"), C = block("Nachbar C", "Kunde C");
const fenster = () => [woche(W1, "2026-10-05T00:00:00.000Z", [A, block(ZIEL, "Kunde Z"), B])];
const LN = { [`${W1}|0`]: { fname: "a.pdf", nr: "LN-A" }, [`${W1}|1`]: { fname: "z.pdf", nr: "LN-Z" },
  [`${W1}|2`]: { fname: "b.pdf", nr: "LN-B" }, [`${W2}|0`]: { fname: "z2.pdf", nr: "LN-Z2" }, [`${W2}|1`]: { fname: "c.pdf", nr: "LN-C" } };
const DOKS = [
  { id: "d-z", vorlage: "leistungsnachweis", zustand: "gesendet", baustelle: `${W1}|1`, verlauf: [] },
  { id: "d-b", vorlage: "leistungsnachweis", zustand: "Entwurf", baustelle: `${W1}|2`, verlauf: [] },
  { id: "d-z2", vorlage: "leistungsnachweis", zustand: "Entwurf", baustelle: `${W2}|0`, verlauf: [] },
  { id: "d-c", vorlage: "leistungsnachweis", zustand: "Entwurf", baustelle: `${W2}|1`, verlauf: [] },
  { id: "d-a", vorlage: "leistungsnachweis", zustand: "gesendet", baustelle: `${W1}|0`, verlauf: [] },
];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  reihe.log = []; reihe.geschrieben = []; reihe.unlesbar = new Set(); reihe.zuMonate = [];
  // HOTFIX 06.11.2026 (audit prod H1.1) : le chemin SaatPanel ne déclare aucun rôle — la cascade
  //  juge celui de la SESSION, et un rôle inconnu est un refus. La session du banc porte le sien.
  setVerlaufAkteur({ name: "Bank", drole: "master" });
  reihe.wochen = { [W1]: fenster()[0], [W2]: woche(W2, "2026-10-12T00:00:00.000Z", [block(ZIEL, "Kunde Z"), C]) };
  await sSet("state:ln", LN);
  await sSet("state:dokumente", DOKS);
  reihe.log = [];
});

describe("R3.4 P1 · Kaskade über alle Wochen", () => {
  it("① + ② Woche außerhalb: Kasten weg, Woche geschrieben, Nachbarn byte-identisch", async () => {
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, baustelle: ZIEL });
    expect(plan.stopp).toBeUndefined();
    expect(plan.zaehlung).toBe("\nServer: 5 Einträge in 2 Tabellen (schichten 4, ln_kv_anfragen 1)");
    expect(plan.ausserhalb).toEqual([W2]);
    expect(plan.refs.map((r) => r.key)).toEqual([`${W1}|1`, `${W2}|0`]);
    await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "master" });
    expect(reihe.geschrieben.map((g) => g.tag)).toEqual([W2]);
    expect(JSON.stringify(reihe.geschrieben[0].w.blocks)).toBe(JSON.stringify([C]));
    const ln = await sGet("state:ln", {});
    expect(ln).toEqual({ [`${W1}|0`]: LN[`${W1}|0`], [`${W1}|1`]: LN[`${W1}|2`], [`${W2}|0`]: LN[`${W2}|1`] });
    expect(JSON.stringify(ln[`${W1}|1`])).toBe(JSON.stringify(LN[`${W1}|2`]));
    expect(JSON.stringify(ln[`${W2}|0`])).toBe(JSON.stringify(LN[`${W2}|1`]));
  });

  it("③ Dokumente: archiviert und aus der Position, Entwurf folgt seinem Kasten", async () => {
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, baustelle: ZIEL });
    await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "master" });
    const d = Object.fromEntries((await sGet("state:dokumente", [])).map((x) => [x.id, x]));
    expect(d["d-z"].zustand).toBe("archiviert");
    expect(d["d-z"].baustelle).toBe(`entfallen:${W1}|1`);
    expect(d["d-z"].baustelleEntfallen.key).toBe(`${W1}|1`);
    expect(d["d-b"].baustelle).toBe(`${W1}|1`);
    expect(d["d-c"].baustelle).toBe(`${W2}|0`);
    expect(d["d-z2"]).toBeUndefined();
    expect(JSON.stringify(d["d-a"])).toBe(JSON.stringify(DOKS[4]));
    // nichts mehr am Platz des gelöschten Kastens außer dem Nachrücker
    expect(Object.values(d).filter((x) => x.baustelle === `${W1}|1`).map((x) => x.id)).toEqual(["d-b"]);
  });

  it("④ baustelle_tabellen_loeschen läuft vor dem Lot", async () => {
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, baustelle: ZIEL });
    await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "master" });
    const rpc = reihe.log.indexOf("rpc:baustelle_tabellen_loeschen");
    const lot = reihe.log.indexOf("sSet:state:ln");
    expect(rpc).toBeGreaterThan(-1);
    expect(lot).toBeGreaterThan(rpc);
    expect(reihe.log.indexOf("writeWeek:" + W2)).toBeGreaterThan(lot);
  });

  it("⑤ eine unlesbare Woche: Stopp vor jeder Schreibung", async () => {
    reihe.unlesbar.add(W2);
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, baustelle: ZIEL });
    expect(plan.stopp).toContain(KASKADE_WOCHEN_UNLESBAR);
    expect(plan.refs).toEqual([]);
    expect(reihe.log).toEqual([]);
  });

  it("⑥ eine Zeile (bis) liest keine anderen Wochen", async () => {
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, bis: [1] });
    expect(plan.ausserhalb).toEqual([]);
    expect(plan.refs.map((r) => r.key)).toEqual([`${W1}|1`]);
  });

  it("⑦ P2 Lohnmonat zu: Stopp vor der Frage, Kaskade bricht vor jeder Schreibung ab", async () => {
    reihe.zuMonate = ["2026-09"];
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, baustelle: ZIEL });
    expect(plan.stopp).toContain(KASKADE_LOHNMONAT_ZU);
    expect(plan.stopp).toContain("2026-09");
    reihe.log = [];
    // der SaatPanel-Weg: Plan ohne Schirm-Prüfung, direkt in die Kaskade
    const e = await baustelleSidecarsLoeschen(baustellenLoeschplan(fenster(), { baustellen: [ZIEL] }), { wer: "saat-panel" })
      .then(() => null, (x) => x);
    expect(e && e.verweigert).toBe(true);
    expect(e.lohnmonate).toEqual(["2026-09"]);
    expect(reihe.log.filter((x) => x.startsWith("sSet:") || x === "rpc:baustelle_tabellen_loeschen")).toEqual([]);
  });

  // 23.12 : l'Einsatzleitung a le droit d'effacer UNE LIGNE. L'app demandait pourtant au serveur le passage
  //  réservé à la direction, et réécrivait les Stammdaten : refus, après les chats et les fichiers.
  it("⑧ eine Zeile löschen als Einsatzleitung: kein Löschlauf, keine Stammdaten, kein Fehler", async () => {
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 1, bis: [1] });
    reihe.log = [];
    const erg = await baustelleSidecarsLoeschen(plan, { wer: "Test", drole: "einsatzleiter" });
    expect(erg.kaesten).toBe(1);
    expect(reihe.log).not.toContain("rpc:baustellen_loeschlauf_oeffnen");
    expect(reihe.log).not.toContain("rpc:baustellen_loeschlauf_schliessen");
    expect(reihe.log).not.toContain("sSet:app:stammdaten");
  });
});
