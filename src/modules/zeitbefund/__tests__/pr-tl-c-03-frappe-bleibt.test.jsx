// PR-tl-c-03 (profil tl-c, axe collisions) — Zeiterfassung : la frappe en cours n'est plus effacée par le temps réel.
// Banc de COMPORTEMENT (moteur miniHooks du dépôt, sans navigateur) : le Teamleiter tape « 16:00 » dans « Ist bis » ;
// le magasin reçoit 15:45 (l'Einsatzleitung, temps réel). Attendu : « 16:00 » reste, l'écran dit « Inzwischen gespeichert ».
// Un champ NON touché suit toujours le magasin. MONDE INVENTÉ.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => { const m = miniReact(await orig()); const memo = (f) => f;   // la ligne est un memo : ici, la fonction elle-même
  return { ...m, memo, default: { ...m.default, memo } }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: () => ({ data: undefined, isLoading: false, isError: false }),
  useQueryClient: () => ({ invalidateQueries: async () => {}, setQueryData: () => {} }) }));
const R = await import("react");
const { setDemo, setGlobalDemo } = await import("../../../lib/storage.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { leererZeitbefund } = await import("../logic.js");
const { default: Zeiterfassung } = await import("../components/Zeiterfassung.jsx");

const befund = (von, bis) => {
  const zb = leererZeitbefund({ sid: "S-TLC3", tag: "2026-11-09", person: { name: "Testperson Erfunden" },
    ort: { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 1 } });
  zb.plan = { von: "07:00", bis: "15:00", netto: 450, funktion: "150 SA", baustelle: "OT-PRÜFSTAND", kunde: null, status: null };
  zb.ist = { von, bis, pause: null, abgleich: null };
  return zb;
};
const ansicht = (zb) => <Zeiterfassung zeitbefunde={[zb]} sicht="durchfuehrung" drole="einsatzleiter" klaerungen={[]}
  anwesen={{}} ist={{}} durchfuehrung={{}} antraege={[]} conf={{}} onKlaerung={null} />;
const feld = (b, a) => { const f = finden(b, "data-anker", a); expect(f.length, a).toBeGreaterThan(0); return f[0]; };

beforeEach(() => { zuruecksetzen(); setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); });

describe("PR-tl-c-03 · la frappe en cours reste quand le magasin change", () => {
  it("« 16:00 » tapé, 15:45 arrive : la frappe reste, l'écran le dit ; « von » non touché suit le magasin", async () => {
    let b = await rendern(ansicht(befund("07:00", "15:00")), R);
    expect(feld(b, "ze-ist-bis").props.value).toBe("15:00");
    feld(b, "ze-ist-bis").props.onChange({ target: { value: "16:00" } });
    b = await rendern(ansicht(befund("07:00", "15:00")), R);
    expect(feld(b, "ze-ist-bis").props.value).toBe("16:00");
    expect(finden(b, "data-anker", "ze-ist-inzwischen")).toHaveLength(0);
    b = await rendern(ansicht(befund("06:30", "15:45")), R);   // temps réel : l'Einsatzleitung a enregistré
    expect(feld(b, "ze-ist-bis").props.value, "la frappe du Teamleiter").toBe("16:00");
    expect(feld(b, "ze-ist-von").props.value, "le champ non touché suit le magasin").toBe("06:30");
    expect(text(feld(b, "ze-ist-inzwischen"))).toMatch(/Inzwischen gespeichert.*06:30.*15:45/);
  });
  it("témoin : sans frappe, le champ suit le magasin et rien n'est dit", async () => {
    await rendern(ansicht(befund("07:00", "15:00")), R);
    const b = await rendern(ansicht(befund("07:00", "15:45")), R);
    expect(feld(b, "ze-ist-bis").props.value).toBe("15:45");
    expect(finden(b, "data-anker", "ze-ist-inzwischen")).toHaveLength(0);
  });
  it("la frappe enregistrée revient du magasin : le mot disparaît", async () => {
    let b = await rendern(ansicht(befund("07:00", "15:00")), R);
    feld(b, "ze-ist-bis").props.onChange({ target: { value: "16:00" } });
    b = await rendern(ansicht(befund("07:00", "15:45")), R);
    expect(finden(b, "data-anker", "ze-ist-inzwischen")).toHaveLength(1);
    b = await rendern(ansicht(befund("07:00", "16:00")), R);
    expect(feld(b, "ze-ist-bis").props.value).toBe("16:00");
    expect(finden(b, "data-anker", "ze-ist-inzwischen")).toHaveLength(0);
  });
});
