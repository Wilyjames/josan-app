// ============================================================
//  M3-V3 (08.12) — « PROFIL-VERTEILUNG (v3) » : la carte sur la proposition v3 (clé netz:profil_verteilung_1207 réutilisée,
//  serveur 20261208000700). Mini-rendu sans DOM (mod-1111). DONNÉES : profilVerteilungV3.json ; aucune personne, aucune paie.
//   ① le texte « v3 » ; les compteurs (17 Abläufe, 19 anwendbar, 1 gesperrt, 17 Profil, 3 Teile) ; avant (v2) → après ; le
//      motif « warum » ; « anders » lisible ; material_verlust#4 « gesperrt » sous « Nicht anwendbar » avec la raison Lohn
//   ② Übernehmen (19) = exactement 1 appel ; Zurücknehmen en pile : la version 2 (v3) d'abord
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import ProfilVerteilungKarte from "../components/ProfilVerteilungKarte.jsx";
import { PROFIL_VERTEILUNG_TEXT as T, profilVerteilungGrund } from "../profilVerteilung.js";

const V = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/profilVerteilungV3.json"), "utf8"));
const STAND = "c".repeat(32);
const ziel = (s) => (s.teile ? { teile: s.teile } : { profil: s.profil });
const V1 = { version: 1, art: "anwenden", anzahl: 243, ablaeufe: 53, geaendert_am: "2026-12-07T18:00:00Z", von_ich: true, zurueck_auf: null };
/** La lecture du serveur sur la v3, telle que netz_profil_verteilung_lesen la rend après la version 1 (banc pglite v3 ③). */
const lesung = ({ angewendet = false } = {}) => {
  const elemente = V.ablaeufe.flatMap((a) => a.schritte.map((s) => {
    const lohn = a.id === "material_verlust";
    return { id: `v3:schritt:${a.id}#${s.nr}`, art: "schritt", ablauf_id: a.id, ablauf_name: a.name, nr: s.nr, titel: s.titel,
      vorher: angewendet && !lohn ? ziel(s) : s.von, nachher: ziel(s), zustand: lohn ? "gesperrt" : angewendet ? "schon" : "anwendbar", grund: lohn ? "lohn" : null, warum: s.warum };
  }));
  const z = (w) => elemente.filter((e) => e.zustand === w).length;
  return { an: true, stand: STAND, elemente, nicht_anwendbar: V.nicht_anwendbar, hinweise: V.hinweise,
    versionen: angewendet ? [{ version: 2, art: "anwenden", anzahl: 19, ablaeufe: 16, geaendert_am: "2026-12-08T09:00:00Z", von_ich: true, gilt: true, zurueck_auf: null, zuruecknehmbar: true },
      { ...V1, gilt: true, zuruecknehmbar: false }] : [{ ...V1, gilt: true, zuruecknehmbar: true }],
    zaehler: { ablaeufe: 17, profil: 17, teile: 3, neu: 0, anwendbar: z("anwendbar"), schon: z("schon"), gesperrt: z("gesperrt"), nicht_anwendbar: 0 } };
};
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const geste = (r, g) => attr(r, "data-profil-verteilung-geste", g)[0];
const repoMit = (o = {}) => ({
  lesen: vi.fn(async () => (o.lesen === undefined ? lesung() : o.lesen)),
  uebernehmen: vi.fn(async () => ({ version: 2, angewendet: 19, ablaeufe: 16 })),
  zurueck: vi.fn(async () => ({ version: 3, zurueck_auf: 2, zurueckgenommen: 19 })),
});
function montiert(repo) {
  const el = createElement(ProfilVerteilungKarte, { repo });
  let r = zeichnen(el);
  return { r, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); return zeichnen(el); } };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("Profil-Verteilung (v3) — la carte", () => {
  it("① texte « v3 », compteurs, avant → après, warum, Lohn gesperrt ; « anders » lisible", async () => {
    expect(T.titel).toBe("Profil-Verteilung (v3)");
    expect(T.was).toContain("v3");
    expect(profilVerteilungGrund({ grund: "anders" })).toContain("v2");
    const p = repoMit();
    const m = montiert(p);
    expect(m.r.text(m.r.finde((k) => k.tag === "h3")[0])).toContain("Profil-Verteilung (v3)");
    await geste(m.r, "lesen").props.onClick();
    const r = await m.neu();
    const zahl = (k) => r.text(attr(r, "data-profil-verteilung-zahl", k)[0]);
    expect([zahl("ablaeufe"), zahl("profil"), zahl("teile"), zahl("anwendbar"), zahl("schon"), zahl("nicht_anwendbar")])
      .toEqual(["17 Abläufe", "17 Schritte mit Profil", "3 Schritte mit Teilen", "19 anwendbar", "0 schon so", "0 nicht anwendbar"]);
    expect(attr(r, "data-profil-verteilung-ablauf")).toHaveLength(17);
    expect(r.text(geste(r, "uebernehmen"))).toContain("(19)");
    const nk = attr(r, "data-profil-verteilung-zeile", "v3:schritt:nichtkonformitaet#4")[0];
    expect(r.text(nk)).toContain("Qualitätsmanagement → Teile: Qualitätsmanagement (Nichtkonformität dokumentieren) · Teamleiter (Nichtkonformität schließen)");
    expect(r.text(nk)).toContain("QM dokumentiert, Teamleiter schließt.");
    const au = attr(r, "data-profil-verteilung-zeile", "v3:schritt:austritt#1")[0];
    expect(r.text(au)).toContain("ohne Profil → Teile: Lohn");
    const lohn = attr(r, "data-profil-verteilung-zeile", "v3:schritt:material_verlust#4");
    expect(lohn.length).toBeGreaterThanOrEqual(1);
    expect(r.text(lohn[lohn.length - 1])).toContain("was zum Lohn geht, bleibt beim Lohn");
    expect(r.text(attr(r, "data-profil-verteilung", "nicht-anwendbar")[0])).toContain("Material nicht erhalten");
    expect(r.text(attr(r, "data-profil-verteilung", "hinweise")[0])).toContain("Ablaufvorlagen");
    expect(attr(r, "data-profil-verteilung-warum").length).toBeGreaterThanOrEqual(20);
  });
  it("② Übernehmen = 1 appel puis relecture ; Zurücknehmen : la version 2 (v3), pas la 1", async () => {
    const p = repoMit();
    const m = montiert(p);
    await geste(m.r, "lesen").props.onClick();
    let r = await m.neu();
    expect(attr(r, "data-profil-verteilung-version", 1)[0].props["data-gilt"]).toBe("ja");
    p.lesen.mockImplementation(async () => lesung({ angewendet: true }));
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.uebernehmen).toHaveBeenCalledTimes(1);
    expect(p.uebernehmen.mock.calls[0][0]).toEqual({ stand: STAND });
    expect(r.text(attr(r, "data-profil-verteilung-meldung")[0])).toContain("Übernommen (Version 2): 19 Schritte in 16 Abläufen.");
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);
    const zur = attr(r, "data-profil-verteilung-geste", "zurueck");
    expect(zur).toHaveLength(1);
    await zur[0].props.onClick(); await m.neu();
    expect(p.zurueck.mock.calls).toEqual([[{ version: 2 }]]);
  });
});
