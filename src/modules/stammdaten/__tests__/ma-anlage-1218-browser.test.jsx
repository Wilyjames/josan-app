// ============================================================
//  18.12.2026 · PRIORITÄT 1 — le panel Mitarbeiter (Stammdaten), clé read_from["stammdaten:ma_anlage_1218"] (AUS).
//  Constat prod (Verlauf du 18.12, COORD) : une fiche sans AUCUNE ligne « feld=name » (le nom tapé vivait dans le
//  brouillon du champ et ne partait qu'au blur) ; une autre dont le nom part 2 s APRÈS l'invitation (le blur du clic
//  « Einladen ») ; un Geburtstag écrit à chaque chiffre de l'année (0001 → 0019 → 0199 → 1992) ; des fiches vides
//  « Neuer Mitarbeiter » laissées par « + Mitarbeiter ».
//  Le banc rejoue ces gestes dans Chromium (outil des bancs, _chromium.js) sur les vrais composants, puis lit la
//  source du Schirm : AUS = les cellules d'avant, présentes octet pour octet dans la branche de repli.
//  Monde inventé ; aucun nom réel ; aucun champ de paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { MA_ANLAGE_1218, maAnlageAn, nameUrteil, einladenSperre, geburtstagSchritt, geburtstagBeimVerlassen,
  ausstehendMerken, ausstehendAbwarten, ficheNachSchreiben, _maAnlageLeeren, NAME_LEER, NAME_PLATZHALTER,
  EINLADEN_OHNE_NAME, EINLADEN_OHNE_MAIL, GEBURTSTAG_UNGUELTIG } from "../maAnlage.js";
import { MA_ANLAGE_1218_STAMM_TEXT } from "../../../__tests__/t36/_1218-ma-anlage-stamm.js"; import { vorA3 } from "../../../__tests__/t36/_a3-1223-stamm.js";

const SCHIRM = vorA3(readFileSync(new URL("../StammdatenSchirm.jsx", import.meta.url), "utf8"));   // 23.12 : les corrections A3-PERSONAL ramenées (liste fermée)
afterEach(() => { schalterLeserSetzen(null); _maAnlageLeeren(); });

