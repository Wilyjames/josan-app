// R3.3 · Koordinator-Entscheide a und b.
//  a) Kasten DUPLIZIEREN schob die Kopie hinter die Quelle (`splice(bi+1)`) :
//     die Kästen dahinter rückten weiter, ihre LN-Dokumente (`<woche>|<bi>`)
//     hingen am Nachbarn. Liegt dahinter ein LN oder eine Checkliste mit
//     Stand, kommt die Kopie ans Ende der Woche.
//  b) Checklisten-Dokumente brechen das Kasten-Löschen ab wie LN.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { CHECKLISTE_VORLAGE } from "../../../lib/checkliste.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { duplikatZiel, lnUmnummerierung, CHECKLISTE_VORLAGE_ID, DUPLIKAT_ANS_ENDE_HINWEIS } from "../kastenNummern.js";

const TAG = "24.08-30.08.26";
const mk = (t) => { const b = emptyBlock(); b.titles[0] = t; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: t, status: "Erfolgreich" }; return b; };
const woche = () => ({ tag: TAG, monday: "2026-08-24", blocks: [mk("A"), mk("B"), mk("C")] });
const dok = (vorlage, bi, extra = {}) => ({ id: `${vorlage}-${bi}`, vorlage, baustelle: `${TAG}|${bi}`, zustand: "unterschrieben", entscheidungen: [], ...extra });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("a) Kasten duplizieren", () => {
  it("mit LN mit Stand dahinter : ans Ende", () => {
    expect(duplikatZiel(woche(), 0, [dok("LNW-INFRAGO", 2)])).toEqual({ ziel: 3, ansEnde: true });
  });
  it("mit Checkliste mit Stand dahinter : ans Ende", () => {
    expect(duplikatZiel(woche(), 1, [dok(CHECKLISTE_VORLAGE, 2)])).toEqual({ ziel: 3, ansEnde: true });
  });
  it("sonst wie bisher direkt dahinter (nur Entwurf, nur davor, letzter Kasten)", () => {
    expect(duplikatZiel(woche(), 0, [dok("LNW-INFRAGO", 2, { zustand: "Entwurf" })])).toEqual({ ziel: 1, ansEnde: false });
    expect(duplikatZiel(woche(), 1, [dok("LNW-INFRAGO", 0), dok("LNW-INFRAGO", 1)])).toEqual({ ziel: 2, ansEnde: false });
    expect(duplikatZiel(woche(), 2, [dok("LNW-INFRAGO", 0)])).toEqual({ ziel: 3, ansEnde: false });
  });
  it("dupB setzt die Kopie dorthin, sagt es, und zieht dann nichts nach", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const f = APP.slice(APP.indexOf("const dupB=async(bi)=>{"), APP.indexOf("const delB=async("));
    expect(f).toMatch(/const \{ansEnde:dupEnde\}=await kastenDuplikatZiel\(week,bi\);/);
    expect(f.indexOf("kastenDuplikatZiel(")).toBeLessThan(f.indexOf("await frage("));
    // 29.10.2026 · K4-DUPLIKAT-KOLLISION — die Kopie wird zuerst GESCHRIEBEN (duplikatAnlegen, zwei
    // Geräte zugleich: nur eines kommt durch) statt per splice in mut gesetzt; die Stelle bleibt
    // dupEnde ? Ende : bi+1, das Einfügen selbst steht in duplikationFrisch.js (splice(pos, 0, kopie)).
    expect(f).toMatch(/await duplikatAnlegen\(week,bi,dupEnde\?week\.blocks\.length:bi\+1,kopieBauen\);/);
    expect(readFileSync(new URL("../../../lib/duplikationFrisch.js", import.meta.url), "utf8")).toContain("n.blocks.splice(pos, 0, kopie);");
    expect(f.indexOf("if(!dupErg.ok){")).toBeLessThan(f.indexOf("(async()=>{if(dupEnde)return;"));
    expect(f).toMatch(/if\(dupEnde\)toast\(tt\(DUPLIKAT_ANS_ENDE_HINWEIS\)\);/);
    // 28.10.2026 · Train 3.5.5 (EXT-14): EXT-26 d4742e910 schiebt Chat und Bestätigungen
    // erst nach bestätigtem Speichern der Woche nach (dupGespeichert). Die Absicht bleibt:
    // bei dupEnde rückt nichts nach — beide Verschiebungen stehen weiter hinter if(!dupEnde).
    expect(f).toMatch(/const dupGespeichert=dupEnde\?null:/);
    expect(f).toMatch(/if\(!dupEnde\)dupGespeichert\.then\(g=>g==="ok"\?chatRepository\.bloeckeVerschieben/);
    expect(f).toMatch(/if\(!dupEnde\)dupGespeichert\.then\(g=>g==="ok"\?bestaetigungRepository\.bloeckeVerschieben/);
    expect(f).toMatch(/\(async\(\)=>\{if\(dupEnde\)return;/);
    expect(DUPLIKAT_ANS_ENDE_HINWEIS).toBe("Kopie ans Ende gesetzt, damit Leistungsnachweise ihrem Kasten zugeordnet bleiben");
  });
});

describe("b) Checklisten schützen das Kasten-Löschen wie LN", () => {
  it("die Konstante ist die der Checkliste", () => {
    expect(CHECKLISTE_VORLAGE_ID).toBe(CHECKLISTE_VORLAGE);
  });
  it("eine unterschriebene Checkliste hinter dem gelöschten Kasten bricht ab, nichts wird geschrieben", async () => {
    const doks = [dok(CHECKLISTE_VORLAGE, 1)];
    await sSet("state:dokumente", doks);
    await sSet("state:ln", { [`${TAG}|1`]: { x: 1 } });
    const plan = baustellenLoeschplan([woche()], { weekTag: TAG, bi: 0 });
    expect(lnUmnummerierung(plan, doks).map((t) => t.art)).toEqual(["checkliste"]);
    await expect(baustelleSidecarsLoeschen(plan, { wer: "Test" })).rejects.toThrow(/Löschen abgebrochen: 1 Checkliste hängt an einem nachfolgenden Baustellenkasten/);   // MOD-LN 1111 · 32 : réécrit aussi strict — il épinglait la faute d'accord « 1 Checklisten hängen »
    expect(await sGet("state:ln", {})).toEqual({ [`${TAG}|1`]: { x: 1 } });
  });
});
