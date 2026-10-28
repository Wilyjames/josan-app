// ============================================================
//  R3.4 · 27.10.2026 — P5 (Client) : EIN EINTRAG IN JEDER DOMÄNE → LÖSCHEN →
//  ÜBERALL 0.
//  Inhaber-Order: « en retirant une Baustelle tout ce qui concerne la
//  Baustelle doit être également supprimé. Je dis bien tout. »
//  Jede Domäne, die der Inventar-RENDU nennt, bekommt einen Eintrag der Ziel-
//  Baustelle (per Name, per Kasten-Position, per Schicht-ID) und einen des
//  Nachbarn. Danach:
//   ① in keinem Speicher steht die Ziel-Baustelle mehr — außer in den
//     benannten Ausnahmen: Archive (Dokumente `archiviert`, Akten- und
//     Auditmappen-Register MARKIERT), das Löschjournal selbst, und Material
//     noch draußen (S77: markiert, Rückgabe fällig) ;
//   ② jeder Nachbar-Eintrag ist noch da (Anzahl unverändert), und wo er eine
//     Position trägt, zeigt sie auf seinen Kasten (nachgerückt) ;
//   ③ nach einem zweiten Lesen derselben Woche ist die Baustelle nicht zurück.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, sGet, sSet, setDemo, setGlobalDemo } from "../storage.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const W = "05.10-11.10.26";
const ZIEL = "( R34 ) Zielbaustelle";
const NACHBAR = "( R34 ) Nachbarbaustelle";
const block = (titel, sid) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: d === 0 ? "07:00 - 15:00" : "", kunde: "K", anr: "", ln: "", lo: "", re: "", status: "", sid: d === 0 ? sid : "" })),
  pers: [], mat: [] });
const woche = () => ({ tag: W, monday: "2026-10-05T00:00:00.000Z",
  blocks: [block("( R34 ) Vorne", "s-v"), block(ZIEL, "s-z"), block(NACHBAR, "s-n")] });

const SAAT = {
  "state:ln": { [`${W}|1`]: { nr: "LN-Z", baustelle: ZIEL }, [`${W}|2`]: { nr: "LN-N", baustelle: NACHBAR } },
  "state:lohn": [{ id: "l1", baustelle: ZIEL }, { id: "l2", baustelle: NACHBAR }],
  "state:statistik_befunde": { befunde: [{ id: "b1", baustelle: ZIEL }, { id: "b2", baustelle: NACHBAR }] },
  "state:statistik_entscheidungen": { entscheidungen: [{ id: "e1", baustelle: ZIEL }, { id: "e2", baustelle: NACHBAR }] },
  "state:unterkunft_entscheidungen": { entscheidungen: [{ id: "u1", baustelle: ZIEL }, { id: "u2", baustelle: NACHBAR }],
    kandidaten: [{ id: "k1", baustelle: ZIEL }, { id: "k2", baustelle: NACHBAR }] },
  "state:fahrgemeinschaft_papierkorb": [{ id: "f1", baustelle: ZIEL }, { id: "f2", baustelle: NACHBAR }],
  "state:baustellenfotos_papierkorb": [{ id: "p1", baustelleKey: `${W}|1`, name: "ZIEL-Foto" }, { id: "p2", baustelleKey: `${W}|2`, name: "NACHBAR-Foto" }],
  "state:lnanfragen": [{ id: "a1", key: `${W}|1`, tag: W, bi: 1, titel: ZIEL }, { id: "a2", key: `${W}|2`, tag: W, bi: 2, titel: NACHBAR }],
  "state:sakrakanal": { messages: [{ id: "m1", schichtRef: { weekTag: W, bi: 1, tag: 0, baustelle: ZIEL } },
    { id: "m2", schichtRef: { weekTag: W, bi: 2, tag: 0, baustelle: NACHBAR } }] },
  "state:nichtkonformitaeten": [{ id: "n1", ziel: { art: "baustelle", id: ZIEL } }, { id: "n2", ziel: { art: "baustelle", id: NACHBAR } }],
  "state:dossiers": [{ id: "d1", fakt: { baustelle: ZIEL } }, { id: "d2", fakt: { baustelle: NACHBAR } }],
  "state:ketten": [{ id: "c1", kontext: { weekTag: W, block: 1, baustelleKey: `${W}|1`, baustelle: ZIEL } },
    { id: "c2", kontext: { weekTag: W, block: 2, baustelleKey: `${W}|2`, baustelle: NACHBAR } }],
  "state:ln_postfach": { kwAbschluesse: [{ kw: "KW41" }],
    erwartungen: [{ id: "erw:s-z", sid: "s-z", baustelleKey: `${W}|1` }, { id: "erw:s-n", sid: "s-n", baustelleKey: `${W}|2` }],
    ausnahmen: [{ id: "aus:s-z", sid: "s-z" }, { id: "aus:s-n", sid: "s-n" }] },
  "state:zeitbefunde": { "s:s-z|p:Max": { sid: "s-z", ort: { weekTag: W, bi: 1 }, name: "ZIEL-Befund" },
    "s:s-n|p:Ida": { sid: "s-n", ort: { weekTag: W, bi: 2 }, name: "NACHBAR-Befund" } },
  "state:akten": { eintraege: [{ nummer: 7, baustelle: ZIEL }, { nummer: 8, baustelle: NACHBAR }] },
  "state:auditmappen": [{ id: "am1", baustellen: [{ name: ZIEL }, { name: NACHBAR }] }],
  "state:dokumente": [{ id: "dz", vorlage: "leistungsnachweis", zustand: "gesendet", baustelle: `${W}|1`, verlauf: [], titel: "ZIEL-Dok" },
    { id: "dn", vorlage: "leistungsnachweis", zustand: "Entwurf", baustelle: `${W}|2`, verlauf: [], titel: "NACHBAR-Dok" }],
};
// Wo die Ziel-Baustelle bleiben DARF, und in welcher Form.
const AUSNAHMEN = {
  "state:akten": (v) => v.eintraege.find((e) => e.nummer === 7).baustelleEntfallen,
  "state:auditmappen": (v) => v[0].baustellen.find((b) => b.name === ZIEL).baustelleEntfallen,
  "state:dokumente": (v) => v.find((d) => d.id === "dz").zustand === "archiviert",
};
const JOURNAL = /^(state:baustelle_delete_audit|state:kaskade_journal|state:eventlog|state:verlauf|verlauf:|state:dateien_archiv|state:dateien_status)/;
const zielSpuren = (v) => (JSON.stringify(v).match(/Zielbaustelle|ZIEL-|s-z/g) || []).length;
const nachbarSpuren = (v) => (JSON.stringify(v).match(/Nachbarbaustelle|NACHBAR-|s-n/g) || []).length;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  for (const [k, v] of Object.entries(SAAT)) await sSet(k, v);
});

