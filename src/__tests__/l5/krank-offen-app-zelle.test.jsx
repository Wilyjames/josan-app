// ============================================================
//  M9 KRANKOFFEN (30.11.2026) · C21 — LA CELLULE DU PLAN DISPO (App.jsx l.10845) MONTRE « Krankmeldung offen ».
//  Couche KRANKOFFEN (docs/tagesbericht/KRANKOFFEN-APP-PATCH.md), posée par la coordination (jeton App.jsx) : l.404
//  (import de krankOffenHinweis en fin de l'import existant de luSchalter.js) et l.10845 (la marque dans `chips`).
//  Le banc lit la VRAIE ligne 10845, en tire le segment de la cellule qui va de la marque rouge de l'absence accordée
//  (`a`) jusqu'au commentaire SMART v1 §6, le compile (oxc, celui de vite) et le REND (react-dom/server) avec le vrai
//  krankOffenHinweis.js, le vrai buildAbsences/isAbsent (la valeur `a` comme App.jsx l.10751) et le vrai dayDate.
//  ROUGE tant que la couche n'est pas posée (App.jsx de train53), VERT une fois posée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildAbsences, isAbsent } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";

const H = vi.hoisted(() => ({ schalter: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));
const { krankOffenHinweis } = await import("../../modules/abwesenheit/krankOffenHinweis.js");

const lies = (...t) => fs.readFileSync(path.join(process.cwd(), ...t), "utf8");
const APP = lies("src", "legacy", "App.jsx").split("\n");
const ROT = '{a&&<span className="wchip red">{a}!</span>}';
const SMART = "{/* 02.10.2026 · SMART v1 §6";

/** Le segment de la VRAIE cellule (l.10845) entre la marque rouge `a` et le commentaire SMART, compilé une fois. */
let zelle = null;
async function zelleBauen() {
  if (zelle) return zelle;
  const z = APP[10844];
  const i = z.indexOf(ROT), j = z.indexOf(SMART);
  expect(i, "App.jsx:10845 porte la marque rouge de l'absence accordée").toBeGreaterThanOrEqual(0);
  const seg = z.slice(i, j);
  expect(seg, "App.jsx:10845 : la marque KRANKOFFEN entre la marque rouge et SMART v1 §6 (couche posée ?)").toContain("krankOffenHinweis(antraege,nmw,dd,{abwesend:a})");
  const { transformWithOxc } = await import("vite");
  const quelle = `const Zelle = ({ antraege, nmw, dd, a, tt, krankOffenHinweis }) => (<>${seg}</>);`;
  const { code } = await transformWithOxc(quelle, "zelle.jsx", { lang: "jsx", jsx: { runtime: "classic" } });
  zelle = new Function("React", `${code}\nreturn Zelle;`)(React);
  return zelle;
}
/** La cellule du jour d (0 = lundi 30.11.2026) pour `name`, comme App.jsx l.10751 (a = isAbsent(abs, nmw, dd)). */
async function rendern(antraege, name, d) {
  const Zelle = await zelleBauen();
  const dd = dayDate(new Date(2026, 10, 30).toISOString(), d);   // minuit LOCAL du lundi, sous TZ=UTC comme sous Berlin
  const a = isAbsent(buildAbsences(antraege), name, dd);
  return renderToStaticMarkup(<Zelle antraege={antraege} nmw={name} dd={dd} a={a} tt={(x) => x} krankOffenHinweis={krankOffenHinweis} />);
}
const K = (extra) => ({ id: "k1", typ: "krank", name: "Testa Muster", status: "eingereicht", von: "2026-12-01", bis: "2026-12-02",
  grund: "Grippe erfunden", fileId: "f-erfunden", ...extra });
beforeEach(() => { H.schalter = {}; });

describe("KRANKOFFEN · App.jsx (couche posée) : la marque dans la cellule du plan Dispo", () => {
  it("l.404 : krankOffenHinweis importé en fin de l'import existant de luSchalter.js, avant son commentaire", () => {
    expect(APP[403]).toMatch(/luSchalter\.js"; import \{ krankOffenHinweis \} from "\.\.\/modules\/abwesenheit\/krankOffenHinweis\.js"; {3}\/\/ M9 KRANKOFFEN \(30\.11\) : .*\(hier : .*\) {3}\/\/ Audit 18-K4/);
    expect(APP.length - (APP.at(-1) === "" ? 1 : 0), "App.jsx garde ses 22520 lignes").toBe(22520);
  });

  it("AN : la cellule d'un jour couvert par une Krankmeldung NON tranchée montre la marque (eingereicht, in_pruefung, rueckfrage)", async () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    for (const status of ["eingereicht", "in_pruefung", "rueckfrage"]) {
      const html = await rendern([K({ status })], "Testa Muster", 1);   // mardi 01.12
      expect(html, status).toContain('data-anker="plan-krank-offen"');
      expect(html, status).toContain(">Krankmeldung offen</span>");
      expect(html, status).toContain('class="wchip amber"');
      expect(html, status).not.toContain("wchip red");   // pas d'absence accordée : rien d'exclu
      expect(html, "le fait seul").not.toMatch(/Grippe|erfunden/);
    }
    expect(await rendern([K()], "Testa Muster", 2)).toContain("Krankmeldung offen");   // mercredi 02.12, dernier jour
    expect(await rendern([K()], "Testa Muster", 0), "lundi 30.11, avant la période").toBe("");
    expect(await rendern([K()], "Testa Muster", 3), "jeudi 03.12, après la période").toBe("");
    expect(await rendern([K()], "Erfa Beispiel", 1), "une autre personne").toBe("");
  });

  it("AUS (défaut, autre valeur) : la cellule ne montre RIEN", async () => {
    expect(await rendern([K()], "Testa Muster", 1)).toBe("");
    H.schalter["plan:krank_offen_hinweis_1130"] = "aus";
    expect(await rendern([K()], "Testa Muster", 1)).toBe("");
  });

  it("AN : une Krankmeldung `genehmigt` n'est PAS marquée « offen » — la marque rouge d'hier, seule", async () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    const html = await rendern([K({ status: "genehmigt" })], "Testa Muster", 1);
    expect(html).toBe('<span class="wchip red">Krank!</span>');
    expect(html).not.toContain("Krankmeldung offen");
    for (const status of ["abgelehnt", "storniert"]) expect(await rendern([K({ status })], "Testa Muster", 1), status).toBe("");
  });

  it("AUCUNE EXCLUSION : regeln.js:32 inchangé, la Krankmeldung non tranchée n'est pas une absence au plan", async () => {
    expect(lies("src", "modules", "abwesenheit", "regeln.js").split("\n")[31])
      .toBe('export const abwesenheitInKraft = (a) => !!(a && a.status === "genehmigt" && !a.deletedAt);');
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    const dd = dayDate(new Date(2026, 10, 30).toISOString(), 1);
    expect(isAbsent(buildAbsences([K()]), "Testa Muster", dd)).toBeFalsy();
    // la ligne de la cellule ne touche ni isAbsent ni abs : la valeur `a` est celle d'hier (l.10751)
    expect(APP[10844]).not.toMatch(/isAbsent|buildAbsences|abwesenheitInKraft/);
  });

  it("gel Istzeit : la marque vit dans la cellule de PlanEdit (Dispo), ni MaPlan ni la carte Ist", () => {
    let k = 10844; while (k >= 0 && !/^function [A-Z]/.test(APP[k])) k--;
    expect(APP[k]).toMatch(/^function PlanEdit\(/);
    const treffer = APP.map((z, i) => (z.includes("krankOffenHinweis") ? i + 1 : null)).filter(Boolean);
    expect(treffer, "krankOffenHinweis n'est lu qu'aux deux lignes de la couche").toEqual([404, 10845]);
  });
});
