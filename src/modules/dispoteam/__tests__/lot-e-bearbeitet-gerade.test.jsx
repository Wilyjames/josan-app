// ============================================================
//  11.11.2026 · LOT E — « <Vorname> bearbeitet gerade », GEMESSEN.
//
//  ZWEI (und drei) SIMULIERTE KLIENTEN : jeder ist eine eigene Instanz des
//  Speichers (bearbeitung.js, frisch geladen), verbunden durch ein Double von
//  Realtime Presence (`Nabe`) : track() ersetzt die eigene Nutzlast, jede
//  Bewegung geht als presenceState() an alle, die im Kanal SIND.
//   ① Erscheinen : Anna öffnet die Fiche → Ben sieht « Anna bearbeitet gerade »,
//      nur auf DIESER Fiche ; Anna sieht sich nicht selbst.
//   ② Ende : Anna schließt das Formular → der Hinweis geht ; Tab zu → ebenso.
//   ③ Erlöschen : 60 s ohne Takt (eingefrorener Tab) → weg, nach der Uhr des
//      EMPFÄNGERS ; mit Takt bleibt er über 60 s hinaus.
//   ④ Rechte : wer nicht im Kanal ist (Mitarbeiter — vom Server abgewiesen,
//      src/__tests__/w4/dispo-praesenz-kanal-pglite.test.js), erfährt nichts ;
//      und die Nutzlast nennt weder Fiche noch Art, nur einen Fingerabdruck.
//   ⑤ Null Kosten : niemand bearbeitet → keine Uhr, kein Feld.
//   ⑥ Der Hinweis selbst : role="status", der Satz, nichts ohne Bearbeiter.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

/** Realtime Presence, auf das Nötige reduziert. */
function nabe() {
  const drin = new Map();   // konto → { klient, meta | null }
  let ref = 0;
  const state = () => Object.fromEntries([...drin].filter(([, v]) => v.meta).map(([k, v]) => [k, [v.meta]]));
  const verteilen = () => { for (const [k, v] of drin) v.klient.b.bearbeitungAusKanal(state(), k); };
  return {
    beitreten(klient) { drin.set(klient.konto, { klient, meta: null }); },
    track(klient, nutzlast) { if (!drin.has(klient.konto)) return; drin.get(klient.konto).meta = { ...nutzlast, presence_ref: "r" + (++ref) }; verteilen(); },
    verlassen(klient) { drin.delete(klient.konto); verteilen(); },
    state,
  };
}

/** Ein Klient : eigener Speicher, und — wenn `imKanal` — der Kanal-Hook auf das Nötige reduziert
 *  (hooks.js : track(mitBearbeitung(nutzlast, meinB)) bei jedem Wechsel von meinB). */
async function klient(hub, konto, name, { imKanal = true } = {}) {
  vi.resetModules();
  const b = await import("../bearbeitung.js");
  const k = { konto, name, b, getrackt: [], eingefroren: false };
  const melden = () => { if (k.eingefroren) return; const n = b.mitBearbeitung({ name, ansicht: "fuhrpark", seit: "2026-11-11T08:00:00.000Z" }, b.meineBearbeitungJetzt()); k.getrackt.push(n); hub.track(k, n); };
  if (imKanal) { hub.beitreten(k); k.ab = b.meineBearbeitungAbonnieren(melden); melden(); }
  return k;
}

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T08:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });

