// ============================================================
//  Z1 · F5b (13.12.2026) — BANC « AUSHANG VOR DER SCHICHT » (tableau C l. 104, clé zwilling:modul_verhalten_1213).
//  ① la règle (pure) : Aushang ouvert + Schicht < 24 h → rot ; > 24 h → orange ; lu → absent ; aucune Schicht dans les
//    14 jours → absent ; store ou Plan pas lu → null ; Unterweisungen (team_unterweisung_offen_buero, 20261213730800) :
//    comptées comme l'Aushang, le genre nommé ; non mesurées (null) → seuls les Aushänge ; ② la phrase ;
//    ③ AUS (ou autre profil) : rien rendu, rien lu ; AN : la ligne ; Unterweisungen mesurées → nommées ; refus, panne ou
//    démo → « nicht gemessen » ; la clé de requête sous une racine invalidée ; ④ montage sur des lignes EXISTANTES de la
//    Bestätigung, nombre de lignes = la base ; ⑤ aucune donnée de personne au-delà du nom, aucun mot de santé ; ⑥ le registre.
//  Données INVENTÉES (scène f5b-szenen-aushang.js), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import { aushangVorSchicht, aushangVorSchichtText, unterweisungOffenJeMa, UNTERWEISUNG_NICHT_GEMESSEN, AUSHANG_EMPFAENGER } from "../verhalten/aushangVorSchicht.js";
import { _gruppenDemo, _gruppenRpc } from "../../chat/gruppen.js";
import { AushangVorSchicht, AushangVorSchichtZeile } from "../verhalten/AushangVorSchicht.jsx";
import { ANSCHLAEGE_QK, LESUNGEN_QK } from "../../anschlaege/repository.js";
import { VERHALTEN, VERHALTEN_JE_VIEW } from "../verhalten/register.js";
import { MODUL_VERHALTEN_SCHALTER } from "../verhalten/schalter.js";
import { SZENEN_AUSHANG, AUSHANG_JETZT, AUSHANG_MA, AUSHANG_DATA, AUSHANG_STORE, AUSHANG_LESUNGEN, AUSHANG_LISTE, AUSHANG_LISTE_OHNE_UW, AUSHANG_UNTERWEISUNGEN } from "./browser/f5b-szenen-aushang.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const basisZeilen = (f) => execFileSync("git", ["show", `54a96c400a:${f}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
const UB = "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx";
const IMP = "../../zwillingRegler/verhalten/AushangVorSchicht.jsx";
const DATEIEN = ["src/modules/zwillingRegler/verhalten/aushangVorSchicht.js", "src/modules/zwillingRegler/verhalten/AushangVorSchicht.jsx"];
const roh = (x = {}) => ({ anschlaege: AUSHANG_STORE, lesungen: AUSHANG_LESUNGEN, mitarbeiter: AUSHANG_MA, data: AUSHANG_DATA, unterweisungen: AUSHANG_UNTERWEISUNGEN, jetzt: AUSHANG_JETZT, ...x });
const UW_QK = ["team-gruppen-meine", "unterweisung-offen-buero"];
const DATA_BOARD = { ...AUSHANG_DATA, stammdaten: { mitarbeiter: AUSHANG_MA } };
function mitClient(el, { gelesen = true, uw } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  if (gelesen) { qc.setQueryData(ANSCHLAEGE_QK, AUSHANG_STORE); qc.setQueryData(LESUNGEN_QK, AUSHANG_LESUNGEN); }
  if (uw !== undefined) qc.setQueryData(UW_QK, uw);
  return r(h(QueryClientProvider, { client: qc }, el));
}

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

