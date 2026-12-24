// Wagon e · point 5 — material.md:148-150 (VT2609, corrigées sans banc). Trois gardes :
//  material-2 : la consigne MatTeamMsg allume la cloche (mitteilungNotif + sendeAlle) ;
//  material-3 : l'onglet Woche n'est éditable qu'avec le droit material (et pas en mois clos) ;
//  material-8 : l'ancienneté d'une position compte depuis SON jour (v.date), le lundi seulement à défaut.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const ab = (kopf, ende) => { const i = APP.indexOf(kopf); expect(i, kopf).toBeGreaterThan(0); const j = APP.indexOf(ende, i); expect(j, ende).toBeGreaterThan(i); return APP.slice(i, j); };

describe("material-2 · la consigne matérielle sonne chez le Mitarbeiter", () => {
  it("send écrit la Mitteilung puis émet une cloche par homme", () => {
    const send = ab("function MatTeamMsg({", "if(!days.length)return null;");
    expect(send).toContain("const lauf=ft3()?setMsgs(p=>[...(p||msgs||[]),...add]):setMsgs([...msgs,...add]);");
    expect(send).toContain("if((await Promise.resolve(lauf).catch(()=>true))===false){setTxt(x=>x||t);return;}");   // A6 23.12 : le verdict du serveur d'abord, la cloche après
    expect(send).toContain("add.map(o=>mitteilungNotif(o.maId,{msgId:o.id,text:o.text,thema:TOPICS.material}))");
    expect(send).toContain("notificationsRepository.sendeAlle(glocken)");
  });
});

describe("material-3 · l'onglet Woche suit le droit material", () => {
  it("kannMaterial se lit dans les droits (darfSchreiben), pas dans un nom de rôle", () => {
    expect(APP).toContain('const kannMaterial=darfSchreiben("material",drole,(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null);');
  });
  it("chaque champ, chaque liste et le × de la table Woche sont gardés", () => {
    const t = ab("<tbody>{b.mat.map((m,mi)=>{", "</tbody></table><datalist id={`material-stammdaten-${bi}`}>");
    const felder = t.match(/<GeduldigesFeld [^>]*?(?=value=)/g) || [];
    expect(felder.length).toBeGreaterThanOrEqual(4);
    for (const f of felder) expect(f).toContain("readOnly={!kannMaterial||!!matZu}");
    const wahl = t.match(/<JosanWahl [^>]*?(?=onChange=)/g) || [];
    expect(wahl.length).toBeGreaterThanOrEqual(2);
    for (const w of wahl) expect(w).toContain("disabled={!kannMaterial||!!matZu}");
    expect(t).toContain('{kannMaterial&&<button className="edp-del" title={tt("Position löschen")}');
  });
});

describe("material-8 · l'ancienneté compte depuis le jour de la position", () => {
  it("v.date d'abord, le lundi à défaut, null sans les deux", () => {
    const m = APP.match(/seitTagen:(\(v\.date\|\|v\.monday\)\?Math\.round\(\(Date\.now\(\)-new Date\(v\.date\|\|v\.monday\)\.getTime\(\)\)\/86400000\):null)/);
    expect(m, "la ligne seitTagen").toBeTruthy();
    const f = new Function("v", `return ${m[1]};`);
    const vor = (tage) => new Date(Date.now() - tage * 86400000).toISOString();
    expect(f({ date: vor(1), monday: vor(5) })).toBe(1);
    expect(f({ monday: vor(5) })).toBe(5);
    expect(f({})).toBeNull();
  });
});
