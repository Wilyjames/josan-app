// 24.12.2026 — « keine … », « (0) », « nichts zu entscheiden » stehen nie vor einer wirklichen Lesung.
// Je Schirm : noch unterwegs, gefallen, gelesen und leer. Erfundene Daten, kein Netz.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const Q = vi.hoisted(() => ({ stand: () => ({ isPending: true, isLoading: true }), lesung: [] }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: (o) => Q.stand(o),
  useMutation: () => ({ mutateAsync: async () => ({}), isPending: false }), useQueryClient: () => ({ invalidateQueries: () => {}, getQueryData: () => undefined }) }));
vi.mock("../../data/queryClient.js", () => ({ queryClient: { getQueryCache: () => ({ getAll: () => Q.lesung, subscribe: () => () => {} }), invalidateQueries: () => {}, getQueryData: () => undefined, setQueryData: () => {} } }));
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
const { default: BueroPersonal } = await import("../../modules/lohn/components/BueroPersonal.jsx");
const { default: ZieleTeam } = await import("../../modules/tagesbericht/components/ZieleTeam.jsx");
const { default: PersonLeser } = await import("../../modules/tagesbericht/components/PersonLeser.jsx");
const { default: AblaufVerwaltung } = await import("../../modules/tagesbericht/components/AblaufVerwaltung.jsx");
const { default: JosanBand } = await import("../../modules/smart/components/JosanBand.jsx");
const { ersteLesung } = await import("../../lib/lesenUnterwegs.js");
const bild = (el) => renderToStaticMarkup(el);
const da = (data) => () => ({ isPending: false, isLoading: false, isSuccess: true, data });
beforeEach(() => { schalterLeserSetzen(() => ({ "fix:kein_falsches_gruen_1219": "an" })); Q.lesung = []; Q.stand = () => ({ isPending: true, isLoading: true }); });

describe("Büro-Personal", () => {
  const schirm = () => bild(<BueroPersonal sd={{ mitarbeiter: [] }} drole="chefin" mutiere={() => {}} />);
  it("unterwegs : « Wird geladen … », keine Null, kein « Noch kein »", () => {
    const h = schirm(); expect(h).toContain("Wird geladen …"); expect(h).not.toMatch(/\(0\)|Noch kein Büro-Personal/);
  });
  it("gelesen und leer : wie bisher", () => { Q.stand = da({}); const h = schirm(); expect(h).toContain("(0)"); expect(h).toContain("Noch kein Büro-Personal."); });
});

describe("Ziele im Team", () => {
  const leer = /keine Funktionsziele hinterlegt|Keine Entwicklungsziele|· 0 Ziele/;
  const schirm = () => bild(<ZieleTeam heute="2026-12-24" />);
  it("unterwegs und gefallen : kein « keine Ziele »", () => {
    expect(schirm()).not.toMatch(leer);
    Q.stand = () => ({ isPending: false, isLoading: false, isError: true, error: new Error("weg") }); expect(schirm()).not.toMatch(leer);
  });
  it("gelesen und leer : der Satz steht", () => { Q.stand = da({ ziele: [], funktionen: [], zuordnungen: [] }); expect(schirm()).toMatch(leer); });
});

it("Tagesbericht lesen : eine gefallene Lesung ist nicht « Keine Personen »", () => {
  expect(bild(<PersonLeser personen={[]} fehler="Die Verbindung ist weg." />)).toContain("Die Verbindung ist weg.");
  expect(bild(<PersonLeser personen={[]} fehler="Die Verbindung ist weg." />)).not.toContain("Keine Personen");
  expect(bild(<PersonLeser personen={[]} />)).toContain("Keine Personen mit Tagesbericht");
});

it("Laufende Abläufe : vor der ersten Antwort kein « Kein Ablauf läuft »", () => {
  const nie = () => new Promise(() => {}); const repo = { lesen: nie }, stamm = { stammLesen: nie }, gesten = { liste: nie };
  expect(bild(<AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} />)).not.toContain("Kein Ablauf läuft.");
  expect(bild(<AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} start={{ modelle: [], laufend: [] }} />)).toContain("Kein Ablauf läuft.");
});

describe("Wily denkt mit", () => {
  const b = { gelesen: true, grund: "anderswo", saetze: [], weitere: 0, anderswo: 2 };
  it("noch nicht alles da : kein « nichts zu entscheiden »", () => {
    Q.lesung = [{ state: { status: "pending", fetchStatus: "fetching" } }]; const h = bild(<JosanBand beifahrer={b} onLage={() => {}} />); expect(h).not.toContain("nichts zu entscheiden"); expect(h).toContain("nicht alles geladen");
    Q.lesung = []; expect(bild(<JosanBand beifahrer={b} onLage={() => {}} />)).toContain("Wily hat hier gerade keinen Vorschlag");
  });
  it("nur die erste Lesung zählt, ein Nachlesen nicht", () => {
    expect([ersteLesung({ state: { status: "pending", fetchStatus: "fetching" } }), ersteLesung({ state: { status: "success", fetchStatus: "fetching" } }), ersteLesung(null)]).toEqual([true, false, false]);
  });
});

describe("Digitaler Zwilling, erste Karte", async () => {
  const D = await import("../../modules/tagesbericht/digzwLage.js");
  it("die Berichte von heute sind unterwegs : nicht « noch kein Bericht fällig »", () => {
    for (const f of [D.uebersichtLage, D.berichteLage]) {
      expect(f({ heute: D.HEUTE_UNTERWEGS }).titel).toBe("Berichte von heute werden gelesen");
      expect(f({ heute: [] }).titel).toBe("Heute ist noch kein Bericht fällig");
    }
    expect(D.kalenderLage({ laedt: true }).titel).toBe("Berichte werden gelesen"); expect(D.kalenderLage({}).titel).toBe("Noch keine Berichte im Zeitraum");
  });
  it("Netz : unterwegs oder gefallen ist nicht « Ruhig », und keine Null", () => {
    for (const unklar of ["laedt", "nicht"]) {
      const l = D.ablaufLage({ modelle: [], laufend: null, netz: { warten: 0, probleme: 0, erledigt: 0, unklar } });
      expect(l.status.text).not.toBe("Ruhig"); expect(l.titel).not.toBe("Das Netz arbeitet automatisch"); expect(l.zahlen.map((z) => z.wert)).toEqual([null, null, null, null]);
    }
    expect(D.ablaufLage({ modelle: [], laufend: [], netz: { warten: 0, probleme: 0, erledigt: 0 } }).status.text).toBe("Ruhig");
    expect(D.ablaufLage({ modelle: [], laufend: [], netz: { warten: 2, probleme: 0, erledigt: 0, unklar: "nicht" } }).titel).toContain("2 Entscheidungen warten");
  });
});

it("Konten prüfen : ohne gelesene Personalakten wird kein Konto « ohne Akte » genannt", async () => {
  const { leseFehlerMelden, leseFehlerFrei } = await import("../../lib/leseFehler.js"); const { kontenPruefung } = await import("../../modules/stammdaten/kontenHotfix1213.js");
  const konten = [{ id: "k1", role: "mitarbeiter", email: "probe@bank.test", aktiv: true, confirmed: true }];
  expect(kontenPruefung({ konten, mitarbeiter: [] }).verwaist).toHaveLength(1);
  leseFehlerMelden("app:stammdaten", new Error("weg")); expect(kontenPruefung({ konten, mitarbeiter: [] })).toBeNull();
  leseFehlerFrei("app:stammdaten"); expect(kontenPruefung({ konten, mitarbeiter: [] })).not.toBeNull();
});
