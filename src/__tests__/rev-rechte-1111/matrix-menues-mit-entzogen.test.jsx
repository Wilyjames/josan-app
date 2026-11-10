// ============================================================
//  REV-RECHTE-1111 · D2 (TRANCHÉ, délégation du 10.11) : « Alle Rechte » — wer
//  ein Leserecht entzieht, erfährt, welche Menüs der Server mitgenommen hat
//  (rechte_setzen : « un droit lu retiré emporte les menus qui en dépendent »).
//  Vorher : der Toast sagte nur « entzogen » ; das Menü war still weg.
//  Nur Auskunft : kein Recht wird anders gesetzt als vorher.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("../mod-rechte-1111/spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("../mod-rechte-1111/spiel.js")).josanWahlSpiel());

const { default: RechteMatrix } = await import("../../modules/rechte/RechteMatrix.jsx");
const { DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { rollenMitRecht, rechteLaden } = await import("../../lib/rechte.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { MODUL_KARTE } = await import("../../lib/rechteModulKarte.js");
const { rendern, anker, neuesSpiel, kurz } = await import("../mod-rechte-1111/spiel.js");
const { welt, leeren } = await import("./welt.js");

const R = "teamleiter";
let server, toasts, fall;
const spiel = () => rendern(RechteMatrix, { supabase: server.supabase, rolleStart: R, c15Scharf: [], toast: (t, k) => toasts.push([t, k]) });

beforeAll(leeren); afterAll(leeren);
beforeEach(async () => {
  neuesSpiel(); toasts = [];
  server = await welt();
  // der Server wie rechte_setzen : ein entzogenes Leserecht nimmt die Menüs mit, die es lesen
  const rpc = server.supabase.rpc;
  server.supabase.rpc = (n, a) => rpc(n, a).then((res) => {
    for (const z of a.p_aenderungen) if (!z.an) {
      const menues = Object.entries(MODUL_KARTE).filter(([, m]) => m.liest.includes(z.recht)).map(([v]) => "ansicht." + v);
      server.zeilen = server.zeilen.filter((x) => !(x.rolle === z.rolle && menues.includes(x.permission)));
    }
    return res;
  });
  // ein Leserecht, das nur der Server-Katalog kennt (wie plan.select), mit seinen Menüs beim Teamleiter
  const hat = (r) => rollenMitRecht(r).includes(R);
  fall = null;
  for (const [, m] of Object.entries(MODUL_KARTE)) for (const p of m.liest) {
    if (fall) continue;
    const menues = Object.entries(MODUL_KARTE).filter(([v, x]) => x.liest.includes(p) && hat("ansicht." + v) && v !== "konto").map(([v]) => v);
    if (menues.length) fall = { recht: p, menues };
  }
  if (fall) {
    server.katalog.push({ recht: fall.recht, art: "lesen", gruppe: "Testwelt", label: "Erfunden lesen", erklaerung: "x", standard: [R, "chefin"], unentziehbar: [] });
    server.zeilen.push({ rolle: DROLE_ZU_ROLLE[R], permission: fall.recht }, { rolle: DROLE_ZU_ROLLE.chefin, permission: fall.recht });
    await rechteLaden(server.supabase);
  }
  expect(fall, "ein Leserecht des Teamleiters, an dem ein Menü hängt").toBeTruthy();
});

describe("REV-RECHTE-1111 · D2 der Toast nennt die mitentzogenen Menüs", () => {
  it("Leserecht entziehen → Toast « Menüs mit entzogen: … » mit dem Namen jedes weggefallenen Menüs", async () => {
    spiel(); await kurz(); const k = spiel();
    await anker(k, `recht.${fall.recht}.${R}`).props.onChange({ target: { checked: false } });
    expect(server.rufe.map((r) => r.aenderungen), "genau eine Zeile an den Server, wie vorher").toEqual([[{ rolle: DROLE_ZU_ROLLE[R], recht: fall.recht, an: false }]]);
    expect(toasts).toHaveLength(1);
    const [t, art] = toasts[0];
    expect(art).toBeUndefined();
    expect(t).toContain("entzogen");
    expect(t).toContain("Menüs mit entzogen:");
    const label = (v) => rechteKatalog().find((x) => x.recht === "ansicht." + v).label;
    for (const v of fall.menues) expect(t).toContain(label(v));
  });

  it("Recht geben → kein Menü-Satz ; Fehler → Fehlertoast wie vorher", async () => {
    spiel(); await kurz(); let k = spiel();
    const frei = rechteKatalog().find((e) => e.art === "sonder" && e.recht !== "rechte.write" && !rollenMitRecht(e.recht).includes(R));
    await anker(k, `recht.${frei.recht}.${R}`).props.onChange({ target: { checked: true } });
    expect(toasts[0][0]).toContain("erlaubt");
    expect(toasts[0][0]).not.toContain("Menüs");
    server.supabase.rpc = () => Promise.resolve({ data: null, error: { message: "Nein." } });
    k = spiel();
    await anker(k, `recht.${fall.recht}.${R}`).props.onChange({ target: { checked: false } });
    expect(toasts[1]).toEqual(["Nein.", "err"]);
  });
});
