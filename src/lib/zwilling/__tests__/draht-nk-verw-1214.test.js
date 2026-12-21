// ============================================================
//  AUTO-1214 (14.12.2026) — S110 / S111 : les NK ouvertes d'AUTO-VERW démarrent l'Ablauf « nichtkonformitaet » (drahtNkVerw1214.js).
//   ① clés : seules zwilling:autopilot_1214 ET autopilot:verw_1214 « an » allument ; AUS : le catalogue d'hier, le MÊME objet
//   ② les liens : source connue du registre (netzKern), Ablauf du catalogue, aucun id déjà pris ; T2_REGELN porte les deux sortes
//   ③ netzLauf : un fait regel:nk_* → « starten nichtkonformitaet » pour CE dossier ; un Ablauf qui tourne pour lui → rien ;
//      lien absent (clé AUS) → rien ; branché au bord (netz-vorschlaege), à l'écran des liens et aux textes des propositions
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { DRAHT_NK_VERW_1214, NK_REGELN, nkVerwSchalter, drahtKatalogNkVerw, nkVerwDraht } from "../drahtNkVerw1214.js";
import { DRAHT_VORSCHLAEGE, drahtKatalog, T2_REGELN, T2_SCHALTER, t2Schalter } from "../drahtVorschlaege.js";
import { netzLauf } from "../netzLauf.js";
import MODELLE from "../katalogModelle.gen.json";
import KERN from "../netzKern.gen.json";

const AN = { "zwilling:autopilot_1214": "an", "autopilot:verw_1214": "an" };
const T2 = t2Schalter({ [T2_SCHALTER.regelServer]: "an" });
const ABL = MODELLE.modelle.map((m) => ({ id: m.id, name: m.id, schritte: [1, 2, 3, 4, 5].map((nr) => ({ nr, funktion_id: "f", titel: `${m.id} ${nr}`, frist_werktage: 1 })) }));
const lage = (over = {}) => ({ heute: "2026-12-14", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [], ablaeufe: ABL,
  entscheidungen: ["S110", "S111", "R40", "R41"].map((draht_id) => ({ draht_id, entscheidung: "ja", stufe: 1 })), glocken: [], dossiers: [], ...over });
const lauf = (l, an) => netzLauf({ lage: l, register: KERN.register, vorschlaege: drahtKatalogNkVerw(drahtKatalog(false, T2), an), t2: T2 });
const kurz = (r) => r.zeilen.filter((z) => !z.quelle.startsWith("kalender:")).map((z) => `${z.tun}:${z.draht_id}:${z.ablauf_id}:${z.nr}:${z.anlass}`).sort();

