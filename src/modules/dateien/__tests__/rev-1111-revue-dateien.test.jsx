// ============================================================
//  11.11.2026 · REV-DATEIEN — REVUE DU DOMAINE `dateien` (second audit +
//  relecture de a/mod-dateien-1111). Un banc de COMPORTEMENT par correction ;
//  mondes inventés, aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const panne = { korb: false };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (k, v) => {
    if (panne.korb && k === "state:baustellenfotos_papierkorb") throw new Error("Netz weg");
    return echt.sSet(k, v);
  } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { default: BaustellenPostfach, betragAus } = await import("../components/BaustellenPostfach.jsx");
const { fotoKorbMischen, fotoKorbVon, ablageZiele, zielBefund, dateiLaden,
  DATEI_OFFLINE, DATEI_FEHLT, DATEI_NICHT_LADBAR } = await import("../logic.js");
const { dateienRepository, BAUSTELLENFOTOS_KEY, FOTOS_PAPIERKORB_KEY } = await import("../repository.js");

const WOCHE = { tag: "03.08-09.08.26", monday: "2026-08-02T22:00:00.000Z",
  blocks: [{ addr: "Gleis 4", titles: Array(7).fill("Nordbogen"), days: [{ uhrzeit: "07:00-15:00", anr: "A-100" }, { uhrzeit: "07:00-15:00", anr: "A-100" }], pers: [], mat: [] }] };
const VORWOCHE = { tag: "27.07-02.08.26", monday: "2026-07-26T22:00:00.000Z",
  blocks: [{ addr: "Gleis 4", titles: Array(7).fill("Nordbogen"), days: [{ uhrzeit: "07:00-15:00", anr: "A-100" }], pers: [], mat: [] }] };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); panne.korb = false; });

describe("REV 1 · la réponse lente d'un autre Kasten ne vide pas la corbeille du Kasten ouvert", () => {
  it("B arrive, puis A en retard : sous B, la corbeille de B reste entière", () => {
    const b = [{ id: "fb", baustelleKey: "B" }], a = [{ id: "fa", baustelleKey: "A" }];
    let zustand = [];
    zustand = fotoKorbMischen(zustand, "B", b);   // la réponse de B
    zustand = fotoKorbMischen(zustand, "A", a);   // la réponse lente de A
    expect(fotoKorbVon(zustand, "B").map((f) => f.id)).toEqual(["fb"]);
    // une relecture de B après un retrait remplace B, pas A
    zustand = fotoKorbMischen(zustand, "B", []);
    expect(fotoKorbVon(zustand, "B")).toEqual([]);
    expect(fotoKorbVon(zustand, "A").map((f) => f.id)).toEqual(["fa"]);
  });
});

describe("REV 2 · D7 TRANCHÉ : un Zeitraum sans borne ne vise pas tout le passé", () => {
  const weeks = [VORWOCHE, WOCHE];
  it("« von » vidé : aucune cible, et la cause est dite", () => {
    const r = ablageZiele(weeks, { name: "Nordbogen", vonISO: "", bisISO: "2026-08-09" });
    expect(r.ziele).toEqual([]);
    expect(r.ohneZeitraum).toBe(true);
    // ce que la lecture d'avant faisait : la semaine précédente entrait aussi
    expect(zielBefund(weeks, { name: "Nordbogen", vonISO: "", bisISO: "2026-08-09" }).ziele).toHaveLength(2);
  });
  it("les deux bornes données : la cible de la semaine ouverte seulement", () => {
    expect(ablageZiele(weeks, { name: "Nordbogen", vonISO: "2026-08-03", bisISO: "2026-08-04" }).ziele.map((z) => z.key))
      .toEqual([`${WOCHE.tag}|0`]);
  });
});