describe("R3.4 P5 · jede Domäne → 0", () => {
  it("① + ② Ziel überall weg (außer benannten Archiven), Nachbar überall da und nachgerückt", async () => {
    const plan = baustellenLoeschplan([woche()], { weekTag: W, bi: 1, baustelle: ZIEL });
    await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "master", grund: "R34 Bank" });
    const reste = [];
    for (const k of Object.keys(SAAT)) {
      const v = await sGet(k, null);
      if (AUSNAHMEN[k]) { expect(AUSNAHMEN[k](v), k).toBeTruthy(); continue; }
      if (zielSpuren(v)) reste.push(k);
      expect(nachbarSpuren(v), "Nachbar in " + k).toBe(nachbarSpuren(SAAT[k]));
    }
    expect(reste).toEqual([]);
    // alle übrigen Speicher (die die Kaskade selbst schreibt) tragen das Ziel nur im Journal
    const fremd = Object.keys(MEM).filter((k) => !SAAT[k] && !JOURNAL.test(k.replace(/^demo:/, "")) && zielSpuren(MEM[k]));
    expect(fremd).toEqual([]);
    // Positionen folgen ihrem Kasten (Nachbar war bi 2 → jetzt 1)
    expect((await sGet("state:lnanfragen"))[0]).toEqual({ id: "a2", key: `${W}|1`, tag: W, bi: 1, titel: NACHBAR });
    expect((await sGet("state:sakrakanal")).messages[0].schichtRef.bi).toBe(1);
    expect((await sGet("state:ketten"))[0].kontext).toEqual({ weekTag: W, block: 1, baustelleKey: `${W}|1`, baustelle: NACHBAR });
    expect((await sGet("state:zeitbefunde"))["s:s-n|p:Ida"].ort).toEqual({ weekTag: W, bi: 1 });
    expect((await sGet("state:ln_postfach")).kwAbschluesse).toEqual([{ kw: "KW41" }]);
    expect((await sGet("state:dokumente")).find((d) => d.id === "dn").baustelle).toBe(`${W}|1`);
  });

  it("③ ein zweiter Lauf auf dieselben Wochen ändert nichts mehr (idempotent)", async () => {
    const plan = baustellenLoeschplan([woche()], { weekTag: W, bi: 1, baustelle: ZIEL });
    await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "master" });
    const nach = Object.fromEntries(await Promise.all(Object.keys(SAAT).map(async (k) => [k, JSON.stringify(await sGet(k, null))])));
    const w2 = woche(); w2.blocks.splice(1, 1);
    await baustelleSidecarsLoeschen(baustellenLoeschplan([w2], { baustellen: [ZIEL] }), { wer: "Bank", drole: "master", wiederaufnahme: true });
    for (const k of Object.keys(SAAT)) if (!AUSNAHMEN[k]) expect(JSON.stringify(await sGet(k, null)), k).toBe(nach[k]);
  });
});