describe("R40 / R41 / S110 / S111 — NK d'AUTO-VERW → nichtkonformitaet", () => {
  it("① clés : les deux « an » ; sinon AUS et le même objet", () => {
    expect(nkVerwSchalter(AN)).toBe(true);
    for (const k of [null, {}, [], { "autopilot:verw_1214": "an" }, { "zwilling:autopilot_1214": "an" }, { ...AN, "autopilot:verw_1214": true }]) expect(nkVerwSchalter(k)).toBe(false);
    expect(nkVerwSchalter((k) => AN[k] === "an")).toBe(true);
    expect(nkVerwSchalter(() => { throw new Error("x"); })).toBe(false);
    expect(drahtKatalogNkVerw(DRAHT_VORSCHLAEGE, false)).toBe(DRAHT_VORSCHLAEGE);
    const k = drahtKatalogNkVerw(DRAHT_VORSCHLAEGE, true);
    expect(k.slice(-4)).toEqual([...DRAHT_NK_VERW_1214]);
    expect(DRAHT_NK_VERW_1214.map((d) => `${d.id}:${d.wirkung}:${d.nach}`)).toEqual(["R40:meldet:nichtkonformitaet#2", "R41:meldet:nichtkonformitaet#3", "S110:startet:nichtkonformitaet", "S111:startet:nichtkonformitaet"]);
    expect(drahtKatalogNkVerw(k, true)).toBe(k);
    expect(nkVerwDraht("S110", false)).toBeUndefined();
    expect(nkVerwDraht("S111", true).nach).toBe("nichtkonformitaet");
  });
  it("② sources du registre, Ablauf du catalogue, ids libres ; T2_REGELN porte les deux sortes", () => {
    const typen = new Set(KERN.register.map((r) => r.typ));
    const ids = new Set(MODELLE.modelle.map((m) => m.id));
    for (const d of DRAHT_NK_VERW_1214) {
      expect(typen.has(d.von.split(":")[1]), d.id).toBe(true);
      expect(ids.has(d.nach.split("#")[0]), d.id).toBe(true);
      expect(DRAHT_VORSCHLAEGE.some((x) => x.id === d.id), d.id).toBe(false);
    }
    expect(NK_REGELN.every((r) => T2_REGELN.includes(r))).toBe(true);
  });
  it("③ netzLauf : aucun Ablauf ne tourne → UN départ ; il tourne → la relance de son étape (#2 / #3), aucun départ ; clé AUS → rien", () => {
    const nk = (z) => z.filter((x) => x.includes("nichtkonformitaet")).map((x) => x.split(":").slice(0, 4).join(":") + ":" + (x.includes("nk-2") ? "nk-2" : x.includes("nk-7") ? "nk-7" : "?"));
    const regeln = [{ typ: "nk_frist_ueberschritten", objekt: "nk-2" }, { typ: "nk_wirksamkeit_offen", objekt: "nk-7" }];
    expect(nk(kurz(lauf(lage({ regeln }), true)))).toEqual(["starten:S110:nichtkonformitaet:null:nk-2", "starten:S111:nichtkonformitaet:null:nk-7"]);
    const dossiers = [{ modell: "nichtkonformitaet", anlass: "nk-2", abgebrochen: false, schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }, { nr: 3, stand: "offen" }] },
      { modell: "nichtkonformitaet", anlass: "nk-7", abgebrochen: false, schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }, { nr: 3, stand: "offen" }] }];
    expect(nk(kurz(lauf(lage({ regeln, dossiers }), true)))).toEqual(["melden:R40:nichtkonformitaet:2:nk-2", "melden:R41:nichtkonformitaet:3:nk-7"]);
    expect(nk(kurz(lauf(lage({ regeln, dossiers: dossiers.slice(0, 1) }), true)))).toEqual(["melden:R40:nichtkonformitaet:2:nk-2", "starten:S111:nichtkonformitaet:null:nk-7"]);
    expect(nk(kurz(lauf(lage({ regeln }), false)))).toEqual([]);
    expect(nk(kurz(lauf(lage({ regeln, dossiers }), false)))).toEqual([]);
  });
  it("③b la règle tausch_offen d'hier n'est pas touchée (aucun lien « meldet » ; le départ S02 comme hier)", () => {
    const r = kurz(lauf(lage({ regeln: [{ typ: "tausch_offen", objekt: "t1" }] }), true));
    expect(r.every((z) => !z.startsWith("melden"))).toBe(true);
  });
  it("④ branché : bord netz-vorschlaege, écran des liens, textes des propositions (lignes complétées)", () => {
    const bord = fs.readFileSync("supabase/functions/netz-vorschlaege/index.ts", "utf8");
    expect(bord).toMatch(/vorschlaege: drahtKatalogResPsa\(drahtKatalogNkVerw\(drahtKatalogLnOffenbach\(.*, lnOffenbach\), nkVerwSchalter\(karte\)\), resPsa\), t2 \}\);/);   // AUTO-RES (14.12, décision DOK) : + l'enveloppe S112 drahtKatalogResPsa / resPsaDraht AUTOUR de NkVerw (même objet AUS) (hier : vorschlaege: drahtKatalogNkVerw(…), t2 }))
    expect(fs.readFileSync("src/modules/tagesbericht/netzVerbindungen.js", "utf8")).toContain("katalog = drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(");   // AUTO-RES (14.12, décision DOK) : + l'enveloppe S112 drahtKatalogResPsa / resPsaDraht AUTOUR de NkVerw (même objet AUS) (hier : katalog = drahtKatalogNkVerw(…))
    expect(fs.readFileSync("src/modules/tagesbericht/netzVorschlaege.js", "utf8")).toContain("|| nkVerwDraht(txt(v && v.draht_id), nkVerwSchalter((k) => schalterAn(k) === true)) || resPsaDraht(txt(v && v.draht_id), netzResPsaSchalter());");   // AUTO-RES (14.12, décision DOK) : + l'enveloppe S112 drahtKatalogResPsa / resPsaDraht AUTOUR de NkVerw (même objet AUS) (hier : … === true));)
  });
});
