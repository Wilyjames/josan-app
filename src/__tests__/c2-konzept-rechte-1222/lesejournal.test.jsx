// ============================================================
//  C2-KONZEPT-RECHTE P2 (22.12.2026) — concept:v2_lesejournal_1222 (§16.5). DONNÉES INVENTÉES, aucune base.
//   ① AUS : rien ; ② ce qui est sensible, et jamais un nom ; ③ l'envoi : après le rendu, groupé, jamais bloquant, hors ligne ;
//   ④ l'écran : qui, quoi, quand ; « nicht gelesen » ; la durée ; ⑤ le branchement dans la coque.
// ============================================================
import { LESEJOURNAL_APP, ohneLesejournal } from "./_komplementeLesejournal.js";
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../supabase.js", () => ({ supabase: null }));   // aucun client : le banc ne touche aucune base
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { adresseBauen, empreinte } from "../../lib/navigation/adresse.js";
import { LESEJOURNAL, eintragAus, lesejournalMelden, lesejournalSenden, lesejournalStand, _lesejournalLeeren, DOPPELT_MS, MAX_WARTEND } from "../../lib/lesejournal1222.js";
import { zeileLesen, personenKarte, journalLesen, dauerWort } from "../../modules/verlauf/lesejournalZeilen1222.js";
import Lesejournal1222 from "../../modules/verlauf/components/Lesejournal1222.jsx";

const an = (w = "an") => schalterLeserSetzen(() => ({ [LESEJOURNAL]: w }));
const PERSON = adresseBauen({ view: "bestaetigungen", objekt: { art: "person", id: "erika-muster" } });
beforeEach(() => { vi.useFakeTimers(); _lesejournalLeeren(); });
afterEach(() => { _lesejournalLeeren(); schalterLeserSetzen(null); vi.useRealTimers(); });

describe("① AUS : rien", () => {
  it("ni file, ni minuteur ; seul « an » allume", () => {
    for (const w of ["aus", "ein", null]) { an(w); const senden = vi.fn(); expect(lesejournalMelden(PERSON, { senden })).toBe(null); expect(vi.getTimerCount()).toBe(0); }
    expect(lesejournalStand()).toEqual({ wartend: 0, stumm: false });
  });
});

describe("② ce qui est noté", () => {
  it("écran sensible, ou chose ouverte ; le reste : rien", () => {
    expect(eintragAus("/lohn")).toEqual({ ansicht: "lohn", art: null, objekt: null });
    expect(eintragAus(PERSON)).toEqual({ ansicht: "bestaetigungen", art: "person", objekt: empreinte("erika-muster") });
    expect(eintragAus("/plan/kw51-2026/akte-kw51-2026-3")).toEqual({ ansicht: "plan", art: "akte", objekt: "kw51-2026-3" });
    expect(eintragAus("/datencenter/dc-dok-abc12")).toMatchObject({ art: "dokument" });
    for (const p of ["/plan/kw51-2026", "/plan/kw51-2026/kasten-3", "/lage", "/", "", null, "/dossier/x y"]) expect(eintragAus(p), String(p)).toBe(null);
  });
  it("jamais un nom ni un identifiant en clair", () => { an(); expect(JSON.stringify(lesejournalMelden(PERSON, { senden: vi.fn() }))).not.toMatch(/erika|muster/i); });
  it("la même chose : une ligne par quart d'heure", () => {
    an(); const o = { senden: vi.fn() };
    expect(lesejournalMelden("/lohn", { ...o, jetzt: 0 })).not.toBe(null);
    expect(lesejournalMelden("/lohn", { ...o, jetzt: DOPPELT_MS - 1 })).toBe(null);
    expect(lesejournalMelden("/lohn", { ...o, jetzt: DOPPELT_MS })).not.toBe(null);
  });
});

describe("③ l'envoi ne gêne personne", () => {
  const holen = (rpc) => ({ holen: async () => ({ rpc }), uhr: () => 5000 });
  it("rien ne part pendant l'ouverture ; puis UN envoi groupé, avec l'ancienneté", async () => {
    an(); const senden = vi.fn();
    lesejournalMelden("/lohn", { senden, jetzt: 1000 }); lesejournalMelden("/kosten", { senden, jetzt: 2000 });
    expect(senden).not.toHaveBeenCalled(); vi.advanceTimersByTime(3000); expect(senden).toHaveBeenCalledTimes(1);
    const rpc = vi.fn(async () => ({ data: 2, error: null }));
    expect(await lesejournalSenden(holen(rpc))).toEqual({ ok: true, gesendet: 2 });
    expect(rpc.mock.calls).toEqual([["v2_lesejournal_schreiben", { p_eintraege: [{ ansicht: "lohn", art: null, objekt: null, vor: 4 }, { ansicht: "kosten", art: null, objekt: null, vor: 3 }] }]]);
  });
  it("réseau coupé : la file attend et repart ; serveur sans migration ou éteint : silence ; jamais d'exception", async () => {
    an(); const senden = vi.fn(); lesejournalMelden("/lohn", { senden });
    expect(await lesejournalSenden({ holen: async () => { throw new Error("netz"); } })).toMatchObject({ ok: false });
    expect(lesejournalStand().wartend).toBe(1);
    expect(await lesejournalSenden(holen(async () => ({ error: { code: "PGRST202" } })))).toMatchObject({ ok: false });
    expect(lesejournalStand()).toEqual({ wartend: 0, stumm: true });
    expect(lesejournalMelden("/kosten", { senden })).toBe(null);
  });
  it("ligne refusée pour sa forme : jetée ; ligne arrivée pendant l'envoi : gardée", async () => {
    an(); const senden = vi.fn(); lesejournalMelden("/lohn", { senden });
    await lesejournalSenden(holen(async () => { lesejournalMelden("/kosten", { senden }); return { error: { code: "22023" } }; }));
    expect(lesejournalStand()).toEqual({ wartend: 1, stumm: false });
  });
  it("autre compte dans le même onglet : la file du premier n'est jamais signée par le second", () => {
    an(); const senden = vi.fn(); lesejournalMelden("/lohn", { senden, wer: "a" }); lesejournalMelden("/kosten", { senden, wer: "b" });
    expect(lesejournalStand().wartend).toBe(1);
  });
  it("la file est bornée", () => {
    an(); for (let i = 0; i < MAX_WARTEND + 20; i += 1) lesejournalMelden(`/datencenter/dc-dok-${i.toString(36)}`, { senden: vi.fn() });
    expect(lesejournalStand().wartend).toBe(MAX_WARTEND);
  });
});

