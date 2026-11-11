// ============================================================
//  AUDIT MODUL bestaetigung · 11.11.2026 · M3 (écran) — le board se REND avec
//  un tampon d'envoi illisible, et n'invente pas une « Deadline » de 1970.
//  Rendu réel (`react-dom/server`), magasin de requêtes pré-rempli.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import UnbestaetigtBoard from "../../modules/bestaetigung/components/UnbestaetigtBoard.jsx";

const TAG = "12.10-18.10.26";
function woche() {
  const b = emptyBlock();
  b.titles[2] = "Bf Beispielstadt";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: "Ada Beispiel", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
const rendu = (waState) => {
  queryClient.setQueryData(["bestaetigung", TAG], { conf: {}, conf2: {} });
  queryClient.setQueryData(["unbestaetigt", TAG], { rueck: [], faelle: [], erinnerungen: {} });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(UnbestaetigtBoard, { week: woche(), drole: "einsatzleiter", waState, conf: {}, setConf() {},
      msgs: [], setMsgs() {}, toast() {}, data: { stammdaten: { mitarbeiter: [] }, weeks: [] } })));
};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });

describe("M3 (écran) · tampon d'envoi illisible", () => {
  it("le board se rend, la ligne est là, et aucune date de 1970 n'est affichée", () => {
    let html = "";
    expect(() => { html = rendu({ [wKey(TAG, "Ada Beispiel")]: "kaputt" }); }).not.toThrow();
    expect(html).toContain("Ada Beispiel");
    expect(html).toContain("Plan gesendet");
    expect(html).not.toMatch(/NaN|Invalid Date/);
    expect(html).toMatch(/Deadline\s*(<!-- -->)?\s*(<!-- -->)?—/);
  });

  it("GARDE · un tampon lisible affiche sa deadline (jour + heure)", () => {
    const html = rendu({ [wKey(TAG, "Ada Beispiel")]: new Date(2026, 9, 12, 7, 0).toISOString() });
    expect(html).toMatch(/Deadline[^—]*07:00/);
  });
});
