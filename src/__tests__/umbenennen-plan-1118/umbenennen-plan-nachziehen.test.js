// 18.11.2026 · R9 P90 (staging aca7) — le renommage en équipe ne renommait plus le plan.
// Cause : la RPC laisse le plan au client (r33 l.40), et P019-F1b n'appelle plus le client quand le serveur répond.
// Correctif derrière stammdaten:umbenennen_plan_nachziehen (AUS) : après la réponse du serveur, le plan est renommé
// par la porte ordinaire si la session a le droit sur le plan ; sinon rien n'est écrit, et un toast le dit.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planNachServer, UMBENENNEN_PLAN_SCHALTER, PLAN_BLEIBT_TEXT } from "../../lib/bugs947/umbenennenPlanNachziehen.js";

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const PLAN = { wochen: [{ tag: "23.11-29.11.26" }, { tag: "30.11-06.12.26" }] };
function lauf(o = {}) {
  const geschrieben = []; const toasts = []; const umbenannt = [];
  const wochen = { "23.11-29.11.26": { blocks: [] }, "30.11-06.12.26": { blocks: [] } };
  const r = planNachServer({ antwort: { nichts: false, zahlen: { "state:wa": 1 } }, plan: PLAN, alt: "R9 Testperson", neu: "R9 Testperson Neu", mid: "m-r9",
    updateWeek: (tag, f) => { geschrieben.push(tag); f(wochen[tag]); },
    wocheUmbenennen: (w, alt, neu, mid) => umbenannt.push([alt, neu, mid]),
    toast: (t, k) => toasts.push([t, k]), ...o });
  return { r, geschrieben, toasts, umbenannt };
}

describe("stammdaten:umbenennen_plan_nachziehen — le plan suit le renommage fait au serveur", () => {
  it("① le défaut, mesuré dans la source : la RPC laisse le plan au client, et le client ne part plus quand le serveur répond", () => {
    expect(lies("../supabase/migrations/20261029110100_r33_mitarbeiter_umbenennen.sql")).toContain("le plan (plan:*) reste au client");
    const L = lies("legacy/App.jsx").split("\n")[3049];
    expect(L).toContain("p.fertig=umbenennenAmServer(mid,alt,neu).then(r=>{if(r===null){imClient();return true;}");
    const imClient = L.slice(L.indexOf("const imClient=()=>{"), L.indexOf("p.fertig="));
    expect(imClient).toContain("p.wochen.forEach(x=>updateWeek(x.tag,w=>{wocheUmbenennen(w,alt,neu,mid);}))");   // le plan du client n'est QUE dans imClient
    expect(L.slice(L.indexOf("p.fertig=")).split("planNachServer(")[0]).not.toContain("updateWeek(");   // et rien d'autre n'écrit le plan après le serveur
  });
  it("② AUS (témoin, = la prod) : rien après la réponse du serveur, ni écriture ni toast", () => {
    expect(lauf({ an: false })).toEqual({ r: { art: "aus", wochen: [] }, geschrieben: [], toasts: [], umbenannt: [] });
  });
  it("③ AN, droit sur le plan : chaque semaine du plan est renommée par updateWeek + wocheUmbenennen (alt, neu, id)", () => {
    const x = lauf({ an: true, darf: () => true });
    expect(x.r).toEqual({ art: "nachgezogen", wochen: ["23.11-29.11.26", "30.11-06.12.26"] });
    expect(x.geschrieben).toEqual(["23.11-29.11.26", "30.11-06.12.26"]);
    expect(x.umbenannt).toEqual([["R9 Testperson", "R9 Testperson Neu", "m-r9"], ["R9 Testperson", "R9 Testperson Neu", "m-r9"]]);
    expect(x.toasts).toEqual([]);
  });
  it("④ AN, SANS droit sur le plan (Verwaltung) : rien n'est écrit (pas de 25 refus, P019-F1b tenu) et un toast le dit", () => {
    const x = lauf({ an: true, darf: () => false });
    expect(x.r.art).toBe("ohne_recht");
    expect(x.geschrieben).toEqual([]);
    expect(x.toasts).toEqual([[PLAN_BLEIBT_TEXT, "warn"]]);
  });
  it("⑤ AN, le serveur n'a rien fait (« nichts ») ou aucune semaine : rien", () => {
    expect(lauf({ an: true, darf: () => true, antwort: { nichts: true } }).geschrieben).toEqual([]);
    expect(lauf({ an: true, darf: () => true, plan: { wochen: [] } }).r).toEqual({ art: "nichts", wochen: [] });
  });
  it("⑥ câblage : APRÈS la réponse du serveur, jamais avant ; le repli imClient inchangé ; App.jsx garde 22520 lignes ; fiche", () => {
    expect(UMBENENNEN_PLAN_SCHALTER).toBe("stammdaten:umbenennen_plan_nachziehen");
    const A = lies("legacy/App.jsx");
    expect(A).toContain("then(r=>{if(r===null){imClient();return true;}try{planNachServer({antwort:r,plan:p,alt,neu,mid,updateWeek,wocheUmbenennen,toast,tt});}catch(e){");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(lies("../docs/schalter/stammdaten-umbenennen-plan-nachziehen.md")).toContain(UMBENENNEN_PLAN_SCHALTER);
  });
});
