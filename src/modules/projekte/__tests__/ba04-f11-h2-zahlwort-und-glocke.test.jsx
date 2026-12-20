// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F11 (pluriels) et H2 (cloche LV).
//  F11 : « 1 Schichten », « 3 Nachtrag offen », « 1 Baustellen » → le nombre accorde le mot.
//  H2  : LvWaechter garde en mémoire les alarmes envoyées et ne la purgeait jamais — une alarme rangée
//        qui revient dans la même session n'était plus posée. Attendu : ce qui n'est plus attendu sort.
//  Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import { gesendetBereinigen } from "../lvGesendet.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setDemo(false); });

const rendre = (nachtraege) => {
  queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ id: "a", titel: "BA04-Aktiv (erfunden)", budget: {}, baustellen: [], anrs: [] }], nachtraege, kataloge: {} });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="projektmanager" toast={() => {}} /></QueryClientProvider>);
};

describe("F11 · le nombre accorde le mot", () => {
  it("2 Nachträge ouverts sur une carte → « 2 Nachträge offen », jamais « 2 Nachtrag offen »", () => {
    const html = rendre([{ id: "n1", projektId: "a", status: "eingereicht", betrag: 10 }, { id: "n2", projektId: "a", status: "pruefung", betrag: 20 }]);
    // 04.12 (M11, PROJEKT-FORMAT-1204, M3 : pas d'emoji) : le jeton perd son ⚖, l'accord du mot reste la loi
    expect(html).not.toMatch(/>2 Nachtrag offen</);
    expect(html).toMatch(/<span class="kf-chip orange">2 Nachträge offen<\/span>/);
  });
  it("0 Schicht → « 0 Schichten » ; la source n'écrit plus « {n} Schichten » ni « Baustelle(n) » en dur", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/\.schichten\} \{tt\("Schichten/);
    expect(src).not.toMatch(/\$\{pIst\.schichten\} \$\{tt\("Schichten"\)\}/);
    expect(src).not.toContain('tt("Baustelle(n)")');
    expect(src).not.toContain('{offenN} {tt("Nachtrag offen")}');
  });
});

describe("H2 · une alarme LV qui revient est reposée", () => {
  it("rangée puis revenue : elle n'est plus dans la mémoire « déjà envoyé »", () => {
    const g = new Set(["lv:p:l1:nachtrag:pm", "lv:p:l2:ueber:pm"]);
    gesendetBereinigen(g, ["lv:p:l2:ueber:pm"]);
    expect([...g]).toEqual(["lv:p:l2:ueber:pm"]);
  });
  it("le Wächter purge après le rangement", () => {
    const src = readFileSync(new URL("../components/LvWaechter.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/raeumeAuf\([^)]*\); gesendetBereinigen\(gesendet\.current, soll\)/);
  });
});
