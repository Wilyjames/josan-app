// ============================================================
//  V2-MZ Lot C2 (plan 1217) — le lien planning ↔ dossier et le retour (concept 10.1), clé concept:v2_warum_1218.
//  ① adresse : ?v2fall= (jamais le #), aller-retour, lecture tolérante, retrait au retour sans rechargement ;
//  ② l'écran qui porte le verdict ouvre le cas : Wochenplan copie (la ligne), Wochenplan réel (la ligne), Lage (verdicts
//    dépliés) ; « Warum? » ouvert, « aktuell » ou « veraltet » + changements ; cas invisible : une phrase, aucun libellé ;
//  ③ clé AUS : l'adresse n'est pas lue, tout est comme hier (lignes fermées, aucun nœud) ;
//  ④ gardes : Wochenplan, Lage, EchtAnsicht sans ligne de plus.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_WARUM } from "../schalter.js";
import { fallLink } from "../modell.js";
import { adresseLesen, ortAusAdresse } from "../../../../../lib/navigation/adresse.js";
import { FALL_PARAM, fallUrl, fallAusSuche, fallAusAdresse, fallStart, fallAdresseVergessen } from "../adresse.js";
import { referenzVerdikte } from "../../tranche172.js";
import { V2_ECRAN_LAGE, V2_ECRAN_WOCHENPLAN } from "../../schalter.js";
import { V2LageKopf } from "../../V2LageKopf.jsx";
import { V2WochenplanBand } from "../../V2WochenplanBand.jsx";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echteVerdikte } from "../../../anschluss/echt.js";
import { EchtWochenplan } from "../../../anschluss/EchtAnsicht.jsx";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const [A, B] = referenzVerdikte();
const VORHER = globalThis.window;
const fenster = (search = "") => ({ location: { origin: "https://app.example", pathname: "/", search, href: `https://app.example/${search}` }, history: { state: null, replaceState: () => {} } });
const setzen = (w) => { globalThis.window = w; };
beforeEach(() => _appStandLeeren());
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); if (VORHER === undefined) delete globalThis.window; else globalThis.window = VORHER; });
const AN = { [V2_WARUM]: "an" };

describe("① l'adresse ?v2fall=", () => {
  it("fallUrl : même page, paramètre de requête (jamais le #) ; fallAusSuche relit le cas", () => {
    const u = fallUrl(B, fenster());
    expect(u.startsWith(`https://app.example/?${FALL_PARAM}=`)).toBe(true);
    expect(u).not.toContain("#");
    const l = fallAusSuche(u.slice(u.indexOf("?")));
    expect([l.id, l.baustelle, l.schicht]).toEqual([B.id, "B", "Mo 14.12., 22–6 Uhr"]);
    expect(fallAusSuche("?a=1")).toBe(null);
    expect(fallAusSuche("?v2fall=kaputt")).toBe(null);
    expect(fallAusSuche(null)).toBe(null);
  });
  it("h94 : copié depuis un autre écran, le lien s'ouvre à froid (la coque lit l'écran dans ?ort=, le cas reste lisible)", () => {
    const w = fenster(); w.location.pathname = "/mein_zwilling";
    const u = new URL(fallUrl(B, w));
    expect(u.pathname).toBe("/");
    expect(ortAusAdresse({ pathname: u.pathname, search: u.search })).toEqual(adresseLesen("/mein_zwilling"));
    expect(adresseLesen("/mein_zwilling").view).toBe("mein_zwilling");
    expect(fallAusSuche(u.search).id).toBe(B.id);
  });
  it("clé AUS : l'adresse n'est pas lue ; AN : l'id visé, la ligne de départ", () => {
    const w = fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(B))}`);
    let gelesen = 0;
    const spion = { get location() { gelesen += 1; return w.location; } };
    expect(fallAusAdresse(spion, () => false)).toBe(null);
    expect(gelesen).toBe(0);
    expect(fallStart([["A", A.id], ["B", B.id]], w, () => true)).toBe("B");
    expect(fallStart([["A", A.id]], w, () => true)).toBe(null);
    expect(fallStart([["A", A.id], ["B", B.id]], w, () => false)).toBe(null);
  });
  it("au retour : v2fall retiré sans rechargement, le reste de l'adresse gardé ; ne lève jamais", () => {
    const appel = [];
    const w = { location: { href: `https://app.example/plan?x=1&${FALL_PARAM}=abc#k` }, history: { state: { s: 1 }, replaceState: (...a) => appel.push(a) } };
    expect(fallAdresseVergessen(w)).toBe(true);
    expect(appel).toEqual([[{ s: 1 }, "", "/plan?x=1#k"]]);
    expect(fallAdresseVergessen({ location: { href: "https://app.example/plan" }, history: { replaceState: () => { throw new Error("x"); } } })).toBe(false);
    expect(fallAdresseVergessen(null)).toBe(false);
  });
});

