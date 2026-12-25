// 25.12.2026 — ordre du Chef : au bureau, l'écran de démarrage montre le logo et « wird geladen », jamais une liste (« ce message n'a pas sa place, enlève ça dans le démarrage »).
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import StartLetzterPlan from "../../components/StartLetzterPlan.jsx";

describe("l'écran de démarrage", () => {
  it("au bureau : rien de plus que l'image, pour chaque profil", () => {
    for (const drole of ["chefin", "administrator", "einsatzleiter", "lohn", "qm", "teamleiter"]) expect(r(h(StartLetzterPlan, { konto: { role: "disposition", drole } }))).toBe("");
    expect(existsSync("src/modules/smart/StartLage.jsx")).toBe(false); expect(readFileSync("src/components/StartLetzterPlan.jsx", "utf8")).not.toMatch(/START_BUERO|Zuerst bei dir/);
  });
  it("App.jsx : la même image jusqu'au premier dessin, au bureau, clé allumée ; sinon l'attente d'hier", () => {
    const a = readFileSync("src/legacy/App.jsx", "utf8");
    expect(a).toContain('if(account&&!session&&screen!=="profilwahl")if(account.role==="disposition"&&!demoGlobal&&lageNeuAn())return bootBild();else'); expect(a).toContain("if(!loaded)return bootBild();"); expect(a).toContain('<div className="laedt">{tt("Lädt …")}');
  });
});