describe("Lot E · « bearbeitet gerade » — zwei Klienten", () => {
  it("① Erscheinen : Ben sieht Anna auf DIESER Fiche, Anna sieht sich nicht ; ② Formular zu → weg", async () => {
    const hub = nabe();
    const anna = await klient(hub, "k-anna", "Anna Adler");
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    let geweckt = 0;
    ben.b.bearbeitungAbonnieren(() => { geweckt++; });
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);

    const zurueck = anna.b.bearbeitungBeginnen("fahrzeug", "fz-1");
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual(["Anna Adler"]);
    expect(ben.b.bearbeitetSatz(ben.b.bearbeiterVon("fahrzeug", "fz-1"))).toBe("Anna bearbeitet gerade");
    expect(geweckt).toBe(1);
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-2")).toEqual([]);          // eine andere Fiche
    expect(ben.b.bearbeiterVon("kunde", "fz-1")).toEqual([]);             // eine andere Art
    expect(anna.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);         // nie sich selbst

    // Ben öffnet dieselbe Fiche : jeder sieht den anderen, niemand wird aufgehalten.
    const benZurueck = ben.b.bearbeitungBeginnen("fahrzeug", "fz-1");
    expect(anna.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual(["Ben Bauer"]);
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual(["Anna Adler"]);
    benZurueck();
    expect(anna.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);

    zurueck(); zurueck();   // doppelt gerufen : einmal wirksam
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);
    expect(anna.getrackt.at(-1)).not.toHaveProperty("b");
  });

  it("② Tab zu : Realtime nimmt die Präsenz weg, der Hinweis geht sofort", async () => {
    const hub = nabe();
    const anna = await klient(hub, "k-anna", "Anna Adler");
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    anna.b.bearbeitungBeginnen("kunde", "Gleisbau Nord");
    expect(ben.b.bearbeiterVon("kunde", "Gleisbau Nord")).toEqual(["Anna Adler"]);
    hub.verlassen(anna);
    expect(ben.b.bearbeiterVon("kunde", "Gleisbau Nord")).toEqual([]);
  });

  it("③ Erlöschen : mit Takt bleibt der Hinweis über 60 s ; eingefroren → nach 60 s weg (Uhr des Empfängers)", async () => {
    const hub = nabe();
    const anna = await klient(hub, "k-anna", "Anna Adler");
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    anna.b.bearbeitungBeginnen("urlaubskonto", "ma-7");
    const vorher = anna.getrackt.length;
    await vi.advanceTimersByTimeAsync(150000);                              // 2,5 min : sieben Takte
    expect(anna.getrackt.length - vorher).toBe(7);
    expect(ben.b.bearbeiterVon("urlaubskonto", "ma-7")).toEqual(["Anna Adler"]);

    anna.eingefroren = true;                                                // der Tab sendet nichts mehr, bleibt aber im Kanal
    let geweckt = 0;
    ben.b.bearbeitungAbonnieren(() => { geweckt++; });
    await vi.advanceTimersByTimeAsync(49000);                               // letzter Takt bei 140 s → 59 s danach
    expect(ben.b.bearbeiterVon("urlaubskonto", "ma-7")).toEqual(["Anna Adler"]);
    await vi.advanceTimersByTimeAsync(2000);                                // 61 s
    expect(ben.b.bearbeiterVon("urlaubskonto", "ma-7")).toEqual([]);
    expect(geweckt).toBe(1);                                                // der Schirm wird geweckt, ohne dass etwas ankam

    // Eine verstellte Uhr beim SENDER ändert nichts : gemessen wird die Ankunft.
    anna.eingefroren = false;
    hub.track(anna, { name: "Anna Adler", b: anna.b.ficheKennung("urlaubskonto", "ma-7") + "|999" });
    expect(ben.b.bearbeiterVon("urlaubskonto", "ma-7")).toEqual(["Anna Adler"]);
  });

  it("③b Derselbe Takt noch einmal (ein anderer tritt bei) ist KEIN Lebenszeichen", async () => {
    const hub = nabe();
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    const k = ben.b.ficheKennung("fahrzeug", "fz-1");
    const state = { "k-anna": [{ name: "Anna Adler", b: k + "|3", presence_ref: "x1" }] };
    ben.b.bearbeitungAusKanal(state, "k-ben");
    await vi.advanceTimersByTimeAsync(40000);
    ben.b.bearbeitungAusKanal({ ...state, "k-cleo": [{ name: "Cleo Conrad" }] }, "k-ben");   // sync wegen Cleo
    await vi.advanceTimersByTimeAsync(21000);
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);
  });

  it("④ Rechte : wer nicht im Kanal ist, erfährt nichts ; die Nutzlast nennt weder Fiche noch Art", async () => {
    const hub = nabe();
    const anna = await klient(hub, "k-anna", "Anna Adler");
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    const ma = await klient(hub, "k-ma", "Mila Maurer", { imKanal: false });   // Mitarbeiter-Sitzung : kein Kanal
    anna.b.bearbeitungBeginnen("urlaubskonto", "ma-geheim-4711");
    expect(ben.b.bearbeiterVon("urlaubskonto", "ma-geheim-4711")).toEqual(["Anna Adler"]);
    expect(ma.b.bearbeiterVon("urlaubskonto", "ma-geheim-4711")).toEqual([]);
    // … und was ein Mitarbeiter selbst « bearbeitet », verlässt seinen Tab nie.
    ma.b.bearbeitungBeginnen("fahrzeug", "fz-1");
    expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);
    expect(Object.keys(hub.state())).not.toContain("k-ma");
    expect(vi.getTimerCount()).toBe(2);                                    // Annas Takt, Bens Frist — der Mitarbeiter stellt KEINE Uhr

    const roh = JSON.stringify(hub.state());
    expect(roh).not.toContain("geheim");
    expect(roh).not.toContain("4711");
    expect(roh).not.toMatch(/urlaub|lohn|medizin|kunde|fahrzeug/i);
    expect(anna.getrackt.at(-1).b).toMatch(/^[0-9a-z]{1,12}\|\d+$/);
  });

  it("④b Fremdes im Feld `b` (kein Format, zu lang, Text) wird nie angezeigt", async () => {
    const hub = nabe();
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    const k = ben.b.ficheKennung("fahrzeug", "fz-1");
    for (const b of [k, k + "|", "<b>x</b>|1", "x".repeat(200) + "|1", { k }, 7, k + "|abc"]) {
      ben.b.bearbeitungAusKanal({ "k-anna": [{ name: "Anna Adler", b }] }, "k-ben");
      expect(ben.b.bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);
    }
    // Eine Adresse als Name erscheint nie im Satz.
    ben.b.bearbeitungAusKanal({ "k-anna": [{ name: "anna@example.test", b: k + "|1" }] }, "k-ben");
    expect(ben.b.bearbeitetSatz(ben.b.bearbeiterVon("fahrzeug", "fz-1"))).toBe("Jemand bearbeitet gerade");
  });

  it("⑤ Null Kosten : niemand bearbeitet → keine Uhr, kein Feld ; nach dem Ende wieder keine", async () => {
    const hub = nabe();
    const anna = await klient(hub, "k-anna", "Anna Adler");
    const ben = await klient(hub, "k-ben", "Ben Bauer");
    expect(vi.getTimerCount()).toBe(0);
    expect(JSON.stringify(hub.state())).not.toContain('"b"');
    const gesendet = anna.getrackt.length + ben.getrackt.length;
    await vi.advanceTimersByTimeAsync(600000);                              // zehn Minuten Ruhe
    expect(anna.getrackt.length + ben.getrackt.length).toBe(gesendet);

    const zurueck = anna.b.bearbeitungBeginnen("fahrzeug", "fz-1");
    expect(vi.getTimerCount()).toBe(2);                                     // Annas Takt, Bens Frist
    zurueck();
    expect(vi.getTimerCount()).toBe(0);
    // Ohne Kanal (Mitarbeiter, Demo) läuft auch beim Bearbeiten keine Uhr.
    const ma = await klient(hub, "k-ma", "Mila Maurer", { imKanal: false });
    ma.b.bearbeitungBeginnen("fahrzeug", "fz-1");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("Der Satz : einer, zwei, viele — nur Vornamen", async () => {
    const { bearbeitetSatz, vornameFuer } = await import("../bearbeitung.js");
    expect(bearbeitetSatz([])).toBe("");
    expect(bearbeitetSatz(["Anna Adler"])).toBe("Anna bearbeitet gerade");
    expect(bearbeitetSatz(["Anna Adler", "Ben Bauer"])).toBe("Anna und Ben bearbeiten gerade");
    expect(bearbeitetSatz(["Anna Adler", "Ben Bauer", "Cleo Conrad"])).toBe("Anna, Ben und 1 weitere Person bearbeiten gerade");
    expect(bearbeitetSatz(["Anna Adler", "Ben Bauer", "Cleo Conrad", "Dora Dietz"])).toBe("Anna, Ben und 2 weitere bearbeiten gerade");
    expect(vornameFuer("")).toBe("Jemand");
  });

  it("⑥ Der Hinweis : role=status mit dem Satz ; ohne Bearbeiter rendert er NICHTS", async () => {
    vi.resetModules();
    const b = await import("../bearbeitung.js");
    const { default: BearbeitetGerade } = await import("../components/BearbeitetGerade.jsx");
    expect(renderToStaticMarkup(<BearbeitetGerade art="fahrzeug" id="fz-1" />)).toBe("");
    b.bearbeitungAusKanal({ "k-anna": [{ name: "Anna Adler", b: b.ficheKennung("fahrzeug", "fz-1") + "|1" }] }, "k-ben");
    const html = renderToStaticMarkup(<BearbeitetGerade art="fahrzeug" id="fz-1" />);
    expect(html).toContain('role="status"');
    expect(html).toContain("Anna bearbeitet gerade");
    expect(html).not.toMatch(/disabled|aria-disabled|inert/);              // ein Satz, keine Sperre
    expect(renderToStaticMarkup(<BearbeitetGerade art="fahrzeug" id="fz-2" />)).toBe("");
    b.bearbeitungLeeren();
    expect(renderToStaticMarkup(<BearbeitetGerade art="fahrzeug" id="fz-1" />)).toBe("");
  });
});