describe("REV 3 · D8 TRANCHÉ : ouvrir une pièce ne jette jamais et ne dit pas « gelöscht » hors ligne", () => {
  it("hors ligne → le mot hors ligne ; lecture qui rejette → « nicht laden » ; absent → l'ancien mot", async () => {
    expect((await dateiLaden(async () => null, "x", false)).fehler).toBe(DATEI_OFFLINE);
    expect((await dateiLaden(async () => { throw new Error("fetch failed"); }, "x", true)).fehler).toBe(DATEI_NICHT_LADBAR);
    expect((await dateiLaden(async () => null, "x", true)).fehler).toBe(DATEI_FEHLT);
    expect((await dateiLaden(async () => ({ data: "d" }), "x", false)).datei).toEqual({ data: "d" });
  });
});

describe("REV 4 · retirer une photo : la corbeille d'abord, sinon la photo reste", () => {
  it("la corbeille cède → la photo est toujours au dossier, et l'écran reçoit l'erreur", async () => {
    MEM[BAUSTELLENFOTOS_KEY] = { K: [{ id: "foto-1", fileId: "f1", name: "Gleis.jpg", von: "Carla Testmann" }] };
    panne.korb = true;
    await expect(dateienRepository.fotoLoeschen("K", "foto-1", "Carla Testmann", "", "falscher Kasten")).rejects.toThrow();
    expect(MEM[BAUSTELLENFOTOS_KEY].K.map((f) => f.id)).toEqual(["foto-1"]);
  });
  it("sans panne : la photo quitte le dossier et entre à la corbeille", async () => {
    MEM[BAUSTELLENFOTOS_KEY] = { K: [{ id: "foto-1", fileId: "f1", name: "Gleis.jpg" }] };
    await dateienRepository.fotoLoeschen("K", "foto-1", "Carla Testmann", "", "falscher Kasten");
    expect(MEM[BAUSTELLENFOTOS_KEY].K).toEqual([]);
    expect(MEM[FOTOS_PAPIERKORB_KEY].map((f) => [f.id, f.geloeschtGrund])).toEqual([["foto-1", "falscher Kasten"]]);
  });
});

describe("REV 5 · D6 TRANCHÉ : le montant du Tankbeleg", () => {
  it("un montant négatif est refusé", () => {
    for (const s of ["-5", "-5,00", "-1.234,56"]) expect(betragAus(s), s).toBeNaN();
  });
  it("« 1234.567 » n'est pas lu 1 234 567 €", () => {
    expect(betragAus("1234.567")).toBeNaN();
    expect(betragAus("1234.56")).toBe(1234.56);
    expect(betragAus("12.345")).toBe(12345);
  });
});

describe("REV 6 · le dossier n'affiche pas un « 0 » orphelin sous la Rechnung", () => {
  it("sans Rechnung, le profil qui peut écrire ne voit pas de chiffre parasite", () => {
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
      h(BaustellenPostfach, { data: { weeks: [WOCHE], stammdaten: {} }, lnState: {}, drole: "master", updateWeek: () => {}, toast: () => {} })));
    const nach = html.split("Noch keine Rechnung zugeordnet.")[1] || "";
    expect(nach.slice(0, 40)).not.toMatch(/^<\/div>0/);
    expect(html).not.toContain("</div>0</div>");
  });
});

describe("REV 5b · trois chiffres après la virgule ne sont pas des centimes", () => {
  it("« 1,234 » (milliers à l'anglaise ?) est refusé au lieu d'être lu 1,23 €", () => {
    expect(betragAus("1,234")).toBeNaN();
    expect(betragAus("5,555")).toBeNaN();
    expect(betragAus("5,55")).toBe(5.55);
    expect(betragAus("5,5")).toBe(5.5);
  });
});

describe("REV 12 · P016-F5, même famille : Rechnung et retraits ne touchent le plan que pour qui peut l'écrire", async () => {
  const { planSchreiben } = await import("../logic.js");
  const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
  const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
  const versuch = (drole) => {
    setSchreibRechteAktuell(null); setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole });
    const aufrufe = []; planSchreiben((wi) => aufrufe.push(wi), 3, () => {});
    setVerlaufAkteur(null); return aufrufe;
  };
  it("Teamleiter : aucune écriture du plan tentée", () => { expect(versuch("teamleiter")).toEqual([]); });
  it("Administrator : le plan reçoit la marque", () => { expect(versuch("master")).toEqual([3]); });
});
