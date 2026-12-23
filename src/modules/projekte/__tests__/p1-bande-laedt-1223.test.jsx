// P1 (23.12.2026) — R5 : la bande de la page Projekte ne dit « 0, ruhig » qu'après avoir lu ses sources. Données inventées.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { C2_SCHALTER, schirmLaedt } from "../../../lib/entscheidungen.js";
import { weltFuerKoordination, unbekannteQuellen } from "../../koordination/sichten.js";
import { bandStand } from "../../zwillingRegler/etape5/gesten.js";
import BandPremium from "../../zwillingRegler/premium/BandPremium.jsx";
import { bandKurz } from "../../../lib/hotfixEntlasten1215.js";
import { zahlDe } from "../logic.js";
import { nachtragZahlungFehler, NACHTRAG_ZAHLUNG_SCHALTER } from "../nachtrag.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { projekteRepository as R } from "../repository.js";

const Q = vi.hoisted(() => ({ stand: { isPending: true } }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQueries: ({ queries }) => queries.map(() => Q.stand), useQueryClient: () => ({}) }));
const { useC2Quellen } = await import("../../../hooks/useC2Quellen.js");
afterEach(() => _readFromFuerBank(null));

const stand = (q) => {
  Q.stand = q; _readFromFuerBank({ [C2_SCHALTER.lv_alarm]: "an" });
  let w = null; const P = () => { w = useC2Quellen({ drole: "projektmanager", data: { weeks: [] } }); return null; }; renderToStaticMarkup(<P />);
  const welt = weltFuerKoordination({ ...w, jetzt: "2026-12-23T08:00:00Z" });
  return { welt, s: bandStand({ profil: "projektmanager", view: "projekte", welt, ansichten: ["projekte"] }) };
};
const bild = (s) => renderToStaticMarkup(<BandPremium s={s} view="projekte" drole="projektmanager" />);

describe("la bande de la page Projekte", () => {
  it("lecture en cours : « wird geladen », ni 0 ni ruhig ; un autre écran n'est pas touché", () => {
    const { s, welt } = stand({ isPending: true });
    expect(s.laedt).toBe(true); expect(bild(s)).toContain("wird geladen"); expect(bild(s)).not.toContain("ruhig"); expect(bandKurz(s)).toBe("wird geladen");
    expect(schirmLaedt("material", welt)).toBe(false); expect(unbekannteQuellen(welt)).toEqual([]);
  });
  it("lu, rien trouvé : « 0 » et « ruhig »", () => {
    const { s } = stand({ isSuccess: true, data: { projekte: [], reg: [], zuordnung: {}, nachtraege: [] } });
    expect(s.laedt).toBeUndefined(); expect(bild(s)).toContain("ruhig"); expect(bandKurz(s)).toBe("0 Punkte warten");
  });
  it("lecture tombée : « nicht gemessen », comme avant", () => {
    const { s } = stand({ isError: true }); expect(s.laedt).toBeUndefined(); expect(s.ungemessen).toBe(1); expect(bild(s)).not.toContain("ruhig");
  });
});

it("« 2.520 h vereinbart » : le point des milliers dans les cartes", () => {
  expect([zahlDe(2520), zahlDe(335.6), zahlDe(5), zahlDe(12345.678), zahlDe(null)]).toEqual(["2.520", "335,6", "5", "12.345,68", "0"]);
});

it("Zahlungseingang d'un Nachtrag : « 1.250 » = 1250 ; un texte est refusé avec un mot", async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({ [NACHTRAG_ZAHLUNG_SCHALTER]: "an" });
  MEM["state:nachtraege"] = [{ id: "n", status: "abgerechnet", betrag: 5000 }]; MEM["demo:state:nachtraege"] = MEM["state:nachtraege"];
  const datum = "2026-12-23"; for (const b of ["1.250", "1.250,50", "1285.2"]) await R.nachtragZahlung({ id: "n", betrag: b, datum }, "Bank");
  expect((await sGet("state:nachtraege", []))[0].zahlungen.map((z) => z.betrag)).toEqual([1250, 1250.5, 1285.2]);
  expect(nachtragZahlungFehler({ betrag: "abc", datum })).toBe("Zahlungsbetrag angeben"); await expect(R.nachtragZahlung({ id: "n", betrag: "abc", datum }, "Bank")).rejects.toThrow("Zahlungsbetrag angeben");
});

describe("R5, la file du serveur seule : des points mesurés ici et pas encore revenus", () => {
  const LV = { drole: "projektmanager", view: "projekte" };
  const welt = () => weltFuerKoordination({ jetzt: "2026-12-23T08:00:00Z", lvAlarm: [{ id: "lv-1", name: "Los 1 (erfunden)" }] });
  const band = (w) => bandStand({ profil: LV.drole, view: LV.view, welt: w, ansichten: ["projekte"] });
  const Z = () => import("../../zwillingZustand/zustand.js");
  const an = async () => { const z = await Z(); z._zustandZuruecksetzen(); vi.useFakeTimers(); _readFromFuerBank({ [C2_SCHALTER.lv_alarm]: "an", [z.ZUSTAND_SCHALTER]: "an", "zwilling:q2_konzept_1213": "an" }); z.zustandSetzen({ fakten: [], ich: ["projektmanager"] }); return z; };
  afterEach(async () => { vi.useRealTimers(); (await Z())._zustandZuruecksetzen(); });

  it("mesuré, pas encore envoyé : « wird geladen » ; envoyé et relu : le compte ; relu sans lui : « 0, ruhig »", async () => {
    const z = await an(); let partis = null; z.zustandTorSetzen(async (n, a) => { partis = a.p_fakten; });
    const s = band(welt()); expect([s.anzahl, s.laedt]).toEqual([0, true]); expect(bild(s)).toContain("wird geladen"); expect(bild(s)).not.toContain("ruhig");
    z.zustandSetzen({ fakten: [], ich: ["projektmanager"] }); expect(band(welt()).laedt).toBe(true);   // une relecture d'AVANT l'envoi ne conclut rien
    await z.zustandJetztMelden(); expect(partis).toHaveLength(1); expect(band(welt()).laedt).toBe(true);
    z.zustandSetzen({ fakten: partis.map((f) => ({ ...f, id: `kompass:${f.id}`, quelle: "kompass" })), ich: ["projektmanager"] });
    const da = band(welt()); expect([da.anzahl, da.laedt]).toEqual([1, undefined]);
    z.zustandSetzen({ fakten: [], ich: ["projektmanager"] }); const weg = band(welt()); expect(weg.laedt).toBeUndefined(); expect(bild(weg)).toContain("ruhig");
  });
  it("l'envoi tombe : « nicht gelesen », ni 0 ni ruhig", async () => {
    const z = await an(); z.zustandTorSetzen(async () => { throw new Error("weg"); }); band(welt()); await z.zustandJetztMelden();
    const s = band(welt()); expect(s.ladeFehler || s.laedt).toBe(true); expect(bild(s)).not.toContain("ruhig");
  });
  it("rien à montrer sur cet écran : « 0, ruhig » tout de suite, même si d'autres points partent", async () => {
    await an(); const s = band(weltFuerKoordination({ jetzt: "2026-12-23T08:00:00Z", lvAlarm: [] })); expect(s.laedt).toBeUndefined(); expect(bild(s)).toContain("ruhig");
  });
});
