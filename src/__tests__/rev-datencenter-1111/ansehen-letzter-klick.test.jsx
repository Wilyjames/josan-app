// ============================================================
//  REV-DATENCENTER 1111 · R5 — DEUX « ANSEHEN » RAPIDES : LE DERNIER CLIC
//  S'AFFICHE.
//
//  « 👁 Ansehen » lit le fichier (`getFile`, IndexedDB/réseau) puis ouvre
//  l'aperçu. Deux clics rapides sur deux lignes lançaient deux lectures ; la
//  plus LENTE gagnait : on cliquait A puis B et l'écran finissait sur A.
//  Même chose après « Details » d'une autre ligne pendant la lecture.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ dz: {}, warten: {} }));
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
vi.mock("../../lib/files.js", async (orig) => ({
  ...(await orig()),
  getFile: (id) => new Promise((res, rej) => { welt.warten[id] = { res, rej }; }),
}));

const { krochenNeu, rendern, mitKlasse, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");

const A = { id: "fz:rev-a", name: "Bericht-A.pdf", kategorie: "fahrzeug", bezug: "X-REV 1", datum: "2026-10-01T08:00:00.000Z", dateiId: "f-a", bearbStatus: "neu" };
const B = { id: "fz:rev-b", name: "Bericht-B.pdf", kategorie: "fahrzeug", bezug: "X-REV 2", datum: "2026-10-02T08:00:00.000Z", dateiId: "f-b", bearbStatus: "neu" };
const liste = { sichtbar: [A, B], sichtbarOhneSuche: [A, B], meine: [A, B], alleSichtbar: [A, B], zaehler: { fahrzeug: 2 } };

let toasts;
const sicht = () => rendern(DatencenterView, { data: { weeks: [] }, toast: (t, ton) => toasts.push([t, ton]), drole: "lnb" });
const ansehenKnoepfe = (k) => k.filter((n) => n.tag === "button" && textVon(n.el).includes("Ansehen"));
const offen = (k) => { const m = mitKlasse(k, "modal-h")[0]; return m ? textVon(m.el) : null; };
const tick = () => new Promise((r) => setTimeout(r, 0));
beforeEach(() => { krochenNeu(); toasts = []; welt.dz = liste; welt.warten = {}; });

describe("R5 · l'aperçu montre la pièce du DERNIER clic", () => {
  it("A cliqué, puis B ; B arrive d'abord, A ensuite → l'écran reste sur B", async () => {
    let k = sicht();
    const [kA, kB] = ansehenKnoepfe(k);
    kA.el.props.onClick(); kB.el.props.onClick();
    welt.warten["f-b"].res({ name: "b.pdf", data: "data:application/pdf;base64,QQ==" });
    await tick();
    welt.warten["f-a"].res({ name: "a.pdf", data: "data:application/pdf;base64,QQ==" });
    await tick();
    k = sicht();
    expect(offen(k)).toContain("Bericht-B.pdf");
  });

  it("l'échec de la lecture abandonnée ne fait pas de toast rouge", async () => {
    const k = sicht();
    const [kA, kB] = ansehenKnoepfe(k);
    kA.el.props.onClick(); kB.el.props.onClick();
    welt.warten["f-a"].rej(new Error("Öffnen fehlgeschlagen"));
    welt.warten["f-b"].res({ name: "b.pdf", data: "data:application/pdf;base64,QQ==" });
    await tick(); await tick();
    expect(toasts.filter(([, ton]) => ton === "err")).toHaveLength(0);
    expect(offen(sicht())).toContain("Bericht-B.pdf");
  });

  it("un seul clic s'ouvre comme avant", async () => {
    ansehenKnoepfe(sicht())[0].el.props.onClick();
    welt.warten["f-a"].res({ name: "a.pdf", data: "data:application/pdf;base64,QQ==" });
    await tick();
    expect(offen(sicht())).toContain("Bericht-A.pdf");
  });
});