describe("② l'écran qui porte le verdict ouvre le cas", () => {
  it("Wochenplan (copie) : la ligne B ouverte, « Warum? » ouvert, « aktuell »", () => {
    setzen(fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(B))}`));
    karte({ ...AN, [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECHTE_DATEN]: "aus" });   // KOPIE-BANK (V2-RECETTE 19.12) : ce test affirme la copie → echte_daten figée AUS
    const html = r(h(V2WochenplanBand));
    expect(html).toContain(`data-warum="${B.id}"`);
    expect(html).toContain('data-status="aktuell"');
    expect(html).toContain("Über einen Link geöffnet · aktuell");
    expect(html).not.toContain(`data-warum="${A.id}"`);
  });
  it("lien d'une ancienne version : la version courante + le résumé des changements", () => {
    const alt = { ...B, zustand: "zu_bestaetigen", quellen: { ...B.quellen, Betten: "gelesen" } };
    setzen(fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(alt))}`));
    karte({ ...AN, [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECHTE_DATEN]: "aus" });   // KOPIE-BANK (V2-RECETTE 19.12) : ce test affirme la copie → echte_daten figée AUS
    const html = r(h(V2WochenplanBand));
    expect(html).toContain('data-status="veraltet"');
    expect(html).toContain("Verdikt: zu bestätigen → nicht möglich");
    expect(html).toContain("Nicht mehr gelesen: Betten");
  });
  it("Lage : les verdicts dépliés au départ, le cas ouvert ; cas invisible : une phrase, aucun libellé", () => {
    setzen(fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(A))}`));
    karte({ ...AN, [V2_ECRAN_LAGE]: "an", [V2_ECHTE_DATEN]: "aus" });   // KOPIE-BANK (V2-RECETTE 19.12) : ce test affirme la copie → echte_daten figée AUS
    const html = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
    expect(html).toMatch(/<details data-v2-verdikte="" open="">/);
    expect(html).toContain(`data-warum="${A.id}"`);
    const fremd = { ...B, id: "v2-ffffffffffffffff", baustelle: "Geheim", tag: "So 01.01., 1–2 Uhr" };
    setzen(fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(fremd))}`));
    const h2 = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
    expect(h2).toContain("Der verlinkte Fall ist hier nicht sichtbar.");
    expect(h2).not.toContain("Geheim");
    expect(h2).not.toContain("So 01.01.");
  });
  it("Wochenplan réel : la ligne du verdict visé ouverte (même id que la Lage réelle), sous les droits du profil", () => {
    alsProfil("einsatzleiter");   // les vues réelles passent par le filtre de droits du profil courant (LOT 4e)
    const s = echtStand();
    appStandMelden(s, { an: () => true });
    const ziel = echteVerdikte(s, { heute: "2026-12-16" })[0];
    setzen(fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(ziel))}`));
    karte({ ...AN, [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECHTE_DATEN]: "an" });
    const html = r(h(EchtWochenplan));
    expect(html).toContain(`data-warum="${ziel.id}"`);
    rechteLeeren();
  });
});

describe("③ clé AUS : comme hier", () => {
  it("lien dans l'adresse mais clé AUS : lignes fermées, verdicts repliés, aucun nœud V2-MZ", () => {
    setzen(fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(B))}`));
    for (const w of [undefined, "aus", "AN", ""]) {
      karte({ [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECRAN_LAGE]: "an", ...(w === undefined ? {} : { [V2_WARUM]: w }) });
      const wp = r(h(V2WochenplanBand));
      expect(wp).not.toContain("data-warum");
      expect(wp).not.toContain("v2.warum");
      expect(wp).not.toContain(`data-verdikt="${B.id}"`);   // la ligne n'est pas ouverte
      const lage = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
      expect(lage).toMatch(/<details data-v2-verdikte="">/);
      expect(lage).not.toContain("data-fall-unsichtbar");
    }
  });
});

describe("④ gardes", () => {
  const BASIS = "d6d256a42d";
  const alt = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString();
  const WC = (s) => (s.match(/\n/g) || []).length;
  it("V2WochenplanBand.jsx, V2LageKopf.jsx, EchtAnsicht.jsx : aucune ligne ajoutée", () => {
    //  COORD pose l (18.12) : EchtAnsicht.jsx porte 2 lignes du lot R4 de V2-RACCORD (import SignalMarken + <SignalMarken …/>, clé concept:v2_signal_zustaende_1218),
    //  posées par un AUTRE lot validé. La garde reste « V2-MZ n'ajoute aucune ligne » : base + ces 2 lignes connues, et rien d'autre.
    const R4_ZEILEN = { "src/modules/v2/anschluss/EchtAnsicht.jsx": 2 };
    for (const p of ["src/modules/v2/ansicht/V2WochenplanBand.jsx", "src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/anschluss/EchtAnsicht.jsx"]) expect(WC(lies(p)), p).toBe(WC(alt(p)) + (R4_ZEILEN[p] || 0));
  });
});
