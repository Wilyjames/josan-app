// ============================================================
//  QCM LOS-N2 · Q-143 (ID W1K.2), zweite Hälfte — DIE NAHT.
//
//  Die Uhr auf dem Server ist die eine Hälfte (Migration 20261031122000,
//  Bank `w1k2-waechter-uhr-pglite`). Diese hier ist die andere: der Wächter
//  im Browser muss SCHWEIGEN, sobald der Server seine Familie führt.
//
//  WARUM DAS KEIN DETAIL IST. Beide Seiten bauen dieselbe Kennung
//  (`ks-beleg-mahnung:<beleg>:<stufe>`, `uk-bedarf:<leser>:<baustelle>`).
//  Liefen beide, stünde nicht nur dieselbe Mahnung zweimal da — `raeumeAuf`
//  der einen Seite ENTFERNT, was nicht in IHREM `soll` steht, also gerade
//  das, was die andere Seite eben gelegt hat. Zwei Besitzer einer Familie
//  sind schlimmer als keiner.
//
//  HEUTE FÜHRT DER SERVER KEINE FAMILIE: die Uhr ist aus, die Liste leer,
//  und jeder Wächter arbeitet wie zuvor. Diese Bank hält fest, dass die
//  Übergabe funktioniert, BEVOR sie stattfindet.
//
//  Das Depot hat weder jsdom noch testing-library — kein Banc kann einen
//  `useEffect` starten. Die REGEL ist darum rein und wird hier gespielt;
//  dass die Wächter sie an der richtigen Stelle fragen, wird an der Quelle
//  gelesen, wie es das Haus auch sonst tut (`n°453`, `w1g-notfall-glocke`).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";

//  `waechterUhr.js` führt zur echten Tür, also zu `supabase.js`, und die
//  setzt beim Laden `window.storage` (n°99). Im Knoten gibt es kein Fenster:
//  wir stellen eines hin, wie `lot522-notify-abweisung-gerendert` es tut, und
//  räumen es hinterher weg. Angerufen wird der Server nie — jede Prüfung
//  dieser Bank reicht ihre eigene Tür herein.
const altesFenster = globalThis.window;
if (!globalThis.window) globalThis.window = new EventTarget();
const U = await import("../../modules/notifications/waechterUhr.js");
afterAll(() => { globalThis.window = altesFenster; });

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8").replace(/\r\n/g, "\n");

beforeEach(() => { U.waechterUhrVergessen(); });

// ============================================================
describe("① die Regel: eine Familie, ein Besitzer", () => {
  const AN = { aktiv: true, uebernommen: ["ks-beleg-mahnung", "uk-bedarf"] };

  it("geführt heißt geführt", () => {
    expect(U.serverFuehrt(AN, U.WAECHTER_FAMILIEN.TANKBELEG)).toBe(true);
    expect(U.serverFuehrt(AN, U.WAECHTER_FAMILIEN.UK_BEDARF)).toBe(true);
  });

  it("was nicht in der Liste steht, bleibt beim Browser", () => {
    expect(U.serverFuehrt(AN, U.WAECHTER_FAMILIEN.UK_LEERSTAND)).toBe(false);
    expect(U.serverFuehrt(AN, U.WAECHTER_FAMILIEN.UK_FREIGABE)).toBe(false);
  });

  it("eine Liste unter einem Schalter, der UNTEN ist, führt nichts", () => {
    expect(U.serverFuehrt({ aktiv: false, uebernommen: ["ks-beleg-mahnung"] },
      U.WAECHTER_FAMILIEN.TANKBELEG)).toBe(false);
  });

  it("kein Stand, kein Name, kaputte Liste → der Browser führt", () => {
    for (const s of [null, undefined, {}, { aktiv: true }, { aktiv: true, uebernommen: "alles" }])
      expect(U.serverFuehrt(s, U.WAECHTER_FAMILIEN.TANKBELEG), JSON.stringify(s)).toBe(false);
    expect(U.serverFuehrt(AN, "")).toBe(false);
  });

  it("die vier Namen SIND die Präfixe der Kennungen — ein Wort für beide Seiten", () => {
    expect(Object.values(U.WAECHTER_FAMILIEN).sort())
      .toEqual(["ks-beleg-mahnung", "uk-bedarf", "uk-freigabe", "uk-leerstand"]);
    const sql = lies("../../../supabase/migrations/20261031122000_w1k2_waechter_uhr.sql");
    for (const f of Object.values(U.WAECHTER_FAMILIEN)) expect(sql, f).toContain(`'${f}'`);
  });
});

