// Parcours 078 (QM, Lohn / Kosten & Erlöse) — part App.jsx :
//  P078-F1 : Lohnabrechnungen : « Hochladen » offert au QM ; le serveur refusait la liste, MAIS le fichier
//            était déposé et le Mitarbeiter recevait la cloche « Deine Lohnabrechnung ist da ». « × » offert aussi.
//            Attendu : ni formulaire ni « × » sans écriture lohn ; la cloche ne part pas pour une écriture refusée.
//  P078-F2 : Kosten & Erlöse : « Vorschlag … übernehmen » offert au QM, « zugeordnet » dit alors que 25 semaines
//            étaient refusées. Attendu : le geste n'est offert qu'à qui écrit le plan ou les LN.
import { describe, it, expect } from "vitest";
import { APP, block, zeile, klammerAb, ausfuehren, jsxAusfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";

describe("LOT C · P078-F1 — un bulletin ne se dépose (et ne s'annonce) qu'avec le droit, et après l'écriture", () => {
  const code = block("const up=async()=>{", "wurde benachrichtigt\");}");
  // M2.fix-app-a (recalage sur la prod 32c, compatible a/u-app1-d-1111) : la garde n'est plus DANS up() — toutes ses
  // lignes sont réécrites par u-app1-d —, elle est STRUCTURELLE : sans écriture lohn, le champ « Datei » n'est pas
  // monté, fRef reste vide et up() s'arrête avant tout dépôt. La cloche attend le verdict que `setLohn` (App,
  // l.1966) range sur elle-même (`setLohn.verdikt`) — l'en-tête de LohnView reste celui que les lecteurs figent.
  async function up({ lohnWache = null, urteil = true }) {
    const dateien = []; const glocken = []; const toasts = []; const listen = [];
    const fn = ausfuehren(`${code}\ncatch(e){toast("FEHLER "+e.message,"err");}};\nreturn up;`, { lohnWache, upLaeuft: { current: false }, toast: (t, k) => toasts.push([t, k]), tt: (x) => x,
      fRef: { current: lohnWache ? null : { files: [{ name: "abrechnung.pdf", type: "application/pdf" }], value: "x" } }, sel: "m1", q: "", mas: [{ id: "m1", name: "Test Person" }], wahlIstSichtbar: () => true,
      prepFile: async (f) => f, uid: () => "id" + (dateien.length + listen.length), saveFile: async (id) => { dateien.push(id); }, lohn: [], monat: "2026-11",
      setLohn: Object.assign(function setLohn(l) { listen.push(l); setLohn.verdikt = Promise.resolve(urteil); return setLohn.verdikt; }, { verdikt: undefined }), setFname: () => {}, monthLabel: (m) => m, logEreignis: async () => {}, akteurPerson: () => "", verlaufAkteur: () => null,
      notificationsRepository: { sende: async (n) => { glocken.push(n.titel); } } });
    await fn(); await new Promise((r) => setTimeout(r, 0));
    return { dateien: dateien.length, glocken, listen: listen.length, toasts };
  }
  it("profil sans écriture lohn : rien n'est déposé, aucune cloche, le motif est dit", async () => {
    const r = await up({ lohnWache: "Keine Berechtigung — Lohn" });
    expect(r).toMatchObject({ dateien: 0, glocken: [], listen: 0 });
    expect(r.toasts).toHaveLength(1);
    // le motif est dit à l'écran, à la place du formulaire et du champ « Datei »
    const i = APP.findIndex((l) => l.includes('<div className="lohn-feld lohn-feld-datei">'));
    expect(APP[i].trim().startsWith('{!lohnWache&&<div className="lohn-feld lohn-feld-datei">')).toBe(true);
    const feld = (lohnWache) => jsxAusfuehren(APP.slice(i, i + 6).join("\n").trim().slice(1, -1), { lohnWache, tt: (x) => x, I: {}, fname: "", fRef: {}, setFname: () => {} });
    expect(await feld("Keine Berechtigung — Lohn")).toBe(false);
    expect((await feld(null)).props.className).toBe("lohn-feld lohn-feld-datei");
  });
  it("`setLohn` (App) range sur elle-même le verdict que la cloche attend ; LohnView calcule la garde", () => {
    expect(zeile("function LohnView({data,lohn,setLohn,toast}){")).toContain('const lohnWache=useSchreibWache("lohn","lohnAbrechnungAblegen");');
    const z = zeile('const setLohn=(v)=>{const n=frischerWert(frisch,"lohn",v);');
    const setLohn = ausfuehren(`${z.slice(z.indexOf("const setLohn="), z.indexOf("};", z.indexOf("const setLohn=")) + 2)}\nreturn setLohn;`, { frisch: {}, frischerWert: (_f, _k, v) => v, setLohnS: () => {}, spiegelSchreiben: () => "VERDIKT" });
    expect(setLohn([])).toBe("VERDIKT");
    expect(setLohn.verdikt).toBe("VERDIKT");
    expect(zeile("Promise.resolve(setLohn.verdikt).then(ok=>ok===false?null:notificationsRepository.sende(")).toBeTruthy();
  });
  it("écriture refusée par le magasin : pas de cloche « Deine Lohnabrechnung ist da »", async () => {
    const r = await up({ urteil: false });
    expect(r.listen).toBe(1);
    expect(r.glocken).toEqual([]);
  });
  it("écriture acceptée : le bulletin est rangé, puis la cloche part (inchangé)", async () => {
    const r = await up({ urteil: true });
    expect(r).toMatchObject({ dateien: 1, listen: 1, glocken: ["Deine Lohnabrechnung ist da"] });
  });
  it("l'écriture de la liste rend maintenant son verdict", () => {
    const z = zeile('const setLohn=(v)=>{const n=frischerWert(frisch,"lohn",v);');
    const setLohn = ausfuehren(`${z.slice(z.indexOf("const setLohn="), z.indexOf("};", z.indexOf("const setLohn=")) + 2)}\nreturn setLohn;`, { frisch: {}, frischerWert: (_f, _k, v) => v, setLohnS: () => {}, spiegelSchreiben: () => "VERDIKT" });
    expect(setLohn([])).toBe("VERDIKT");
  });
  it("« × » et le formulaire disparaissent sans le droit", async () => {
    const z = zeile('onClick={()=>del(l)}>{tt("×")}</button>');
    const a = z.indexOf("{!lohnWache&&");
    expect(a).toBeGreaterThan(-1);
    const knopf = (lohnWache) => jsxAusfuehren(klammerAb(z, a).slice(1, -1), { lohnWache, tt: (x) => x, del: () => {}, l: {} });
    expect(await knopf("gesperrt")).toBe(false);
    expect((await knopf(null)).props.className).toBe("edp-del");
    const ab = APP.findIndex((l) => l.includes('<div className="kf-lt-akt lohn-akt">'));
    expect(APP[ab].trim().startsWith('{lohnWache?<div className="hint">🔒 {lohnWache}</div>:<div className="kf-lt-akt lohn-akt">')).toBe(true);
    const el = (lohnWache) => jsxAusfuehren(APP.slice(ab, ab + 4).join("\n").trim().slice(1, -1), { lohnWache, tt: (x) => x, fname: "", up: () => {}, fRef: {}, setFname: () => {} });
    expect((await el("Keine Berechtigung")).props.className).toBe("hint");
    expect((await el(null)).props.className).toBe("kf-lt-akt lohn-akt");
    // del() n'a qu'une entrée : ce « × », absent sans le droit
    const a0 = APP.findIndex((l) => l.startsWith("function LohnView(")); const a1 = APP.findIndex((l, k) => k > a0 && l.startsWith("function "));
    expect(APP.slice(a0, a1).filter((l) => /\bdel\(/.test(l) && !l.includes("const del="))).toEqual([z]);
  });
});

describe("LOT C · P078-F2 — « Vorschlag übernehmen » n'est offert qu'à qui peut écrire le Kasten", () => {
  it("la coque ne passe `updateWeek` à Kosten & Erlöse qu'avec l'écriture plan ou LN", async () => {
    const z = zeile('{view==="finanzen"&&<FinanzenView ');
    const el = (drole) => jsxAusfuehren(z.trim().slice(1, -1), { view: "finanzen", FinanzenView: "FV", props: { updateWeek: "UW", fin: 1 }, drole, darfSchreiben, schreibRechteAktuell: () => null, go: () => {} });
    expect((await el("qm")).props.updateWeek).toBe(null);
    expect((await el("statistiker")).props.updateWeek).toBe((darfSchreiben("plan", "statistiker", null) || darfSchreiben("ln", "statistiker", null)) ? "UW" : null);
    expect((await el("einsatzleiter")).props.updateWeek).toBe("UW");
    expect((await el("lnb")).props.updateWeek).toBe("UW");
    expect((await el("einsatzleiter")).props.fin).toBe(1);
  });
  it("sans `updateWeek`, aucun bouton « Vorschlag » n'est rendu", () => {
    const z = zeile(".slice(0,3).map(v0=>(<button key={v0.nr} className=\"linkbtn\"");
    const kopf = z.slice(z.indexOf("{") + 1, z.indexOf(".slice(0,3)"));
    const liste = (updateWeek) => ausfuehren(`return ${kopf};`, { updateWeek, vorschlaege: [{ nr: "26005" }] });
    expect(liste(null)).toEqual([]);
    expect(liste(() => {})).toEqual([{ nr: "26005" }]);
  });
});
