// T-08 (audit transverse, MAJEURE) — la session Mitarbeiter porte l'id de la fiche ;
// la vue MA lit par id derrière read_from["auth:ma_sitzung_id"] (AUS = par nom, comme avant).
// Le repli par nom ne vaut qu'en l'absence d'id. Fiche : docs/schalter/auth-ma-sitzung-id.md.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { maByName } from "../../lib/lohn.js";

const app = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8");
const FICHES = { mitarbeiter: [{ id: "a", name: "Testa Muster" }, { id: "b", name: "Testa Muster" }] };

// 14.11.2026 · train 41 (M1.allumage) — LA LIGNE DU CANDIDAT N'EST PLUS CELLE DE LA SOURCE.
// Au candidat 41, `const me=` porte DEJA la voie `mae:client` (D3 tour 2 / D5 : meineFiche sur
// konto.mitarbeiter_id) et s'indente de trois espaces, pas deux. T-08 se greffe DEVANT elle :
// AN, la session donne l'id ; AUS, la ligne d'hier mot pour mot. Le banc joue donc la ligne
// reelle, `mae:client` ETEINT — ce qui laisse exactement les trois cas qu'il mesurait.
function meVon(schalter, maId, name, viewAs = false) {
  const m = app.slice(app.indexOf("function MA({data:weltRoh")).match(/\n {2,4}const me=(.*?);[^\n]*\n/);
  expect(m, "ligne `const me=` de MA").toBeTruthy();
  return new Function("authSchalterAn", "maByName", "maeClientAn", "meineFiche", "konto", "viewAs", "data", "maId", "name", `return (${m[1]});`)(
    (k) => k === "auth:ma_sitzung_id" && schalter, maByName, () => false, () => null, null, viewAs, { stammdaten: FICHES }, maId, name);
}

describe("T-08 · la session Mitarbeiter désigne une fiche, pas un nom", () => {
  it("témoin : maByName rend le premier homonyme", () => {
    expect(maByName(FICHES, "Testa Muster").id).toBe("a");
  });
  it("chaque setSession({role:\"ma\"…}) porte l'id de la fiche", () => {
    const sites = [...app.matchAll(/setSession\(\{role:"ma",([^}]*)\}/g)].map((m) => m[1]);
    expect(sites.length).toBeGreaterThanOrEqual(6);
    expect(sites.filter((s) => !/\b(maId|mitarbeiterId|id)\s*:/.test(s)), "points d'entrée sans id").toEqual([]);
  });
  it("la vue MA reçoit l'id de la session", () => {
    // 10.12 : 00452f902d (konto-fix 1208 G2) — `name=` est le nom ACTUEL de la fiche désignée par session.maId (repli session.name) ; l'id passe toujours.
    expect(app).toContain('<MA {...shared} name={(((data.stammdaten&&data.stammdaten.mitarbeiter)||[]).find(x=>x&&session.maId&&x.id===session.maId)||{}).name||session.name/*');
    expect(app).toMatch(/<MA \{\.\.\.shared\} name=\{[^\n]*?\|\|session\.name\/\*[^*]*\*\/\} kontoId=\{\(account&&account\.id\)\|\|null\} konto=\{account\|\|null\} maId=\{session\.maId\|\|null\}/);
    expect(app).toMatch(/function MA\(\{data:weltRoh,name,maId,/);
  });
  it("AN : l'homonyme b lit SA fiche", () => {
    expect(meVon(true, "b", "Testa Muster").id).toBe("b");
  });
  it("AN sans id : repli par nom", () => {
    expect(meVon(true, null, "Testa Muster").id).toBe("a");
  });
  it("AUS : par nom, comme avant", () => {
    expect(meVon(false, "b", "Testa Muster").id).toBe("a");
  });
  //  T44 · 41 P44 (M3.ma-b, 16.11.2026) — LE VERROU QUE LA LIGNE DU DÉPÔT N'AVAIT PAS.
  //  S07 ⑧ (modules/lohn) tient depuis le 06.11 que la vue empruntée montre la fiche du
  //  salarié REGARDÉ, jamais celle de la session — c'est le rôle du `!viewAs&&` de la voie
  //  mae:client. Allumée sans ce verrou, la voie T-08 l'aurait contredit. Elle le porte
  //  donc aussi, et cet essai le mesure.
  it("AN sous vue empruntée : la fiche reste celle du nom regardé (garde S07 ⑧)", () => {
    expect(meVon(true, "b", "Testa Muster", true).id).toBe("a");
  });
});
