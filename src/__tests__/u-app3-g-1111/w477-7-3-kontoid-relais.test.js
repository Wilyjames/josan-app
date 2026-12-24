// Wagon g · 477-7.3 (part App) — la question relayée porte le COMPTE qui la pose, pour que la réponse
// (`konto:<id>`, lib L-REFUS-8 staffelstab.js) aille à lui seul et pas à tout son profil.
// L'id est celui de la cloche (`glockeWer.kontoId = account.id`, l.4472) : passtZuWho compare les mêmes.
// Ici, l'hôte : chaque `kontext` d'AssistentFrage et le `relais` du PlanungsPanel portent kontoId.
// Sans compte (null) : la lib garde l'adresse au profil, comme avant.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const bloc = (debut, fin) => { const i = APP.indexOf(debut); expect(i, debut).toBeGreaterThan(0); return APP.slice(i, APP.indexOf(fin, i) + fin.length); };
// perf-plan-1 (M3) charge le Wochenplan par `AssistentFrageSpaet` (même composant, chargé tard) : les deux noms comptent.
// 24.12.2026 : `<WilyTor Feld={AssistentFrage} …>` est ce même composant derrière la porte de la plateforme (josan:wily_plattform_1224), mêmes props.
const kontexte = [...APP.matchAll(/<(?:AssistentFrage(?:Spaet)?\b|WilyTor Feld=\{AssistentFrage\})[\s\S]*?kontext=\{\{([\s\S]*?)\}\}\}?/g)].map((m) => m[1]);

describe("477-7.3 · le compte qui demande est passé au relais", () => {
  it("les quatre AssistentFrage portent kontoId dans leur kontext", () => {
    expect(kontexte).toHaveLength(4);
    kontexte.forEach((k) => expect(k).toMatch(/kontoId:/));
  });
  it("Dispo et PlanEdit : kontoId = account.id (la même que la cloche)", () => {
    const dispo = kontexte.filter((k) => k.includes("akteurPerson(verlaufAkteur())"));
    expect(dispo).toHaveLength(3);
    dispo.forEach((k) => expect(k).toMatch(/kontoId:\((props\.)?account&&(props\.)?account\.id\)\|\|null/));
    expect(APP).toContain("const glockeWer=useMemo(()=>({art:\"dispo\",drole,kontoId:(props.account&&props.account.id)||null})");
  });
  it("MA : kontoId est celui que l'hôte lui passe (account.id)", () => {
    const ma = kontexte.find((k) => k.includes("maPerson"));
    expect(ma).toMatch(/kontoId:kontoId\|\|null/);
    expect(APP).toContain("kontoId={(account&&account.id)||null}");
    // 24.12.2026 : le chat « Frag Wily » de Team (team:wily_faden_1224) porte le même compte que « Heute »
    expect(APP).toMatch(/wily=\{\{Feld:AssistentFrage,[^\n]*kontext:\{drole:null,person:\{[^{}]*\},kontoId:kontoId\|\|null\}/);
  });
  it("le relais du PlanungsPanel porte kontoId, et PlanEdit reçoit account de Dispo", () => {
    const r = bloc("relais:nurLesen?null:{profil:drole||null,", "}}}}/>");
    expect(r).toMatch(/kontoId:\(account&&account\.id\)\|\|null/);
    expect(bloc("function PlanEdit(", "}){")).toMatch(/[,{]account=null\}\)\{$/);
    expect(APP).toMatch(/<PlanEdit \{\.\.\.props\}/);
  });
});