describe("MA-Anlage 1218 · la clé et les règles", () => {
  it("AUS par défaut (carte vide, « aus », illisible) ; AN seulement sur « an »", () => {
    expect(MA_ANLAGE_1218).toBe("stammdaten:ma_anlage_1218");
    expect(maAnlageAn()).toBe(false);
    schalterLeserSetzen(() => ({ [MA_ANLAGE_1218]: "aus" })); expect(maAnlageAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(maAnlageAn()).toBe(false);
    schalterLeserSetzen(() => ({ [MA_ANLAGE_1218]: "an" })); expect(maAnlageAn()).toBe(true);
  });
  it("le nom : vide et « Neuer Mitarbeiter » refusés et dits ; un vrai nom passe", () => {
    expect(nameUrteil("")).toBe(NAME_LEER);
    expect(nameUrteil("   ")).toBe(NAME_LEER);
    expect(nameUrteil(" Neuer  Mitarbeiter ")).toBe(NAME_PLATZHALTER);
    expect(nameUrteil("Testa Beispiel")).toBe(null);
  });
  it("« Einladen » : pas sans vrai nom, pas sans e-mail", () => {
    expect(einladenSperre({ id: "x", name: "", email: "a@b.invalid" })).toBe(EINLADEN_OHNE_NAME);
    expect(einladenSperre({ id: "x", name: "Neuer Mitarbeiter", email: "a@b.invalid" })).toBe(EINLADEN_OHNE_NAME);
    expect(einladenSperre({ id: "x", name: "Testa Beispiel", email: " " })).toBe(EINLADEN_OHNE_MAIL);
    expect(einladenSperre({ id: "x", name: "Testa Beispiel", email: "a@b.invalid" })).toBe(null);
  });
  it("Geburtstag : la frappe du constat (0001 → 0019 → 0199 → 1992) n'écrit qu'UNE fois, la date entière", () => {
    const heute = "2026-12-18";
    const schritte = ["0001-04-10", "0019-04-10", "0199-04-10", "1992-04-10"].map((v) => geburtstagSchritt(v, heute));
    expect(schritte.map((s) => s.schreiben)).toEqual([null, null, null, "1992-04-10"]);
    expect(schritte.map((s) => s.fehler)).toEqual([null, null, null, null]);
    expect(geburtstagSchritt("2027-01-01", heute)).toEqual({ entwurf: "2027-01-01", schreiben: null, fehler: GEBURTSTAG_UNGUELTIG });
    expect(geburtstagSchritt("1992-02-30", heute).schreiben).toBe(null);
    expect(geburtstagBeimVerlassen("", "1992-04-10")).toBe("");
    expect(geburtstagBeimVerlassen("0019-04-10", "")).toBe(null);
  });
  it("l'invitation attend les écritures en cours et voit la valeur qui vient de partir", async () => {
    let fertig; const p = new Promise((r) => { fertig = r; });
    ausstehendMerken(p, { id: "ma-1", feld: "name", wert: "Testa Beispiel" });
    const reihenfolge = [];
    const einladung = (async () => { await ausstehendAbwarten(); reihenfolge.push("einladung"); return ficheNachSchreiben({ id: "ma-1", name: "Neuer Mitarbeiter", email: "a@b.invalid" }); })();
    await new Promise((r) => setTimeout(r, 20));
    reihenfolge.push("name geschrieben"); fertig(true);
    const m = await einladung;
    expect(reihenfolge).toEqual(["name geschrieben", "einladung"]);
    expect(m.name).toBe("Testa Beispiel");
    expect(einladenSperre(m)).toBe(null);
  });
  it("une écriture refusée n'est pas comptée comme faite", async () => {
    await ausstehendMerken(Promise.resolve(false), { id: "ma-2", feld: "name", wert: "Testa Beispiel" });
    await ausstehendAbwarten();
    expect(ficheNachSchreiben({ id: "ma-2", name: "Neuer Mitarbeiter" }).name).toBe("Neuer Mitarbeiter");
  });
});

describe("MA-Anlage 1218 · le Schirm : AUS = les cellules d'avant ; AN = les voisins", () => {
  it("chaque endroit posé l'est une fois, et sa forme d'avant reste dans la branche de repli", () => {
    for (const e of MA_ANLAGE_1218_STAMM_TEXT) {
      expect(SCHIRM.split(e.neu).length - 1, e.neu.slice(0, 60)).toBe(1);
    }
    expect(SCHIRM).toContain(':<td data-lbl={tt("Name")}><StammTextFeld className="inp cell" wert={m.name} title={m.name} disabled={!maDarf||!personalaktenDarf} onSpeichern={v=>upd(m.id,"name",v)}/><BearbeitetGerade art="mitarbeiter" id={m.id} ich={maDarf&&maFokus===m.id}/></td>}');
    expect(SCHIRM).toContain(':<DatumFeld className="inp cell" disabled={!maDarf} value={m.geburtstag||""} onChange={e=>upd(m.id,"geburtstag",e.target.value)}/>}');
    expect(SCHIRM).toContain('speichern={v=>updM(m.id,"name",v)}');
    expect(SCHIRM).toContain("const einladenNachSchreiben=async(m)=>{await ausstehendAbwarten();const f=ficheNachSchreiben(m);const sp=einladenSperre(f);if(sp)return toast&&toast(tt(sp),\"warn\");return inviteMA(f);};");
    expect(SCHIRM, "« Einladen » d'avant intact (S21) ; sous la clé le clic est capté au document").toContain('data-anker="master-einladen" data-id={m.id} onClick={()=>inviteMA(m)}>');
    expect(SCHIRM).toContain('<td data-lbl={tt("Konto")} onClickCapture={maAnlage?maEinladenKlick(m):undefined}>');
    expect(SCHIRM).toContain('onClickCapture={maAnlage?maAnlageKlick:undefined}>');
    expect(SCHIRM).toContain('(x=>maAnlage?<span style={{display:"contents"}} onClickCapture={maAnlageKlick}>{x}</span>:x)(<button className="btn-addp" style={{marginTop:10}} onClick={add}>{tt("+ Mitarbeiter")}</button>)');
    expect(SCHIRM, "aucun écouteur global (ladewache ⑦)").not.toMatch(/addEventListener\(\s*["']click/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(SCHIRM, "inviteMA intact (k4 en extrait le corps)").toContain("const inviteMA=async(m)=>{if(!m.email)return toast");
    expect(SCHIRM.match(/onClick=\{add\}>\{tt\("\+ Mitarbeiter"\)\}/g), "les deux « + Mitarbeiter » d'avant, intacts (sim5)").toHaveLength(2);
    expect(SCHIRM, "le corps de `add` est intact (bancs agenten-r22 / S21 / m16)").toContain("const add=()=>{const m=neuerMitarbeiterMitSpur();");
  });
});

const EINGANG = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import MaNameFeld from "src/modules/stammdaten/MaNameFeld.jsx";
import GeburtstagFeld from "src/modules/stammdaten/GeburtstagFeld.jsx";
import MaEntwurf from "src/modules/stammdaten/MaEntwurf.jsx";
import DatumFeld from "src/components/DatumFeld.jsx";
import { ausstehendMerken, ausstehendAbwarten, ficheNachSchreiben, einladenSperre } from "src/modules/stammdaten/maAnlage.js";
window.__log = [];
const L = (x) => window.__log.push(x);
// Le témoin AUS : la cellule d'avant (DatumFeld contrôlé par la valeur rangée, une écriture par onChange).
function TemoinAus() { const [v, setV] = useState(""); return h(DatumFeld, { className: "gb-aus", value: v, onChange: (e) => { L("aus " + e.target.value); setV(e.target.value); } }); }
// Une ligne Mitarbeiter minimale : la fiche rangée, une écriture LENTE (le réseau de la prod), « Einladen ».
function Zeile({ darf }) {
  const [m, setM] = useState({ id: "ma-1", name: "Neuer Mitarbeiter", email: "t@beispiel.invalid", geburtstag: "" });
  const upd = (f, v) => ausstehendMerken(new Promise((r) => setTimeout(() => { L("schreiben " + f + "=" + v); setM((x) => ({ ...x, [f]: v })); r(true); }, 200)), { id: "ma-1", feld: f, wert: v });
  const einladen = async () => { await ausstehendAbwarten(); const f = ficheNachSchreiben(m); L("einladen name=" + f.name + " sperre=" + (einladenSperre(f) || "-")); };
  return h("div", null,
    h(MaNameFeld, { wert: m.name, darf, speichern: (v) => upd("name", v), melden: (t) => L("melden " + t) }),
    h(GeburtstagFeld, { className: "gb-an", wert: m.geburtstag, heute: "2026-12-18", schreiben: (v) => upd("geburtstag", v), melden: (t) => L("melden " + t) }),
    h(TemoinAus),
    h("button", { id: "einladen", onClick: einladen }, "Einladen"));
}
function Rahmen() {
  const [ansicht, setAnsicht] = useState("stamm");
  const [zeigen, setZeigen] = useState(true);
  const [entwurf, setEntwurf] = useState(false);
  const [darf, setDarf] = useState(true);
  if (ansicht !== "stamm") return h("div", { id: "andere" }, "Wochenplan");
  return h("div", null,
    h("button", { id: "ansicht", onMouseDown: (e) => e.preventDefault(), onClick: () => setAnsicht("plan") }, "andere Ansicht"),
    h("button", { id: "weg", onMouseDown: (e) => e.preventDefault(), onClick: () => setZeigen(false) }, "weg"),
    h("button", { id: "ohne-recht", onMouseDown: (e) => e.preventDefault(), onClick: () => setDarf(false) }, "ohne Recht"),
    h("button", { id: "neu", onClick: () => setEntwurf(true) }, "+ Mitarbeiter"),
    entwurf ? h(MaEntwurf, { anlegen: async (n) => { L("anlegen " + n); setEntwurf(false); }, abbrechen: () => { L("abbrechen"); setEntwurf(false); } }) : null,
    zeigen ? h(Zeile, { darf }) : null);
}
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const log = (p) => p.evaluate(() => window.__log);
const NAME = '[data-anker="stamm.ma-name"] input';

describe("MA-Anlage 1218 · AN — les gestes du constat, dans Chromium", () => {
  it("pclp8jz : le nom tapé SANS blur, la ligne démontée — le nom est quand même écrit", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click(NAME); await p.keyboard.press("Control+a"); await p.keyboard.type("Testa Beispiel");
    await p.click("#weg");   // le bouton ne prend pas le focus : aucun blur, la ligne disparaît
    await p.waitForTimeout(400);
    expect(await log(p)).toContain("schreiben name=Testa Beispiel");
    expect(p.fehler).toEqual([]);
  }, 60000);

  it("quitter la VUE sans blur (l'écran entier change) — le nom est écrit", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click(NAME); await p.keyboard.press("Control+a"); await p.keyboard.type("Testa Beispiel");
    await p.click("#ansicht");
    await p.waitForSelector("#andere"); await p.waitForTimeout(400);
    expect(await log(p)).toContain("schreiben name=Testa Beispiel");
    expect(p.fehler).toEqual([]);
  }, 60000);

  it("pagehide (onglet fermé, application en arrière-plan) pendant la frappe — le nom part", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click(NAME); await p.keyboard.press("Control+a"); await p.keyboard.type("Testa Beispiel");
    await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await p.waitForTimeout(400);
    expect(await log(p)).toContain("schreiben name=Testa Beispiel");
    expect(await p.evaluate(() => document.activeElement && document.activeElement.tagName), "le champ garde la main : aucun blur n'a eu lieu").toBe("INPUT");
  }, 60000);

  it("xcrrmev : nom tapé puis clic direct sur « Einladen » — l'invitation part APRÈS l'écriture du nom et la voit", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click(NAME); await p.keyboard.press("Control+a"); await p.keyboard.type("Testa Beispiel");
    await p.click("#einladen");
    await p.waitForTimeout(500);
    const l = await log(p);
    expect(l.filter((x) => x.startsWith("schreiben") || x.startsWith("einladen"))).toEqual(["schreiben name=Testa Beispiel", "einladen name=Testa Beispiel sperre=-"]);
  }, 60000);

  it("nom vidé puis quitté : rien n'est écrit, le refus est dit et reste à l'écran", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click(NAME); await p.keyboard.press("Control+a"); await p.keyboard.press("Backspace");
    await p.keyboard.press("Tab"); await p.waitForTimeout(400);
    const l = await log(p);
    expect(l.filter((x) => x.startsWith("schreiben name"))).toEqual([]);
    expect(l).toContain("melden Der Name darf nicht leer sein — bitte Vor- und Nachnamen eintragen.");
    expect(await p.getAttribute('[data-anker="stamm.ma-name"]', "data-zustand")).toBe("abgelehnt");
    expect(await p.locator('[data-anker="stamm.ma-name"] [role=alert]').count()).toBe(1);
    // « Einladen » refusé tant que la fiche porte le nom provisoire
    await p.click("#einladen"); await p.waitForTimeout(100);
    expect((await log(p)).some((x) => x.startsWith("einladen name=Neuer Mitarbeiter sperre=Zuerst den Namen"))).toBe(true);
  }, 60000);

  it("sans le droit : le champ ne prend pas la saisie en silence, il dit pourquoi", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click("#ohne-recht");
    expect(await p.getAttribute('[data-anker="stamm.ma-name"]', "data-zustand")).toBe("ohne-recht");
    await p.click(NAME);
    expect(await p.locator('[data-anker="stamm.ma-name"] [role=note]').textContent()).toContain("Schreibrecht Verwaltung");
  }, 60000);

  it("Geburtstag tapé chiffre par chiffre : AN une seule écriture ; témoin AUS (DatumFeld nu) : une par chiffre de l'année", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript, { breite: 1280 });
    await p.focus(".gb-an input"); await p.keyboard.type("04101992", { delay: 30 }); await p.keyboard.press("Tab");
    await p.focus(".gb-aus input"); await p.keyboard.type("04101992", { delay: 30 });
    await p.waitForTimeout(400);
    const l = await log(p);
    const an = l.filter((x) => x.startsWith("schreiben geburtstag"));
    expect(an.length).toBe(1);
    expect(an[0]).toMatch(/^schreiben geburtstag=1992-\d\d-\d\d$/);
    expect(l.filter((x) => x.startsWith("aus ")).length, "le témoin AUS écrit à chaque chiffre").toBeGreaterThan(1);
  }, 60000);

  it("« + Mitarbeiter » : un brouillon — « Anlegen » fermé sans vrai nom, Abbrechen ne laisse rien, Entrée crée avec le nom", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click("#neu");
    const an = '[data-anker="stamm.ma-entwurf-anlegen"]';
    expect(await p.isDisabled(an)).toBe(true);
    await p.keyboard.type("Neuer Mitarbeiter");
    expect(await p.isDisabled(an)).toBe(true);
    await p.click('[data-anker="stamm.ma-entwurf-abbrechen"]');
    expect(await p.locator('[data-anker="stamm.ma-entwurf"]').count()).toBe(0);
    await p.click("#neu"); await p.keyboard.type("  Testa   Beispiel "); await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    const l = await log(p);
    expect(l.filter((x) => x.startsWith("anlegen") || x === "abbrechen")).toEqual(["abbrechen", "anlegen Testa Beispiel"]);
  }, 60000);
});
