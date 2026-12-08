// AUDIT PLANUNG 08.12 · constats de la lecture complète App.jsx 5600-11300, sous read_from["planung:audit_fix_1208"].
// Chaque site garde, dans sa branche AUS, l'expression d'hier mot pour mot (AUS = l'app d'avant) ; la branche AN
// porte le correctif. Rouge sur de68a37eea : aucune branche AN, et `uhrzeitWieFeld` absent.
import { describe, it, expect, vi } from "vitest";
import { appAllein } from "../_quelle.js";

let an = false;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => an && k === "planung:audit_fix_1208" }));
const mod = await import("../../modules/einsatzsteuerung/auditFix1208.js").catch(() => ({}));
const APP = appAllein();
const has = (s) => APP.includes(s);

describe("planung:audit_fix_1208 · l'interrupteur", () => {
  it("AUS par défaut, seul « an » allume", () => {
    an = false; expect(mod.auditFix1208An && mod.auditFix1208An()).toBe(false);
    an = true; expect(mod.auditFix1208An()).toBe(true); an = false;
  });
});

describe("#16 · un seul juge d'Uhrzeit (celui du champ)", () => {
  it("tiret long et « ohne Pause » passent ; 25:00 et début = fin ne passent pas", () => {
    const f = mod.uhrzeitWieFeld;
    expect(f("07:00–15:00")).toBe(true);
    expect(f("07:00-15:00 (ohne Pause)")).toBe(true);
    expect(f("22:00-06:00")).toBe(true);
    expect(f("25:00-06:00")).toBe(false);
    expect(f("07:00-07:00")).toBe(false);
    expect(f("")).toBe(true);
  });
  it("Bereitschaft et Ampel l'appellent sous AN, gardent l'expression d'hier sous AUS", () => {
    expect(has("const zeitOk=auditFix1208An()?uhrzeitWieFeld(D.uhrzeit):!clean(D.uhrzeit)||/^\\s*\\d{1,2}[:.]\\d{2}\\s*-\\s*\\d{1,2}[:.]\\d{2}\\s*$/.test(D.uhrzeit);")).toBe(true);
    expect(has("const formatOk=auditFix1208An()?(!!clean(D.uhrzeit)&&uhrzeitWieFeld(D.uhrzeit)):/^")).toBe(true);
  });
});

describe("sites d'App.jsx : branche AN présente, branche AUS d'hier intacte", () => {
  it("#4 pastille h/W par la clé normalisée", () => expect(has("weekH[auditFix1208An()?nK:n]")).toBe(true));
  it("#5 Tag deaktivieren vide les cases", () => expect(has("if(auditFix1208An())(b.pers||[]).forEach(p=>{if(p&&p.perDay&&p.perDay[d])Object.assign(p.perDay[d],leereZelle());});")).toBe(true));
  it("#9 Ist ablehnen : mêmes gardes que bestätigen", () => expect(has('<button className="linkbtn gefahr" {...(auditFix1208An()?{disabled:!(r.von&&r.bis)')).toBe(true));
  it("#10 Kritisch/LN/RE/LO désactivées en lecture", () => expect(APP.split("disabled={nurLesen&&auditFix1208An()} onChange").length - 1).toBe(4));
  it("#11/#18 le bandeau de lecture", () => {
    expect(has('["Ersatzketten",kettenOffenQ]]:[])].filter(([,q])=>q&&q.isError)')).toBe(true);
    expect(has('if(auditFix1208An()&&monatZuUngelesen)planLeseFehler.push("Monatsabschluss");')).toBe(true);
    expect(APP).toMatch(/catch\(e\)\{console\.warn\("\[plan\] Abschluss-Stand",e\);stand\[m\]=false;\}/);
  });
  it("#12 lecture fraîche pour clients et adresses", () => {
    expect(has("if(auditFix1208An()&&mutiereStammdaten){mutiereStammdaten(sd=>{const ks=")).toBe(true);
    expect(has("if(auditFix1208An()&&mutiereStammdaten)mutiereStammdaten(sd=>{const u=adresseNachUmbenennen(")).toBe(true);
  });
  it("#13 coût 🧮 sous la garde G40", () => expect(has('if(stammSchalterAn("plan:kandidat_lohn_nur_recht")&&!rechtOderStandard("sonder.plan_lohnschaetzung",drole||"",["master","chefin"]))return null;const tk=tagesKosten(b,d,dd);')).toBe(true));
  it("#14 la personne signe (repli : le rôle)", () => expect(APP.split('(auditFix1208An()&&akteurPerson(verlaufAkteur()))||drole').length - 1).toBeGreaterThanOrEqual(4));
  it("#17 addB : les sept jours clos", () => expect(has("if(auditFix1208An()?([0,1,2,3,4,5,6].every(tagGesperrt)&&monatSperrt(0)):wocheSperrt())return;")).toBe(true));
  it("#20 un geste à la fois sur « Unterkunft nötig »", () => {
    expect(has("if(auditFix1208An()){if(ukElLaeuft.has(lk9))return;ukElLaeuft.add(lk9);}")).toBe(true);
    expect(has("finally{ukElLaeuft.delete(lk9);}")).toBe(true);
  });
  it("#28 #29 #30 #32 #33", () => {
    expect(has("if(!dd||(auditFix1208An()?!(isoDay(dd)<heuteIso()):dd>new Date()))return null;")).toBe(true);
    expect(has('className={"daychip"+(on?" on":"")} disabled={nurLesen&&auditFix1208An()}')).toBe(true);
    expect(has("const addP=(bi,d)=>{if(auditFix1208An()){if(monatSperrt(d))return;if(sim&&!simAus.current)")).toBe(true);
    expect(has('.catch(err=>{console.warn("[barem]",err);if(auditFix1208An())')).toBe(true);
    expect(has("if(!auditFix1208An()){const {exportBaukastenExcel}=await import(\"../lib/excel.js\");exportBaukastenExcel(data,toast);return;}")).toBe(true);
  });
  it("App.jsx garde ses 22520 lignes (des bancs épinglent des lignes)", () => expect(APP.split("\n").length - 1).toBe(22520));
});