const NAV = [["LOHN", [["lohn", "Lohnabrechnung", null]]]];
const start = (o = {}) => ({ zeilen: [{ konto: "k1", am: "2026-12-22T07:05:00Z", ansicht: "bestaetigungen", art: "person", objekt: empreinte("m1"), wer: "leitung@bank.test" },
  { konto: "k1", am: "2026-12-22T07:04:00Z", ansicht: "lohn", art: null, objekt: null, wer: "leitung@bank.test" }], mehr: false, monate: null, seit: "2026-12-01T10:00:00Z", ...o });
const html = (p) => renderToStaticMarkup(createElement(Lesejournal1222, { supabase: null, nav: NAV, mitarbeiter: [{ id: "m1", name: "Erika Muster" }], darf: true, start: start(), ...p }));

describe("④ l'écran", () => {
  it("le vrai droit suit le profil actif : Leitung oui ; les autres et sans profil : rien", () => {
    try { for (const [drole, ja] of [["master", true], ["chefin", true], ["einsatzleiter", false], ["mitarbeiter", false], [null, false]]) { akteurLeserSetzen(() => (drole ? { name: "Bank", drole } : null)); expect(html({ darf: undefined }) !== "", String(drole)).toBe(ja); } }
    finally { akteurLeserSetzen(null); }
  });
  it("qui, quoi, quand — date longue, heure de Berlin ; départ : rien n'est effacé ; pas de <select>", () => {
    const h = html();
    expect(h).toContain("22.12.2026, 08:05"); expect(h).toContain("leitung@bank.test"); expect(h).toContain("Personalakte: Erika Muster"); expect(h).toContain("Lohnabrechnung");
    expect(h).toContain("Nichts wird gelöscht."); expect(h).toContain("01.12.2026"); expect(h).not.toMatch(/<select/);
  });
  it("sans le droit : rien ; vide : dit ; la suite : dite", () => {
    expect(html({ darf: false })).toBe("");
    expect(html({ start: start({ zeilen: [] }) })).toContain("keine Öffnung verzeichnet");
    expect(html({ start: start({ mehr: true, monate: 9 }) })).toMatch(/neuesten 200.*nach 9 Monaten/s);
  });
  it("personne partie, compte effacé, écran inconnu : dits, jamais devinés", () => {
    const z = (o) => zeileLesen({ am: "2026-12-22T07:05:00Z", ansicht: "xyz", ...o }, { nav: NAV, personen: personenKarte([]) });
    expect(z({ art: "person", objekt: "abc" }).was).toBe("Person nicht mehr in den Stammdaten (Kennung abc)".replace(/^/, "Personalakte: "));
    expect(z({})).toMatchObject({ was: "Ansicht xyz", wer: "Konto nicht mehr vorhanden" });
    expect(z({ art: "akte", objekt: "kw51-2026-3" }).was).toBe("Akte der Baustelle: KW 51/2026, Kasten 4");
    expect(dauerWort(1)).toBe("Einträge werden nach 1 Monat gelöscht.");
  });
  it("une panne n'est pas un journal vide", async () => {
    await expect(journalLesen({ rpc: async () => ({ error: { code: "42501", message: "nein" } }) })).rejects.toMatchObject({ code: "42501" });
    await expect(journalLesen({ rpc: async () => ({ data: null }) })).rejects.toThrow("nicht gelesen");
  });
});

describe("⑤ la coque", () => {
  it("un seul crochet sur l'adresse ; l'écran seulement sous la clé", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app.match(/useLesejournal\(ortPfad,/g)).toHaveLength(1);
    expect(app).toContain('{view==="verlauf"&&lesejournalAn()&&<Lesejournal1222 ');
  });
  it("App.jsx : quatre compléments nommés, les quatre ou aucun ; un mot changé, un manquant ou un doublé → lève", () => {
    const p = "src/legacy/App.jsx", app = fs.readFileSync(p, "utf8"), ohne = ohneLesejournal(app, p);
    expect(ohne).not.toMatch(/lesejournal/i); expect(ohne.split("\n").length).toBe(app.split("\n").length);
    expect(ohneLesejournal(ohne, p)).toBe(ohne); expect(ohneLesejournal(app, "src/x.jsx")).toBe(app);
    for (const k of LESEJOURNAL_APP) { expect(() => ohneLesejournal(app.replace(k, ""), p)).toThrow(/complément inconnu/); expect(() => ohneLesejournal(app + k, p)).toThrow(/complément inconnu/); expect(() => ohneLesejournal(app.replace(k, k.replace("esejournal", "esejourna1")), p)).toThrow(/complément inconnu/); }
  });
});