// ============================================================
describe("② die Tür, und ihr Gedächtnis", () => {
  it("ohne je eine Antwort führt der Browser alles", () => {
    expect(U.waechterUhrStandJetzt()).toEqual({ aktiv: false, uebernommen: [] });
  });

  it("sie fragt einmal und merkt sich die Antwort", async () => {
    let n = 0;
    const tor = async () => { n += 1; return { aktiv: true, uebernommen: ["uk-bedarf"] }; };
    expect(await U.waechterUhrLesen({ tor, jetztMs: () => 1000 })).toEqual({ aktiv: true, uebernommen: ["uk-bedarf"] });
    await U.waechterUhrLesen({ tor, jetztMs: () => 1000 + 60_000 });
    expect(n, "innerhalb des Fensters wird nicht erneut gefragt").toBe(1);
  });

  it("nach dem Fenster fragt sie wieder — ein Schalter, der umgelegt wird, kommt an", async () => {
    let antwort = { aktiv: false, uebernommen: [] };
    const tor = async () => antwort;
    await U.waechterUhrLesen({ tor, jetztMs: () => 0 });
    antwort = { aktiv: true, uebernommen: ["ks-beleg-mahnung"] };
    expect(await U.waechterUhrLesen({ tor, jetztMs: () => U.WAECHTER_UHR_FRISCH_MS + 1 }))
      .toEqual({ aktiv: true, uebernommen: ["ks-beleg-mahnung"] });
  });

  it("zwei Wächter zugleich stellen EINE Frage", async () => {
    let n = 0;
    const tor = async () => { n += 1; return { aktiv: true, uebernommen: [] }; };
    await Promise.all([U.waechterUhrLesen({ tor }), U.waechterUhrLesen({ tor }), U.waechterUhrLesen({ tor })]);
    expect(n).toBe(1);
  });

  it("eine Tür, die wirft, nimmt den Wächter nicht mit: der letzte Stand bleibt", async () => {
    await U.waechterUhrLesen({ tor: async () => ({ aktiv: true, uebernommen: ["uk-freigabe"] }), jetztMs: () => 0 });
    const s = await U.waechterUhrLesen({ tor: async () => { throw new Error("offline"); },
      jetztMs: () => U.WAECHTER_UHR_FRISCH_MS + 1 });
    expect(s).toEqual({ aktiv: true, uebernommen: ["uk-freigabe"] });
  });

  it("eine Antwort, die kein Stand ist, zählt als „der Browser führt“", async () => {
    expect(await U.waechterUhrLesen({ tor: async () => null })).toEqual({ aktiv: false, uebernommen: [] });
  });

  it("in der Demo und im Magazin-Modus wird der Server gar nicht erst gefragt", () => {
    const q = lies("../../modules/notifications/waechterUhr.js");
    expect(q).toMatch(/notificationsBackend\(\) !== "tables"[\s\S]{0,60}return WAECHTER_UHR_AUS/);
  });
});

// ============================================================
describe("③ die Wächter fragen, bevor sie läuten", () => {
  it("Kraftstoff: die Tankbeleg-Mahnung fragt die Uhr vor ihrem Tor", () => {
    const q = lies("../../modules/kraftstoff/components/KraftstoffWaechter.jsx");
    expect(q).toMatch(/from "\.\.\/\.\.\/notifications\/waechterUhr\.js"/);
    const i = q.indexOf("serverFuehrt(await waechterUhrLesen(), WAECHTER_FAMILIEN.TANKBELEG)");
    expect(i, "die Frage fehlt").toBeGreaterThan(0);
    expect(i, "sie steht NACH dem Tor — dann merkt sich das Tor einen Lauf, den es nie gab")
      .toBeLessThan(q.indexOf("tor.lauf(sollSignatur"));
    expect(q.slice(i, i + 120)).toMatch(/\breturn\b/);
  });

  it("Unterkunft: Leerstand, Bedarf und Freigabe fragen je für sich", () => {
    const q = lies("../../modules/unterkunft/components/UnterkunftWaechter.jsx");
    expect(q).toMatch(/from "\.\.\/\.\.\/notifications\/waechterUhr\.js"/);
    for (const f of ["UK_LEERSTAND", "UK_BEDARF", "UK_FREIGABE"])
      expect(q, f).toContain(`WAECHTER_FAMILIEN.${f}`);
    // Leerstand und Bedarf teilen EINE Lesung der Uhr, aber nicht ihr Urteil:
    // der Server kann die eine führen und die andere nicht.
    expect(q).toMatch(/const uhr = await waechterUhrLesen\(\);/);
    expect(q).toMatch(/!serverFuehrt\(uhr, WAECHTER_FAMILIEN\.UK_LEERSTAND\)/);
    expect(q).toMatch(/!serverFuehrt\(uhr, WAECHTER_FAMILIEN\.UK_BEDARF\)/);
  });

  it("und kein Wächter nennt eine Familie, die die Uhr nicht kennt", () => {
    const sql = lies("../../../supabase/migrations/20261031122000_w1k2_waechter_uhr.sql");
    for (const q of ["../../modules/kraftstoff/components/KraftstoffWaechter.jsx",
      "../../modules/unterkunft/components/UnterkunftWaechter.jsx"])
      for (const m of lies(q).matchAll(/WAECHTER_FAMILIEN\.(\w+)/g))
        expect(sql, m[1]).toContain(`'${U.WAECHTER_FAMILIEN[m[1]]}'`);
  });
});

// ============================================================
describe("④ heute ändert sich nichts", () => {
  it("die Uhr kommt aus und ohne geführte Familie auf die Welt", () => {
    const sql = lies("../../../supabase/migrations/20261031122000_w1k2_waechter_uhr.sql");
    expect(sql).toMatch(/aktiv\s+boolean not null default false/);
    expect(sql).toMatch(/uebernommen\s+text\[\] not null default '\{\}'::text\[\]/);
  });

  it("also läutet jeder Wächter wie zuvor", () => {
    expect(U.serverFuehrt({ aktiv: false, uebernommen: [] }, U.WAECHTER_FAMILIEN.TANKBELEG)).toBe(false);
    expect(U.serverFuehrt({ aktiv: true, uebernommen: [] }, U.WAECHTER_FAMILIEN.UK_BEDARF)).toBe(false);
  });
});
