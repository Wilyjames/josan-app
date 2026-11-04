// ============================================================
//  04.11.2026 · AUD-D08-420 (Business-Audit) — signatures LNW sans
//  `ereignisId` ni `inhaltEmpreinte`, et une signature datée avant la
//  prestation. Concept §6.2. DONNÉES INVENTÉES (« Berta Muster »).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { MEM, setDemo, sSet, sGet } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { neuesDokument, DOKUMENT_REFUS } = await import("../objekt.js");
const { PAUSE_DEF, setPausenregel } = await import("../../lohn.js");
const { normKunde, LNW_INFRAGO } = await import("../../kunden.js");
const { lnwEntwurf, lnwPerioden } = await import("../../lnw.js");

const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-05", name: "Cem Muster" })];
let gabarit;
beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setPausenregel(PAUSE_DEF());
  setVerlaufAkteur({ name: "Berta Muster", drole: "mitarbeiter" });
  const r = lnwEntwurf({ kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }), periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstrecke", anr: "A-420" } });
  gabarit = r.gabarit;
  await sSet(DOKUMENTE_KEY, [neuesDokument({ id: "lnw-420", ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" })]);
});
const signieren = (extra = {}) => dokumentAblage.unterschreiben("lnw-420", gabarit, { zone: "sakra", bild: "data:image/png;base64,AA==", person: BERTA, einsaetze: EINS(), ...extra });

describe("AUD-D08-420 · chaque signature porte ses preuves", () => {
  it("sans identifiant ni PDF : la porte pose un identifiant srv-… et l'empreinte du contenu", async () => {
    const r = await signieren({ zeit: "2026-10-05T16:00:00.000Z" });
    expect(r.refus).toBeUndefined();
    const [d] = await sGet(DOKUMENTE_KEY, []);
    const u = d.unterschriften[0];
    expect(u.ereignisId).toMatch(/^srv-/);
    expect(u.inhaltEmpreinte).toMatch(/^inhalt-sha256:[0-9a-f]{64}$/);
    expect(u.empfangAm).toBeTruthy();
  });
  it("l'identifiant de l'appelant est gardé tel quel", async () => {
    await signieren({ zeit: "2026-10-05T16:00:00.000Z", ereignisId: "kmo-abc" });
    const [d] = await sGet(DOKUMENTE_KEY, []);
    expect(d.unterschriften[0].ereignisId).toBe("kmo-abc");
  });
  it("avant le premier jour du Leistungszeitraum → refus « vor_der_leistung »", async () => {
    const r = await signieren({ zeit: "2026-09-28T10:00:00.000Z" });
    expect(r.refus && r.refus.code).toBe("vor_der_leistung");
    expect(DOKUMENT_REFUS.vor_der_leistung).toMatch(/Leistungszeitraums/);
    const [d] = await sGet(DOKUMENTE_KEY, []);
    expect(d.unterschriften || []).toHaveLength(0);
  });
});