describe("① la règle", () => {
  it("Aushang ouvert : Schicht < 24 h → rot (en tête) ; > 24 h → orange ; lu → absent ; sans Schicht dans 14 jours → absent", () => {
    const v = aushangVorSchicht(roh({ unterweisungen: null }));
    expect(v).toEqual([
      { name: "Anna Beispiel", tag: "Mo 14.12.", baustelle: "Baustelle Nord", rot: true, art: "Aushang" },
      { name: "Bero Probe", tag: "Mi 16.12.", baustelle: "Baustelle Nord", rot: false, art: "Aushang" },
    ]);
    expect(v.map((x) => x.name)).not.toContain("Carl Muster");   // a lu
    expect(v.map((x) => x.name)).not.toContain("Dora Test");     // aucune Schicht
    expect(AUSHANG_LISTE_OHNE_UW).toEqual(v);
    expect(aushangVorSchicht(roh({ unterweisungen: undefined }))).toEqual(v);   // lecture en cours : rien d'inventé
  });
  it("Unterweisung ouverte (forme du serveur) : même règle de Schicht, genre nommé ; les deux → « Aushang + Unterweisung » ; offen 0 ou id inconnu → rien", () => {
    const v = aushangVorSchicht(roh());
    expect(v).toEqual([
      { name: "Anna Beispiel", tag: "Mo 14.12.", baustelle: "Baustelle Nord", rot: true, art: "Aushang" },
      { name: "Bero Probe", tag: "Mi 16.12.", baustelle: "Baustelle Nord", rot: false, art: "Aushang + Unterweisung" },
      { name: "Carl Muster", tag: "Do 17.12.", baustelle: "Baustelle West", rot: false, art: "Unterweisung" },
    ]);
    expect(v.map((x) => x.name)).not.toContain("Dora Test");     // Unterweisung ouverte, mais aucune Schicht
    expect(AUSHANG_LISTE).toEqual(v);
    // seule une Unterweisung, Schicht < 24 h → rot
    const nurUw = aushangVorSchicht(roh({ lesungen: { an1: { m1: "x", m2: "x", m3: "x", m4: "x" } }, unterweisungen: [{ mitarbeiter_id: "m1", offen: 1 }] }));
    expect(nurUw).toEqual([{ name: "Anna Beispiel", tag: "Mo 14.12.", baustelle: "Baustelle Nord", rot: true, art: "Unterweisung" }]);
    expect(aushangVorSchicht(roh({ lesungen: { an1: { m1: "x", m2: "x", m3: "x", m4: "x" } }, unterweisungen: [{ mitarbeiter_id: "m1", offen: 0 }, { mitarbeiter_id: "zz", offen: 3 }] }))).toEqual([]);
    expect([...unterweisungOffenJeMa([{ mitarbeiter_id: " m1 ", offen: 2 }, { mitarbeiter_id: "m1", offen: 1 }, { offen: 4 }, null]).entries()]).toEqual([["m1", 3]]);
    expect(unterweisungOffenJeMa(null)).toBe(null);
    expect(unterweisungOffenJeMa({ fehler: 1 })).toBe(null);
  });
  it("le client : la RPC du serveur sans argument ; la démo rend null (non mesuré, jamais un compte inventé)", async () => {
    expect(await _gruppenDemo.unterweisungOffenBuero()).toBe(null);
    expect(String(_gruppenRpc.unterweisungOffenBuero)).toMatch(/rpc\("team_unterweisung_offen_buero", \{\}\)/);
  });
  it("tout lu → liste vide ; Aushang expiré → vide ; Schicht au-delà de 14 jours → vide", () => {
    expect(aushangVorSchicht(roh({ unterweisungen: null, lesungen: { an1: { m1: "2026-12-11T09:00:00Z", m2: "2026-12-11T09:00:00Z", m3: "x", m4: "x" } } }))).toEqual([]);
    expect(aushangVorSchicht(roh({ unterweisungen: [], anschlaege: { items: [{ ...AUSHANG_STORE.items[0], gueltigBis: "2026-12-01" }] } }))).toEqual([]);
    expect(aushangVorSchicht(roh({ jetzt: new Date(2026, 10, 25, 12, 0, 0) }))).toEqual([]);
  });
  it("Plan, store ou lectures pas lus → null (on se tait)", () => {
    expect(aushangVorSchicht(roh({ data: null }))).toBe(null);
    expect(aushangVorSchicht(roh({ data: {} }))).toBe(null);
    expect(aushangVorSchicht(roh({ anschlaege: undefined }))).toBe(null);
    expect(aushangVorSchicht(roh({ lesungen: undefined }))).toBe(null);
  });
  it("la règle « pas lu » n'est pas recopiée : offeneLesebestaetigungen est appelée", () => {
    const src = lies(DATEIEN[0]);
    expect(src).toMatch(/import \{ offeneLesebestaetigungen \} from "\.\.\/\.\.\/anschlaege\/logic\.js"/);
    expect(src).not.toMatch(/lesungGueltig|hatGueltigGelesen|sichtbarFuer/);
    expect(lies(DATEIEN[1])).toMatch(/ANSCHLAEGE_QK, LESUNGEN_QK/);
    // la clé des Unterweisungen : racine « team-gruppen-meine », invalidée par le chemin de la Lesebestätigung (Heute, Team)
    expect(lies(DATEIEN[1])).toContain('useQuery({ queryKey: ["team-gruppen-meine", "unterweisung-offen-buero"]');
    expect(lies("src/modules/maHeute/aufgabenQuellen.js")).toContain('invalidateQueries({ queryKey: ["team-gruppen-meine"] }');
  });
});

