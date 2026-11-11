// ============================================================
//  REV-DATENCENTER 1111 · A3 — LE FOND ET « SPEICHERN » JUGENT « CHANGÉ »
//  PAR LA MÊME RÈGLE.
//
//  Une espace tapée au bout du nom : « Speichern » n'écrit rien (R3.3,
//  `bearbeitungGeaendert` rogne le nom), mais le clic sur le fond refusait
//  de fermer — « Nicht gespeichert … » en rouge pour une saisie que
//  l'enregistrement aurait jugée identique. Un vrai changement reste gardé
//  (n°83).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ dz: {} }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../../modules/datencenter/lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: null, lage: null, zeiger: null, registerFehler: null, refresh: () => {} }),
}));
vi.mock("../../lib/roles.js", async (orig) => ({ ...(await orig()), darfSchreiben: () => true }));

const { krochenNeu, rendern, mitKlasse, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");

const A = { id: "fz:rev-a", name: "Bericht-A.pdf", kategorie: "fahrzeug", bezug: "X", datum: "2026-10-01T08:00:00.000Z", dateiId: "f-a", bearbStatus: "neu" };
const sicht = () => rendern(DatencenterView, { data: { weeks: [] }, toast: () => {}, drole: "lnb" });
beforeEach(() => { krochenNeu(); welt.dz = { sichtbar: [A], sichtbarOhneSuche: [A], meine: [A], alleSichtbar: [A], zaehler: { fahrzeug: 1 } }; });

function fondNach(eingabe) {
  let k = sicht();
  k.find((n) => n.tag === "button" && textVon(n.el).includes("Bearbeiten")).el.props.onClick();
  k = sicht();
  k.find((n) => n.tag === "input" && n.el.props.value === A.name).el.props.onChange({ target: { value: eingabe } });
  k = sicht();
  const fond = mitKlasse(k, "modal-bg")[0].el;
  const ev = { target: fond, currentTarget: fond };
  fond.props.onMouseDown(ev); fond.props.onMouseUp(ev); fond.props.onClick(ev);
  return sicht();
}

describe("A3 · fond de « Dokument bearbeiten »", () => {
  it("une espace au bout du nom : la boîte se ferme sans erreur", () => {
    const k = fondNach(A.name + " ");
    expect(k.some((n) => n.tag === "input" && String(n.el.props.value).startsWith("Bericht-A")), "boîte fermée").toBe(false);
    expect(mitKlasse(k, "dz-form-fehler")).toHaveLength(0);
  });
  it("un vrai changement reste gardé (n°83)", () => {
    const k = fondNach("Bericht-B.pdf");
    expect(mitKlasse(k, "dz-form-fehler")).toHaveLength(1);
  });
});
