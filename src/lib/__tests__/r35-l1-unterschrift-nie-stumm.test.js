// ============================================================
//  R35 · 27.10.2026 — L1 (Staging, Écran-Tester) : « Unterschrift speichern »
//  ne disait rien. Le refus de la porte s'écrivait en tête du panneau, loin
//  au-dessus du pad : au téléphone, ni refus, ni toast, compteur 0/2.
//
//  Ce banc tient :
//   ① la chaîne MA → signer → ENREGISTRÉ, par la porte réelle (dokumentAblage) ;
//   ② tout ce qui n'enregistre pas rend une phrase (refus de la porte, pas de
//     fil, pas de réponse) ; une fiche à libérer nomme QUI la libère ;
//   ③ l'écran montre cette phrase SOUS le pad, et par un toast.
//  Fixtures inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  unterschriftSpeichernAusfuehren, unterschriftRefusText, FREIGABE_DURCH_LN,
  UNTERSCHRIFT_NICHT_HIER, UNTERSCHRIFT_OHNE_ANTWORT,
} from "../dokument/unterschriftSpeichern.js";
import { refus } from "../dokument/objekt.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const e = (datum, name, funktion = "100 SI") => ({ id: `${datum}-${name}`, datum, name, funktion, zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e("2026-10-05", "P-Berta Muster", "150 SA"), e("2026-10-05", "P-Cem Muster"),
  e("2026-10-06", "P-Berta Muster", "150 SA"), e("2026-10-06", "P-Cem Muster")];
const BERTA = { name: "P-Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const CEM = { name: "P-Cem Muster", maId: "ma-cem", drole: "mitarbeiter" };

function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {}, atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
      subscribe() { return () => {}; },
    },
  });
}
afterEach(() => { vi.unstubAllGlobals(); });

async function abgelegt() {
  const { dokumentAblage } = await import("../dokument/ablage.js");
  const { lnwEntwurf, lnwPerioden } = await import("../lnw.js");
  const { normKunde, LNW_INFRAGO } = await import("../kunden.js");
  const { gabaritFuerDokument } = await import("../dokument/gabarite.js");
  const r = lnwEntwurf({ kunde: normKunde({ name: "P-Kunde AG", lnwTyp: LNW_INFRAGO }),
    periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(),
    kopf: { baustelle: "P-Musterstrecke", anr: "A-R35-L1" } });
  const a = await dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "P-System" });
  expect(a.refus).toBeUndefined();
  return { dokumentAblage, dok: a.dokument, gabarit: gabaritFuerDokument(a.dokument) };
}

describe("R35 L1 ① — MA → signer → enregistré", () => {
  it("la Sakra signe sa zone : la porte enregistre, l'écran n'a rien à refuser", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    // QCM K10.6b (Inhaber, 30.10.2026) : signé APRÈS la Freigabe du LN-Management.
    await (await import("../../__tests__/qcm-los-l2/_freigabe.js")).freigabeEinspielen(dok.id);
    // le fil de MaDokument : la porte, avec la personne et les Einsätze du document
    const faden = (id, a) => dokumentAblage.unterschreiben(id, gabarit, { ...a, person: BERTA, einsaetze: EINS() });
    const { r, nein } = await unterschriftSpeichernAusfuehren(faden, dok.id, { zone: "sakra", bild: STRICH, kundenName: "" });
    expect(nein).toBe(null);
    expect(r.dokument.unterschriften.map((u) => [u.zone, u.name])).toEqual([["sakra", "P-Berta Muster"]]);
    const gelesen = (await dokumentAblage.liste()).find((d) => d.id === dok.id);
    expect(gelesen.unterschriften).toHaveLength(1);
  });

  it("une personne qui n'a pas la zone : RIEN n'est enregistré, et la phrase le dit", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const faden = (id, a) => dokumentAblage.unterschreiben(id, gabarit, { ...a, person: CEM, einsaetze: EINS() });
    const { nein } = await unterschriftSpeichernAusfuehren(faden, dok.id, { zone: "sakra", bild: STRICH });
    expect(typeof nein).toBe("string");
    expect(nein.length).toBeGreaterThan(10);
    expect((await dokumentAblage.liste()).find((d) => d.id === dok.id).unterschriften).toHaveLength(0);
  });
});

describe("R35 L1 ② — rien n'enregistre en silence", () => {
  it("pas de fil, pas de réponse : une phrase chacun", async () => {
    expect((await unterschriftSpeichernAusfuehren(undefined, "d", {})).nein).toBe(UNTERSCHRIFT_NICHT_HIER);
    expect((await unterschriftSpeichernAusfuehren(async () => undefined, "d", {})).nein).toBe(UNTERSCHRIFT_OHNE_ANTWORT);
  });
  it("une fiche à libérer nomme ses champs ET qui la libère", () => {
    const t = unterschriftRefusText(refus("pflicht_vor_unterschrift", { felder: ["Pause", "Bemerkungen"] }));
    expect(t).toContain("Pflichtangaben");
    expect(t).toContain("Pause, Bemerkungen");
    expect(t).toContain(FREIGABE_DURCH_LN);
  });
});

describe("R35 L1 ③ — l'écran le dit sous le pad, et au toast", () => {
  const src = fs.readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
  it("le geste passe par le juge, et un refus va sous le pad et au toast", () => {
    expect(src).toMatch(/unterschriftSpeichernAusfuehren\(onUnterschreiben, d\.id,/);
    expect(src).toMatch(/const padNein = \(text\) => \{\s*setZeichnen\(\(alt\) => \(alt \? \{ \.\.\.alt, fehler: text \} : alt\)\);\s*if \(toast\) toast\(text, "warn"\);/);
    const pad = src.indexOf('data-anker="dokument.unterschrift-speichern"');
    const fehler = src.indexOf('data-anker="dokument.unterschrift-fehler"');
    expect(pad).toBeGreaterThan(0);
    expect(fehler, "le motif se lit SOUS le bouton du pad").toBeGreaterThan(pad);
  });
});