describe("② la phrase", () => {
  it("la forme de la Checkliste : noms, jour, Baustelle, « +N » au-delà de 3 ; vide/null → null", () => {
    expect(aushangVorSchichtText(AUSHANG_LISTE_OHNE_UW)).toBe("⚠ Vor der Schicht noch offen: Anna Beispiel Mo 14.12. (Baustelle Nord): Aushang · Bero Probe Mi 16.12. (Baustelle Nord): Aushang");
    expect(aushangVorSchichtText(AUSHANG_LISTE)).toBe("⚠ Vor der Schicht noch offen: Anna Beispiel Mo 14.12. (Baustelle Nord): Aushang · Bero Probe Mi 16.12. (Baustelle Nord): Aushang + Unterweisung · Carl Muster Do 17.12. (Baustelle West): Unterweisung");
    const lang = SZENEN_AUSHANG.aushang_vor_schicht[2].el.props.liste;
    expect(aushangVorSchichtText(lang)).toMatch(/ · Emil Versuch Fr 18\.12\. \(Baustelle West an der Autobahnausfahrt\): Aushang \+1$/);
    expect(aushangVorSchichtText([])).toBe(null);
    expect(aushangVorSchichtText(null)).toBe(null);
  });
  it("la ligne : <small data-ton> rot si une Schicht < 24 h, sinon orange ; jetons de couleur, tailles var(--fs-*)", () => {
    const rot = r(h(AushangVorSchichtZeile, { liste: AUSHANG_LISTE_OHNE_UW }));
    expect(rot).toMatch(/<small data-anker="zwilling.aushang-vor-schicht.satz" data-ton="rot">⚠ Vor der Schicht noch offen: Anna Beispiel/);
    expect(rot).toContain(UNTERWEISUNG_NICHT_GEMESSEN);
    const gemessen = r(h(AushangVorSchichtZeile, { liste: AUSHANG_LISTE, unterweisungGemessen: true }));
    expect(gemessen).toContain(": Aushang + Unterweisung");
    expect(gemessen).not.toContain("nicht gemessen");
    expect(r(h(AushangVorSchichtZeile, { liste: AUSHANG_LISTE.filter((x) => !x.rot) }))).toMatch(/data-ton="orange">⚠ Vor der Schicht noch offen: Bero Probe/);
    expect(r(h(AushangVorSchichtZeile, { liste: [] }))).toBe("");
    expect(r(h(AushangVorSchichtZeile, { liste: null }))).toBe("");
    const src = lies(DATEIEN[1]);
    expect(src).toContain("var(--st-gefahr)"); expect(src).toContain("var(--st-warn)");
    expect(src).not.toMatch(/#[0-9a-f]{3,6}\b/i);
    expect(src.match(/font-size:[^;}]+/g).every((x) => /var\(--fs-/.test(x))).toBe(true);
    for (const f of DATEIEN) expect(lies(f)).not.toMatch(/<select|type=["']date/);
  });
});

describe("③ clé et destinataire", () => {
  it("AUS : rien rendu, rien lu", () => {
    expect(mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole: "einsatzleiter" }), { gelesen: false })).toBe("");
    expect(GELESEN.keys).toEqual([]);
  });
  it("AN mais autre profil, ou Plan absent : rien rendu, rien lu", () => {
    KARTE.an.add(MODUL_VERHALTEN_SCHALTER);
    expect(AUSHANG_EMPFAENGER).toEqual(["einsatzleiter"]);
    for (const drole of ["chefin", "dispo", "mitarbeiter", ""]) expect(mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole }), { gelesen: false })).toBe("");
    expect(mitClient(h(AushangVorSchicht, { data: null, drole: "einsatzleiter" }), { gelesen: false })).toBe("");
    expect(GELESEN.keys).toEqual([]);
  });
  it("AN, Einsatzleiter : Unterweisungen mesurées → nommées ; refus, panne ou démo (null) → dites non mesurées", () => {
    KARTE.an.add(MODUL_VERHALTEN_SCHALTER);
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(AUSHANG_JETZT);
    try {
      const mess = mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole: "einsatzleiter" }), { uw: AUSHANG_UNTERWEISUNGEN });
      expect(mess).toContain('data-ton="rot">⚠ Vor der Schicht noch offen: Anna Beispiel Mo 14.12. (Baustelle Nord): Aushang · Bero Probe Mi 16.12. (Baustelle Nord): Aushang + Unterweisung · Carl Muster Do 17.12. (Baustelle West): Unterweisung</small>');
      expect(mess).not.toContain("nicht gemessen");
      // mesuré, rien d'ouvert côté Unterweisung : seuls les Aushänge, sans la ligne « nicht gemessen »
      const leer = mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole: "einsatzleiter" }), { uw: [] });
      expect(leer).toContain("(Baustelle Nord): Aushang · Bero Probe Mi 16.12. (Baustelle Nord): Aushang</small>");
      expect(leer).not.toContain("nicht gemessen");
      const html = mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole: "einsatzleiter" }), { uw: null });
      expect(html).toContain('data-ton="rot">⚠ Vor der Schicht noch offen: Anna Beispiel Mo 14.12. (Baustelle Nord): Aushang · Bero Probe Mi 16.12. (Baustelle Nord): Aushang</small>');
      expect(html).toContain("Unterweisungen im Team-Chat: nicht gemessen — keine Lesung für das Büro");
      expect(mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole: "einsatzleiter" }))).toContain("nicht gemessen");   // pas encore lu : pas mesuré
      expect(mitClient(h(AushangVorSchicht, { an: true, data: DATA_BOARD, drole: "einsatzleiter" }), { uw: null })).toBe(html);
      expect(mitClient(h(AushangVorSchicht, { data: DATA_BOARD, drole: "einsatzleiter" }), { gelesen: false })).toBe("");   // lectures en cours → rien
    } finally { vi.useRealTimers(); }
  });
});

