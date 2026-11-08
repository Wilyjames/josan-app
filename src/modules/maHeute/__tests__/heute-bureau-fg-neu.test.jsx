// ============================================================
//  08.11.2026 · FIX-HEUTE (A 18:02Z) — Heute au bureau (dk-heute.png, lun. 09.11 06:40), deux écarts de l'app :
//   ① FG « Di., 10.11. · MA-14 fährt · Abfahrt 06:15 » : une Fahrt confirmée sans abfahrtZeit (seulement la recommandée,
//      abfahrtEmpfohlen — celle que FgVorschlaege préremplit) perdait « · Abfahrt 06:15 ». Le départ fixé prime.
//   ② « Neu in Team » : le fil BS-014 montrait un message de 06:58 à 06:40 (pas encore arrivé). Avec `jetzt`, un message
//      daté après maintenant n'est pas « neu » : le dernier message d'avant le remplace. Sans `jetzt` : rien ne change.
//  Mutants : repli abfahrtEmpfohlen retiré → ① ROUGE ; `jetzt` non transmis par neuInTeamDaten → ② ROUGE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";
import { neuInTeamGemischt } from "../logic.js";

const qcMit = (fg) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fg);
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  return qc;
};
const fgSub = (fahrt) => {
  const aus = {};
  const props = { basis: [], me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [], sd: null, jetzt: new Date(2026, 10, 9, 6, 40), psaq: {}, anwesen: {} };
  function Sonde() { aus.r = useHeuteAufgaben(props); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qcMit([fahrt])}><Sonde /></QueryClientProvider>);
  return (aus.r.liste.find((z) => z.id === "fg") || {}).sub;
};
const fahrt = { id: "fg1", datum: "2026-11-10", status: "Bestätigt", fahrer: { name: "MA-14", maId: "ma-14" }, mitfahrer: [{ name: "MA-13", maId: "ma-13" }] };

describe("Heute au bureau · FG et Neu in Team", () => {
  it("① départ recommandé quand aucun n'est fixé ; le fixé prime", () => {
    expect(fgSub({ ...fahrt, abfahrtEmpfohlen: "06:15" })).toBe("Di., 10.11. · MA-14 fährt · Abfahrt 06:15");
    expect(fgSub({ ...fahrt, abfahrtEmpfohlen: "06:15", abfahrtZeit: "06:05" })).toBe("Di., 10.11. · MA-14 fährt · Abfahrt 06:05");
    expect(fgSub(fahrt)).toBe("Di., 10.11. · MA-14 fährt");
  });
  it("② un message pas encore arrivé n'est pas « neu »", () => {
    const jetzt = new Date("2026-11-09T05:40:00Z");   // lun. 06:40 Berlin
    const baustellen = [{ konvId: "k14", baustelle: "BS-014", messages: [
      { id: "m1", vonId: "ma-14", vonName: "MA-14", text: "Ich bringe die zweite Warnleuchten-Kiste mit.", ts: "2026-11-08T18:20:00Z" },
      { id: "m2", vonId: "ma-17", vonName: "MA-17", text: "Signalhorn für Posten 2 fehlt noch.", ts: "2026-11-09T05:58:00Z" }] }];
    const dispoMsgs = [{ id: "d1", maId: "ma-13", from: "dispo", text: "später", ts: "2026-11-09T07:00:00Z" },
      { id: "d2", maId: "ma-13", from: "dispo", text: "gestern", ts: "2026-11-08T10:00:00Z" }];
    const arg = { dispoMsgs, maId: "ma-13", michId: "ma-13", name: "MA-13", baustellen };
    expect(neuInTeamGemischt({ ...arg, jetzt }).map((e) => e.wer + ":" + e.text)).toEqual(["MA-14:Ich bringe die zweite Warnleuchten-Kiste mit.", "Disposition:gestern"]);
    // sans horloge : inchangé (appelants d'avant)
    expect(neuInTeamGemischt(arg).map((e) => e.wer)).toEqual(["Disposition", "MA-17", "Disposition"]);
  });
  it("② la carte de la coque transmet l'heure ; mutant : sans elle, rouge", () => {
    const src = readFileSync(new URL("../../ma-design/neuInTeamDaten.js", import.meta.url), "utf8");
    const ok = (s) => /neuInTeamGemischt\(\{[^)]*jetzt: new Date\(\)/.test(s);
    expect(ok(src)).toBe(true);
    expect(ok(src.replace(" jetzt: new Date(),", ""))).toBe(false);
  });
  it("① mutant : le repli abfahrtEmpfohlen retiré → rouge", () => {
    const src = readFileSync(new URL("../aufgabenQuellen.js", import.meta.url), "utf8");
    expect(src).toContain("fg[0].abfahrtZeit || fg[0].abfahrtEmpfohlen");
  });
});
