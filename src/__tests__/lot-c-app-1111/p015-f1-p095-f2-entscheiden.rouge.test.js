// LOT C · P015-F1 (part « un refus de la porte se dit ») et P095-F2 — ROUGE sur la prod c600df34a1.
//  P015-F1 : la ligne `entscheiden` de la prod (P025-F7, u-app1) n'a pas de try/catch : un refus de la porte
//            reste une erreur non rattrapée, sans toast.
//  P095-F2 : le message de refus au Mitarbeiter (prod : `id:uid()`, `setMsgs` sans verdict) se perd ou se double
//            en cas de collision ; attendu : clef dérivée de l'Antrag et de sa décision, reposé une fois.
//  App.jsx est du wagon u-app d'A : la correction du lot C n'y est pas rejouée → FAUTE à A.u-app1.
import { describe, it, expect } from "vitest";
import { block, zeile, ausfuehren } from "./_app.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { nachrichtEinfuegen } from "../../modules/abwesenheit/wirkung.js";
import { berlinDatum } from "../../lib/dates.js";

describe("LOT C · P015-F1 — un refus de la porte se dit", () => {
  it("un refus de la porte se dit en allemand, il ne reste pas une erreur non rattrapée", async () => {
    const z = zeile("const tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege},{vorher:a?a.status:null})")   // u-app1 × lot C : la clé sans « ; » — u-app1-d attrape le rejet (.catch) sur la même ligne;
    const toasts = [];
    const r = await ausfuehren(`return (async()=>{${z}\nreturn "weiter";})();`, { id: "a1", a: { status: "beantragt" }, status: "genehmigt", grund: "", setAntraege: () => {}, tt: (x) => x, fehlerKlartext, toast: (t, k) => toasts.push([t, k]),
      abwesenheitTor: { entscheiden: async () => { throw new Error("Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Abwesenheiten“ nicht schreiben"); } } });
    expect(r).toBe(undefined);
    expect(toasts).toHaveLength(1);
    expect(toasts[0][1]).toBe("err");
    expect(toasts[0][0]).toMatch(/Berechtigung/);
  });
});
describe("LOT C · P095-F2 — le message de refus survit à une collision", () => {
  // f62359f0df (ma-audit-fix-1208 G4) : la fiche se trouve par maVonAntrag (maId d'abord, nom en repli), le refus sonne aussi (G3, notificationsRepository.sende) ;
  // bd391de374 : l'échec du message se dit sous ft3 — injectés : maVonAntrag au même rôle que maByName, ft3 AUS, sende sans effet (comme e199b1fcb0 pour le banc frère).
  const code = block("if(status===\"abgelehnt\"&&a){const m=maVonAntrag(a,data&&data.stammdaten);", "ts:new Date().toISOString(),rd:true,rm:false}");
  async function ablehnen({ erstesOk }) {
    let liste = [{ id: "alt-1", text: "déjà là" }]; let rufe = 0;
    const setMsgs = (f) => { rufe++; if (rufe === 1 && !erstesOk) { f(liste); return Promise.resolve(false); } liste = f(rufe === 1 ? liste : [...liste, { id: "fremd-2", text: "arrivé entre-temps" }]); return Promise.resolve(true); };
    ausfuehren(code, { status: "abgelehnt", a: { id: "a1", name: "Test Person", von: "2026-11-20", bis: "2026-11-24" }, data: { stammdaten: {} }, maVonAntrag: () => ({ id: "m1", sprache: "de" }), ft3: () => false, toast: () => {}, tt: (x) => x, notificationsRepository: { sende: async () => {} },
      tor: { antraege: [{ id: "a1", entschieden: "2026-11-11T09:00:00.000Z" }] }, msgs: [], grund: "Besetzung", ttFor: (_l, x) => x, berlinDatum, nachrichtEinfuegen, setMsgs, uid: () => "zufall" });
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    return { liste, rufe };
  }
  it("écriture acceptée : un message, une écriture, clef dérivée de l'Antrag et de sa décision", async () => {
    const { liste, rufe } = await ablehnen({ erstesOk: true });
    expect(rufe).toBe(1);
    expect(liste.map((m) => m.id)).toEqual(["alt-1", "abw:a1:abgelehnt:2026-11-11T09:00:00.000Z"]);
    expect(liste[1].text).toBe("❌ Dein Antrag wurde abgelehnt · 20.11.2026 → 24.11.2026 — Grund steht im Antrag")   /* Entscheid 23.12 : kein Grund im Chat */;
  });
  it("écriture refusée (collision) : le message est reposé une fois sur la liste fraîche, rien d'étranger n'est perdu", async () => {
    const { liste, rufe } = await ablehnen({ erstesOk: false });
    expect(rufe).toBe(2);
    expect(liste.map((m) => m.id)).toEqual(["alt-1", "fremd-2", "abw:a1:abgelehnt:2026-11-11T09:00:00.000Z"]);
  });
});