describe("④ montage dans la Bestätigung", () => {
  it("import et rendu sur des lignes existantes ; nombre de lignes = la base", () => {
    aufBestehenderZeile(UB, `import { AushangVorSchicht } from "${IMP}";`);
    aufBestehenderZeile(UB, "<AushangVorSchicht data={data} drole={drole} />");
    expect(lies(UB).split("\n").length).toBe(basisZeilen(UB));
  });
});

describe("⑤ données de personne et santé", () => {
  it("le résultat ne porte que le nom (jamais id, Funktion, motif) ; aucun mot de santé", () => {
    for (const x of AUSHANG_LISTE) expect(Object.keys(x).sort()).toEqual(["art", "baustelle", "name", "rot", "tag"]);
    const html = r(h(AushangVorSchichtZeile, { liste: AUSHANG_LISTE, unterweisungGemessen: true }));
    expect(html).not.toMatch(/SiPo|HFP|\bm[1-4]\b/);
    const gesund = /krank|gesundheit|arzt|diagnose|attest|AU-Bescheinigung|arbeitsunfähig/i;
    for (const f of DATEIEN) expect(lies(f)).not.toMatch(gesund);
    expect(html).not.toMatch(gesund);
  });
});

describe("⑥ le registre", () => {
  it("aushang_vor_schicht codé, monté sur la Bestätigung, sans vue ; le texte dit les Unterweisungen mesurées (et « nicht gemessen » sinon)", () => {
    const v = VERHALTEN.aushang_vor_schicht;
    expect(v.codiert).toBe(true);
    expect(v.datei).toBe(DATEIEN[0]);
    expect(v.montiert).toEqual([UB]);
    expect(v.text).toMatch(/Unterweisung im Team-Chat/);
    expect(v.text).toMatch(/gemessen über team_unterweisung_offen_buero/);
    expect(v.text).not.toMatch(/Unterweisungen im Team-Chat nicht gemessen/);
    expect(Object.values(VERHALTEN_JE_VIEW).flat()).not.toContain("aushang_vor_schicht");
    expect(UNTERWEISUNG_NICHT_GEMESSEN).toBe("Unterweisungen im Team-Chat: nicht gemessen — keine Lesung für das Büro");
  });
});
